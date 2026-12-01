"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { GalleryItem } from "@/data/projectsData";

interface GalleryLightboxProps {
  item: GalleryItem | null;
  onClose: () => void;
}

export default function GalleryLightbox({ item, onClose }: GalleryLightboxProps) {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl w-full bg-zinc-950 border border-zinc-800 rounded-sm flex flex-col max-h-[90vh] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 bg-zinc-900 border-b border-zinc-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="px-2 py-0.5 bg-cyan-400 text-zinc-950 font-mono text-[11px] font-semibold rounded-sm shrink-0">
              {item.category}
            </span>
            <span className="text-sm font-medium text-white truncate">{item.title}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media preview"
            className="p-1.5 text-zinc-400 hover:text-white rounded-sm transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="relative flex-1 bg-black flex items-center justify-center min-h-[260px] max-h-[68vh] overflow-hidden">
          {item.type === "video" ? (
            <video
              src={item.src}
              controls
              autoPlay
              playsInline
              className="max-h-[68vh] w-auto max-w-full object-contain"
            />
          ) : (
            <img
              src={item.src}
              alt={item.title}
              className="max-h-[68vh] w-auto max-w-full object-contain"
            />
          )}
        </div>

        <div className="px-4 py-3 bg-zinc-900 border-t border-zinc-800">
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            {item.caption}
          </p>
        </div>
      </div>
    </div>
  );
}
