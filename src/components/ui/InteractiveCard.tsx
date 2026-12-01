import React from "react";

interface InteractiveCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: "cyan" | "amber" | "monochrome";
  reticles?: boolean;
}

export default function InteractiveCard({
  children,
  className = "",
}: InteractiveCardProps) {
  return (
    <div
      className={`group relative bg-white border border-zinc-200 hover:border-zinc-950 rounded-sm transition-colors duration-200 ${className}`}
    >
      {children}
    </div>
  );
}
