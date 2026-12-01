export interface AchievementItem {
  id: string;
  year: string;
  badge: string;
  title: string;
  organizer: string;
  score?: string;
  featured?: boolean;
  localImage: string;
  fallbackImage: string;
  details: string;
  sortOrder?: number;
}

export interface AchievementsSectionContent {
  heading: string;
  subtitle: string;
  items: AchievementItem[];
}

export const DEFAULT_ACHIEVEMENTS_HEADING = "Proof of Global Laurels";
export const DEFAULT_ACHIEVEMENTS_SUBTITLE =
  "Demonstrated engineering validation on the world stage, competing against leading international aerospace and robotics universities.";

export const defaultAchievements: AchievementItem[] = [
  {
    id: "global-space-challenge-2025",
    year: "2025",
    badge: "World Champion",
    title: "Global Space Challenge 2025",
    organizer: "Under the Patronage of NASA",
    score: "499.8 / 500",
    featured: true,
    localImage: "/images/achievements/nasa-world-champion.jpg",
    fallbackImage:
      "https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=1000&q=80",
    details:
      "Team ASRRO emerged as Global Champions, outperforming premier university aerospace teams worldwide with near-perfect technical scores and the 'Best Team Video' award.",
    sortOrder: 0,
  },
  {
    id: "starlap-sounding-rocket-genesis-i",
    year: "2024–25",
    badge: "Historic Milestone",
    title: "STARLAP Sounding Rocket Genesis-I",
    organizer: "Chittagong University of Engineering & Technology",
    score: "Level-1 Suborbital",
    featured: false,
    localImage: "/images/achievements/starlap-launch.jpg",
    fallbackImage:
      "https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&w=1000&q=80",
    details:
      "Engineered and static-fire tested CUET's first student-built solid rocket motor, custom avionics telemetry board, and dual parachute recovery mechanism.",
    sortOrder: 1,
  },
  {
    id: "national-autonomous-robotics-championship",
    year: "2024",
    badge: "National Champion",
    title: "National Autonomous Robotics Championship",
    organizer: "Bangladesh Innovation & Robotics Forum",
    score: "1st Place",
    featured: false,
    localImage: "/images/achievements/robotics-champion.jpg",
    fallbackImage:
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1000&q=80",
    details:
      "Champion in autonomous obstacle navigation and line-maze solving with custom microcontroller architecture and sub-millisecond PID tuning.",
    sortOrder: 2,
  },
  {
    id: "national-space-science-festival",
    year: "2023",
    badge: "Best STEM Innovation",
    title: "National Space Science Festival",
    organizer: "Youth Space Society of Bangladesh",
    score: "Top Honor",
    featured: false,
    localImage: "/images/achievements/optics-award.jpg",
    fallbackImage:
      "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1000&q=80",
    details:
      "Honored for the handcrafted 8-inch Newtonian deep-sky optical telescope and astronomical public outreach sessions across Chattogram Division.",
    sortOrder: 3,
  },
];

export const defaultAchievementsSection: AchievementsSectionContent = {
  heading: DEFAULT_ACHIEVEMENTS_HEADING,
  subtitle: DEFAULT_ACHIEVEMENTS_SUBTITLE,
  items: defaultAchievements,
};
