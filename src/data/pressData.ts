export interface PressNewsItem {
  id: number;
  title: string;
  source: string;
  url: string;
  date: string;
  snippet: string;
  imageUrl: string;
  fallbackImage?: string;
  category: string;
}

export const DEFAULT_PRESS_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1000&q=80";

export const defaultPressNews: PressNewsItem[] = [
  {
    id: 1,
    title: "CUET's Team ASRRO Clinches World Championship in Global Space Challenge 2025",
    source: "The Daily Star",
    url: "https://www.thedailystar.net",
    date: "2025",
    snippet:
      "Demonstrating groundbreaking aerospace engineering and scoring 499.8 out of 500, Chittagong University of Engineering & Technology students clinch top global honors under NASA patronage.",
    imageUrl: "/images/projects/taurus.jpg",
    fallbackImage:
      "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1000&q=80",
    category: "National Press",
  },
  {
    id: 2,
    title: "চুয়েটের শিক্ষার্থীদের তৈরি প্রথম সাউন্ডিং রকেট ‘স্টারল্যাপ’",
    source: "Prothom Alo",
    url: "https://www.prothomalo.com",
    date: "2025",
    snippet:
      "অ্যান্ড্রোমিডা স্পেস অ্যান্ড রোবোটিক্স রিসার্চ অর্গানাইজেশনের একদল তরুণ প্রকৌশলী তৈরি করেছেন নিজস্ব সলিড প্রোপেলান্ট নির্ভর সাউন্ডিং রকেট।",
    imageUrl: "/images/projects/starlap.png",
    fallbackImage:
      "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=80",
    category: "National Press",
  },
  {
    id: 3,
    title: "Vice-Chancellor Commends ASRRO's International Aerospace Milestones",
    source: "CUET Official Bulletin",
    url: "https://www.cuet.ac.bd",
    date: "2025",
    snippet:
      "University administration pledges sustained laboratory infrastructure backing and testing ground clearance for student rocketry and autonomous rover teams.",
    imageUrl: "/images/projects/asrroscope.jpg",
    fallbackImage:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80",
    category: "University Bulletin",
  },
];
