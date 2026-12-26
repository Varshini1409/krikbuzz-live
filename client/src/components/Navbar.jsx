import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const STATUS_STYLES = {
  live: "bg-emerald-100 text-emerald-800 border-emerald-200",
  reconnecting: "bg-amber-100 text-amber-800 border-amber-200",
  connecting: "bg-slate-100 text-slate-700 border-slate-200",
  error: "bg-red-100 text-red-800 border-red-200",
};

export function Navbar({ socketStatus }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-lg font-extrabold tracking-tight text-slate-900">
            Krikbuzz<span className="text-emerald-600">Live</span>
          </Link>
          {socketStatus && (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${
                STATUS_STYLES[socketStatus] || STATUS_STYLES.connecting
              }`}
              aria-live="polite"
            >
              {socketStatus}
            </span>
          )}
        </div>

        <nav className="flex items-center gap-2 text-sm">
          {isAuthenticated ? (
            <>
              <span className="hidden text-slate-600 sm:inline">
                {user?.name} ({user?.role})
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}