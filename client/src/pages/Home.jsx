import { useEffect, useState, useCallback } from "react";
import { apiRequest } from "../services/api";
import { MatchCard } from "../components/MatchCard";
import { Loading } from "../components/Loading";
import { ErrorMessage } from "../components/ErrorMessage";

export function Home() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest("/api/matches");
      setMatches(data.matches || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-slate-900">Live Matches</h1>
        <button
          type="button"
          onClick={loadMatches}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {loading && <Loading label="Loading matches..." />}
      <ErrorMessage message={error} onRetry={loadMatches} />

      {!loading && !error && matches.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No matches found. Run <code className="font-mono">node src/scripts/seedAdmin.js</code> in{" "}
          <code className="font-mono">server/</code>.
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {matches.map((m) => (
          <MatchCard key={m.matchId} match={m} />
        ))}
      </div>
    </main>
  );
}