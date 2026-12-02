"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";

function getYouTubeEmbedUrl(url) {
  const match = url?.match(/(?:youtu\.be\/|v\/|u\/\w\/|embed\/|[?&]v=)([\w-]{11})(?=[^\w-]|$)/);
  return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0` : "";
}

export default function ProjectVideoDialog({ open, onClose, triggerRef, title, titleId, youtubeUrl, labels }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus({ preventScroll: true });
    };
  }, [open, onClose, triggerRef]);

  return createPortal(
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="absolute inset-0 cursor-pointer bg-black/80 backdrop-blur-md"
            />
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              tabIndex={-1}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="relative z-10 mx-4 flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#181818] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 bg-[#181818] p-4">
                <h4 id={titleId} className="text-lg font-semibold text-white">
                  {title} - {labels.watchDemo}
                </h4>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                  aria-label={labels.closeModal}
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              <div className="relative aspect-video w-full bg-black">
                <iframe
                  src={getYouTubeEmbedUrl(youtubeUrl)}
                  title={`${title} Demo`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </MotionConfig>,
    document.body,
  );
}
