import { useEffect, useState } from "react";
import { FaEye, FaUsers, FaCalendarDay } from "react-icons/fa";
import { fetchVisitStats, subscribeVisitStats } from "../services/analytics";

const formatCount = (num) => {
  if (typeof num !== "number" || Number.isNaN(num)) return "—";
  return num.toLocaleString();
};

const LiveVisitsBadge = ({ variant = "footer" }) => {
  const [stats, setStats] = useState({
    totalVisits: null,
    uniqueVisitors: null,
    todayVisits: null,
    activeVisitors: null,
    source: "pending",
  });

  useEffect(() => {
    const unsubscribe = subscribeVisitStats(setStats);
    const interval = setInterval(() => {
      fetchVisitStats();
    }, 60000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const hasBackendStats = stats.source === "backend" && typeof stats.totalVisits === "number";

  if (variant === "hero") {
    if (!hasBackendStats) return null;

    return (
      <div
        className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-slate-100/90 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-gray-300 shadow-sm"
        aria-label={`Live portfolio visits: ${stats.totalVisits}`}
      >
        <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          {stats.activeVisitors ? `${stats.activeVisitors} Live` : "Live"}
        </span>
        <span className="text-slate-300 dark:text-white/20">•</span>
        <span className="inline-flex items-center gap-1.5">
          <FaEye aria-hidden="true" className="text-blue-500 text-[11px]" />
          <strong className="text-slate-900 dark:text-white">{formatCount(stats.totalVisits)}</strong> visits
        </span>
        {typeof stats.uniqueVisitors === "number" && (
          <>
            <span className="text-slate-300 dark:text-white/20 hidden sm:inline">•</span>
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <FaUsers aria-hidden="true" className="text-purple-500 text-[11px]" />
              <strong className="text-slate-900 dark:text-white">{formatCount(stats.uniqueVisitors)}</strong> visitors
            </span>
          </>
        )}
      </div>
    );
  }

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-3 px-4 py-2 rounded-2xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-xs text-slate-600 dark:text-gray-300 shadow-sm"
      aria-live="polite"
    >
      <span className="inline-flex items-center gap-2 font-bold text-emerald-600 dark:text-emerald-400">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        {hasBackendStats && stats.activeVisitors
          ? `${stats.activeVisitors} Active Now`
          : "Live Portfolio Visits"}
      </span>

      <span className="text-slate-300 dark:text-white/15">|</span>

      {hasBackendStats ? (
        <>
          <span className="inline-flex items-center gap-1.5">
            <FaEye aria-hidden="true" className="text-blue-500" />
            <strong className="text-slate-900 dark:text-white font-bold">
              {formatCount(stats.totalVisits)}
            </strong>
            <span>Total Visits</span>
          </span>

          {typeof stats.uniqueVisitors === "number" && (
            <>
              <span className="text-slate-300 dark:text-white/15">•</span>
              <span className="inline-flex items-center gap-1.5">
                <FaUsers aria-hidden="true" className="text-purple-500" />
                <strong className="text-slate-900 dark:text-white font-bold">
                  {formatCount(stats.uniqueVisitors)}
                </strong>
                <span>Visitors</span>
              </span>
            </>
          )}

          {typeof stats.todayVisits === "number" && (
            <>
              <span className="text-slate-300 dark:text-white/15 hidden sm:inline">•</span>
              <span className="hidden sm:inline-flex items-center gap-1.5">
                <FaCalendarDay aria-hidden="true" className="text-cyan-500" />
                <strong className="text-slate-900 dark:text-white font-bold">
                  {formatCount(stats.todayVisits)}
                </strong>
                <span>Today</span>
              </span>
            </>
          )}
        </>
      ) : (
        <span className="text-slate-500 dark:text-gray-400 font-medium">
          {stats.source === "pending" ? "Syncing live visit counter..." : "Analytics telemetry active"}
        </span>
      )}
    </div>
  );
};

export default LiveVisitsBadge;
