"use client";

import React, { useState } from "react";
import {
  Play,
  Award,
} from "lucide-react";
import { ProjectData, GalleryItem } from "@/data/projectsData";
import SmartImage from "@/components/ui/SmartImage";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import GalleryLightbox from "@/components/projects/shared/GalleryLightbox";
import ProjectSwitcher from "@/components/projects/shared/ProjectSwitcher";

interface ThemeTokens {
  bg: string;
  surface: string;
  border: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  selection: string;
}

const COLOR_THEMES: Record<string, ThemeTokens> = {
  amber: {
    bg: "bg-[#070e14]",
    surface: "bg-[#0b151e]",
    border: "border-cyan-500/20",
    accentText: "text-cyan-400",
    accentBg: "bg-cyan-400 text-zinc-950",
    accentBorder: "hover:border-cyan-400/70",
    selection: "selection:bg-cyan-400 selection:text-zinc-950",
  },
  emerald: {
    bg: "bg-[#070b0d]",
    surface: "bg-[#0b1215]",
    border: "border-emerald-500/20",
    accentText: "text-emerald-400",
    accentBg: "bg-emerald-500 text-zinc-950",
    accentBorder: "hover:border-emerald-400/70",
    selection: "selection:bg-emerald-500 selection:text-zinc-950",
  },
  cyan: {
    bg: "bg-[#070e14]",
    surface: "bg-[#0b151e]",
    border: "border-cyan-500/20",
    accentText: "text-cyan-400",
    accentBg: "bg-cyan-500 text-zinc-950",
    accentBorder: "hover:border-cyan-400/70",
    selection: "selection:bg-cyan-500 selection:text-zinc-950",
  },
  sky: {
    bg: "bg-[#04040a]",
    surface: "bg-[#0a0b14]",
    border: "border-sky-500/20",
    accentText: "text-sky-400",
    accentBg: "bg-sky-500 text-zinc-950",
    accentBorder: "hover:border-sky-400/70",
    selection: "selection:bg-sky-500 selection:text-zinc-950",
  },
  blue: {
    bg: "bg-[#070b14]",
    surface: "bg-[#0c1220]",
    border: "border-blue-500/20",
    accentText: "text-blue-400",
    accentBg: "bg-blue-500 text-white",
    accentBorder: "hover:border-blue-400/70",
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
  const colorKey = project.themeColor || SLUG_TO_DEFAULT_COLOR[project.slug] || "cyan";
  const theme = COLOR_THEMES[colorKey] ?? COLOR_THEMES.cyan;
  const isStarlap = project.slug === "starlap";

  return (
    <div className={`min-h-screen ${theme.bg} text-white font-sans flex flex-col ${theme.selection}`}>
      <Navbar />

      <main className="flex-1">
        {/* 1. Full-Viewport Hero + Bottom Specs Marquee */}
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

          {/* Specs Marquee Strip */}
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

        {/* 2. Focus Areas / What We Build */}
        {project.subteams.length > 0 && (
          <section className={`py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-b ${theme.border}`}>
            <div className="max-w-6xl mx-auto">
              <div className="mb-8">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Focus Areas &amp; Stack
                </h2>
                <p className="mt-1.5 text-sm text-zinc-400">
                  Core subsystems and tools our team works with on {project.title}.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {project.subteams.map((subteam) => (
                  <div
                    key={subteam.id}
                    className={`p-6 ${theme.surface} border ${theme.border} rounded-sm flex flex-col justify-between gap-4`}
                  >
                    <div>
                      <h3 className="font-heading text-lg font-bold text-white">
                        {subteam.name}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                        {subteam.description}
                      </p>
                    </div>

                    {subteam.techStack.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/10">
                        {subteam.techStack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 bg-white/5 border border-white/10 text-zinc-300 font-mono text-[11px] rounded-sm"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 3. Gallery (Pics & Videos) */}
        {project.gallery.length > 0 && (
          <section className={`py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-b ${theme.border}`}>
            <div className="max-w-6xl mx-auto">
              <div className="mb-8">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Gallery
                </h2>
                <p className="mt-1.5 text-sm text-zinc-400">
                  Field tests, hardware builds, and lab captures.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {project.gallery.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveMedia(item)}
                    className={`group relative aspect-[4/3] overflow-hidden ${theme.surface} border ${theme.border} ${theme.accentBorder} rounded-sm text-left cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400`}
                  >
                    {item.type === "video" ? (
                      <div className="relative size-full">
                        <video
                          src={item.src}
                          muted
                          playsInline
                          className="size-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className={`absolute top-3 right-3 size-8 ${theme.accentBg} flex items-center justify-center rounded-sm`}>
                          <Play className="size-3.5 fill-current" aria-hidden="true" />
                        </div>
                      </div>
                    ) : (
                      <SmartImage
                        localSrc={item.src}
                        fallbackSrc={project.heroImage}
                        alt={item.title}
                        className="size-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="font-heading text-sm font-bold text-white truncate">
                        {item.title}
                      </h3>
                      <p className="text-xs text-zinc-300 line-clamp-1 mt-0.5">
                        {item.caption}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 4. Team Members */}
        <section className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto space-y-10">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Team
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                Students, leads, and faculty advisors behind {project.title}.
              </p>
            </div>

            {/* Leadership */}
            {project.team.leadership.length > 0 && (
              <div>
                <h3 className={`text-xs font-mono font-semibold uppercase tracking-wider ${theme.accentText} mb-3`}>
                  Project Leads
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {project.team.leadership.map((leader) => (
                    <div
                      key={`${leader.role}-${leader.name}`}
                      className={`p-4 ${theme.surface} border ${theme.border} rounded-sm flex items-center justify-between gap-3`}
                    >
                      <div>
                        <span className="text-xs text-zinc-400 block">{leader.role}</span>
                        <span className="font-heading text-base font-bold text-white block mt-0.5">
                          {leader.name}
                        </span>
                      </div>
                      <Award className={`size-4 shrink-0 ${theme.accentText}`} aria-hidden="true" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Subteam Leads */}
            {project.team.subteamLeads && project.team.subteamLeads.length > 0 && (
              <div>
                <h3 className={`text-xs font-mono font-semibold uppercase tracking-wider ${theme.accentText} mb-3`}>
                  Subsystem Leads
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {project.team.subteamLeads.map((group) => (
                    <div
                      key={group.area}
                      className={`p-4 ${theme.surface} border ${theme.border} rounded-sm`}
                    >
                      <span className="text-xs text-zinc-400 block">{group.area}</span>
                      <span className="font-heading text-sm font-bold text-white block mt-0.5">
                        {group.lead}
                      </span>
                      {group.coLeads && group.coLeads.length > 0 && (
                        <p className="text-xs text-zinc-400 mt-1">
                          Co-Leads: {group.coLeads.join(", ")}
                        </p>
                      )}
                      {group.members && group.members.length > 0 && (
                        <p className="text-xs text-zinc-400 mt-2 pt-2 border-t border-white/10">
                          {group.members.join(", ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Members */}
            {project.team.members && project.team.members.length > 0 && (
              <div>
                <h3 className={`text-xs font-mono font-semibold uppercase tracking-wider ${theme.accentText} mb-3`}>
                  Members
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {project.team.members.map((member) => (
                    <div
                      key={member.name}
                      className={`p-3.5 ${theme.surface} border ${theme.border} rounded-sm`}
                    >
                      <span className="text-sm font-semibold text-white block">
                        {member.name}
                      </span>
                      {member.deptOrBatch && (
                        <span className="text-xs font-mono text-zinc-400 block mt-0.5">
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
              <div>
                <h3 className={`text-xs font-mono font-semibold uppercase tracking-wider ${theme.accentText} mb-3`}>
                  Faculty Advisors
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.team.advisors.map((advisor) => (
                    <div
                      key={advisor.name}
                      className={`p-4 ${theme.surface} border ${theme.border} rounded-sm`}
                    >
                      <span className="font-heading text-sm font-bold text-white block">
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
