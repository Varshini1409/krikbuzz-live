import { computeScorecard } from "../utils/formatScore";

export function Scoreboard({ match, balls, isAdmin, onSimulate, simulating }) {
  const latestBall = balls[balls.length - 1];
  const currentInnings = latestBall?.innings || match?.currentInnings || 1;
  const inningsBalls = balls.filter((b) => b.innings === currentInnings);
  const sc = computeScorecard(inningsBalls);

  return (
    <section aria-label="Live Scoreboard" className="rounded-2xl bg-slate-900 p-4 text-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            {match?.title || "Live Match"} • Innings {currentInnings}
          </p>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="text-3xl font-black tabular-nums" aria-live="polite">
              {sc.runs}/{sc.wickets}
            </span>
            <span className="text-sm text-slate-300 tabular-nums">({sc.overs} ov)</span>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs text-slate-400">Run Rate</p>
          <p className="text-lg font-bold text-emerald-300 tabular-nums">{sc.runRate}</p>
          {isAdmin && (
            <button
              type="button"
              onClick={onSimulate}
              disabled={simulating}
              className="mt-2 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
            >
              {simulating ? "Simulating..." : "+ Simulate Ball"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
