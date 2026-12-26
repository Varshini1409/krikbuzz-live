import { useState } from "react";
import { apiRequest } from "../services/api";
import { PREDICTION_BUCKETS } from "../utils/constants";
import { useAuth } from "../context/AuthContext";

export function PredictionCard({ matchId, match, onSubmitted }) {
  const { isAuthenticated } = useAuth();
  const [selectedBucket, setSelectedBucket] = useState("6-10");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: "ok" | "err", text: string }

  const innings = match?.currentInnings || 1;
  const nextOver = (match?.completedOvers || 0) + 1;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!isAuthenticated) {
      setFeedback({ type: "err", text: "Please log in to submit a prediction." });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      await apiRequest(`/api/matches/${encodeURIComponent(matchId)}/predictions`, {
        method: "POST",
        body: JSON.stringify({
          innings,
          over: nextOver,
          bucket: selectedBucket,
        }),
      });
      setFeedback({
        type: "ok",
        text: `Prediction locked for Innings ${innings}, Over ${nextOver} (${selectedBucket}).`,
      });
      onSubmitted?.();
    } catch (err) {
      setFeedback({ type: "err", text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900">
          Predict Over {nextOver} Runs (Innings {innings})
        </h3>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          10 pts exact • 3 pts adjacent
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {PREDICTION_BUCKETS.map((bucket) => {
          const active = selectedBucket === bucket;
          return (
            <button
              key={bucket}
              type="button"
              onClick={() => setSelectedBucket(bucket)}
              aria-pressed={active}
              className={`rounded-xl border py-2.5 text-sm font-bold transition ${
                active
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
              }`}
            >
              {bucket}
            </button>
          );
        })}
      </div>

      <button
        type="submit"
        disabled={submitting || !isAuthenticated}
        className="mt-3 w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {!isAuthenticated
          ? "Log in to Predict"
          : submitting
          ? "Submitting..."
          : "Lock Prediction"}
      </button>

      {feedback && (
        <p
          role="status"
          className={`mt-2.5 text-xs font-medium ${
            feedback.type === "ok" ? "text-emerald-700" : "text-red-700"
          }`}
        >
          {feedback.text}
        </p>
      )}
    </form>
  );
}