"use client";

import { useEffect } from "react";

const SCROLL_POSITION_KEY = "portfolio:reload-scroll-position";

export default function ReloadScrollPosition() {
  useEffect(() => {
    let restoreFrame = 0;

    const savePosition = () => {
      try {
        window.sessionStorage.setItem(
          SCROLL_POSITION_KEY,
          JSON.stringify({ url: window.location.href, top: window.scrollY }),
        );
      } catch {
        // The browser handles scrolling when session storage is unavailable.
      }
    };

    const restorePosition = () => {
      restoreFrame = window.requestAnimationFrame(() => {
        try {
          const storage = window.sessionStorage;
          const savedPosition = storage.getItem(SCROLL_POSITION_KEY);
          if (savedPosition === null) return;

          storage.removeItem(SCROLL_POSITION_KEY);
          const position = JSON.parse(savedPosition);

          if (position?.url === window.location.href && Number.isFinite(position.top) && position.top >= 0) {
            window.scrollTo({ top: position.top, behavior: "instant" });
          }
        } catch {
          // The browser handles scrolling when the saved position cannot be read.
        }
      });
    };

    window.addEventListener("pagehide", savePosition);

    if (window.performance.getEntriesByType("navigation")[0]?.type === "reload") {
      // Wait for the browser to finish its initial fragment navigation.
      if (document.readyState === "complete") {
        restorePosition();
      } else {
        window.addEventListener("pageshow", restorePosition, { once: true });
      }
    }

    return () => {
      window.removeEventListener("pagehide", savePosition);
      window.removeEventListener("pageshow", restorePosition);
      window.cancelAnimationFrame(restoreFrame);
    };
  }, []);

  return null;
}
