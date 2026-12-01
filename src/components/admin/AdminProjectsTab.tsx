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
  Rocket,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import type { ProjectData } from "@/data/projectsData";

type ThemeColor = "amber" | "emerald" | "cyan" | "sky" | "blue";

interface AdminProject extends ProjectData {
  themeColor?: ThemeColor;
}

const THEME_OPTIONS: { value: ThemeColor; label: string; dot: string }[] = [
  { value: "cyan", label: "Cyan", dot: "bg-cyan-400" },
  { value: "emerald", label: "Emerald", dot: "bg-emerald-500" },
  { value: "sky", label: "Sky", dot: "bg-sky-500" },
  { value: "blue", label: "Blue", dot: "bg-blue-500" },
];

function createEmptyProject(): AdminProject {
  return {
    slug: "",
    index: "01",
    code: "",
    title: "",
    fullTitle: "",
    category: "",
    status: "ACTIVE PROGRAM",
    subdomain: "asrrocuetbd.org",
    heroImage: "/images/projects/starlap.png",
    summary: "",
    overview: [],
    objectives: [],
    specs: [{ label: "Platform", value: "" }],
    subteams: [],
    gallery: [],
    team: {
      leadership: [],
      members: [],
      advisors: [],
    },
    themeColor: "cyan",
  };
}

export default function AdminProjectsTab() {
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<AdminProject | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      if (data.success && Array.isArray(data.projects)) {
        setProjects(data.projects);
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to load projects." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/projects", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Failed to save project." });
        return;
      }
      setFeedback({ type: "success", text: data.message || "Project saved." });
      setEditing(null);
      await fetchProjects();
    } catch {
      setFeedback({ type: "error", text: "Network error while saving project." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slug: string, title: string) => {
    if (!confirm(`Delete "${title}"? This removes it from the database.`)) return;
    try {
      const res = await fetch(`/api/projects?slug=${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.slug !== slug));
        setFeedback({ type: "success", text: `Deleted "${title}".` });
      } else {
        setFeedback({ type: "error", text: data.error || "Failed to delete project." });
      }
    } catch {
      setFeedback({ type: "error", text: "Network error while deleting project." });
    }
  };

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-white">
            Projects Manager ({projects.length})
          </h2>
          <p className="text-zinc-400 font-sans text-xs mt-0.5">
            Add new projects or edit theme color, hero background image, specs, gallery, and team members.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsNew(true);
            setEditing(createEmptyProject());
            setFeedback(null);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-zinc-950 font-bold rounded-sm transition-colors cursor-pointer"
        >
          <Plus className="size-4" />
          <span>New Project</span>
        </button>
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

      {/* Editor Panel */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="p-6 bg-zinc-900 border border-zinc-700 rounded-lg space-y-6"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-heading text-base font-bold text-cyan-300 flex items-center gap-2">
              <Rocket className="size-4" />
              <span>{isNew ? "Create New Project" : `Edit: ${editing.title}`}</span>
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

          {/* Core Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-400 mb-1">Project Title *</label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          title,
                          slug: isNew
                            ? title
                                .toLowerCase()
                                .trim()
                                .replace(/[^a-z0-9]+/g, "-")
                                .replace(/^-+|-+$/g, "")
                            : prev.slug,
                        }
                      : null
                  );
                }}
                className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                placeholder="e.g. Project ORION CubeSat"
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">URL Slug *</label>
              <input
                type="text"
                required
                disabled={!isNew}
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                className="w-full px-3 py-2 bg-black border border-white/15 text-white disabled:opacity-60 focus:border-cyan-300 focus:outline-none"
                placeholder="e.g. orion-cubesat"
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Category *</label>
              <input
                type="text"
                required
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                placeholder="e.g. Aerospace & CubeSat Systems"
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Hero Background Image URL/Path *</label>
              <input
                type="text"
                required
                value={editing.heroImage}
                onChange={(e) => setEditing({ ...editing, heroImage: e.target.value })}
                className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                placeholder="/images/projects/starlap.png or https://..."
              />
            </div>
          </div>

          {/* Theme Color Picker */}
          <div>
            <label className="block text-zinc-400 mb-2">Theme Color</label>
            <div className="flex flex-wrap gap-2">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setEditing({ ...editing, themeColor: opt.value })}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 border rounded-sm cursor-pointer transition-colors ${
                    editing.themeColor === opt.value
                      ? "bg-white/15 border-white text-white font-bold"
                      : "bg-black border-white/15 text-zinc-400 hover:text-white"
                  }`}
                >
                  <span className={`size-3 rounded-full ${opt.dot}`} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-zinc-400 mb-1">Description *</label>
            <textarea
              required
              rows={3}
              value={editing.summary}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className="w-full px-3 py-2 bg-black border border-white/15 text-white font-sans text-sm focus:border-cyan-300 focus:outline-none"
              placeholder="Concise 1-2 sentence overview of the project..."
            />
          </div>

          {/* Specs Marquee Items */}
          <div className="space-y-2 border-t border-white/10 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-zinc-300 font-bold">Marquee Specs</span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    specs: [...editing.specs, { label: "", value: "" }],
                  })
                }
                className="text-cyan-300 hover:underline cursor-pointer"
              >
                + Add Spec
              </button>
            </div>
            {editing.specs.map((spec, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={spec.label}
                  onChange={(e) => {
                    const next = [...editing.specs];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setEditing({ ...editing, specs: next });
                  }}
                  placeholder="Label (e.g. Onboard Compute)"
                  className="sm:col-span-5 px-2.5 py-1.5 bg-black border border-white/15 text-white"
                />
                <input
                  type="text"
                  value={spec.value}
                  onChange={(e) => {
                    const next = [...editing.specs];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setEditing({ ...editing, specs: next });
                  }}
                  placeholder="Value (e.g. Jetson Orin Nano)"
                  className="sm:col-span-6 px-2.5 py-1.5 bg-black border border-white/15 text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      specs: editing.specs.filter((_, i) => i !== idx),
                    })
                  }
                  className="sm:col-span-1 px-2 py-1.5 bg-red-950/40 text-red-300 border border-red-500/30 hover:bg-red-900/60 cursor-pointer"
                  aria-label="Remove spec"
                >
                  <Trash2 className="size-3.5 mx-auto" />
                </button>
              </div>
            ))}
          </div>

          {/* Focus Areas / Subteams */}
          <div className="space-y-2 border-t border-white/10 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-zinc-300 font-bold">Focus Areas &amp; Stack</span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    subteams: [
                      ...editing.subteams,
                      {
                        id: `sub-${Date.now()}`,
                        code: `SUB-${editing.subteams.length + 1}`,
                        name: "",
                        description: "",
                        image: editing.heroImage,
                        responsibilities: [],
                        techStack: [],
                      },
                    ],
                  })
                }
                className="text-cyan-300 hover:underline cursor-pointer"
              >
                + Add Focus Area
              </button>
            </div>
            {editing.subteams.map((sub, idx) => (
              <div key={sub.id} className="p-3 bg-black/60 border border-white/10 space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={sub.name}
                    onChange={(e) => {
                      const next = [...editing.subteams];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setEditing({ ...editing, subteams: next });
                    }}
                    placeholder="Focus area name"
                    className="flex-1 px-2.5 py-1.5 bg-black border border-white/15 text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        subteams: editing.subteams.filter((_, i) => i !== idx),
                      })
                    }
                    className="px-2.5 py-1.5 bg-red-950/40 text-red-300 border border-red-500/30 cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={sub.description}
                  onChange={(e) => {
                    const next = [...editing.subteams];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setEditing({ ...editing, subteams: next });
                  }}
                  placeholder="Short description"
                  className="w-full px-2.5 py-1.5 bg-black border border-white/15 text-white font-sans"
                />
                <input
                  type="text"
                  value={sub.techStack.join(", ")}
                  onChange={(e) => {
                    const next = [...editing.subteams];
                    next[idx] = {
                      ...next[idx],
                      techStack: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    };
                    setEditing({ ...editing, subteams: next });
                  }}
                  placeholder="Tech stack (comma-separated, e.g. PX4, ROS2, Jetson)"
                  className="w-full px-2.5 py-1.5 bg-black border border-white/15 text-white"
                />
              </div>
            ))}
          </div>

          {/* Gallery */}
          <div className="space-y-2 border-t border-white/10 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-zinc-300 font-bold">Gallery Pics &amp; Videos</span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    gallery: [
                      ...editing.gallery,
                      {
                        id: `gal-${Date.now()}`,
                        title: "",
                        type: "image",
                        src: "",
                        aspect: "square",
                        category: "FIELD TEST",
                        caption: "",
                      },
                    ],
                  })
                }
                className="text-cyan-300 hover:underline cursor-pointer"
              >
                + Add Media
              </button>
            </div>
            {editing.gallery.map((item, idx) => (
              <div key={item.id} className="p-3 bg-black/60 border border-white/10 grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...editing.gallery];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setEditing({ ...editing, gallery: next });
                  }}
                  placeholder="Title"
                  className="sm:col-span-3 px-2.5 py-1.5 bg-black border border-white/15 text-white"
                />
                <select
                  value={item.type}
                  onChange={(e) => {
                    const next = [...editing.gallery];
                    next[idx] = { ...next[idx], type: e.target.value as "image" | "video" };
                    setEditing({ ...editing, gallery: next });
                  }}
                  className="sm:col-span-2 px-2 py-1.5 bg-black border border-white/15 text-white"
                >
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
                <input
                  type="text"
                  value={item.src}
                  onChange={(e) => {
                    const next = [...editing.gallery];
                    next[idx] = { ...next[idx], src: e.target.value };
                    setEditing({ ...editing, gallery: next });
                  }}
                  placeholder="Image/Video URL or /images/..."
                  className="sm:col-span-4 px-2.5 py-1.5 bg-black border border-white/15 text-white"
                />
                <input
                  type="text"
                  value={item.caption}
                  onChange={(e) => {
                    const next = [...editing.gallery];
                    next[idx] = { ...next[idx], caption: e.target.value };
                    setEditing({ ...editing, gallery: next });
                  }}
                  placeholder="Caption"
                  className="sm:col-span-2 px-2.5 py-1.5 bg-black border border-white/15 text-white font-sans"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      gallery: editing.gallery.filter((_, i) => i !== idx),
                    })
                  }
                  className="sm:col-span-1 px-2 py-1.5 bg-red-950/40 text-red-300 border border-red-500/30 cursor-pointer"
                >
                  <Trash2 className="size-3.5 mx-auto" />
                </button>
              </div>
            ))}
          </div>

          {/* Team Members */}
          <div className="space-y-4 border-t border-white/10 pt-4">
            {/* Project Leads */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-zinc-300 font-bold">Project Leads</span>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      team: {
                        ...editing.team,
                        leadership: [...(editing.team.leadership || []), { role: "", name: "" }],
                      },
                    })
                  }
                  className="text-cyan-300 hover:underline cursor-pointer"
                >
                  + Add Lead
                </button>
              </div>
              {(editing.team.leadership || []).map((lead, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={lead.role}
                    onChange={(e) => {
                      const next = [...(editing.team.leadership || [])];
                      next[idx] = { ...next[idx], role: e.target.value };
                      setEditing({ ...editing, team: { ...editing.team, leadership: next } });
                    }}
                    placeholder="Role (e.g. Team Lead)"
                    className="sm:col-span-5 px-2.5 py-1.5 bg-black border border-white/15 text-white"
                  />
                  <input
                    type="text"
                    value={lead.name}
                    onChange={(e) => {
                      const next = [...(editing.team.leadership || [])];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setEditing({ ...editing, team: { ...editing.team, leadership: next } });
                    }}
                    placeholder="Full Name"
                    className="sm:col-span-6 px-2.5 py-1.5 bg-black border border-white/15 text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        team: {
                          ...editing.team,
                          leadership: (editing.team.leadership || []).filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="sm:col-span-1 px-2 py-1.5 bg-red-950/40 text-red-300 border border-red-500/30 cursor-pointer"
                  >
                    <Trash2 className="size-3.5 mx-auto" />
                  </button>
                </div>
              ))}
            </div>

            {/* Members */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-zinc-300 font-bold">Team Members</span>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      team: {
                        ...editing.team,
                        members: [...(editing.team.members || []), { name: "", deptOrBatch: "" }],
                      },
                    })
                  }
                  className="text-cyan-300 hover:underline cursor-pointer"
                >
                  + Add Member
                </button>
              </div>
              {(editing.team.members || []).map((member, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={member.name}
                    onChange={(e) => {
                      const next = [...(editing.team.members || [])];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setEditing({ ...editing, team: { ...editing.team, members: next } });
                    }}
                    placeholder="Member Name"
                    className="sm:col-span-6 px-2.5 py-1.5 bg-black border border-white/15 text-white"
                  />
                  <input
                    type="text"
                    value={member.deptOrBatch || ""}
                    onChange={(e) => {
                      const next = [...(editing.team.members || [])];
                      next[idx] = { ...next[idx], deptOrBatch: e.target.value };
                      setEditing({ ...editing, team: { ...editing.team, members: next } });
                    }}
                    placeholder="Dept & Batch (e.g. CSE'22)"
                    className="sm:col-span-5 px-2.5 py-1.5 bg-black border border-white/15 text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        team: {
                          ...editing.team,
                          members: (editing.team.members || []).filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="sm:col-span-1 px-2 py-1.5 bg-red-950/40 text-red-300 border border-red-500/30 cursor-pointer"
                  >
                    <Trash2 className="size-3.5 mx-auto" />
                  </button>
                </div>
              ))}
            </div>

            {/* Faculty Advisors */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-zinc-300 font-bold">Faculty Advisors</span>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      team: {
                        ...editing.team,
                        advisors: [...(editing.team.advisors || []), { name: "", title: "" }],
                      },
                    })
                  }
                  className="text-cyan-300 hover:underline cursor-pointer"
                >
                  + Add Advisor
                </button>
              </div>
              {(editing.team.advisors || []).map((adv, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={adv.name}
                    onChange={(e) => {
                      const next = [...(editing.team.advisors || [])];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setEditing({ ...editing, team: { ...editing.team, advisors: next } });
                    }}
                    placeholder="Advisor Name"
                    className="sm:col-span-5 px-2.5 py-1.5 bg-black border border-white/15 text-white"
                  />
                  <input
                    type="text"
                    value={adv.title}
                    onChange={(e) => {
                      const next = [...(editing.team.advisors || [])];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setEditing({ ...editing, team: { ...editing.team, advisors: next } });
                    }}
                    placeholder="Title / Department"
                    className="sm:col-span-6 px-2.5 py-1.5 bg-black border border-white/15 text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        team: {
                          ...editing.team,
                          advisors: (editing.team.advisors || []).filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="sm:col-span-1 px-2 py-1.5 bg-red-950/40 text-red-300 border border-red-500/30 cursor-pointer"
                  >
                    <Trash2 className="size-3.5 mx-auto" />
                  </button>
                </div>
              ))}
            </div>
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
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 bg-cyan-400 hover:bg-cyan-300 text-zinc-950 font-bold rounded-sm cursor-pointer disabled:opacity-60"
            >
              <Save className="size-4" />
              <span>{saving ? "Saving..." : isNew ? "Create Project" : "Save Changes"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Existing Projects List */}
      {loading ? (
        <div className="p-8 text-center text-zinc-400 border border-white/10 bg-zinc-950">
          Loading projects...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((proj) => (
            <div
              key={proj.slug}
              className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                <img
                  src={proj.heroImage}
                  alt={proj.title}
                  className="size-16 object-cover rounded-sm border border-white/15 shrink-0 bg-black"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`size-2.5 rounded-full shrink-0 ${
                        THEME_OPTIONS.find((t) => t.value === proj.themeColor)?.dot ?? "bg-cyan-400"
                      }`}
                    />
                    <h3 className="font-heading text-sm font-bold text-white truncate">
                      {proj.title}
                    </h3>
                  </div>
                  <p className="text-[11px] text-zinc-400 truncate mt-0.5">{proj.category}</p>
                  <p className="text-[11px] text-zinc-500 mt-1">
                    /projects/{proj.slug} · {proj.specs.length} specs · {proj.gallery.length} media
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Link
                  href={`/projects/${proj.slug}`}
                  target="_blank"
                  className="p-2 bg-white/5 hover:bg-white/15 text-zinc-300 rounded-sm"
                  title="View Project Page"
                >
                  <ExternalLink className="size-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsNew(false);
                    setEditing(structuredClone(proj));
                    setFeedback(null);
                  }}
                  className="p-2 bg-cyan-400/15 hover:bg-cyan-400/30 text-cyan-300 rounded-sm cursor-pointer"
                  title="Edit Project"
                >
                  <Pencil className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(proj.slug, proj.title)}
                  className="p-2 bg-red-950/40 hover:bg-red-900/60 text-red-400 rounded-sm cursor-pointer"
                  title="Delete Project"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
