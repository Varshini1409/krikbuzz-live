export function computeScorecard(balls = []) {
  let runs = 0;
  let wickets = 0;
  let legalBalls = 0;

  for (const b of balls) {
    runs += (b.runsBatter || 0) + (b.extras || 0);
    if (b.isWicket) wickets += 1;
    if (b.isLegal) legalBalls += 1;
  }

  const overs = `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
  const runRate = legalBalls > 0 ? (runs / (legalBalls / 6)).toFixed(2) : "0.00";
  return { runs, wickets, legalBalls, overs, runRate };
}

export function formatBallBadge(ball) {
  if (ball.isWicket) return { label: "W", tone: "bg-red-600 text-white" };
  if (ball.extraType === "wide") return { label: "WD", tone: "bg-amber-100 text-amber-900" };
  if (ball.extraType === "noball") return { label: "NB", tone: "bg-amber-100 text-amber-900" };
  const total = (ball.runsBatter || 0) + (ball.extras || 0);
  if (total === 6) return { label: "6", tone: "bg-emerald-600 text-white" };
  if (total === 4) return { label: "4", tone: "bg-blue-600 text-white" };
  return { label: String(total), tone: "bg-slate-200 text-slate-800" };
}
