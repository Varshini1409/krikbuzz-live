import { Link } from "react-router-dom";

export function MatchCard({ match }) {
  const sc = match.scorecard || { runs: 0, wickets: 0, overs: "0.0", runRate: 0 };
  return (
    <Link
      to={`/matches/${match.matchId}`}
      className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-500"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          {match.status} • Inn {match.currentInnings}
        </span>
        <span className="text-xs font-medium text-slate-500 tabular-nums">CRR {sc.runRate}</span>
      </div>
      <h2 className="mt-1.5 text-base font-bold text-slate-900">
        {match.title || `${match.teamA} vs ${match.teamB}`}
      </h2>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-slate-700">
          {match.teamA} vs {match.teamB}
        </span>
        <span className="text-xl font-extrabold text-slate-900 tabular-nums">
          {sc.runs}/{sc.wickets}{" "}
          <span className="text-sm font-medium text-slate-500">({sc.overs} ov)</span>
        </span>
      </div>
    </Link>
  );
}
