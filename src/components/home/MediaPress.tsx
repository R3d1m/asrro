import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import InteractiveCard from "../ui/InteractiveCard";
import SmartImage from "../ui/SmartImage";
import { ContourLines } from "@/components/contour-lines";

export default function MediaPress() {
  const pressItems = [
    {
      outlet: "The Daily Star",
      title: "CUET's Team ASRRO Clinches World Championship in Global Space Challenge 2025",
      date: "National Daily",
      localImage: "/images/press/daily-star.jpg",
      fallbackImage: "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1000&q=80",
      excerpt: "Demonstrating groundbreaking aerospace engineering and scoring 499.8 out of 500, Chittagong University of Engineering & Technology students clinch top global honors under NASA patronage.",
      url: "https://thedailystar.net",
    },
    {
      outlet: "Prothom Alo",
      title: "চুয়েটের শিক্ষার্থীদের তৈরি প্রথম সাউন্ডিং রকেট ‘স্টারল্যাপ’",
      date: "Leading Daily",
      localImage: "/images/press/prothom-alo.jpg",
      fallbackImage: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=80",
      excerpt: "অ্যান্ড্রোমিডা স্পেস অ্যান্ড রোবোটিক্স রিসার্চ অর্গানাইজেশনের একদল তরুণ প্রকৌশলী তৈরি করেছেন নিজস্ব সলিড প্রোপেলান্ট নির্ভর সাউন্ডিং রকেট।",
      url: "https://prothomalo.com",
    },
    {
      outlet: "CUET Press Communiqué",
      title: "Vice-Chancellor Commends ASRRO's International Aerospace Milestones",
      date: "Official Bulletin",
      localImage: "/images/press/cuet-bulletin.jpg",
      fallbackImage: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80",
      excerpt: "University administration pledges sustained laboratory infrastructure backing and testing ground clearance for student rocketry and autonomous rover teams.",
      url: null,
    },
  ];

  return (
    <section id="press" className="border-b border-zinc-200 scroll-mt-20">
      <ContourLines className="bg-zinc-50 py-16 sm:py-20 px-4 sm:px-8 lg:px-12">
      <div className="relative z-10 max-w-[90rem] mx-auto">
        <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-14">
          <h2 className="font-heading text-3xl sm:text-5xl font-bold text-zinc-950 tracking-tight">
            In The Headlines
          </h2>

          <p className="mt-3 text-zinc-600 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            Coverage across national dailies, television broadcasts, and university bulletins.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {pressItems.map((item) => (
            <InteractiveCard key={item.title} className="h-full overflow-hidden">
              <div className="flex flex-col justify-between h-full bg-white">
                <div className="relative h-48 w-full overflow-hidden border-b border-zinc-200 bg-zinc-900">
                  <SmartImage
                    localSrc={item.localImage}
                    fallbackSrc={item.fallbackImage}
                    alt={item.title}
                    className="size-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

                  <div className="absolute top-3 left-3 bg-zinc-950 text-white font-mono text-[11px] font-semibold px-2.5 py-1 rounded-sm">
                    {item.outlet}
                  </div>

                  <div className="absolute bottom-3 right-3 font-mono text-[11px] text-zinc-200 bg-black/80 px-2 py-0.5 rounded-sm">
                    {item.date}
                  </div>
                </div>

                <div className="p-6 flex flex-col justify-between flex-1">
                  <div>
                    <h3 className="font-heading text-xl font-bold text-zinc-950 leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm text-zinc-600 leading-relaxed line-clamp-3">
                      {item.excerpt}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-200 flex items-center justify-between text-xs font-medium">
                    <span className="text-zinc-500 font-mono">Press Desk</span>
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-zinc-950 hover:text-cyan-700 inline-flex items-center gap-1 transition-colors"
                      >
                        <span>Read Clipping</span>
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="text-zinc-500">University Archive</span>
                    )}
                  </div>
                </div>
              </div>
            </InteractiveCard>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-center">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-zinc-300 hover:border-zinc-950 rounded-sm text-sm font-semibold text-zinc-950 hover:bg-zinc-950 hover:text-white transition-colors"
          >
            <span>Full Press Archive</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
      </ContourLines>
    </section>
  );
}
