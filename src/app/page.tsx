import React from "react";
import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/home/HeroSection";
import KineticMarquee from "@/components/ui/KineticMarquee";
import InteractiveFleetExplorer from "@/components/home/InteractiveFleetExplorer";
import AchievementsSection from "@/components/home/AchievementsSection";
import ExecutiveCommittee from "@/components/home/ExecutiveCommittee";
import MediaPress from "@/components/home/MediaPress";
import Footer from "@/components/layout/Footer";
import { getAchievementsSectionFromDb } from "@/lib/db";

export const dynamic = "force-dynamic";

const marqueeAccolades = [
  { text: "World Champion", badge: "NASA GSC 2025", accent: "amber" as const },
  { text: "Global Space Challenge 2025", badge: "499.8 / 500", accent: "amber" as const },
  { text: "First Sounding Rocket in CUET", badge: "STARLAP Genesis-I", accent: "cyan" as const },
  { text: "Chittagong University of Engineering & Technology", badge: "Bangladesh", accent: "black" as const },
  { text: "Best Team Video Award", badge: "International", accent: "amber" as const },
  { text: "Andromeda M31 Astrometric Observation", badge: "160 mm Optics", accent: "cyan" as const },
];

export default async function HomePage() {
  const achievementsSection = await getAchievementsSectionFromDb();

  return (
    <div className="relative min-h-screen bg-white text-zinc-950 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1">
        <HeroSection />
        <KineticMarquee items={marqueeAccolades} direction="left" />
        <InteractiveFleetExplorer />
        {/* <AchievementsSection
          heading={achievementsSection.heading}
          subtitle={achievementsSection.subtitle}
          items={achievementsSection.items}
        /> */}
        <ExecutiveCommittee />
        <MediaPress />
      </main>

      <Footer />
    </div>
  );
}
