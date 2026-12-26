const { WebSocketServer } = require("ws");
const Redis = require("ioredis");
const Ball = require("../models/Ball");

const matchRooms = new Map(); // matchId -> Set<ws>
let pubClient = null;
let subClient = null;
let rateClient = null;
const memoryRateMap = new Map();

function getRoom(matchId) {
  if (!matchRooms.has(matchId)) {
    matchRooms.set(matchId, new Set());
  }
  return matchRooms.get(matchId);
}

function sendLocal(matchId, payload) {
  const room = matchRooms.get(matchId);
  if (!room) return;
  const raw = JSON.stringify(payload);

  for (const ws of room) {
    if (ws.readyState !== ws.OPEN) continue;

    if (payload.type === "ball" && !ws._replayDone) {
      ws._buffer.push(payload);
      continue;
    }

    if (payload.type === "ball" && typeof payload.seq === "number") {
      if (payload.seq <= ws._lastSentSeq) continue;
      ws._lastSentSeq = payload.seq;
    }

    ws.send(raw);
  }
}

async function initRedis(redisUrl) {
  if (!redisUrl) return;
  try {
    pubClient = new Redis(redisUrl, { maxRetriesPerRequest: 1, lazyConnect: true });
    subClient = new Redis(redisUrl, { maxRetriesPerRequest: 1, lazyConnect: true });
    rateClient = new Redis(redisUrl, { maxRetriesPerRequest: 1, lazyConnect: true });

    await Promise.all([pubClient.connect(), subClient.connect(), rateClient.connect()]);

    await subClient.psubscribe("krikbuzz:match:*");
    subClient.on("pmessage", (_pattern, channel, message) => {
      const matchId = channel.replace("krikbuzz:match:", "");
      try {
        sendLocal(matchId, JSON.parse(message));
      } catch (_err) {
        // Ignore malformed pub/sub payloads
      }
    });

    console.log("[redis] Pub/Sub and rate limiter connected");
  } catch (_err) {
    pubClient = null;
    subClient = null;
    rateClient = null;
    console.warn("[redis] Unavailable; using in-memory fallback");
  }
}

function broadcastToMatch(matchId, payload) {
  sendLocal(matchId, payload);
  if (pubClient) {
    pubClient.publish(`krikbuzz:match:${matchId}`, JSON.stringify(payload)).catch(() => {});
  }
}

async function checkChatRateLimit(userId, limit = 5, windowSec = 10) {
  if (rateClient) {
    const key = `rl:chat:${userId}`;
    const count = await rateClient.incr(key);
    if (count === 1) await rateClient.expire(key, windowSec);
    return count <= limit;
  }

  const now = Date.now();
  const prev = (memoryRateMap.get(userId) || []).filter((t) => now - t < windowSec * 1000);
  prev.push(now);
  memoryRateMap.set(userId, prev);
  return prev.length <= limit;
}

function attachWsServer(httpServer) {
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on("upgrade", (req, socket, head) => {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    if (url.pathname !== "/ws") {
      socket.destroy();
      return;
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit("connection", ws, req, url);
    });
  });

  wss.on("connection", async (ws, _req, url) => {
    const matchId = url.searchParams.get("matchId") || "demo";
    const since = Number.parseInt(url.searchParams.get("since") || "0", 10) || 0;

    ws._matchId = matchId;
    ws._lastSentSeq = since;
    ws._buffer = [];
    ws._replayDone = false;

    const room = getRoom(matchId);
    room.add(ws);

    ws.on("close", () => room.delete(ws));

    try {
      const missed = await Ball.find({ matchId, seq: { $gt: since } })
        .sort({ seq: 1 })
        .lean();

      for (const b of missed) {
        if (ws.readyState !== ws.OPEN) return;
        ws._lastSentSeq = Math.max(ws._lastSentSeq, b.seq);
        ws.send(JSON.stringify({ type: "ball", seq: b.seq, ball: b }));
      }

      const buffered = ws._buffer.sort((a, b) => a.seq - b.seq);
      ws._replayDone = true;
      ws._buffer = [];

      for (const msg of buffered) {
        if (ws.readyState !== ws.OPEN) return;
        if (msg.seq > ws._lastSentSeq) {
          ws._lastSentSeq = msg.seq;
          ws.send(JSON.stringify(msg));
        }
      }
    } catch (_err) {
      ws._replayDone = true;
    }
  });
}

module.exports = {
  initRedis,
  broadcastToMatch,
  checkChatRateLimit,
  attachWsServer,
};