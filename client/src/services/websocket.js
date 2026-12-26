import { WS_URL } from "../utils/constants";

export function createMatchSocket(matchId, since = 0) {
  const base = WS_URL.replace(/\/$/, "");
  const safeSince = Number.isFinite(Number(since)) ? Math.max(0, Number(since)) : 0;
  return new WebSocket(`${base}/ws?matchId=${encodeURIComponent(matchId)}&since=${safeSince}`);
}
