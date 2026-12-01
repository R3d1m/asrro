"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Building2,
  Crown,
  Search,
  ExternalLink,
  X,
  BookOpen,
  ArrowLeft,
  Briefcase,
  ArrowUpRight,
} from "lucide-react";
import { alumniData, AlumniMember } from "@/data/alumniData";

interface DbAlumniRow {
  id: string;
  name: string;
  department: string;
  academic_session?: string;
  batch: string;
  graduation_year?: string;
  position_in_committee?: string;
  current_workplace?: string;
  higher_studies?: string;
  research_interests?: string[];
  about_me?: string;
  research_gate?: string;
  google_scholar?: string;
  image?: string;
}

export default function AlumniDirectoryClient() {
  const [alumniList, setAlumniList] = useState<AlumniMember[]>(alumniData);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"all" | "leadership" | "academia" | "industry">("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [selectedAlumnus, setSelectedAlumnus] = useState<AlumniMember | null>(null);

  // Sync with live Neon DB on mount
  useEffect(() => {
    fetch("/api/alumni/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.alumni) && data.alumni.length > 0) {
          const mapped: AlumniMember[] = data.alumni.map((dbRow: DbAlumniRow) => ({
            id: dbRow.id,
            name: dbRow.name,
            department: dbRow.department,
            academicSession: dbRow.academic_session || "",
            batch: dbRow.batch,
            graduationYear: dbRow.graduation_year || "",
            positionInCommittee: dbRow.position_in_committee || "",
            currentWorkplace: dbRow.current_workplace || "",
            higherStudies: dbRow.higher_studies || "",
            researchInterests: dbRow.research_interests || [],
            aboutMe: dbRow.about_me || "",
            researchGate: dbRow.research_gate || "",
            googleScholar: dbRow.google_scholar || "",
            image: dbRow.image || "",
          }));
          setAlumniList(mapped);
        }
      })
      .catch(() => {});
  }, []);

  // Close modal on Escape and lock body scroll
  useEffect(() => {
    if (!selectedAlumnus) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedAlumnus(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedAlumnus]);

  const departments = useMemo(() => {
    const set = new Set<string>();
    alumniList.forEach((a) => {
      if (a.department.includes("EEE") || a.department.includes("Electrical")) set.add("EEE");
      else if (a.department.includes("Mechanical") || a.department.includes("ME")) set.add("Mechanical");
      else if (a.department.includes("Petroleum") || a.department.includes("PME")) set.add("Petroleum");
    });
    return Array.from(set);
  }, [alumniList]);

  const filteredAlumni = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return alumniList.filter((alumnus) => {
      const matchesSearch =
        query === "" ||
        alumnus.name.toLowerCase().includes(query) ||
        (alumnus.currentWorkplace && alumnus.currentWorkplace.toLowerCase().includes(query)) ||
        (alumnus.higherStudies && alumnus.higherStudies.toLowerCase().includes(query)) ||
        (alumnus.batch && alumnus.batch.toLowerCase().includes(query)) ||
        (alumnus.positionInCommittee && alumnus.positionInCommittee.toLowerCase().includes(query)) ||
        (alumnus.researchInterests && alumnus.researchInterests.some((tag) => tag.toLowerCase().includes(query)));

      if (!matchesSearch) return false;

      if (selectedFilter === "leadership") {
        if (!alumnus.positionInCommittee) return false;
      } else if (selectedFilter === "academia") {
        const workplaceLower = (alumnus.currentWorkplace || "").toLowerCase();
        const isAcademic =
          Boolean(alumnus.higherStudies) ||
          workplaceLower.includes("university") ||
          workplaceLower.includes("uts") ||
          workplaceLower.includes("texas") ||
          workplaceLower.includes("hawaii") ||
          workplaceLower.includes("illinois");
        if (!isAcademic) return false;
      } else if (selectedFilter === "industry") {
        const workplaceLower = (alumnus.currentWorkplace || "").toLowerCase();
        const isIndustry =
          workplaceLower.includes("plc") ||
          workplaceLower.includes("corp") ||
          workplaceLower.includes("group") ||
          workplaceLower.includes("board") ||
          workplaceLower.includes("department") ||
          workplaceLower.includes("inc") ||
          workplaceLower.includes("limited") ||
          workplaceLower.includes("engineering") ||
          workplaceLower.includes("company");
        if (!isIndustry) return false;
      }

      if (departmentFilter !== "all") {
        if (departmentFilter === "EEE" && !alumnus.department.includes("EEE") && !alumnus.department.includes("Electrical")) return false;
        if (departmentFilter === "Mechanical" && !alumnus.department.includes("Mechanical") && !alumnus.department.includes("ME")) return false;
        if (departmentFilter === "Petroleum" && !alumnus.department.includes("Petroleum") && !alumnus.department.includes("PME")) return false;
      }

      return true;
    });
  }, [searchQuery, selectedFilter, departmentFilter, alumniList]);

  const filterTabs = [
    { id: "all" as const, label: `All (${alumniList.length})`, icon: null },
    { id: "leadership" as const, label: "Past Leadership", icon: Crown },
    { id: "academia" as const, label: "Academia & Research", icon: GraduationCap },
    { id: "industry" as const, label: "Industry", icon: Briefcase },
  ];

  const getPortraitSrc = (image?: string) =>
    image ? image.replace("/images/Alumni/", "/images/alumni/") : "/images/asrrologo.png";

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 font-sans pt-24 sm:pt-28 pb-20">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-12">
        {/* Top Utility Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-zinc-200">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600 hover:text-zinc-950 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-sm"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to Portal</span>
          </Link>

          <Link
            href="/alumni/login"
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-zinc-950 text-white hover:bg-zinc-800 text-xs font-semibold rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          >
            <GraduationCap className="size-3.5" aria-hidden="true" />
            <span>Alumni Login &amp; Profile Update</span>
          </Link>
        </div>

        {/* Clean Header */}
        <header className="py-10 sm:py-12 border-b border-zinc-200 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <h1 className="font-heading text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-zinc-950 leading-[1.05]">
              Distinguished Alumni
            </h1>
            <p className="mt-3 text-sm sm:text-base text-zinc-600 leading-relaxed max-w-2xl">
              ASRRO graduates from CUET leading doctoral research, aerospace engineering, and technology teams across North America, Europe, Australia, and Bangladesh.
            </p>
          </div>

          <div className="lg:col-span-5 flex lg:justify-end gap-8 text-left lg:text-right">
            <div>
              <span className="font-heading text-2xl sm:text-3xl font-bold text-zinc-950 tabular-nums block">
                {alumniList.length}
              </span>
              <span className="text-xs text-zinc-500 block mt-0.5">Alumni Profiles</span>
            </div>
            <div>
              <span className="font-heading text-2xl sm:text-3xl font-bold text-zinc-950 tabular-nums block">
                2009+
              </span>
              <span className="text-xs text-zinc-500 block mt-0.5">First Batches</span>
            </div>
            <div>
              <span className="font-heading text-2xl sm:text-3xl font-bold text-cyan-700 tabular-nums block">
                4
              </span>
              <span className="text-xs text-zinc-500 block mt-0.5">Continents</span>
            </div>
          </div>
        </header>

        {/* Search & Filter Controls */}
        <section
          aria-label="Filter alumni directory"
          className="py-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            {filterTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = selectedFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                    isActive
                      ? "bg-zinc-950 text-white border-zinc-950"
                      : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400 hover:text-zinc-950"
                  }`}
                >
                  {Icon && <Icon className="size-3.5" aria-hidden="true" />}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-400 pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search alumni by name, workplace, research topic, or batch"
                placeholder="Search name, university, topic..."
                className="w-full pl-9 pr-8 py-2 bg-white border border-zinc-200 rounded-md text-sm text-zinc-950 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-950 cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              aria-label="Filter by department"
              className="bg-white border border-zinc-200 rounded-md text-zinc-800 px-3 py-2 text-xs font-medium focus:outline-none focus:border-zinc-950 cursor-pointer"
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === "EEE" ? "EEE" : dept === "Mechanical" ? "Mechanical (ME)" : "Petroleum (PME)"}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Refined Card Grid */}
        {filteredAlumni.length === 0 ? (
          <div className="mt-4 p-12 text-center border border-zinc-200 bg-white rounded-xl">
            <p className="text-zinc-600 text-sm">No alumni profiles match your current search or filters.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedFilter("all");
                setDepartmentFilter("all");
              }}
              className="mt-4 px-4 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold rounded-md transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredAlumni.map((alumnus) => {
              const visibleInterests = alumnus.researchInterests?.slice(0, 3) ?? [];
              const extraInterests = (alumnus.researchInterests?.length ?? 0) - visibleInterests.length;

              return (
                <article
                  key={alumnus.id}
                  className="group flex flex-col bg-white border border-zinc-200/90 hover:border-zinc-300 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300"
                >
                  {/* Portrait Frame */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100">
                    <img
                      src={getPortraitSrc(alumnus.image)}
                      alt={alumnus.name}
                      className="size-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = "/images/asrrologo.png";
                      }}
                    />

                    {/* Subtle Top-Left Batch Tag */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-1 bg-white/90 backdrop-blur-xs text-zinc-900 font-mono text-[11px] font-semibold rounded-md shadow-xs">
                        {alumnus.batch}
            
                      </span>
                    </div>

                    {/* Subtle Leadership Pill if applicable */}
                    {alumnus.positionInCommittee && (
                      <div className="absolute bottom-3 left-3">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-cyan-50/95 backdrop-blur-xs text-cyan-900 border border-cyan-200/80 text-[11px] font-semibold rounded-md shadow-xs">
                          <Crown className="size-3 text-cyan-700" aria-hidden="true" />
                          <span>{alumnus.positionInCommittee}</span>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      <h2 className="font-heading text-xl font-bold text-zinc-950 tracking-tight">
                        {alumnus.name}
                      </h2>

                      <p className="mt-1 text-xs text-zinc-500">
                        {alumnus.department}
                      </p>

                      {(alumnus.currentWorkplace || alumnus.higherStudies) && (
                        <div className="mt-4 pt-4 border-t border-zinc-100 space-y-1.5 text-xs">
                          {alumnus.currentWorkplace && (
                            <div className="flex items-start gap-2 text-zinc-900">
                              <Building2 className="size-3.5 text-zinc-400 shrink-0 mt-0.5" aria-hidden="true" />
                              <span className="font-semibold">{alumnus.currentWorkplace}</span>
                            </div>
                          )}
                          {alumnus.higherStudies && (
                            <div className="flex items-start gap-2 text-zinc-600">
                              <BookOpen className="size-3.5 text-zinc-400 shrink-0 mt-0.5" aria-hidden="true" />
                              <span>{alumnus.higherStudies}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {visibleInterests.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {visibleInterests.map((interest) => (
                            <span
                              key={interest}
                              className="px-2.5 py-0.5 bg-zinc-100 text-zinc-700 text-[11px] font-medium rounded-md"
                            >
                              {interest}
                            </span>
                          ))}
                          {extraInterests > 0 && (
                            <span className="px-2 py-0.5 bg-zinc-100 text-zinc-500 text-[11px] font-mono rounded-md">
                              +{extraInterests}
                            </span>
                          )}
                        </div>
                      )}

                      {alumnus.aboutMe && alumnus.aboutMe.trim() && (
                        <p className="mt-4 text-xs text-zinc-600 leading-relaxed line-clamp-2">
                          {alumnus.aboutMe}
                        </p>
                      )}
                    </div>

                    {/* Card Footer */}
                    <div className="mt-5 pt-4 border-t border-zinc-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        {alumnus.googleScholar && (
                          <a
                            href={alumnus.googleScholar}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors"
                          >
                            <span>Scholar</span>
                            <ExternalLink className="size-3" aria-hidden="true" />
                          </a>
                        )}
                        {alumnus.researchGate && (
                          <a
                            href={alumnus.researchGate}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors"
                          >
                            <span>ResearchGate</span>
                            <ExternalLink className="size-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedAlumnus(alumnus)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-950 hover:text-cyan-700 transition-colors ml-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-sm"
                      >
                        <span>View Profile</span>
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Alumni Profile Modal */}
      {selectedAlumnus && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="alumni-modal-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setSelectedAlumnus(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-white border border-zinc-200 rounded-xl flex flex-col max-h-[90vh] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 bg-zinc-50">
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-600">
                <span className="font-semibold text-zinc-950">{selectedAlumnus.batch}</span>
                {selectedAlumnus.graduationYear && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Class of {selectedAlumnus.graduationYear}</span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedAlumnus(null)}
                className="p-1.5 text-zinc-500 hover:text-zinc-950 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
                aria-label="Close profile modal"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <div className="w-full sm:w-36 aspect-square shrink-0 overflow-hidden border border-zinc-200 bg-zinc-100 rounded-lg">
                  <img
                    src={getPortraitSrc(selectedAlumnus.image)}
                    alt={selectedAlumnus.name}
                    className="size-full object-cover object-top"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "/images/asrrologo.png";
                    }}
                  />
                </div>

                <div className="flex-1 space-y-2">
                  {selectedAlumnus.positionInCommittee && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-cyan-50 text-cyan-900 border border-cyan-200 text-xs font-semibold rounded-md">
                      <Crown className="size-3 text-cyan-700" aria-hidden="true" />
                      <span>{selectedAlumnus.positionInCommittee}</span>
                    </span>
                  )}

                  <h2
                    id="alumni-modal-title"
                    className="font-heading text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight"
                  >
                    {selectedAlumnus.name}
                  </h2>

                  <p className="text-sm text-zinc-600">
                    Department of {selectedAlumnus.department}
                  </p>

                  {selectedAlumnus.academicSession && (
                    <p className="text-xs font-mono text-zinc-500">
                      Session: {selectedAlumnus.academicSession}
                    </p>
                  )}
                </div>
              </div>

              {(selectedAlumnus.currentWorkplace || selectedAlumnus.higherStudies) && (
                <div
                  className={`grid gap-4 ${
                    selectedAlumnus.currentWorkplace && selectedAlumnus.higherStudies
                      ? "grid-cols-1 sm:grid-cols-2"
                      : "grid-cols-1"
                  }`}
                >
                  {selectedAlumnus.currentWorkplace && (
                    <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-lg">
                      <span className="text-xs font-medium text-zinc-500 block">Current Workplace</span>
                      <span className="text-sm font-semibold text-zinc-950 block mt-1">
                        {selectedAlumnus.currentWorkplace}
                      </span>
                    </div>
                  )}

                  {selectedAlumnus.higherStudies && (
                    <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-lg">
                      <span className="text-xs font-medium text-zinc-500 block">Higher Studies / Role</span>
                      <span className="text-sm font-semibold text-zinc-950 block mt-1">
                        {selectedAlumnus.higherStudies}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {selectedAlumnus.researchInterests && selectedAlumnus.researchInterests.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2.5">
                    Research &amp; Technical Focus
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedAlumnus.researchInterests.map((interest) => (
                      <span
                        key={interest}
                        className="px-2.5 py-1 bg-zinc-100 text-zinc-800 text-xs font-medium rounded-md"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedAlumnus.aboutMe && selectedAlumnus.aboutMe.trim() && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                    Biography
                  </h3>
                  <p className="text-sm text-zinc-700 leading-relaxed">
                    {selectedAlumnus.aboutMe}
                  </p>
                </div>
              )}

              {(selectedAlumnus.googleScholar || selectedAlumnus.researchGate) && (
                <div className="pt-2 flex flex-wrap gap-3">
                  {selectedAlumnus.googleScholar && (
                    <a
                      href={selectedAlumnus.googleScholar}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-950 text-white text-xs font-semibold rounded-md hover:bg-zinc-800 transition-colors"
                    >
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                      <span>Google Scholar</span>
                    </a>
                  )}

                  {selectedAlumnus.researchGate && (
                    <a
                      href={selectedAlumnus.researchGate}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-zinc-300 text-zinc-900 text-xs font-semibold rounded-md hover:border-zinc-950 transition-colors"
                    >
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                      <span>ResearchGate</span>
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 bg-zinc-50 border-t border-zinc-200 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedAlumnus(null)}
                className="px-4 py-2 bg-white border border-zinc-300 hover:border-zinc-950 text-zinc-900 text-xs font-semibold rounded-md transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
