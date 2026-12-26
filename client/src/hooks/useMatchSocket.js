import { useEffect, useRef, useState, useCallback } from "react";
import { apiRequest } from "../services/api";
import { createMatchSocket } from "../services/websocket";

export function useMatchSocket(matchId, { onLeaderboardUpdate, onChatMessage, onInningsSummary } = {}) {
  const [balls, setBalls] = useState([]);
  const [status, setStatus] = useState("connecting");
  const [error, setError] = useState("");

  const lastSeqRef = useRef(0);
  const reconnectTimerRef = useRef(null);
  const retryCountRef = useRef(0);
  const mountedRef = useRef(true);

  const callbacksRef = useRef({ onLeaderboardUpdate, onChatMessage, onInningsSummary });
  callbacksRef.current = { onLeaderboardUpdate, onChatMessage, onInningsSummary };

  const cacheKey = `krikbuzz_balls_${matchId}`;

  const mergeBalls = useCallback(
    (incoming) => {
      if (!Array.isArray(incoming) || incoming.length === 0) return;
      setBalls((prev) => {
        const map = new Map(prev.map((b) => [b.seq, b]));
        let maxSeq = lastSeqRef.current;

        for (const ball of incoming) {
          if (typeof ball.seq !== "number") continue;
          const existing = map.get(ball.seq);
          map.set(ball.seq, existing ? { ...existing, ...ball } : ball);
          if (ball.seq > maxSeq) maxSeq = ball.seq;
        }

        lastSeqRef.current = maxSeq;
        const sorted = Array.from(map.values()).sort((a, b) => a.seq - b.seq);
        try {
          localStorage.setItem(cacheKey, JSON.stringify(sorted.slice(-150)));
        } catch {
          // Ignore quota errors
        }
        return sorted;
      });
    },
    [cacheKey]
  );

  useEffect(() => {
    mountedRef.current = true;
    lastSeqRef.current = 0;

    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || "[]");
      if (Array.isArray(cached) && cached.length > 0) {
        setBalls(cached);
        lastSeqRef.current = cached[cached.length - 1].seq || 0;
      }
    } catch {
      // Ignore cache parse failures
    }

    let socket = null;

    const connectWs = () => {
      if (!mountedRef.current) return;
      setStatus(retryCountRef.current > 0 ? "reconnecting" : "connecting");

      socket = createMatchSocket(matchId, lastSeqRef.current);

      socket.onopen = () => {
        if (!mountedRef.current) return;
        retryCountRef.current = 0;
        setStatus("live");
        setError("");
      };

      socket.onmessage = (event) => {
        if (!mountedRef.current) return;
        let msg;
        try {
          msg = JSON.parse(event.data);
        } catch {
          return;
        }

        if (msg.type === "ball" && msg.ball) {
          mergeBalls([{ ...msg.ball, seq: msg.seq ?? msg.ball.seq }]);
        } else if (msg.type === "commentary" && typeof msg.seq === "number") {
          setBalls((prev) =>
            prev.map((b) => (b.seq === msg.seq ? { ...b, commentary: msg.commentary } : b))
          );
        } else if (msg.type === "leaderboard_update") {
          callbacksRef.current.onLeaderboardUpdate?.(msg);
        } else if (msg.type === "chat" && msg.message) {
          callbacksRef.current.onChatMessage?.(msg.message);
        } else if (msg.type === "innings_summary") {
          callbacksRef.current.onInningsSummary?.(msg);
        }
      };

      socket.onclose = () => {
        if (!mountedRef.current) return;
        setStatus("reconnecting");
        const delay = Math.min(8000, 500 * 2 ** retryCountRef.current) + Math.random() * 250;
        retryCountRef.current += 1;
        reconnectTimerRef.current = setTimeout(connectWs, delay);
      };

      socket.onerror = () => {
        if (!mountedRef.current) return;
        setError("Realtime connection interrupted; retrying...");
      };
    };

    (async () => {
      try {
        const data = await apiRequest(`/api/matches/${encodeURIComponent(matchId)}/balls?since=0`);
        if (!mountedRef.current) return;
        mergeBalls(data.balls || []);
      } catch (err) {
        if (!mountedRef.current) return;
        setError(err.message || "Could not load initial ball feed");
      } finally {
        connectWs();
      }
    })();

    return () => {
      mountedRef.current = false;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (socket) socket.close();
    };
  }, [matchId, cacheKey, mergeBalls]);

  return { balls, status, error };
}
