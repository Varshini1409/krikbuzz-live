import { useState } from "react";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

export function ChatBox({ matchId, messages, onMessageSent }) {
  const { isAuthenticated } = useAuth();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState(null);

  async function handleSend(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setSending(true);
    setNotice(null);
    try {
      const data = await apiRequest(`/api/matches/${encodeURIComponent(matchId)}/chat`, {
        method: "POST",
        body: JSON.stringify({ text: trimmed }),
      });
      if (data.message) {
        onMessageSent?.(data.message);
      }
      setText("");
    } catch (err) {
      const label =
        err.status === 429
          ? "Slow down (429): max 5 messages per 10 seconds."
          : err.status === 422
          ? `Blocked by AI moderation (422): ${err.data?.reason || err.message}`
          : err.message;
      setNotice({ status: err.status, text: label });
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="max-h-80 space-y-2 overflow-y-auto pr-1" aria-live="polite">
        {messages.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No chat messages yet. Start the conversation!
          </p>
        ) : (
          messages.map((m, i) => (
            <div key={m._id || `${m.userName}-${i}`} className="rounded-xl bg-slate-50 px-3 py-2">
              <span className="text-xs font-bold text-slate-900">{m.userName}: </span>
              <span className="text-sm text-slate-700">{m.text}</span>
            </div>
          ))
        )}
      </div>

      {notice && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900"
        >
          {notice.text}
        </div>
      )}

      <form onSubmit={handleSend} className="flex gap-2">
        <label htmlFor="chat-input" className="sr-only">
          Send a chat message
        </label>
        <input
          id="chat-input"
          type="text"
          maxLength={500}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={!isAuthenticated || sending}
          placeholder={isAuthenticated ? "Cheer for your team..." : "Log in to chat"}
          className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none disabled:bg-slate-100"
        />
        <button
          type="submit"
          disabled={!isAuthenticated || sending || !text.trim()}
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {sending ? "..." : "Send"}
        </button>
      </form>
    </section>
  );
}