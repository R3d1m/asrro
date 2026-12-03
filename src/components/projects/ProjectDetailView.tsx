"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { ProjectData, GalleryItem } from "@/data/projectsData";
import SmartImage from "@/components/ui/SmartImage";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import GalleryLightbox from "@/components/projects/shared/GalleryLightbox";
import ProjectSwitcher from "@/components/projects/shared/ProjectSwitcher";

interface ThemeTokens {
  bg: string;
  surface: string;
  bandBg: string;
  border: string;
  accentText: string;
  accentBg: string;
  focusRing: string;
  selection: string;
}

const COLOR_THEMES: Record<string, ThemeTokens> = {
  amber: {
    bg: "bg-[#070e14]",
    surface: "bg-[#0b151e]",
    bandBg: "bg-[#04090e]",
    border: "border-cyan-500/20",
    accentText: "text-cyan-400",
    accentBg: "bg-cyan-400 text-zinc-950",
    focusRing: "focus-visible:ring-cyan-400",
    selection: "selection:bg-cyan-400 selection:text-zinc-950",
  },
  emerald: {
    bg: "bg-[#070b0d]",
    surface: "bg-[#0b1215]",
    bandBg: "bg-[#040709]",
    border: "border-emerald-500/20",
    accentText: "text-emerald-400",
    accentBg: "bg-emerald-500 text-zinc-950",
    focusRing: "focus-visible:ring-emerald-400",
    selection: "selection:bg-emerald-500 selection:text-zinc-950",
  },
  cyan: {
    bg: "bg-[#070e14]",
    surface: "bg-[#0b151e]",
    bandBg: "bg-[#04090e]",
    border: "border-cyan-500/20",
    accentText: "text-cyan-400",
    accentBg: "bg-cyan-500 text-zinc-950",
    focusRing: "focus-visible:ring-cyan-400",
    selection: "selection:bg-cyan-500 selection:text-zinc-950",
  },
  sky: {
    bg: "bg-[#04040a]",
    surface: "bg-[#0a0b14]",
    bandBg: "bg-[#020206]",
    border: "border-sky-500/20",
    accentText: "text-sky-400",
    accentBg: "bg-sky-500 text-zinc-950",
    focusRing: "focus-visible:ring-sky-400",
    selection: "selection:bg-sky-500 selection:text-zinc-950",
  },
  blue: {
    bg: "bg-[#070b14]",
    surface: "bg-[#0c1220]",
    bandBg: "bg-[#04070d]",
    border: "border-blue-500/20",
    accentText: "text-blue-400",
    accentBg: "bg-blue-500 text-white",
    focusRing: "focus-visible:ring-blue-400",
    selection: "selection:bg-blue-500 selection:text-white",
  },
};

const SLUG_TO_DEFAULT_COLOR: Record<string, string> = {
  starlap: "cyan",
  "cuas-uav": "emerald",
  "canal-drone": "cyan",
  asrroscope: "sky",
  "cuet-bus": "blue",
};

export default function ProjectDetailView({
  project,
}: {
  project: ProjectData & { themeColor?: string };
}) {
  const [activeMedia, setActiveMedia] = useState<GalleryItem | null>(null);
  const [activeSubteamIndex, setActiveSubteamIndex] = useState(0);
  const chapterRefs = useRef<Array<HTMLElement | null>>([]);

  const colorKey = project.themeColor || SLUG_TO_DEFAULT_COLOR[project.slug] || "cyan";
  const theme = COLOR_THEMES[colorKey] ?? COLOR_THEMES.cyan;
  const isStarlap = project.slug === "starlap";

  const activeSubteam = project.subteams[activeSubteamIndex] ?? project.subteams[0];
  const leadGalleryItem = project.gallery[0];
  const secondaryGalleryItems = project.gallery.slice(1);

  useEffect(() => {
    if (project.subteams.length <= 1 || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idxAttr = entry.target.getAttribute("data-subteam-index");
            if (idxAttr !== null) {
              const parsed = Number(idxAttr);
              if (!Number.isNaN(parsed)) setActiveSubteamIndex(parsed);
            }
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0 }
    );

    chapterRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [project.subteams.length]);

  const scrollToSubsystem = (index: number) => {
    setActiveSubteamIndex(index);
    chapterRefs.current[index]?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const secondaryGalleryGrid =
    secondaryGalleryItems.length === 1
      ? "grid-cols-1 max-w-2xl"
      : secondaryGalleryItems.length === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div className={`min-h-screen ${theme.bg} text-white font-sans flex flex-col ${theme.selection}`}>
      <Navbar />

      <main className="flex-1">
        {/* 1. Full-Viewport Hero + Bottom Specs Marquee (Preserved) */}
        <div className={`min-h-screen flex flex-col border-b ${theme.border}`}>
          <section
            className={`relative flex-1 flex justify-center pt-28 sm:pt-32 overflow-hidden ${
              isStarlap ? "items-end pb-12 sm:pb-16" : "items-center pb-12 sm:pb-16"
            }`}
          >
            <div className="absolute inset-x-0 top-16 sm:top-[72px] bottom-0 z-0">
              <SmartImage
                localSrc={project.heroImage}
                fallbackSrc={project.heroImage}
                alt={project.title}
                className={`size-full object-cover object-center ${
                  isStarlap ? "opacity-100" : "opacity-60"
                }`}
              />
              <div
                className={`absolute inset-0 bg-gradient-to-b ${
                  isStarlap
                    ? "from-transparent via-black/15 to-black/80"
                    : "from-black/30 via-black/45 to-black/85"
                }`}
              />
            </div>

            <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 text-center">
              {!isStarlap && (
                <>
                  <p className={`text-xs font-mono font-semibold ${theme.accentText}`}>
                    {project.category}
                  </p>

                  <h1 className="mt-2 font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.05]">
                    {project.title}
                  </h1>
                </>
              )}

              <p
                className={`text-sm sm:text-base text-zinc-100 leading-relaxed max-w-[60ch] mx-auto ${
                  isStarlap
                    ? "bg-black/45 backdrop-blur-xs px-5 py-3 rounded-sm border border-white/10"
                    : "mt-4 text-zinc-200"
                }`}
              >
                {project.summary}
              </p>
            </div>
          </section>

          {/* Specs Marquee Strip (Preserved) */}
          {project.specs.length > 0 && (
            <div
              aria-label={`${project.title} specifications`}
              className={`relative w-full overflow-hidden border-t ${theme.border} ${theme.surface} py-3.5 shrink-0`}
            >
              <div className="animate-marquee-left">
                {[...project.specs, ...project.specs].map((spec, idx) => (
                  <div key={`${spec.label}-${idx}`} className="flex items-center gap-3 px-6 shrink-0">
                    <span className="font-mono text-xs text-zinc-400">
                      {spec.label}
                    </span>
                    <span className={`font-heading text-sm font-bold ${theme.accentText}`}>
                      {spec.value}
                    </span>
                    <span aria-hidden="true" className="text-white/20 text-xs ml-3">
                      •
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 2. Subsystems & Hardware (Sticky Plate + Concise Chapters) */}
        {project.subteams.length > 0 && activeSubteam && (
          <section className={`py-14 sm:py-20 px-4 sm:px-6 lg:px-8 ${theme.bandBg} border-b ${theme.border}`}>
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/10">
                <div>
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white tracking-[-0.02em]">
                    Subsystems &amp; Hardware
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-400">
                    Core engineering divisions behind {project.title}.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {project.subteams.map((subteam, idx) => {
                    const isActive = idx === activeSubteamIndex;
                    return (
                      <button
                        key={subteam.id}
                        type="button"
                        onClick={() => scrollToSubsystem(idx)}
                        className={`px-3 py-1.5 text-xs font-mono rounded-sm border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${theme.focusRing} ${
                          isActive
                            ? `${theme.accentBg} border-transparent font-semibold`
                            : "bg-transparent border-white/15 text-zinc-300 hover:border-white/40 hover:text-white"
                        }`}
                      >
                        0{idx + 1} · {subteam.name.split(" ")[0]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                {/* Sticky Visual Plate */}
                <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-28">
                  <div className="overflow-hidden border border-white/15 bg-black">
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <SmartImage
                        localSrc={activeSubteam.image || project.heroImage}
                        fallbackSrc={project.heroImage}
                        alt={activeSubteam.name}
                        className="size-full object-cover object-center transition-opacity duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <span className="absolute bottom-3 left-3 font-mono text-xs text-zinc-200 bg-black/75 px-2.5 py-1">
                        {activeSubteam.code}
                      </span>
                    </div>

                    <div className="p-4 border-t border-white/10 bg-black/90 flex items-baseline justify-between gap-4">
                      <span className="font-heading text-sm font-bold text-white">
                        {activeSubteam.name}
                      </span>
                      <span className={`font-mono text-xs ${theme.accentText} tabular-nums shrink-0`}>
                        0{activeSubteamIndex + 1} / 0{project.subteams.length}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Concise Subsystem Chapters */}
                <div className="lg:col-span-7 divide-y divide-white/10">
                  {project.subteams.map((subteam, idx) => (
                    <article
                      key={subteam.id}
                      data-subteam-index={idx}
                      ref={(el) => {
                        chapterRefs.current[idx] = el;
                      }}
                      onMouseEnter={() => setActiveSubteamIndex(idx)}
                      className={idx === 0 ? "pb-8" : "py-8 last:pb-0"}
                    >
                      <div className="lg:hidden mb-4 aspect-[16/9] overflow-hidden border border-white/15 bg-black">
                        <SmartImage
                          localSrc={subteam.image || project.heroImage}
                          fallbackSrc={project.heroImage}
                          alt={subteam.name}
                          className="size-full object-cover object-center"
                        />
                      </div>

                      <span className={`font-mono text-xs ${theme.accentText} tabular-nums`}>
                        0{idx + 1} — {subteam.code}
                      </span>

                      <h3 className="mt-1.5 font-heading text-xl sm:text-2xl font-bold text-white tracking-tight">
                        {subteam.name}
                      </h3>

                      <p className="mt-2.5 text-sm text-zinc-300 leading-relaxed max-w-[58ch]">
                        {subteam.description}
                      </p>

                      {subteam.techStack.length > 0 && (
                        <p className="mt-3 text-xs text-zinc-400">
                          <span className="text-zinc-200 font-medium">Stack:</span>{" "}
                          {subteam.techStack.slice(0, 4).join(", ")}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 3. Field Log & Media */}
        {project.gallery.length > 0 && leadGalleryItem && (
          <section className={`py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-b ${theme.border}`}>
            <div className="max-w-6xl mx-auto">
              <div className="mb-8 flex items-end justify-between gap-4">
                <div>
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white tracking-[-0.02em]">
                    Field Log &amp; Media
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-400">
                    Test captures, hardware builds, and lab runs.
                  </p>
                </div>
                <span className="font-mono text-xs text-zinc-400 tabular-nums shrink-0 whitespace-nowrap">
                  {project.gallery.length} {project.gallery.length === 1 ? "capture" : "captures"}
                </span>
              </div>

              {/* Featured Lead Frame */}
              <button
                type="button"
                onClick={() => setActiveMedia(leadGalleryItem)}
                className={`group w-full text-left grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center pb-8 border-b border-white/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${theme.focusRing} rounded-sm`}
              >
                <div className="lg:col-span-8 relative aspect-[16/9] w-full overflow-hidden border border-white/15 bg-black">
                  {leadGalleryItem.type === "video" ? (
                    <video
                      src={leadGalleryItem.src}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="size-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                    />
                  ) : (
                    <SmartImage
                      localSrc={leadGalleryItem.src}
                      fallbackSrc={project.heroImage}
                      alt={leadGalleryItem.title}
                      className="size-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                    />
                  )}
                </div>

                <div className="lg:col-span-4 space-y-2.5">
                  <span className={`font-mono text-xs ${theme.accentText} block`}>
                    {leadGalleryItem.category}
                  </span>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-white group-hover:text-zinc-200 leading-snug transition-colors">
                    {leadGalleryItem.title}
                  </h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    {leadGalleryItem.caption}
                  </p>
                  <span className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-white group-hover:underline underline-offset-4">
                    <span>Inspect Frame</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </span>
                </div>
              </button>

              {/* Secondary Contact Sheet */}
              {secondaryGalleryItems.length > 0 && (
                <div className={`mt-8 grid ${secondaryGalleryGrid} gap-6`}>
                  {secondaryGalleryItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveMedia(item)}
                      className={`group text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${theme.focusRing} rounded-sm`}
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden border border-white/15 group-hover:border-white/40 bg-black transition-colors">
                        {item.type === "video" ? (
                          <div className="relative size-full">
                            <video
                              src={item.src}
                              autoPlay
                              loop
                              muted
                              playsInline
                              className="size-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                            />
                            <div
                              className={`absolute top-3 right-3 size-8 ${theme.accentBg} flex items-center justify-center rounded-sm`}
                            >
                              <Play className="size-3.5 fill-current" aria-hidden="true" />
                            </div>
                          </div>
                        ) : (
                          <SmartImage
                            localSrc={item.src}
                            fallbackSrc={project.heroImage}
                            alt={item.title}
                            className="size-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                          />
                        )}
                      </div>

                      <div className="mt-3 flex items-baseline justify-between gap-3">
                        <div>
                          <span className={`font-mono text-[11px] ${theme.accentText} block`}>
                            {item.category}
                          </span>
                          <h3 className="mt-0.5 font-heading text-sm sm:text-base font-bold text-white leading-snug">
                            {item.title}
                          </h3>
                        </div>
                        <ArrowUpRight
                          className="size-3.5 text-zinc-500 group-hover:text-white shrink-0 transition-colors"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 4. Mission Team */}
        <section className={`py-14 sm:py-20 px-4 sm:px-6 lg:px-8 ${theme.bandBg}`}>
          <div className="max-w-6xl mx-auto">
            <div className="mb-10">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white tracking-[-0.02em]">
                Team
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                Leads, contributors, and faculty advisors behind {project.title}.
              </p>
            </div>

            {/* Leadership */}
            {project.team.leadership.length > 0 && (
              <div className="pb-8 border-b border-white/10">
                <h3 className={`text-xs font-mono ${theme.accentText} mb-4`}>
                  Leadership
                </h3>
                <div
                  className={`grid grid-cols-1 ${
                    project.team.leadership.length === 1
                      ? ""
                      : project.team.leadership.length === 2
                      ? "sm:grid-cols-2"
                      : "sm:grid-cols-2 lg:grid-cols-3"
                  } gap-x-10 gap-y-5`}
                >
                  {project.team.leadership.map((leader) => (
                    <div key={`${leader.role}-${leader.name}`}>
                      <span className="text-xs text-zinc-400 block">{leader.role}</span>
                      <span className="font-heading text-xl sm:text-2xl font-bold text-white tracking-tight block mt-0.5">
                        {leader.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Division Leads */}
            {project.team.subteamLeads && project.team.subteamLeads.length > 0 && (
              <div className="py-8 border-b border-white/10">
                <h3 className={`text-xs font-mono ${theme.accentText} mb-5`}>
                  Division Leads
                </h3>
                <div
                  className={`grid grid-cols-1 ${
                    project.team.subteamLeads.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
                  } gap-8`}
                >
                  {project.team.subteamLeads.map((group) => (
                    <div key={group.area}>
                      <span className="text-xs text-zinc-400 block">{group.area}</span>
                      <span className="font-heading text-lg font-bold text-white block mt-0.5">
                        {group.lead}
                      </span>
                      {group.coLeads && group.coLeads.length > 0 && (
                        <p className="text-xs text-zinc-300 mt-1">
                          Co-leads: {group.coLeads.join(", ")}
                        </p>
                      )}
                      {group.members && group.members.length > 0 && (
                        <p className="mt-2.5 text-xs text-zinc-400 leading-relaxed">
                          {group.members.join(", ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Engineering Roster */}
            {project.team.members && project.team.members.length > 0 && (
              <div className="py-8 border-b border-white/10">
                <h3 className={`text-xs font-mono ${theme.accentText} mb-4`}>
                  Members
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-3">
                  {project.team.members.map((member) => (
                    <div
                      key={member.name}
                      className="flex items-baseline justify-between gap-2 border-b border-white/10 pb-2"
                    >
                      <span className="text-sm font-medium text-white">{member.name}</span>
                      {member.deptOrBatch && (
                        <span className="font-mono text-xs text-zinc-400 shrink-0">
                          {member.deptOrBatch}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Faculty Advisors */}
            {project.team.advisors && project.team.advisors.length > 0 && (
              <div className="pt-8">
                <h3 className={`text-xs font-mono ${theme.accentText} mb-4`}>
                  Faculty Advisors
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4">
                  {project.team.advisors.map((advisor) => (
                    <div key={advisor.name}>
                      <span className="font-heading text-base font-bold text-white block">
                        {advisor.name}
                      </span>
                      <span className="text-xs text-zinc-400 block mt-0.5">
                        {advisor.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <GalleryLightbox item={activeMedia} onClose={() => setActiveMedia(null)} />
      <ProjectSwitcher currentSlug={project.slug} theme="dark" />
      <Footer />
    </div>
  );
}
