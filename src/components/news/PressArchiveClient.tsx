"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Search, X } from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import { DEFAULT_PRESS_FALLBACK_IMAGE, PressNewsItem } from "@/data/pressData";

function normalizeExternalUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.includes("://")
    ? ""
    : `https://${trimmed}`;

  if (!candidate) return null;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default function PressArchiveClient({ items }: { items: PressNewsItem[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const unique = new Set<string>();
    items.forEach((item) => {
      if (item.category?.trim()) unique.add(item.category.trim());
    });
    return ["All", ...Array.from(unique)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.snippet.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, selectedCategory]);

  const hasActiveFilters = selectedCategory !== "All" || searchQuery.trim() !== "";

  const resetFilters = () => {
    setSelectedCategory("All");
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 selection:bg-zinc-950 selection:text-white pt-24 sm:pt-28 pb-20">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-12">
        {/* Top Utility Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-zinc-200">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600 hover:text-zinc-950 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 rounded-sm"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to Portal</span>
          </Link>

          <span className="font-mono text-xs text-zinc-600 tabular-nums">
            {filteredItems.length} {filteredItems.length === 1 ? "article" : "articles"}
          </span>
        </div>

        {/* Page Header */}
        <header className="py-10 sm:py-12 border-b border-zinc-200 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <h1 className="font-heading text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-zinc-950 leading-[1.05]">
              Press Archive
            </h1>
            <p className="mt-3 text-sm sm:text-base text-zinc-600 leading-relaxed max-w-2xl">
              Newspaper features, broadcast coverage, and official university bulletins documenting ASRRO&apos;s aerospace and robotics milestones at CUET. Select any card to read the original publication.
            </p>
          </div>

          <div className="lg:col-span-5 flex lg:justify-end">
            <div className="relative w-full sm:max-w-sm">
              <Search
                className="size-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search headlines or publications..."
                aria-label="Search press articles"
                className="w-full pl-10 pr-9 py-2.5 bg-white border border-zinc-300 rounded-md text-sm text-zinc-950 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700/20 focus-visible:border-cyan-700 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-zinc-950 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 cursor-pointer"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Category Filters */}
        {categories.length > 2 && (
          <div
            className="py-5 border-b border-zinc-200 flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter press articles by category"
          >
            {categories.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={isActive}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 focus-visible:ring-offset-2 ${
                    isActive
                      ? "bg-zinc-950 text-white border-zinc-950"
                      : "bg-white text-zinc-700 border-zinc-300 hover:border-zinc-950 hover:text-zinc-950"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}

        {/* Press Cards Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-10 bg-white border border-zinc-200 rounded-md p-10 text-center max-w-lg mx-auto">
            <h2 className="font-heading text-lg font-bold text-zinc-950">
              {items.length === 0 ? "No press clippings yet" : "No matching press articles"}
            </h2>
            <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
              {items.length === 0
                ? "Published newspaper articles and official bulletins will appear here once added."
                : "Try adjusting your search keywords or switching back to all categories."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center px-4 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 focus-visible:ring-offset-2"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredItems.map((item) => {
              const officialHref = normalizeExternalUrl(item.url);
              const fallbackImg = item.fallbackImage || DEFAULT_PRESS_FALLBACK_IMAGE;
              const coverSrc = item.imageUrl?.trim() ? item.imageUrl : fallbackImg;

              const cardBody = (
                <>
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-zinc-200 bg-zinc-900">
                      <SmartImage
                        localSrc={coverSrc}
                        fallbackSrc={fallbackImg}
                        alt={item.title}
                        className="size-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                      <span className="absolute top-3 left-3 bg-zinc-950/90 text-white text-xs font-medium px-2.5 py-1 rounded-sm">
                        {item.source}
                      </span>

                      <span className="absolute bottom-3 right-3 font-mono text-[11px] text-zinc-100 bg-black/80 px-2 py-0.5 rounded-sm tabular-nums">
                        {item.date}
                      </span>
                    </div>

                    <div className="p-6 pb-4">
                      <span className="block text-xs font-medium text-cyan-700">
                        {item.category}
                      </span>
                      <h2 className="mt-1.5 font-heading text-xl font-bold text-zinc-950 group-hover:text-cyan-800 leading-snug transition-colors">
                        {item.title}
                      </h2>
                      <p className="mt-2.5 text-sm text-zinc-600 leading-relaxed line-clamp-3">
                        {item.snippet}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2">
                    <div className="pt-4 border-t border-zinc-200 flex items-center justify-between gap-3 text-xs">
                      <span className="font-mono text-zinc-600 truncate">
                        {officialHref ? getHostname(officialHref) : item.source}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-zinc-950 group-hover:text-cyan-700 shrink-0 transition-colors">
                        <span>{officialHref ? "Official Link" : "Unavailable"}</span>
                        {officialHref && (
                          <ArrowUpRight
                            className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    </div>
                  </div>
                </>
              );

              if (!officialHref) {
                return (
                  <article
                    key={item.id}
                    className="group flex flex-col justify-between bg-white border border-zinc-200 rounded-md overflow-hidden"
                  >
                    {cardBody}
                  </article>
                );
              }

              return (
                <a
                  key={item.id}
                  href={officialHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${item.title} — ${item.source} (opens in a new tab)`}
                  className="group flex flex-col justify-between bg-white border border-zinc-200 hover:border-zinc-950 rounded-md overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 focus-visible:ring-offset-2"
                >
                  {cardBody}
                </a>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
