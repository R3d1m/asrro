"use client";

import React from "react";
import Link from "next/link";
import AndromedaVideoBackground from "../galaxy/AndromedaVideoBackground";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export default function HeroSection() {
  const stats = [
    { value: "5+", label: "Active Programs", sub: "Rocketry, UAV & Optics" },
    { value: "500+", label: "Members", sub: "Across 12 departments" },
    { value: "1st", label: "In Bangladesh", sub: "Student Sounding Rocket" },
    { value: "12+", label: "Laurels", sub: "National & Global" },
  ];

  return (
    <section className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#030712] text-white pt-24 pb-8 sm:pt-28 sm:pb-10 border-b border-zinc-900">
      {/* Zoomed-Out Infinite Andromeda Video Background */}
      <AndromedaVideoBackground />

      {/* Main Centered Typography Content (Galaxy Core Uncovered) */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 text-center my-auto py-4">
        <h1 className="font-display text-[clamp(1.45rem,5.4vw,3.85rem)] font-bold tracking-[0.01em] uppercase leading-[1.06] text-white text-balance drop-shadow-[0_4px_24px_rgba(3,7,18,0.75)]">
          <span className="block">Engineered for</span>
          <span className="block text-cyan-300 mt-1.5">
            the Universe.
          </span>
        </h1>

        {/* Central Gap for Unobstructed Galaxy Nucleus + Lowered Paragraph */}
        <div className="mt-14 sm:mt-20 lg:mt-24 max-w-2xl mx-auto">
          <div className="px-6 py-4 bg-zinc-950/70 backdrop-blur-md border border-white/15 rounded-sm">
            <p className="text-sm md:text-base text-zinc-100 font-sans leading-relaxed">
              Andromeda Space and Robotics Research Organization (ASRRO) designs, builds, and launches Bangladesh&apos;s first student-built sounding rockets, autonomous aerial systems, and deep-space instrumentation at CUET.
            </p>
          </div>
        </div>

        {/* Centered Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5 text-sm font-semibold">
          <Link
            href="/join"
            className="inline-flex items-center gap-2 px-7 py-3 bg-cyan-400 hover:bg-cyan-300 text-zinc-950 rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <span>Join ASRRO</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>

          <a
            href="#fleet"
            className="inline-flex items-center gap-2 px-6 py-3 bg-zinc-950/60 hover:bg-zinc-900 text-white border border-white/25 hover:border-white/60 rounded-sm transition-colors backdrop-blur-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>Explore Fleet</span>
            <ArrowUpRight className="size-4 text-zinc-300" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Bottom Stats Strip */}
      <div className="relative z-10 w-full pt-4">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {stats.map((item) => (
            <div
              key={item.label}
              className="py-3 px-3 bg-zinc-950/55 border-t border-b border-white/15"
            >
              <span className="block font-heading text-3xl sm:text-4xl font-bold text-cyan-300 tracking-tight tabular-nums">
                {item.value}
              </span>
              <span className="block text-xs font-semibold text-white mt-1">
                {item.label}
              </span>
              <span className="block text-[11px] text-zinc-300 mt-0.5">
                {item.sub}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
