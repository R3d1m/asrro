import React from "react";
import Link from "next/link";
import { MapPin, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative bg-white border-t border-zinc-200 text-zinc-600 font-sans">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-8 lg:px-12 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-zinc-200">
          {/* Col 1 & 2: Branding & Affiliation */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="size-10 flex items-center justify-center shrink-0">
                <img
                  src="/images/asrrologo.png"
                  alt="ASRRO Logo"
                  width={40}
                  height={40}
                  className="size-full object-contain"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-heading font-bold text-2xl text-zinc-950 tracking-tight">
                  ASRRO
                </span>
                <span className="text-xs font-mono text-zinc-800 bg-zinc-100 border border-zinc-300 px-2 py-0.5 font-semibold">
                  CUET
                </span>
              </div>
            </div>

            <p className="text-sm text-zinc-700 leading-relaxed max-w-sm">
              <strong className="text-zinc-950 font-semibold">
                Andromeda Space and Robotics Research Organization
              </strong>
            </p>

            <div className="space-y-2 pt-1 text-xs text-zinc-600">
              <div className="flex items-center gap-2">
                <MapPin className="size-3.5 text-zinc-900 shrink-0" aria-hidden="true" />
                <span>CUET Campus, Raozan, Chattogram-4349, Bangladesh</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="size-3.5 text-zinc-900 shrink-0" aria-hidden="true" />
                <a
                  href="mailto:asrro@cuet.ac.bd"
                  className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors"
                >
                  asrro@cuet.ac.bd
                </a>
              </div>
            </div>
          </div>

          {/* Col 3: Research Fleet */}
          <div>
            <h4 className="font-heading text-sm font-bold text-zinc-950 mb-4">
              Research Programs
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/projects/starlap" className="hover:text-zinc-950 transition-colors block">
                  STARLAP Sounding Rocket
                </Link>
              </li>
              <li>
                <Link href="/projects/asrroscope" className="hover:text-zinc-950 transition-colors block">
                  ASRROSCOPE Observatory
                </Link>
              </li>
              <li>
                <Link href="/projects/cuas-uav" className="hover:text-zinc-950 transition-colors block">
                  C-UAS Autonomous UAV
                </Link>
              </li>
              <li>
                <Link href="/projects/canal-drone" className="hover:text-zinc-950 transition-colors block">
                  Canal Survey Drone
                </Link>
              </li>
              <li>
                <Link href="/projects/cuet-bus" className="hover:text-zinc-950 transition-colors block">
                  My CUET Bus Transit
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Organization */}
          <div>
            <h4 className="font-heading text-sm font-bold text-zinc-950 mb-4">
              Organization
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/#fleet" className="hover:text-zinc-950 transition-colors block">
                  Research Fleet
                </Link>
              </li>
              <li>
                <Link href="/#achievements" className="hover:text-zinc-950 transition-colors block">
                  Global Laurels
                </Link>
              </li>
              <li>
                <Link href="/#committee" className="hover:text-zinc-950 transition-colors block">
                  Executive Committee
                </Link>
              </li>
              <li>
                <Link
                  href="/alumni"
                  className="text-zinc-950 font-semibold hover:text-cyan-700 transition-colors inline-flex items-center gap-2"
                >
                  <span>Distinguished Alumni</span>
                </Link>
              </li>
              <li>
                <Link href="/#press" className="hover:text-zinc-950 transition-colors block">
                  News &amp; Press
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-zinc-600 hover:text-zinc-950 transition-colors block text-xs">
                  Committee Terminal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-600">
          <p>© 2026 Andromeda Space &amp; Robotics Research Organization (ASRRO), CUET.</p>
          <div className="flex items-center gap-6 font-medium">
            <a
              href="https://facebook.com/asrro2012"
              target="_blank"
              rel="noreferrer"
              className="hover:text-zinc-950 transition-colors"
            >
              Facebook
            </a>
            <a
              href="https://linkedin.com/company/andromeda-space-robotics-research-organization/"
              target="_blank"
              rel="noreferrer"
              className="hover:text-zinc-950 transition-colors"
            >
              LinkedIn
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-zinc-950 transition-colors"
            >
              YouTube
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
