import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { apiRequest } from "../services/api";
import { DEMO_MATCH_ID } from "../utils/constants";
import { useAuth } from "../context/AuthContext";
import { useMatchSocket } from "../hooks/useMatchSocket";
import { Scoreboard } from "../components/Scoreboard";
import { BallFeed } from "../components/BallFeed";
import { PredictionCard } from "../components/PredictionCard";
import { Leaderboard } from "../components/Leaderboard";
import { ChatBox } from "../components/ChatBox";
import { AskMatch } from "../components/AskMatch";
import { ErrorMessage } from "../components/ErrorMessage";

const TABS = ["feed", "predict", "chat", "ask"];

export function MatchPage({ onStatusChange }) {
  const { id } = useParams();
  const matchId = id || DEMO_MATCH_ID;
  const { isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState("feed");
  const [match, setMatch] = useState(null);
  const [leaderboardRows, setLeaderboardRows] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [summaryBanner, setSummaryBanner] = useState(null);
  const [simulating, setSimulating] = useState(false);
  const [actionError, setActionError] = useState("");

  const fetchMatchMeta = useCallback(async () => {
    try {
      const data = await apiRequest("/api/matches");
      const found = (data.matches || []).find((m) => m.matchId === matchId) || null;
      setMatch(found);
    } catch {
      // Non-fatal
    }
  }, [matchId]);

  const fetchLeaderboard = useCallback(async () => {
    try {
      const data = await apiRequest(`/api/matches/${encodeURIComponent(matchId)}/leaderboard`);
      setLeaderboardRows(data.leaderboard || []);
    } catch {
      // Ignore transient error
    }
  }, [matchId]);

  const fetchChatHistory = useCallback(async () => {
    try {
      const data = await apiRequest(`/api/matches/${encodeURIComponent(matchId)}/chat`);
      setChatMessages(data.messages || []);
    } catch {
      // Non-fatal
    }
  }, [matchId]);

  const handleChatMessage = useCallback((msg) => {
    if (!msg) return;
    setChatMessages((prev) => {
      if (msg._id && prev.some((m) => m._id === msg._id)) return prev;
      return [...prev.slice(-99), msg];
    });
  }, []);

  const handleInningsSummary = useCallback((msg) => {
    setSummaryBanner(msg);
  }, []);

  const { balls, status, error: socketError } = useMatchSocket(matchId, {
    onLeaderboardUpdate: fetchLeaderboard,
    onChatMessage: handleChatMessage,
    onInningsSummary: handleInningsSummary,
  });

  useEffect(() => {
    onStatusChange?.(status);
  }, [status, onStatusChange]);

  useEffect(() => {
    fetchMatchMeta();
    fetchLeaderboard();
    fetchChatHistory();
  }, [fetchMatchMeta, fetchLeaderboard, fetchChatHistory]);

  async function handleSimulate() {
    setSimulating(true);
    setActionError("");
    try {
      await apiRequest(`/api/matches/${encodeURIComponent(matchId)}/simulate`, { method: "POST" });
      await fetchMatchMeta();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSimulating(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-4">
      <ErrorMessage message={socketError || actionError} />

      {summaryBanner && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
          <p className="font-bold">Innings {summaryBanner.innings} Summary</p>
          <ul className="mt-1 list-disc pl-5 text-xs">
            {(summaryBanner.highlights || []).map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </div>
      )}

      <Scoreboard
        match={match}
        balls={balls}
        isAdmin={isAdmin}
        onSimulate={handleSimulate}
        simulating={simulating}
      />

      <div role="tablist" aria-label="Match sections" className="grid grid-cols-4 gap-1.5 rounded-xl bg-slate-200/70 p-1">
        {TABS.map((tab) => {
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg py-2 text-xs font-bold uppercase tracking-wide transition ${
                active ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {activeTab === "feed" && <BallFeed balls={balls} />}
      {activeTab === "predict" && (
        <div className="space-y-4">
          <PredictionCard matchId={matchId} match={match} onSubmitted={fetchLeaderboard} />
          <Leaderboard rows={leaderboardRows} />
        </div>
      )}
      {activeTab === "chat" && (
        <ChatBox matchId={matchId} messages={chatMessages} onMessageSent={handleChatMessage} />
      )}
      {activeTab === "ask" && <AskMatch matchId={matchId} />}
    </main>
  );
}