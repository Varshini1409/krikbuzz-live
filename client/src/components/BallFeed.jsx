import { formatBallBadge } from "../utils/formatScore";

export function BallFeed({ balls }) {
  if (!balls.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        Waiting for the first delivery...
      </div>
    );
  }

  const ordered = [...balls].sort((a, b) => b.seq - a.seq);

  return (
    <div className="space-y-2.5" aria-live="polite">
      {ordered.map((ball) => {
        const badge = formatBallBadge(ball);
        return (
          <article
            key={ball.seq}
            className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold ${badge.tone}`}
                >
                  {badge.label}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Over {ball.over + 1}.{ball.ballInOver} • {ball.bowler} to {ball.batter}
                  </p>
                  <p className="text-xs text-slate-500">
                    Seq #{ball.seq} • Innings {ball.innings}
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-2 text-sm text-slate-700">
              {ball.commentary || "Generating commentary..."}
            </p>
          </article>
        );
      })}
    </div>
  );
}