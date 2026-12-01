import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { allProjectsList } from "@/data/projectsData";

interface ProjectSwitcherProps {
  currentSlug: string;
  theme?: "dark" | "light" | "tactical" | "cyber";
}

export default function ProjectSwitcher({ currentSlug, theme = "light" }: ProjectSwitcherProps) {
  const currentIndex = allProjectsList.findIndex((p) => p.slug === currentSlug);
  const prevProject = allProjectsList[(currentIndex - 1 + allProjectsList.length) % allProjectsList.length];
  const nextProject = allProjectsList[(currentIndex + 1) % allProjectsList.length];

  const isDark = theme === "dark" || theme === "tactical";

  return (
    <section
      aria-label="Other projects"
      className={`py-10 px-4 sm:px-6 lg:px-8 border-t ${
        isDark ? "bg-black/60 border-white/10 text-white" : "bg-zinc-100 border-zinc-200 text-zinc-950"
      }`}
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-5">
          <span className="text-xs font-medium text-zinc-400">
            More Projects
          </span>
          <Link
            href="/#fleet"
            className="text-xs font-semibold text-cyan-400 hover:underline underline-offset-4"
          >
            All Projects
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href={`/projects/${prevProject.slug}`}
            className={`group p-4 border rounded-sm transition-colors flex items-center gap-3 ${
              isDark
                ? "bg-zinc-900/70 border-white/10 hover:border-cyan-400/60"
                : "bg-white border-zinc-200 hover:border-zinc-950"
            }`}
          >
            <ArrowLeft className="size-4 text-cyan-400 shrink-0 group-hover:-translate-x-0.5 transition-transform" aria-hidden="true" />
            <div className="min-w-0">
              <span className="text-[11px] text-zinc-400 block">Previous</span>
              <h4 className="font-heading text-sm sm:text-base font-bold truncate">
                {prevProject.title}
              </h4>
            </div>
          </Link>

          <Link
            href={`/projects/${nextProject.slug}`}
            className={`group p-4 border rounded-sm transition-colors flex items-center justify-end gap-3 text-right ${
              isDark
                ? "bg-zinc-900/70 border-white/10 hover:border-cyan-400/60"
                : "bg-white border-zinc-200 hover:border-zinc-950"
            }`}
          >
            <div className="min-w-0">
              <span className="text-[11px] text-zinc-400 block">Next</span>
              <h4 className="font-heading text-sm sm:text-base font-bold truncate">
                {nextProject.title}
              </h4>
            </div>
            <ArrowRight className="size-4 text-cyan-400 shrink-0 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
