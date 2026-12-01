"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Plus,
  Trash2,
  Pencil,
  Save,
  X,
  Users,
  CheckCircle2,
  AlertTriangle,
  Search,
  ArrowUp,
  ArrowDown,
  Crown,
} from "lucide-react";
import type { CommitteeMember } from "@/data/committeeData";

const TIER_OPTIONS: {
  value: CommitteeMember["tier"];
  label: string;
  badge: string;
}[] = [
  {
    value: "presidency",
    label: "Presidency",
    badge: "bg-cyan-950/70 text-cyan-300 border-cyan-400/40",
  },
  {
    value: "secretariat",
    label: "Secretariat",
    badge: "bg-cyan-950/70 text-cyan-300 border-cyan-500/40",
  },
  {
    value: "wing",
    label: "Wing Secretary",
    badge: "bg-zinc-800 text-zinc-200 border-zinc-600/50",
  },
];

function createEmptyMember(): CommitteeMember {
  return {
    id: "",
    name: "",
    role: "",
    tier: "wing",
    image: "/images/asrrologo.png",
    department: "",
    batch: "CUET '22",
  };
}

function slugifyName(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminCommitteeTab() {
  const [members, setMembers] = useState<CommitteeMember[]>([]);
  const [dbConfigured, setDbConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<CommitteeMember | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<"all" | CommitteeMember["tier"]>("all");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const editorRef = useRef<HTMLFormElement>(null);

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/committee", { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.members)) {
        setMembers(data.members);
        if (typeof data.dbConfigured === "boolean") {
          setDbConfigured(data.dbConfigured);
        }
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to load committee members." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/committee", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.success && Array.isArray(data.members)) {
          setMembers(data.members);
          if (typeof data.dbConfigured === "boolean") {
            setDbConfigured(data.dbConfigured);
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFeedback({ type: "error", text: "Failed to load committee members." });
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const openEditor = (member: CommitteeMember, createMode: boolean) => {
    setIsNew(createMode);
    setEditing(structuredClone(member));
    setFeedback(null);
    setTimeout(() => {
      editorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 30);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/committee", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Failed to save committee member." });
        return;
      }
      setFeedback({ type: "success", text: data.message || "Committee member saved." });
      setEditing(null);
      await fetchMembers();
    } catch {
      setFeedback({ type: "error", text: "Network error while saving committee member." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Remove "${name}" from the Executive Committee?`)) return;
    setFeedback(null);
    try {
      const res = await fetch(`/api/committee?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok) {
        setMembers((prev) => prev.filter((m) => m.id !== id));
        if (editing?.id === id) {
          setEditing(null);
        }
        setFeedback({ type: "success", text: `Removed "${name}".` });
      } else {
        setFeedback({ type: "error", text: data.error || "Failed to remove committee member." });
      }
    } catch {
      setFeedback({ type: "error", text: "Network error while removing committee member." });
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= members.length || reordering) return;

    const previous = members;
    const reordered = [...members];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    setMembers(reordered);
    setReordering(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/committee", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reordered.map((m) => m.id) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMembers(previous);
        setFeedback({ type: "error", text: data.error || "Failed to update committee order." });
      }
    } catch {
      setMembers(previous);
      setFeedback({ type: "error", text: "Network error while updating order." });
    } finally {
      setReordering(false);
    }
  };

  const isFiltered = searchQuery.trim() !== "" || tierFilter !== "all";
  const filteredMembers = members.filter((m) => {
    if (tierFilter !== "all" && m.tier !== tierFilter) return false;
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        (m.department || "").toLowerCase().includes(q) ||
        (m.batch || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-white">
            Executive Committee Manager ({members.length})
          </h2>
          <p className="text-zinc-400 font-sans text-xs mt-0.5">
            Edit committee member details, roles, portraits, or add, remove, and reorder members shown on the homepage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor(createEmptyMember(), true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-zinc-950 font-bold rounded-sm transition-colors cursor-pointer"
        >
          <Plus className="size-4" />
          <span>Add Member</span>
        </button>
      </div>

      {!dbConfigured && (
        <div className="p-3 bg-cyan-950/50 border border-cyan-400/40 text-cyan-200 rounded-sm flex items-center gap-2">
          <AlertTriangle className="size-4 shrink-0 text-cyan-300" />
          <span>
            Database is not configured (<code className="text-cyan-300">DATABASE_URL</code> missing). Showing static defaults; edits require a configured Postgres database to persist.
          </span>
        </div>
      )}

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

      {/* Editor Form */}
      {editing && (
        <form
          ref={editorRef}
          onSubmit={handleSave}
          className="p-6 bg-zinc-900 border border-zinc-700 rounded-lg space-y-5"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-heading text-base font-bold text-cyan-300 flex items-center gap-2">
              <Users className="size-4" />
              <span>{isNew ? "Add Committee Member" : `Edit: ${editing.name}`}</span>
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
              <label className="block text-zinc-400 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          name,
                          id: isNew ? slugifyName(name) : prev.id,
                        }
                      : null
                  );
                }}
                className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                placeholder="e.g. Faria Anowara Adhora"
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Member ID / Slug *</label>
              <input
                type="text"
                required
                disabled={!isNew}
                value={editing.id}
                onChange={(e) => setEditing({ ...editing, id: e.target.value })}
                className="w-full px-3 py-2 bg-black border border-white/15 text-white disabled:opacity-60 focus:border-cyan-300 focus:outline-none"
                placeholder="e.g. faria-anowara-adhora"
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Role / Designation *</label>
              <input
                type="text"
                required
                value={editing.role}
                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                placeholder="e.g. Vice President (Technical)"
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Committee Tier *</label>
              <div className="grid grid-cols-3 gap-2">
                {TIER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setEditing({ ...editing, tier: opt.value })}
                    className={`px-2.5 py-2 border rounded-sm text-center cursor-pointer transition-colors ${
                      editing.tier === opt.value
                        ? "bg-cyan-400 text-zinc-950 border-cyan-300 font-bold"
                        : "bg-black border-white/15 text-zinc-300 hover:border-white/35"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Department</label>
              <input
                type="text"
                value={editing.department || ""}
                onChange={(e) => setEditing({ ...editing, department: e.target.value })}
                className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                placeholder="e.g. Electrical & Electronic Engineering"
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Batch</label>
              <input
                type="text"
                value={editing.batch || ""}
                onChange={(e) => setEditing({ ...editing, batch: e.target.value })}
                className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                placeholder="e.g. CUET '22"
              />
            </div>
          </div>

          {/* Portrait URL + Live Preview */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-t border-white/10 pt-4">
            <div className="md:col-span-9">
              <label className="block text-zinc-400 mb-1">Portrait Image URL / Path *</label>
              <input
                type="text"
                required
                value={editing.image}
                onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                className="w-full px-3 py-2 bg-black border border-white/15 text-white focus:border-cyan-300 focus:outline-none"
                placeholder="/images/committee/01-name-role.jpeg or https://..."
              />
              <span className="text-[11px] text-zinc-500 block mt-1">
                Use a local public path (e.g. <code className="text-zinc-300">/images/committee/...</code>) or an external HTTPS image URL.
              </span>
            </div>

            <div className="md:col-span-3 flex items-center gap-3">
              <div className="size-16 rounded-sm border border-white/15 bg-black overflow-hidden shrink-0">
                <img
                  src={editing.image || "/images/asrrologo.png"}
                  alt={editing.name || "Preview"}
                  className="size-full object-cover object-center"
                />
              </div>
              <span className="text-[11px] text-zinc-400">Live preview</span>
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
              <span>{saving ? "Saving..." : isNew ? "Add Member" : "Save Changes"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search by name, role, department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-zinc-900 border border-zinc-800 rounded-md text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-300"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "presidency", "secretariat", "wing"] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className={`px-3 py-1.5 capitalize text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                tierFilter === tier
                  ? "bg-cyan-400 text-zinc-950 border-cyan-400 font-semibold"
                  : "bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700"
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      {/* Members List */}
      {loading ? (
        <div className="p-8 text-center text-zinc-400 border border-white/10 bg-zinc-950">
          Loading committee members...
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="p-8 text-center text-zinc-400 border border-zinc-800 bg-zinc-900 rounded-lg">
          No committee members match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMembers.map((member, idx) => {
            const tierMeta = TIER_OPTIONS.find((t) => t.value === member.tier) || TIER_OPTIONS[2];
            const isPresident = member.role.trim().toLowerCase() === "president";
            const actualIndex = members.findIndex((m) => m.id === member.id);

            return (
              <div
                key={member.id}
                className="p-4 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-lg flex items-start justify-between gap-3 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="relative size-16 rounded-sm border border-white/15 bg-black overflow-hidden shrink-0">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="size-full object-cover object-center"
                    />
                    <span className="absolute top-0.5 left-0.5 px-1 py-0.2 bg-black/80 text-[10px] text-zinc-200 font-mono">
                      #{String((isFiltered ? actualIndex : idx) + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="font-heading text-sm font-bold text-white truncate flex items-center gap-1">
                        {isPresident && <Crown className="size-3.5 text-cyan-300 shrink-0" />}
                        <span className="truncate">{member.name}</span>
                      </h3>
                    </div>

                    <p className="text-cyan-300 font-semibold text-[11px] truncate mt-0.5">
                      {member.role}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      <span className={`px-1.5 py-0.5 text-[10px] border rounded-sm ${tierMeta.badge}`}>
                        {tierMeta.label}
                      </span>
                      {member.batch && (
                        <span className="text-[10px] text-zinc-400">{member.batch}</span>
                      )}
                    </div>

                    {member.department && (
                      <p className="text-[11px] text-zinc-500 truncate mt-1 font-sans">
                        {member.department}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <div className="flex items-center gap-1">
                    {!isFiltered && (
                      <>
                        <button
                          type="button"
                          disabled={idx === 0 || reordering}
                          onClick={() => handleMove(idx, -1)}
                          className="p-1.5 bg-white/5 hover:bg-white/15 text-zinc-300 rounded-sm cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Move Up"
                        >
                          <ArrowUp className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === members.length - 1 || reordering}
                          onClick={() => handleMove(idx, 1)}
                          className="p-1.5 bg-white/5 hover:bg-white/15 text-zinc-300 rounded-sm cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Move Down"
                        >
                          <ArrowDown className="size-3.5" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => openEditor(member, false)}
                      className="p-1.5 bg-cyan-400/15 hover:bg-cyan-400/30 text-cyan-300 rounded-sm cursor-pointer"
                      title="Edit Member"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(member.id, member.name)}
                      className="p-1.5 bg-red-950/40 hover:bg-red-900/60 text-red-400 rounded-sm cursor-pointer"
                      title="Delete Member"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
