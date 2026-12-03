import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PressArchiveClient from "@/components/news/PressArchiveClient";
import { getPressNewsFromDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Press Archive | ASRRO CUET",
  description:
    "Browse newspaper articles, international competition coverage, and official university bulletins featuring ASRRO at CUET.",
};

export default async function NewsArchivePage() {
  const pressItems = await getPressNewsFromDb();

  return (
    <div className="relative min-h-screen bg-zinc-50 text-zinc-950 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1">
        <PressArchiveClient items={pressItems} />
      </main>
      <Footer />
    </div>
  );
}
