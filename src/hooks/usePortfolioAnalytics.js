import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  initAnalytics,
  recordPortfolioVisit,
  trackPageView,
  trackSectionView,
  trackEvent,
  updateMaxScrollDepth,
  addSectionDwellTime,
} from "../services/analytics";

const SCROLL_MILESTONES = [25, 50, 75, 90, 100];

/**
 * Tracks initial visit, SPA route transitions, and scroll depth milestones.
 */
export const useRouteAnalytics = () => {
  const location = useLocation();
  const hasRecordedVisit = useRef(false);
  const reachedMilestones = useRef(new Set());

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    if (location.pathname.startsWith("/admin")) return;
    const fullPath = `${location.pathname}${location.search}`;
    reachedMilestones.current = new Set();

    // Small delay allows Helmet/SEO title updates to apply before capturing title
    const timer = setTimeout(() => {
      if (!hasRecordedVisit.current) {
        hasRecordedVisit.current = true;
        recordPortfolioVisit(fullPath);
      }
      trackPageView(fullPath, document.title);
    }, 150);

    return () => clearTimeout(timer);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (location.pathname.startsWith("/admin")) return;
    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollableHeight = doc.scrollHeight - window.innerHeight;
      if (scrollableHeight <= 0) return;

      const percent = Math.min(100, Math.round((window.scrollY / scrollableHeight) * 100));
      updateMaxScrollDepth(percent);

      SCROLL_MILESTONES.forEach((milestone) => {
        if (percent >= milestone && !reachedMilestones.current.has(milestone)) {
          reachedMilestones.current.add(milestone);
          trackEvent("scroll_depth_reached", {
            depth_percent: milestone,
            path: location.pathname,
          });
        }
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);
};

/**
 * Tracks section visibility and active dwell time across lazy-loaded portfolio sections.
 */
export const useSectionEngagement = (sectionIds) => {
  const activeStartTimes = useRef(new Map());
  const observedIds = useRef(new Set());

  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
      return;
    }

    const startTimes = activeStartTimes.current;
    const observed = observedIds.current;

    const flushAllActive = () => {
      const now = Date.now();
      startTimes.forEach((startTime, id) => {
        addSectionDwellTime(id, now - startTime);
        startTimes.set(id, now);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const now = Date.now();
        entries.forEach((entry) => {
          const id = entry.target.id;
          if (!id) return;

          if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
            trackSectionView(id);
            if (document.visibilityState === "visible" && !startTimes.has(id)) {
              startTimes.set(id, now);
            }
          } else if (startTimes.has(id)) {
            const startedAt = startTimes.get(id);
            addSectionDwellTime(id, now - startedAt);
            startTimes.delete(id);
          }
        });
      },
      { threshold: [0.2, 0.5] }
    );

    const observeAvailableSections = () => {
      sectionIds.forEach((id) => {
        if (observed.has(id)) return;
        const el = document.getElementById(id);
        if (el) {
          observer.observe(el);
          observed.add(id);
        }
      });
    };

    observeAvailableSections();

    // Watch DOM for React.lazy sections finishing Suspense mount
    const mutationObserver = new MutationObserver(() => {
      observeAvailableSections();
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    const handleVisibility = () => {
      const now = Date.now();
      if (document.visibilityState === "hidden") {
        flushAllActive();
      } else {
        startTimes.forEach((_, id) => {
          startTimes.set(id, now);
        });
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      flushAllActive();
      startTimes.clear();
      observed.clear();
      observer.disconnect();
      mutationObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [sectionIds]);
};
