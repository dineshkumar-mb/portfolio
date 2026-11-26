import posthog from "posthog-js";

const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || "https://portfolio-backend-n0zk.onrender.com";
const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY || "";
const POSTHOG_HOST =
  import.meta.env.VITE_POSTHOG_HOST || "https://us.i.posthog.com";

const VISITOR_ID_KEY = "portfolio_visitor_id";
const RETURNING_FLAG_KEY = "portfolio_returning_visitor";
const SESSION_ID_KEY = "portfolio_session_id";
const VISIT_RECORDED_KEY = "portfolio_visit_recorded";

let isInitialized = false;
let posthogReady = false;
let sessionStartTime = Date.now();
let currentRoutePath = "";
let currentRouteEnteredAt = Date.now();
let maxScrollDepth = 0;
let activeEngagementMs = 0;
let lastActiveTick = Date.now();
let isPageVisible = typeof document !== "undefined" ? document.visibilityState === "visible" : true;
let summaryFlushed = false;

const viewedSections = new Set();
const sectionDwellMs = new Map();
const visitStatsSubscribers = new Set();

let cachedVisitStats = {
  totalVisits: null,
  uniqueVisitors: null,
  todayVisits: null,
  activeVisitors: null,
  source: "pending", // "backend" | "unavailable" | "pending"
  lastUpdated: null,
};

const safeStorage = {
  get(storage, key) {
    try {
      return storage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  },
  set(storage, key, value) {
    try {
      storage?.setItem(key, value);
    } catch {
      // Ignore storage quota or private browsing errors
    }
  },
};

const generateId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

export const getVisitorIdentity = () => {
  if (typeof window === "undefined") {
    return { visitorId: "ssr", sessionId: "ssr", isReturning: false };
  }

  let visitorId = safeStorage.get(window.localStorage, VISITOR_ID_KEY);
  const hasReturnedBefore = safeStorage.get(window.localStorage, RETURNING_FLAG_KEY) === "1";

  if (!visitorId) {
    visitorId = generateId();
    safeStorage.set(window.localStorage, VISITOR_ID_KEY, visitorId);
  }

  let sessionId = safeStorage.get(window.sessionStorage, SESSION_ID_KEY);
  if (!sessionId) {
    sessionId = generateId();
    safeStorage.set(window.sessionStorage, SESSION_ID_KEY, sessionId);
  }

  if (!hasReturnedBefore) {
    safeStorage.set(window.localStorage, RETURNING_FLAG_KEY, "1");
  }

  return {
    visitorId,
    sessionId,
    isReturning: hasReturnedBefore,
  };
};

const detectBrowser = (ua) => {
  if (/Edg\//i.test(ua)) return "Edge";
  if (/OPR\//i.test(ua) || /Opera/i.test(ua)) return "Opera";
  if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) return "Chrome";
  if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) return "Safari";
  if (/Firefox\//i.test(ua)) return "Firefox";
  return "Other";
};

const detectOS = (ua) => {
  if (/Windows NT/i.test(ua)) return "Windows";
  if (/Android/i.test(ua)) return "Android";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
  if (/Mac OS X/i.test(ua)) return "macOS";
  if (/Linux/i.test(ua)) return "Linux";
  return "Other";
};

const detectDeviceType = (ua, width) => {
  if (/Mobi|Android.*Mobile|iPhone|iPod/i.test(ua) || width < 640) return "mobile";
  if (/iPad|Tablet/i.test(ua) || (width >= 640 && width < 1024)) return "tablet";
  return "desktop";
};

const parseUtmParams = (search) => {
  const params = new URLSearchParams(search || "");
  const utm = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach((key) => {
    const val = params.get(key);
    if (val) utm[key] = val;
  });
  return utm;
};

const getReferrerDomain = (referrer) => {
  if (!referrer) return "direct";
  try {
    return new URL(referrer).hostname || "direct";
  } catch {
    return "unknown";
  }
};

export const getVisitorMetadata = () => {
  if (typeof window === "undefined") return {};

  const ua = navigator.userAgent || "";
  const width = window.innerWidth || 0;
  const height = window.innerHeight || 0;
  const referrer = document.referrer || "";
  const utm = parseUtmParams(window.location.search);

  let timezone = "UTC";
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    // fallback to UTC
  }

  return {
    deviceType: detectDeviceType(ua, width),
    browser: detectBrowser(ua),
    os: detectOS(ua),
    screenResolution: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
    viewport: `${width}x${height}`,
    language: navigator.language || "en",
    timezone,
    referrer: referrer || "direct",
    referrerDomain: getReferrerDomain(referrer),
    landingPath: `${window.location.pathname}${window.location.hash}`,
    theme: safeStorage.get(window.localStorage, "theme") || "dark",
    ...utm,
  };
};

const notifyStatsSubscribers = () => {
  visitStatsSubscribers.forEach((cb) => {
    try {
      cb({ ...cachedVisitStats });
    } catch {
      // Ignore subscriber errors
    }
  });
};

export const subscribeVisitStats = (callback) => {
  visitStatsSubscribers.add(callback);
  callback({ ...cachedVisitStats });
  return () => visitStatsSubscribers.delete(callback);
};

const postJson = async (endpoint, body, { useBeacon = false } = {}) => {
  const url = `${BACKEND_URL}${endpoint}`;
  const payload = JSON.stringify(body);

  if (useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    try {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon(url, blob)) {
        return { ok: true };
      }
    } catch {
      // Fall through to fetch
    }
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: useBeacon,
    });
    if (!res.ok) return null;
    return await res.json().catch(() => ({ ok: true }));
  } catch {
    return null;
  }
};

export const fetchVisitStats = async () => {
  try {
    const res = await fetch(`${BACKEND_URL}/api/analytics/visits`);
    if (!res.ok) {
      cachedVisitStats = { ...cachedVisitStats, source: "unavailable" };
      notifyStatsSubscribers();
      return cachedVisitStats;
    }
    const data = await res.json();
    if (typeof data?.totalVisits === "number") {
      cachedVisitStats = {
        totalVisits: data.totalVisits,
        uniqueVisitors: data.uniqueVisitors ?? data.totalVisits,
        todayVisits: data.todayVisits ?? null,
        activeVisitors: data.activeVisitors ?? 1,
        source: "backend",
        lastUpdated: new Date().toISOString(),
      };
      notifyStatsSubscribers();
    }
  } catch {
    cachedVisitStats = { ...cachedVisitStats, source: "unavailable" };
    notifyStatsSubscribers();
  }
  return cachedVisitStats;
};

const isAdminRoute = () =>
  typeof window !== "undefined" && window.location.pathname.startsWith("/admin");

export const fetchEngagementDashboard = async (adminKey) => {
  const res = await fetch(`${BACKEND_URL}/api/analytics/engagement`, {
    method: "GET",
    headers: {
      "x-analytics-key": adminKey,
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
};

export const recordPortfolioVisit = async (path = "/") => {
  if (isAdminRoute()) return;
  const { visitorId, sessionId, isReturning } = getVisitorIdentity();
  const metadata = getVisitorMetadata();
  const alreadyRecorded = safeStorage.get(window.sessionStorage, VISIT_RECORDED_KEY) === "1";

  const data = await postJson("/api/analytics/visit", {
    visitorId,
    sessionId,
    isReturning,
    isNewSession: !alreadyRecorded,
    path,
    metadata,
    timestamp: new Date().toISOString(),
  });

  if (!alreadyRecorded) {
    safeStorage.set(window.sessionStorage, VISIT_RECORDED_KEY, "1");
    trackEvent("portfolio_visit_started", {
      is_returning_visitor: isReturning,
      landing_path: path,
      ...metadata,
    });
  }

  if (data && typeof data.totalVisits === "number") {
    cachedVisitStats = {
      totalVisits: data.totalVisits,
      uniqueVisitors: data.uniqueVisitors ?? data.totalVisits,
      todayVisits: data.todayVisits ?? null,
      activeVisitors: data.activeVisitors ?? 1,
      source: "backend",
      lastUpdated: new Date().toISOString(),
    };
    notifyStatsSubscribers();
  } else {
    await fetchVisitStats();
  }
};

const syncActiveClock = () => {
  const now = Date.now();
  if (isPageVisible) {
    activeEngagementMs += Math.max(0, now - lastActiveTick);
  }
  lastActiveTick = now;
};

export const updateMaxScrollDepth = (percent) => {
  if (percent > maxScrollDepth) {
    maxScrollDepth = Math.min(100, Math.round(percent));
  }
};

export const addSectionDwellTime = (sectionId, elapsedMs) => {
  if (!sectionId || elapsedMs <= 0) return;
  sectionDwellMs.set(sectionId, (sectionDwellMs.get(sectionId) || 0) + elapsedMs);
};

export const getSessionEngagementSnapshot = () => {
  syncActiveClock();
  const sectionDwellSeconds = {};
  sectionDwellMs.forEach((ms, id) => {
    sectionDwellSeconds[id] = Number((ms / 1000).toFixed(1));
  });

  return {
    activeTimeSeconds: Number((activeEngagementMs / 1000).toFixed(1)),
    totalSessionSeconds: Number(((Date.now() - sessionStartTime) / 1000).toFixed(1)),
    maxScrollDepth,
    sectionsViewed: Array.from(viewedSections),
    sectionsViewedCount: viewedSections.size,
    sectionDwellSeconds,
  };
};

export const flushEngagementSummary = (reason = "pagehide") => {
  if (isAdminRoute()) return;
  if (summaryFlushed && reason === "pagehide") return;
  if (reason === "pagehide") summaryFlushed = true;

  const { visitorId, sessionId } = getVisitorIdentity();
  const snapshot = getSessionEngagementSnapshot();

  if (posthogReady) {
    posthog.capture("portfolio_screen_engagement", {
      reason,
      current_path: currentRoutePath || window.location.pathname,
      ...snapshot,
    });
  }

  postJson(
    "/api/analytics/activity",
    {
      visitorId,
      sessionId,
      event: "portfolio_screen_engagement",
      path: currentRoutePath || window.location.pathname,
      properties: { reason, ...snapshot },
      timestamp: new Date().toISOString(),
    },
    { useBeacon: true }
  );
};

export const initAnalytics = () => {
  if (isInitialized || typeof window === "undefined") return;
  isInitialized = true;
  sessionStartTime = Date.now();
  lastActiveTick = Date.now();

  const { visitorId, sessionId, isReturning } = getVisitorIdentity();
  const metadata = getVisitorMetadata();

  if (POSTHOG_KEY) {
    posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      capture_pageview: false, // Handled manually via React Router listener
      capture_pageleave: true,
      autocapture: true,
      persistence: "localStorage+cookie",
      person_profiles: "identified_only",
    });
    posthogReady = true;

    posthog.identify(visitorId, {
      is_returning: isReturning,
      browser: metadata.browser,
      os: metadata.os,
      device_type: metadata.deviceType,
      timezone: metadata.timezone,
      language: metadata.language,
    });

    posthog.register({
      session_id: sessionId,
      device_type: metadata.deviceType,
      browser: metadata.browser,
      os: metadata.os,
      referrer_domain: metadata.referrerDomain,
      theme: metadata.theme,
    });
  }

  const handleVisibilityChange = () => {
    syncActiveClock();
    isPageVisible = document.visibilityState === "visible";
    lastActiveTick = Date.now();
    if (!isPageVisible) {
      flushEngagementSummary("visibility_hidden");
    } else {
      summaryFlushed = false;
    }
  };

  const handlePageHide = () => {
    flushEngagementSummary("pagehide");
  };

  document.addEventListener("visibilitychange", handleVisibilityChange);
  window.addEventListener("pagehide", handlePageHide);
};

export const trackEvent = (eventName, properties = {}, { skipBackend = false } = {}) => {
  if (typeof window === "undefined" || isAdminRoute()) return;

  const { visitorId, sessionId } = getVisitorIdentity();
  const path = `${window.location.pathname}${window.location.hash}`;

  if (posthogReady) {
    posthog.capture(eventName, {
      path,
      session_id: sessionId,
      ...properties,
    });
  }

  if (!skipBackend) {
    postJson("/api/analytics/activity", {
      visitorId,
      sessionId,
      event: eventName,
      path,
      properties,
      timestamp: new Date().toISOString(),
    });
  }
};

export const trackPageView = (path, title) => {
  if (typeof window === "undefined" || isAdminRoute()) return;

  const now = Date.now();
  if (currentRoutePath && currentRoutePath !== path) {
    const timeOnPrevSec = Number(((now - currentRouteEnteredAt) / 1000).toFixed(1));
    trackEvent("portfolio_route_exit", {
      path: currentRoutePath,
      next_path: path,
      time_spent_seconds: timeOnPrevSec,
      max_scroll_depth: maxScrollDepth,
    });
  }

  currentRoutePath = path;
  currentRouteEnteredAt = now;

  if (posthogReady) {
    posthog.capture("$pageview", {
      $current_url: window.location.href,
      path,
      title: title || document.title,
    });
  }

  trackEvent("portfolio_page_view", {
    path,
    title: title || document.title,
  });
};

export const trackSectionView = (sectionId) => {
  if (!sectionId || viewedSections.has(sectionId)) return;
  viewedSections.add(sectionId);

  const timeSinceLandingSec = Number(((Date.now() - sessionStartTime) / 1000).toFixed(1));
  trackEvent("section_viewed", {
    section_id: sectionId,
    time_since_landing_sec: timeSinceLandingSec,
    sections_viewed_count: viewedSections.size,
  });
};

export const updateThemeSuperProperty = (newTheme) => {
  if (posthogReady) {
    posthog.register({ theme: newTheme });
  }
};
