export function Leaderboard({ rows = [] }) {
  return (
    <section
      aria-label="Predictions Leaderboard"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <h3 className="text-sm font-bold text-slate-900">Leaderboard</h3>

      {rows.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">
          No scored predictions yet. Points drop right after an over finishes.
        </p>
      ) : (
        <ol className="mt-3 divide-y divide-slate-100 text-sm">
          {rows.map((row, idx) => (
            <li
              key={row._id || row.userName}
              className="flex items-center justify-between py-2"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-5 text-xs font-bold text-slate-400">#{idx + 1}</span>
                <span className="font-semibold text-slate-900">{row.userName}</span>
              </div>
              <span className="font-extrabold text-emerald-700">
                {row.totalPoints} pts
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}