"use client";

import { useEffect } from "react";

const revealSelector = ".portfolio-scroll-reveal";

function getLayoutTop(element) {
  let top = 0;
  for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
  return top;
}

function clearReveal(element) {
  element.removeAttribute("data-scroll-reveal");
  element.style.removeProperty("--scroll-reveal-progress");
}

function observeReveals(portfolio) {
  const targets = new Map();
  let layoutDirty = true;
  let viewportHeight = 0;
  let frame = 0;

  const sample = () => {
    frame = 0;
    if (layoutDirty) {
      viewportHeight = document.documentElement.clientHeight;
      for (const [element, target] of targets) {
        target.top = getLayoutTop(element);
        target.distance = Math.min(element.offsetHeight, viewportHeight) * target.fraction;
      }
      layoutDirty = false;
    }

    const viewportEnd = window.scrollY + viewportHeight;
    // Sample all rows together; only a layout change requires remeasuring their positions.
    for (const [element, target] of targets) {
      const progress = target.distance > 0
        ? Math.max(0, Math.min(1, (viewportEnd - target.top) / target.distance))
        : 1;
      if (target.progress === progress) continue;
      target.progress = progress;
      if (progress === 1) {
        clearReveal(element);
      } else {
        element.style.setProperty("--scroll-reveal-progress", progress);
        element.setAttribute("data-scroll-reveal", "");
      }
    }
  };

  const schedule = () => {
    if (!frame) frame = window.requestAnimationFrame(sample);
  };

  const invalidateLayout = () => {
    layoutDirty = true;
    schedule();
  };
  const sizes = new ResizeObserver(invalidateLayout);
  sizes.observe(portfolio);

  const syncTargets = () => {
    const next = new Set(portfolio.querySelectorAll(revealSelector));
    for (const element of targets.keys()) {
      if (next.has(element)) continue;
      sizes.unobserve(element);
      targets.delete(element);
      clearReveal(element);
    }
    for (const element of next) {
      if (targets.has(element)) continue;
      const fraction = Number(getComputedStyle(element).getPropertyValue("--reveal-fraction"));
      targets.set(element, { fraction, progress: 1 });
      sizes.observe(element, { box: "border-box" });
    }
    invalidateLayout();
  };

  const content = new MutationObserver(syncTargets);
  content.observe(portfolio, { childList: true, subtree: true });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", invalidateLayout);
  syncTargets();

  return () => {
    content.disconnect();
    sizes.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", invalidateLayout);
    window.cancelAnimationFrame(frame);
    for (const element of targets.keys()) clearReveal(element);
  };
}

export default function ScrollRevealFallback() {
  useEffect(() => {
    const nativeReveals = CSS.supports("animation-timeline", "view(block)")
      && CSS.supports("animation-range", "entry 0% entry 50%");
    const portfolio = document.getElementById("main-content");
    if (nativeReveals || !portfolio || !("ResizeObserver" in window)) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let stop;
    const update = () => {
      stop?.();
      stop = motion.matches ? observeReveals(portfolio) : undefined;
    };

    update();
    motion.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      stop?.();
    };
  }, []);

  return null;
}
