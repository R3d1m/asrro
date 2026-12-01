import React from "react";
import InteractiveCard from "../ui/InteractiveCard";
import SmartImage from "../ui/SmartImage";
import {
  AchievementsSectionContent,
  DEFAULT_ACHIEVEMENTS_HEADING,
  DEFAULT_ACHIEVEMENTS_SUBTITLE,
  defaultAchievements,
} from "@/data/achievementsData";

type AchievementsSectionProps = Partial<AchievementsSectionContent>;

export default function AchievementsSection({
  heading = DEFAULT_ACHIEVEMENTS_HEADING,
  subtitle = DEFAULT_ACHIEVEMENTS_SUBTITLE,
  items = defaultAchievements,
}: AchievementsSectionProps) {
  const achievements = items;

  return (
    <section id="achievements" className="py-16 sm:py-20 px-4 sm:px-8 lg:px-12 bg-white border-b border-zinc-200 scroll-mt-20">
      <div className="max-w-[90rem] mx-auto">
        <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-14">
          <h2 className="font-heading text-3xl sm:text-5xl font-bold text-zinc-950 tracking-tight">
            {heading}
          </h2>

          <p className="mt-3 text-zinc-600 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {achievements.map((item) => {
            const primaryImage = item.localImage || item.fallbackImage;
            const backupImage = item.fallbackImage || item.localImage;

            return (
              <InteractiveCard key={item.id || item.title} className="h-full overflow-hidden">
                <div className="flex flex-col h-full bg-white">
                  <div className="relative h-60 w-full overflow-hidden border-b border-zinc-200 bg-zinc-900">
                    <SmartImage
                      localSrc={primaryImage}
                      fallbackSrc={backupImage}
                      alt={item.title}
                      className="size-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                    <div className="absolute top-4 left-4 flex items-center gap-2">
                      <span
                        className={`font-mono text-xs font-semibold px-2.5 py-1 rounded-sm ${
                          item.featured ? "bg-cyan-400 text-zinc-950" : "bg-zinc-950 text-white"
                        }`}
                      >
                        {item.badge}
                      </span>
                      <span className="font-mono text-xs text-white bg-black/80 px-2 py-1 rounded-sm">
                        {item.year}
                      </span>
                    </div>

                    {item.score && (
                      <div className="absolute bottom-4 left-4 font-mono">
                        <span className="text-[11px] text-zinc-300 uppercase tracking-wider block">
                          Score Record
                        </span>
                        <span className="text-xl font-bold text-white tabular-nums">
                          {item.score}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-6 sm:p-8 flex flex-col justify-between flex-1">
                    <div>
                      <h3 className="font-heading text-2xl font-bold text-zinc-950 tracking-tight">
                        {item.title}
                      </h3>
                      <p className="font-mono text-xs text-cyan-700 font-semibold mt-1">
                        {item.organizer}
                      </p>
                      <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
                        {item.details}
                      </p>
                    </div>
                  </div>
                </div>
              </InteractiveCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
