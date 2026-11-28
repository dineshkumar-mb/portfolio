import { useState, useEffect, useCallback, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  FaLock,
  FaSyncAlt,
  FaSignOutAlt,
  FaEye,
  FaUsers,
  FaClock,
  FaChartBar,
  FaGlobe,
  FaDesktop,
  FaMousePointer,
  FaArrowLeft,
  FaFire,
  FaUserCheck,
  FaScroll,
} from "react-icons/fa";
import { fetchEngagementDashboard } from "../services/analytics";

const ADMIN_SESSION_KEY = "portfolio_admin_analytics_key";

const SECTION_LABELS = {
  home: "Hero / Home",
  "what-i-build": "What I Build",
  about: "About Me",
  experience: "Experience",
  blog: "Engineering Journal",
  skills: "Technical Skills",
  projects: "Featured Projects",
  certifications: "Certifications",
  github: "GitHub Activity",
  lighthouse: "Lighthouse Metrics",
  contact: "Contact & Inquiry",
};

const formatDuration = (seconds) => {
  if (!seconds || Number.isNaN(seconds)) return "0s";
  const rounded = Math.round(seconds);
  if (rounded < 60) return `${rounded}s`;
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${mins}m ${secs}s`;
};

const sortEntries = (obj = {}) =>
  Object.entries(obj).sort(([, a], [, b]) => b - a);

const StatCard = ({ icon, label, value, subtext, accentClass }) => (
  <div className="bg-white/80 dark:bg-paper-900/50 backdrop-blur-xl border border-paper-200/80 dark:border-white/10 rounded-2xl p-5 shadow-sm">
    <div className="flex items-center justify-between mb-2">
      <span className="text-xs font-bold uppercase tracking-wider text-paper-500 dark:text-paper-400">
        {label}
      </span>
      <span className={`text-base ${accentClass}`}>{icon}</span>
    </div>
    <div className="text-2xl sm:text-3xl font-black text-paper-900 dark:text-white">
      {value}
    </div>
    {subtext && (
      <p className="text-[11px] text-paper-500 dark:text-paper-400 mt-1">{subtext}</p>
    )}
  </div>
);

const BreakdownCard = ({ title, icon, dataObj, emptyLabel = "No data yet" }) => {
  const entries = sortEntries(dataObj);
  const maxVal = entries.length ? entries[0][1] : 1;

  return (
    <div className="bg-white/80 dark:bg-paper-900/50 backdrop-blur-xl border border-paper-200/80 dark:border-white/10 rounded-3xl p-6 shadow-sm">
      <h3 className="text-base font-bold text-paper-900 dark:text-white flex items-center gap-2 mb-4">
        {icon}
        <span>{title}</span>
      </h3>

      {entries.length === 0 ? (
        <p className="text-xs text-paper-500 dark:text-paper-400">{emptyLabel}</p>
      ) : (
        <div className="space-y-3">
          {entries.slice(0, 8).map(([key, count]) => {
            const pct = Math.max(4, Math.round((count / maxVal) * 100));
            return (
              <div key={key}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-paper-700 dark:text-paper-200 truncate max-w-[70%]">
                    {key}
                  </span>
                  <span className="font-bold text-paper-900 dark:text-white">
                    {typeof count === "number" ? count.toLocaleString() : count}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-paper-100 dark:bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-pine-500 to-clay-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const AdminAnalytics = () => {
  const [adminKey, setAdminKey] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) || "";
    } catch {
      return "";
    }
  });
  const [keyInput, setKeyInput] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [activeFeedTab, setActiveFeedTab] = useState("visits");

  const loadAnalytics = useCallback(async (keyToUse) => {
    if (!keyToUse) return;
    setLoading(true);
    setError("");
    try {
      const payload = await fetchEngagementDashboard(keyToUse);
      setData(payload);
      setAdminKey(keyToUse);
      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, keyToUse);
      } catch {
        // ignore storage restrictions
      }
    } catch (err) {
      setError(err.message || "Failed to authenticate admin analytics key.");
      if (err.status === 401) {
        setAdminKey("");
        setData(null);
        try {
          sessionStorage.removeItem(ADMIN_SESSION_KEY);
        } catch {
          // ignore
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (adminKey && !data) {
      loadAnalytics(adminKey);
    }
  }, [adminKey, data, loadAnalytics]);

  useEffect(() => {
    if (!adminKey || !autoRefresh) return;
    const timer = setInterval(() => {
      loadAnalytics(adminKey);
    }, 30000);
    return () => clearInterval(timer);
  }, [adminKey, autoRefresh, loadAnalytics]);

  const handleUnlock = (e) => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setError("Please enter your ANALYTICS_ADMIN_KEY.");
      return;
    }
    loadAnalytics(trimmed);
  };

  const handleSignOut = () => {
    setAdminKey("");
    setKeyInput("");
    setData(null);
    setError("");
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const sectionMetrics = useMemo(() => {
    if (!data) return [];
    const ids = new Set([
      ...Object.keys(SECTION_LABELS),
      ...Object.keys(data.sectionViews || {}),
      ...Object.keys(data.sectionDwellTotalSec || {}),
    ]);

    return Array.from(ids)
      .map((id) => {
        const views = data.sectionViews?.[id] || 0;
        const totalDwell = Number((data.sectionDwellTotalSec?.[id] || 0).toFixed(1));
        const avgDwell = views > 0 ? Number((totalDwell / views).toFixed(1)) : 0;
        return {
          id,
          label: SECTION_LABELS[id] || id,
          views,
          totalDwell,
          avgDwell,
        };
      })
      .sort((a, b) => b.totalDwell - a.totalDwell || b.views - a.views);
  }, [data]);

  const maxSectionDwell = useMemo(() => {
    if (!sectionMetrics.length) return 1;
    return Math.max(1, ...sectionMetrics.map((s) => s.totalDwell));
  }, [sectionMetrics]);

  return (
    <div className="min-h-screen pt-28 pb-20 bg-paper-50 dark:bg-[#191a16] text-paper-800 dark:text-white">
      <Helmet>
        <title>Admin Engagement Insights | Private</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="container mx-auto px-6 lg:px-16 max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-paper-500 dark:text-paper-400 hover:text-pine-600 dark:hover:text-pine-400 mb-2"
            >
              <FaArrowLeft /> Back to Portfolio
            </Link>
            <h1 className="text-3xl md:text-4xl font-black bg-gradient-to-r from-paper-900 via-pine-600 to-clay-600 dark:from-white dark:via-pine-400 dark:to-clay-400 text-transparent bg-clip-text">
              Screen Engagement & Visitor Insights
            </h1>
            <p className="text-xs sm:text-sm text-paper-500 dark:text-paper-400 mt-1">
              Private admin view protected by your backend `ANALYTICS_ADMIN_KEY`.
            </p>
          </div>

          {data && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setAutoRefresh((prev) => !prev)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                  autoRefresh
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                    : "bg-white/70 dark:bg-white/5 text-paper-600 dark:text-paper-300 border-paper-200 dark:border-white/10"
                }`}
              >
                Auto-refresh (30s): {autoRefresh ? "ON" : "OFF"}
              </button>

              <button
                type="button"
                onClick={() => loadAnalytics(adminKey)}
                disabled={loading}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-pine-600 hover:bg-pine-700 text-white flex items-center gap-2 transition disabled:opacity-60"
              >
                <FaSyncAlt className={loading ? "animate-spin" : ""} />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-paper-200 dark:bg-white/10 hover:bg-paper-300 dark:hover:bg-white/20 text-paper-800 dark:text-white flex items-center gap-2 transition"
              >
                <FaSignOutAlt />
                <span>Lock</span>
              </button>
            </div>
          )}
        </div>

        {!data ? (
          <div className="max-w-md mx-auto mt-16 bg-white/80 dark:bg-paper-900/60 backdrop-blur-xl border border-paper-200/80 dark:border-white/10 rounded-3xl p-8 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-pine-500/10 text-pine-600 dark:text-pine-400 flex items-center justify-center text-xl mb-5 mx-auto">
              <FaLock />
            </div>
            <h2 className="text-xl font-black text-center mb-2">Admin Access Required</h2>
            <p className="text-xs text-paper-500 dark:text-paper-400 text-center mb-6 leading-relaxed">
              Enter the <code className="px-1.5 py-0.5 rounded bg-paper-100 dark:bg-white/10">ANALYTICS_ADMIN_KEY</code> configured in your backend environment to view private engagement metrics.
            </p>

            <form onSubmit={handleUnlock} className="space-y-4">
              <input
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="Enter admin analytics key..."
                autoComplete="current-password"
                className="w-full px-4 py-3 rounded-xl bg-paper-50 dark:bg-white/[0.04] border border-paper-200 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-pine-500"
              />

              {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium text-center">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-pine-600 to-clay-600 hover:from-pine-700 hover:to-clay-700 text-white font-bold text-sm shadow-lg transition disabled:opacity-60"
              >
                {loading ? "Verifying..." : "Unlock Engagement Dashboard"}
              </button>
            </form>

            <div className="mt-6 p-4 rounded-2xl bg-paper-100/80 dark:bg-white/[0.03] border border-paper-200/80 dark:border-white/10 text-[11px] text-paper-600 dark:text-paper-300 space-y-2 leading-relaxed">
              <p className="font-bold text-paper-800 dark:text-white uppercase tracking-wider text-[10px]">
                Where to find or set this key
              </p>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>
                  <strong>Production (Render):</strong> Render Dashboard → Backend Service → <strong>Environment</strong> → <code className="px-1 py-0.5 rounded bg-paper-200/80 dark:bg-white/10">ANALYTICS_ADMIN_KEY</code>
                </li>
                <li>
                  <strong>Local Dev:</strong> <code className="px-1 py-0.5 rounded bg-paper-200/80 dark:bg-white/10">D:\portfolio-Backend\.env</code> → <code className="px-1 py-0.5 rounded bg-paper-200/80 dark:bg-white/10">ANALYTICS_ADMIN_KEY</code>
                </li>
                <li>
                  <strong>Browser Session Storage:</strong> After unlocking, saved in this tab as <code className="px-1 py-0.5 rounded bg-paper-200/80 dark:bg-white/10">sessionStorage["{ADMIN_SESSION_KEY}"]</code> (DevTools → Application → Session Storage). Cleared on <strong>Lock</strong> or tab close.
                </li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Top KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatCard
                icon={<FaEye />}
                label="Total Visits"
                value={(data.totalVisits || 0).toLocaleString()}
                subtext={`${data.todayVisits || 0} today`}
                accentClass="text-pine-500"
              />
              <StatCard
                icon={<FaUsers />}
                label="Unique Visitors"
                value={(data.uniqueVisitors || 0).toLocaleString()}
                subtext={`${data.returningVisits || 0} returning`}
                accentClass="text-clay-500"
              />
              <StatCard
                icon={<FaFire />}
                label="Active Now"
                value={(data.activeVisitors || 0).toLocaleString()}
                subtext="Last 5 minutes"
                accentClass="text-emerald-500"
              />
              <StatCard
                icon={<FaClock />}
                label="Avg Active Time"
                value={formatDuration(data.avgActiveTimeSeconds || 0)}
                subtext="Visible tab time"
                accentClass="text-pine-500"
              />
              <StatCard
                icon={<FaScroll />}
                label="Avg Scroll Depth"
                value={`${data.avgMaxScrollDepth || 0}%`}
                subtext="Page completion"
                accentClass="text-amber-500"
              />
              <StatCard
                icon={<FaUserCheck />}
                label="Total Events"
                value={Object.values(data.eventCounts || {})
                  .reduce((a, b) => a + b, 0)
                  .toLocaleString()}
                subtext="Tracked actions"
                accentClass="text-rose-500"
              />
            </div>

            {/* Section Attention & Screen Dwell Metrics */}
            <div className="bg-white/80 dark:bg-paper-900/50 backdrop-blur-xl border border-paper-200/80 dark:border-white/10 rounded-3xl p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                <div>
                  <h2 className="text-lg font-black text-paper-900 dark:text-white flex items-center gap-2">
                    <FaChartBar className="text-pine-500" />
                    Section Attention & Screen Dwell Time
                  </h2>
                  <p className="text-xs text-paper-500 dark:text-paper-400">
                    Measures which portfolio sections visitors actually view and how long they actively read each one.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-paper-200 dark:border-white/10 text-paper-500 dark:text-paper-400 text-[11px] uppercase tracking-wider">
                      <th className="py-2.5 pr-4">Section</th>
                      <th className="py-2.5 px-3 text-right">Views</th>
                      <th className="py-2.5 px-3 text-right">Total Dwell</th>
                      <th className="py-2.5 px-3 text-right">Avg Dwell / View</th>
                      <th className="py-2.5 pl-4 w-48 hidden sm:table-cell">Attention Share</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-200/60 dark:divide-white/5">
                    {sectionMetrics.map((sec) => {
                      const pct = sec.totalDwell
                        ? Math.max(4, Math.round((sec.totalDwell / maxSectionDwell) * 100))
                        : 0;
                      return (
                        <tr key={sec.id}>
                          <td className="py-3 pr-4 font-bold text-paper-800 dark:text-white">
                            {sec.label}
                            <span className="ml-2 text-[10px] font-mono text-paper-400">
                              #{sec.id}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-semibold">{sec.views}</td>
                          <td className="py-3 px-3 text-right font-semibold text-pine-600 dark:text-pine-400">
                            {formatDuration(sec.totalDwell)}
                          </td>
                          <td className="py-3 px-3 text-right font-semibold">
                            {formatDuration(sec.avgDwell)}
                          </td>
                          <td className="py-3 pl-4 hidden sm:table-cell">
                            <div className="w-full h-2.5 rounded-full bg-paper-100 dark:bg-white/5 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-pine-500 to-pine-600"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Events, Routes, Referrers, Tech Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <BreakdownCard
                title="High-Intent Actions & Events"
                icon={<FaMousePointer className="text-clay-500" />}
                dataObj={data.eventCounts}
              />
              <BreakdownCard
                title="Pages & Routes Viewed"
                icon={<FaEye className="text-pine-500" />}
                dataObj={data.pathCounts}
              />
              <BreakdownCard
                title="Traffic Referrers"
                icon={<FaGlobe className="text-emerald-500" />}
                dataObj={data.referrerCounts}
              />
              <BreakdownCard
                title="Devices"
                icon={<FaDesktop className="text-pine-500" />}
                dataObj={data.deviceCounts}
              />
              <BreakdownCard
                title="Browsers & OS"
                icon={<FaDesktop className="text-amber-500" />}
                dataObj={{
                  ...Object.fromEntries(
                    Object.entries(data.browserCounts || {}).map(([k, v]) => [`Browser: ${k}`, v])
                  ),
                  ...Object.fromEntries(
                    Object.entries(data.osCounts || {}).map(([k, v]) => [`OS: ${k}`, v])
                  ),
                }}
              />
              <BreakdownCard
                title="Countries / Timezones & UTM"
                icon={<FaGlobe className="text-rose-500" />}
                dataObj={{
                  ...(data.countryCounts || {}),
                  ...Object.fromEntries(
                    Object.entries(data.utmSourceCounts || {}).map(([k, v]) => [`UTM: ${k}`, v])
                  ),
                }}
              />
            </div>

            {/* Live Activity & Recent Visits Feed */}
            <div className="bg-white/80 dark:bg-paper-900/50 backdrop-blur-xl border border-paper-200/80 dark:border-white/10 rounded-3xl p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <h2 className="text-lg font-black text-paper-900 dark:text-white">
                  Recent Visitor & Activity Log
                </h2>

                <div className="flex items-center gap-2 bg-paper-100 dark:bg-white/5 p-1 rounded-xl border border-paper-200 dark:border-white/10 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveFeedTab("visits")}
                    className={`px-3 py-1.5 rounded-lg font-bold transition ${
                      activeFeedTab === "visits"
                        ? "bg-pine-600 text-white"
                        : "text-paper-600 dark:text-paper-300"
                    }`}
                  >
                    Recent Visits ({data.recentVisits?.length || 0})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFeedTab("activities")}
                    className={`px-3 py-1.5 rounded-lg font-bold transition ${
                      activeFeedTab === "activities"
                        ? "bg-pine-600 text-white"
                        : "text-paper-600 dark:text-paper-300"
                    }`}
                  >
                    Recent Activity ({data.recentActivities?.length || 0})
                  </button>
                </div>
              </div>

              {activeFeedTab === "visits" ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-paper-200 dark:border-white/10 text-paper-500 dark:text-paper-400 uppercase text-[10px]">
                        <th className="py-2 pr-3">Time</th>
                        <th className="py-2 px-3">Path</th>
                        <th className="py-2 px-3">Device / Browser</th>
                        <th className="py-2 px-3">Source</th>
                        <th className="py-2 px-3">Location</th>
                        <th className="py-2 pl-3">Visitor</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-paper-200/60 dark:divide-white/5">
                      {(data.recentVisits || []).slice(0, 25).map((visit, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 pr-3 whitespace-nowrap text-paper-500 dark:text-paper-400">
                            {new Date(visit.timestamp).toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-pine-600 dark:text-pine-400">
                            {visit.path}
                          </td>
                          <td className="py-2.5 px-3">
                            {visit.deviceType} • {visit.browser} ({visit.os})
                          </td>
                          <td className="py-2.5 px-3">
                            {visit.utmSource ? `utm:${visit.utmSource}` : visit.referrerDomain}
                          </td>
                          <td className="py-2.5 px-3">{visit.country || visit.timezone}</td>
                          <td className="py-2.5 pl-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                visit.isReturning
                                  ? "bg-clay-500/15 text-clay-600 dark:text-clay-300"
                                  : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                              }`}
                            >
                              {visit.isReturning ? "Returning" : "New"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {(data.recentActivities || []).slice(0, 40).map((act, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-paper-50 dark:bg-white/[0.03] border border-paper-200/70 dark:border-white/5 text-xs"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-pine-500/10 text-pine-600 dark:text-pine-400 font-bold">
                          {act.event}
                        </span>
                        <span className="font-mono text-paper-500 dark:text-paper-400">
                          {act.path}
                        </span>
                        {act.properties && Object.keys(act.properties).length > 0 && (
                          <span className="text-[11px] text-paper-600 dark:text-paper-300 truncate max-w-md">
                            {JSON.stringify(act.properties)}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-paper-400 whitespace-nowrap">
                        {new Date(act.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAnalytics;
