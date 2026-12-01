import React from "react";

interface MarqueeItem {
  text: string;
  badge?: string;
  accent?: "cyan" | "amber" | "black";
}

interface KineticMarqueeProps {
  items: MarqueeItem[];
  direction?: "left" | "right";
  className?: string;
}

export default function KineticMarquee({
  items,
  direction = "left",
  className = "",
}: KineticMarqueeProps) {
  const animClass = direction === "left" ? "animate-marquee-left" : "animate-marquee-right";

  return (
    <div
      aria-label="Organization highlights"
      className={`relative w-full overflow-hidden border-y border-zinc-200 bg-zinc-50 py-3 ${className}`}
    >
      <div className={animClass}>
        {[...items, ...items].map((item, idx) => {
          const badgeColor =
            item.accent === "amber"
              ? "bg-cyan-100 text-cyan-900 border-cyan-300"
              : item.accent === "cyan"
              ? "bg-sky-100 text-sky-900 border-sky-300"
              : "bg-zinc-200 text-zinc-900 border-zinc-300";

          return (
            <div key={idx} className="flex items-center gap-4 px-5 shrink-0">
              <span className="font-heading font-bold text-sm tracking-tight text-zinc-950">
                {item.text}
              </span>

              {item.badge && (
                <span
                  className={`font-mono text-[11px] font-semibold px-2 py-0.5 border rounded-sm ${badgeColor}`}
                >
                  {item.badge}
                </span>
              )}

              <span aria-hidden="true" className="text-zinc-300 text-xs">
                •
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
