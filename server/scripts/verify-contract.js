const WebSocket = require("ws");

const API = process.env.API_URL || "http://localhost:5000";
const WS = process.env.WS_URL || "ws://localhost:5000";

async function main() {
  const health = await fetch(`${API}/api/health`);
  if (health.status !== 200) throw new Error("Health check failed");

  const matchesRes = await fetch(`${API}/api/matches`);
  if (matchesRes.status !== 200) throw new Error("Matches endpoint failed");

  const ballsRes = await fetch(`${API}/api/matches/demo/balls?since=0`);
  if (ballsRes.status !== 200) throw new Error("Balls endpoint failed");

  const unauthSim = await fetch(`${API}/api/matches/demo/simulate`, { method: "POST" });
  if (unauthSim.status !== 401) throw new Error(`Expected 401 on unauth simulate, got ${unauthSim.status}`);

  const count = 50;
  const sockets = [];
  const received = new Array(count).fill(null);
  const start = Date.now();

  await new Promise((resolve, reject) => {
    let done = 0;
    const timer = setTimeout(() => reject(new Error("Timed out waiting for 50-client ball fan-out")), 12000);

    for (let i = 0; i < count; i++) {
      const ws = new WebSocket(`${WS}/ws?matchId=demo&since=0`);
      sockets.push(ws);
      ws.on("message", (raw) => {
        try {
          const msg = JSON.parse(String(raw));
          if (msg.type === "ball" && received[i] === null) {
            received[i] = { seq: msg.seq, dt: Date.now() - start };
            done += 1;
            if (done === count) {
              clearTimeout(timer);
              resolve();
            }
          }
        } catch {}
      });
      ws.on("error", (err) => {
        clearTimeout(timer);
        reject(err);
      });
    }
  });

  const seqs = new Set(received.map((r) => r.seq));
  const maxDt = Math.max(...received.map((r) => r.dt));
  for (const ws of sockets) ws.close();

  console.log("Contract check OK:", {
    clients: count,
    distinctSeqs: seqs.size,
    maxFanoutMs: maxDt,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
