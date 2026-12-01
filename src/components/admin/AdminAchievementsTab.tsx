"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  ExternalLink,
  Pencil,
  Save,
  X,
  Trophy,
  CheckCircle2,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  Star,
} from "lucide-react";
import {
  AchievementItem,
  DEFAULT_ACHIEVEMENTS_HEADING,
  DEFAULT_ACHIEVEMENTS_SUBTITLE,
} from "@/data/achievementsData";

function createEmptyAchievement(): AchievementItem {
  return {
    id: "",
    year: String(new Date().getFullYear()),
    badge: "",
    title: "",
    organizer: "",
    score: "",
    featured: false,
    localImage: "/images/achievements/nasa-world-champion.jpg",
    fallbackImage:
      "https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=1000&q=80",
    details: "",
  };
}

export default function AdminAchievementsTab() {
  const [heading, setHeading] = useState(DEFAULT_ACHIEVEMENTS_HEADING);
  const [subtitle, setSubtitle] = useState(DEFAULT_ACHIEVEMENTS_SUBTITLE);
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [savingHeader, setSavingHeader] = useState(false);
  const [editing, setEditing] = useState<AchievementItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [savingItem, setSavingItem] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fetchAchievements = async (withLoader = true) => {
    if (withLoader) setLoading(true);
    try {
      const res = await fetch("/api/achievements");
      const data = await res.json();
      if (data.success) {
        setHeading(data.heading || DEFAULT_ACHIEVEMENTS_HEADING);
        setSubtitle(data.subtitle || DEFAULT_ACHIEVEMENTS_SUBTITLE);
        setAchievements(Array.isArray(data.achievements) ? data.achievements : []);
      } else {
        setFeedback({
          type: "error",
          text: data.error || "Failed to load achievements.",
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to load achievements." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/achievements");
        const data = await res.json();
        if (!active) return;
        if (data.success) {
          setHeading(data.heading || DEFAULT_ACHIEVEMENTS_HEADING);
          setSubtitle(data.subtitle || DEFAULT_ACHIEVEMENTS_SUBTITLE);
          setAchievements(Array.isArray(data.achievements) ? data.achievements : []);
        } else {
          setFeedback({
            type: "error",
            text: data.error || "Failed to load achievements.",
          });
        }
      } catch {
        if (active) {
          setFeedback({ type: "error", text: "Failed to load achievements." });
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveHeader = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingHeader(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/achievements", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "header", heading, subtitle }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Failed to save section header.",
        });
        return;
      }
      setFeedback({
        type: "success",
        text: data.message || "Achievements section header updated.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while saving section header.",
      });
    } finally {
      setSavingHeader(false);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingItem(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/achievements", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Failed to save achievement.",
        });
        return;
      }
      setFeedback({
        type: "success",
        text: data.message || "Achievement saved.",
      });
      setEditing(null);
      await fetchAchievements();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while saving achievement.",
      });
    } finally {
      setSavingItem(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}" from Achievements?`)) return;
    setFeedback(null);

    try {
      const res = await fetch(
        `/api/achievements?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        }
      );
      const data = await res.json();
      if (res.ok) {
        setAchievements((prev) => prev.filter((item) => item.id !== id));
        if (editing?.id === id) setEditing(null);
        setFeedback({ type: "success", text: `Deleted "${title}".` });
      } else {
        setFeedback({
          type: "error",
          text: data.error || "Failed to delete achievement.",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while deleting achievement.",
      });
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= achievements.length) return;

    const reordered = [...achievements];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    setAchievements(reordered);
    setReordering(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/achievements", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "reorder",
          orderedIds: reordered.map((item) => item.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Failed to update achievement order.",
        });
        await fetchAchievements();
      } else {
        setFeedback({
          type: "success",
          text: "Achievement display order updated.",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while reordering achievements.",
      });
      await fetchAchievements();
    } finally {
      setReordering(false);
    }
  };

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-white">
            Achievements Section Manager ({achievements.length})
          </h2>
          <p className="text-zinc-400 font-sans text-xs mt-0.5">
            Edit the homepage achievements header, add new laurels, update details/images, or reorder cards.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/#achievements"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 rounded-sm transition-colors"
          >
            <span>Preview Section</span>
            <ExternalLink className="size-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => {
              setIsNew(true);
              setEditing(createEmptyAchievement());
              setFeedback(null);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-zinc-950 font-bold rounded-sm transition-colors cursor-pointer"
          >
            <Plus className="size-4" />
            <span>New Achievement</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 border rounded-sm flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-300"
              : "bg-red-950/50 border-red-500/40 text-red-300"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <AlertTriangle className="size-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Section Header Settings */}
      <form
        onSubmit={handleSaveHeader}
        className="p-5 bg-zinc-900 border border-zinc-800 rounded-lg space-y-4"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <h3 className="font-heading text-sm font-bold text-white flex items-center gap-2">
            <Trophy className="size-4 text-cyan-300" />
            <span>Section Header Copy</span>
          </h3>
          <button
            type="submit"
            disabled={savingHeader}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-zinc-800 hover:bg-cyan-400 text-white hover:text-zinc-950 font-bold rounded-sm transition-colors cursor-pointer disabled:opacity-50"
          >
            <Save className="size-3.5" />
            <span>{savingHeader ? "Saving..." : "Save Header"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-zinc-400 mb-1">Section Title *</label>
            <input
              type="text"
              required
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              className="w-full px-3 py-2 bg-black border border-white/15 text-white font-sans text-sm focus:border-cyan-300 focus:outline-none"
              placeholder="Proof of Global Laurels"
            />
          </div>

          <div>
            <label className="block text-zinc-400 mb-1">
              Section Subtitle *
            </label>
            <input
              type="text"
              required
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3 py-2 bg-black border border-white/15 text-white font-sans text-sm focus:border-cyan-300 focus:outline-none"
              placeholder="Demonstrated engineering validation on the world stage..."
            />
          </div>
        </div>
      </form>

      {/* Item Editor Panel */}
      {editing && (
        <form
          onSubmit={handleSaveItem}
          className="p-6 bg-zinc-900 border border-zinc-700 rounded-lg space-y-5"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-heading text-base font-bold text-cyan-300 flex items-center gap-2">
              <Trophy className="size-4" />
              <span>
                {isNew ? "Add New Achievement" : `Edit: ${editing.title}`}
              </span>
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1 text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Close editor"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-400 mb-1">
                Achievement Title *
              </label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
                className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                placeholder="e.g. Global Space Challenge 2025"
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">
                Organizer / Authority *
              </label>
              <input
                type="text"
                required
                value={editing.organizer}
                onChange={(e) =>
                  setEditing({ ...editing, organizer: e.target.value })
                }
                className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                placeholder="e.g. Under the Patronage of NASA"
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Badge Label *</label>
              <input
                type="text"
                required
                value={editing.badge}
                onChange={(e) =>
                  setEditing({ ...editing, badge: e.target.value })
                }
                className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                placeholder="e.g. World Champion"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-zinc-400 mb-1">Year *</label>
                <input
                  type="text"
                  required
                  value={editing.year}
                  onChange={(e) =>
                    setEditing({ ...editing, year: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                  placeholder="e.g. 2025"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">
                  Score / Milestone
                </label>
                <input
                  type="text"
                  value={editing.score || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, score: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                  placeholder="e.g. 499.8 / 500"
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">
                Primary Image Path / URL
              </label>
              <input
                type="text"
                value={editing.localImage}
                onChange={(e) =>
                  setEditing({ ...editing, localImage: e.target.value })
                }
                className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                placeholder="/images/achievements/... or https://..."
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">
                Fallback Image URL
              </label>
              <input
                type="text"
                value={editing.fallbackImage}
                onChange={(e) =>
                  setEditing({ ...editing, fallbackImage: e.target.value })
                }
                className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                placeholder="https://images.unsplash.com/..."
              />
            </div>
          </div>

          <div>
            <label className="inline-flex items-center gap-2 cursor-pointer select-none text-zinc-200">
              <input
                type="checkbox"
                checked={Boolean(editing.featured)}
                onChange={(e) =>
                  setEditing({ ...editing, featured: e.target.checked })
                }
                className="size-4 accent-cyan-300 cursor-pointer"
              />
              <Star className="size-3.5 text-cyan-300" />
              <span>Highlight badge in cyan (Featured laurel)</span>
            </label>
          </div>

          <div>
            <label className="block text-zinc-400 mb-1">Details *</label>
            <textarea
              required
              rows={3}
              value={editing.details}
              onChange={(e) =>
                setEditing({ ...editing, details: e.target.value })
              }
              className="w-full px-3 py-2 bg-black border border-white/15 text-white font-sans text-sm focus:border-cyan-300 focus:outline-none"
              placeholder="Describe the milestone, technical achievement, or award significance..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 bg-zinc-900 border border-white/15 text-zinc-300 hover:text-white rounded-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingItem}
              className="inline-flex items-center gap-2 px-5 py-2 bg-cyan-400 hover:bg-cyan-300 text-zinc-950 font-bold rounded-sm cursor-pointer disabled:opacity-60"
            >
              <Save className="size-4" />
              <span>
                {savingItem
                  ? "Saving..."
                  : isNew
                  ? "Add Achievement"
                  : "Save Changes"}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Existing Achievements List */}
      {loading ? (
        <div className="p-8 text-center text-zinc-400 border border-white/10 bg-zinc-950 rounded-lg">
          Loading achievements...
        </div>
      ) : achievements.length === 0 ? (
        <div className="p-8 text-center text-zinc-400 border border-white/10 bg-zinc-950 rounded-lg">
          No achievements found. Click &quot;New Achievement&quot; to add one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((item, idx) => (
            <div
              key={item.id}
              className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                <img
                  src={item.localImage || item.fallbackImage}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (item.fallbackImage && img.src !== item.fallbackImage) {
                      img.src = item.fallbackImage;
                    }
                  }}
                  alt={item.title}
                  className="size-16 object-cover rounded-sm border border-white/15 shrink-0 bg-black"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-bold rounded-sm ${
                        item.featured
                          ? "bg-cyan-400 text-zinc-950"
                          : "bg-zinc-800 text-zinc-200"
                      }`}
                    >
                      {item.badge}
                    </span>
                    <span className="text-[10px] text-zinc-400">
                      {item.year}
                    </span>
                    {item.score && (
                      <span className="text-[10px] text-cyan-300 font-semibold">
                        · {item.score}
                      </span>
                    )}
                  </div>
                  <h3 className="font-heading text-sm font-bold text-white truncate">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                    {item.organizer}
                  </p>
                  <p className="text-[11px] text-zinc-500 font-sans line-clamp-2 mt-1">
                    {item.details}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={reordering || idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    className="p-1.5 bg-white/5 hover:bg-white/15 text-zinc-300 rounded-sm cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Move Up"
                  >
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={reordering || idx === achievements.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    className="p-1.5 bg-white/5 hover:bg-white/15 text-zinc-300 rounded-sm cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Move Down"
                  >
                    <ArrowDown className="size-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNew(false);
                      setEditing(structuredClone(item));
                      setFeedback(null);
                    }}
                    className="p-2 bg-cyan-400/15 hover:bg-cyan-400/30 text-cyan-300 rounded-sm cursor-pointer"
                    title="Edit Achievement"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id, item.title)}
                    className="p-2 bg-red-950/40 hover:bg-red-900/60 text-red-400 rounded-sm cursor-pointer"
                    title="Delete Achievement"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
