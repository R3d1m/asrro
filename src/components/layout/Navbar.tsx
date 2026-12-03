"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ArrowUpRight,
  GraduationCap,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname() || "";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Projects", href: "/#fleet" },
    // { label: "Events", href: "#about" },
    { label: "Achievements", href: "/#achievements" },
    { label: "Committee", href: "/#committee" },
    { label: "Media & Press", href: "/#press" },
    { label: "Alumni", href: "/alumni" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-md border-b border-zinc-200 text-black shadow-xs"
          : "bg-[#030712]/60 backdrop-blur-md border-b border-white/10 text-white"
      }`}
    >
      {/* Main Bar */}
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between">
        {/* Brand Logotype */}
        <Link
          href="/"
          className="flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-sm"
        >
          <div className="size-10 flex items-center justify-center transition-transform group-hover:scale-105 shrink-0">
            <img
              src="/images/asrrologo.png"
              alt="ASRRO Logo"
              width={40}
              height={40}
              className="size-full object-contain"
            />
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`font-heading font-bold text-xl tracking-tight transition-colors ${
                isScrolled ? "text-zinc-950" : "text-white"
              }`}
            >
              ASRRO
            </span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.5 font-semibold transition-colors ${
                isScrolled
                  ? "bg-zinc-100 border border-zinc-300 text-zinc-800"
                  : "bg-white/10 border border-white/20 text-cyan-300"
              }`}
            >
              CUET
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-1 text-sm font-medium">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`px-3.5 py-2 rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isScrolled
                  ? "text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100"
                  : "text-zinc-200 hover:text-white hover:bg-white/10"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Action CTAs */}
        <div className="hidden sm:flex items-center gap-2.5">
          {/* <Link
            href="/alumni"
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              pathname.startsWith("/alumni")
                ? "bg-zinc-950 text-white border-zinc-950"
                : isScrolled
                  ? "bg-zinc-100 text-zinc-900 border-zinc-300 hover:bg-zinc-200"
                  : "bg-white/10 text-white border-white/20 hover:bg-white/20"
            }`}
          >
            <GraduationCap className="size-3.5" aria-hidden="true" />
            <span>Alumni</span>
          </Link> */}

          <Link
            href="/join"
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              isScrolled
                ? "bg-zinc-950 text-white hover:bg-zinc-800"
                : "bg-cyan-400 text-zinc-950 hover:bg-cyan-300"
            }`}
          >
            <span>Join</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>

          <a
            href="mailto:asrro@cuet.ac.bd"
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-sm border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              isScrolled
                ? "bg-white text-zinc-900 border-zinc-300 hover:border-zinc-950 hover:bg-zinc-50"
                : "bg-white/10 text-white border-white/20 hover:bg-white/20"
            }`}
          >
            <span>Contact</span>
          </a>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`lg:hidden p-2.5 border rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
            isScrolled
              ? "bg-zinc-100 border-zinc-300 text-zinc-900"
              : "bg-white/10 border-white/20 text-white"
          }`}
          aria-label="Toggle menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className={`lg:hidden px-4 pt-3 pb-6 border-b shadow-lg ${
            isScrolled
              ? "bg-white border-zinc-200 text-zinc-950"
              : "bg-[#030712]/95 backdrop-blur-xl border-white/15 text-white"
          }`}
        >
          <div className="flex flex-col space-y-1 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-3 border-b transition-colors ${
                  isScrolled
                    ? "text-zinc-800 hover:bg-zinc-100 hover:text-zinc-950 border-zinc-100"
                    : "text-zinc-200 hover:bg-white/10 hover:text-white border-white/10"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 flex flex-col gap-2">
              <Link
                href="/alumni"
                onClick={() => setMobileMenuOpen(false)}
                className={`w-full flex items-center justify-center gap-2 py-3 text-xs font-semibold border rounded-sm ${
                  pathname.startsWith("/alumni")
                    ? "bg-zinc-950 text-white border-zinc-950"
                    : isScrolled
                      ? "bg-zinc-100 text-zinc-900 border-zinc-300"
                      : "bg-white/10 text-white border-white/20 hover:bg-white/20"
                }`}
              >
                <GraduationCap className="size-3.5" aria-hidden="true" />
                <span>Distinguished Alumni</span>
              </Link>
              <Link
                href="/join"
                onClick={() => setMobileMenuOpen(false)}
                className={`w-full flex items-center justify-center gap-2 py-3 text-xs font-semibold rounded-sm ${
                  isScrolled
                    ? "bg-zinc-950 text-white"
                    : "bg-cyan-400 text-zinc-950"
                }`}
              >
                <span>Join ASRRO</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={`w-full flex items-center justify-center gap-2 py-2.5 text-xs font-medium ${
                  isScrolled ? "text-zinc-600 hover:text-zinc-950" : "text-zinc-400 hover:text-white"
                }`}
              >
                <span>Committee Terminal</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
