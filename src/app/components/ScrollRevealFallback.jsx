"use client";

import { useEffect } from "react";

export default function ScrollRevealFallback() {
  useEffect(() => {
    const supportsViewTimeline = CSS.supports("animation-timeline", "view(block)")
      && CSS.supports("animation-range", "entry 0% entry 35%");
    if (supportsViewTimeline || !("IntersectionObserver" in window)) return;

    const portfolio = document.getElementById("main-content");
    if (!portfolio) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let observer;

    const observeReveals = () => {
      observer?.disconnect();
      if (!motion.matches) return;

      observer = new IntersectionObserver((entries, activeObserver) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-revealed", "");
          activeObserver.unobserve(entry.target);
        }
      }, { rootMargin: "0px 0px -5% 0px" });

      portfolio.querySelectorAll(".portfolio-scroll-reveal:not([data-revealed])").forEach((element) => {
        observer.observe(element);
      });
    };

    observeReveals();
    motion.addEventListener("change", observeReveals);
    return () => {
      observer?.disconnect();
      motion.removeEventListener("change", observeReveals);
    };
  }, []);

  return null;
}
