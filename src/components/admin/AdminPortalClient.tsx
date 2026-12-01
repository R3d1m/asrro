"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  Calendar,
  Newspaper,
  CheckCircle,
  XCircle,
  Clock,
  Plus,
  Trash2,
  ExternalLink,
  Shield,
  LogOut,
  Sparkles,
  Search,
  Filter,
  Eye,
  X,
  FileText,
  Radio,
  Send,
  ArrowLeft,
  ChevronRight,
  GraduationCap,
  Mail,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Rocket,
  UserCog,
  Trophy
} from "lucide-react";
import AdminProjectsTab from "@/components/admin/AdminProjectsTab";
import AdminCommitteeTab from "@/components/admin/AdminCommitteeTab";
import AdminAchievementsTab from "@/components/admin/AdminAchievementsTab";

interface Application {
  id: number;
  full_name: string;
  student_id: string;
  department: string;
  batch: string;
  email: string;
  phone: string;
  subteam: string;
  skills: string;
  motivation: string;
  status: "pending" | "approved" | "rejected";
  review_notes?: string;
  reviewed_by?: string;
  email_status?: string;
  email_sent_at?: string;
  created_at: string;
}

interface NewsItem {
  id: number;
  title: string;
  source: string;
  url: string;
  date: string;
  snippet: string;
  image_url: string;
  category: string;
  created_by?: string;
}

interface EventItem {
  id: number;
  title: string;
  slug: string;
  category: string;
  date: string;
  time: string;
  venue: string;
  description: string;
  registration_link: string;
  image_url: string;
  status: string;
  created_by?: string;
}

export default function AdminPortalClient() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [activeTab, setActiveTab] = useState<"applications" | "news" | "events" | "projects" | "committee" | "achievements">("applications");

  // Auth form states
  const [isRegistering, setIsRegistering] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authDept, setAuthDept] = useState("Mechanical Engineering");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Applications state
  const [applications, setApplications] = useState<Application[]>([]);
  const [appFilter, setAppFilter] = useState<string>("all");
  const [appSearch, setAppSearch] = useState<string>("");
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [updatingApp, setUpdatingApp] = useState(false);

  // Email Notification & Customizer state
  const [sendEmailOnDecision, setSendEmailOnDecision] = useState(true);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [isEmailEditorExpanded, setIsEmailEditorExpanded] = useState(true);
  const [emailFeedback, setEmailFeedback] = useState<{ type: "success" | "error" | ""; msg: string }>({ type: "", msg: "" });
  const [sendingDirectEmail, setSendingDirectEmail] = useState(false);

  // SMTP Diagnostics state
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [smtpStatusResult, setSmtpStatusResult] = useState<{ ok: boolean; message: string; user?: string } | null>(null);
  const [showSmtpModal, setShowSmtpModal] = useState(false);

  // News CMS state
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [newsForm, setNewsForm] = useState({
    title: "",
    source: "",
    url: "",
    date: new Date().toISOString().split("T")[0],
    snippet: "",
    imageUrl: "",
    category: "National Press",
  });
  const [creatingNews, setCreatingNews] = useState(false);

  // Events CMS state
  const [eventsList, setEventsList] = useState<EventItem[]>([]);
  const [eventForm, setEventForm] = useState({
    title: "",
    category: "Technical Workshop",
    date: "",
    time: "",
    venue: "CUET Campus, ME Seminar Hall",
    description: "",
    registrationLink: "",
    imageUrl: "",
  });
  const [creatingEvent, setCreatingEvent] = useState(false);

  // Check auth on mount
  useEffect(() => {
    fetchSession();
  }, []);

  const fetchSession = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data.authenticated && (data.user.role === "committee" || data.user.role === "admin")) {
        setCurrentUser(data.user);
        loadDashboardData();
      } else {
        setCurrentUser(null);
      }
    } catch {
      setCurrentUser(null);
    } finally {
      setAuthChecking(false);
    }
  };

  const loadDashboardData = () => {
    fetchApplications();
    fetchNews();
    fetchEvents();
  };

  const fetchApplications = async () => {
    try {
      const res = await fetch("/api/membership/applications");
      const data = await res.json();
      if (data.success) {
        setApplications(data.applications || []);
      }
    } catch (err) {
      console.error("Failed to load applications:", err);
    }
  };

  const fetchNews = async () => {
    try {
      const res = await fetch("/api/news");
      const data = await res.json();
      if (data.success) {
        setNewsList(data.news || []);
      }
    } catch (err) {
      console.error("Failed to load news:", err);
    }
  };

  const fetchEvents = async () => {
    try {
      const res = await fetch("/api/events");
      const data = await res.json();
      if (data.success) {
        setEventsList(data.events || []);
      }
    } catch (err) {
      console.error("Failed to load events:", err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      if (data.user.role !== "committee" && data.user.role !== "admin") {
        throw new Error("This portal is restricted to Executive Committee members.");
      }

      setCurrentUser(data.user);
      loadDashboardData();
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: authName,
          email: authEmail,
          password: authPassword,
          role: "committee",
          department: authDept,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      setCurrentUser(data.user);
      loadDashboardData();
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setCurrentUser(null);
  };

  const getApprovalTemplate = (app: Application) => ({
    subject: `Congratulations! Your ASRRO CUET Application Has Been Approved`,
    body: `Dear ${app.full_name},

Congratulations! We are thrilled to inform you that your recruitment application to join the Andromeda Space & Robotics Research Organization (ASRRO) at CUET has been officially APPROVED by the Executive Committee!

Assigned Squad / Subteam: ${app.subteam}
Department: ${app.department} (Batch '${app.batch})
Student ID: ${app.student_id}

Next Steps & Orientation Instructions:
1. Please join our official recruit briefing group.
2. Bring your Student ID to the upcoming ASRRO introductory workshop and technical orientation.
3. Prepare to collaborate on frontier projects in aerospace rocketry, autonomous UAVs, and advanced robotics.

Welcome aboard to the ASRRO CUET research fleet!

Best regards,
Executive Committee
Andromeda Space & Robotics Research Organization (ASRRO)
Chittagong University of Engineering & Technology (CUET)
Desk: asrro@cuet.ac.bd`,
  });

  const getRejectionTemplate = (app: Application) => ({
    subject: `Update Regarding Your ASRRO CUET Recruitment Application`,
    body: `Dear ${app.full_name},

Thank you for your interest and the time you invested in applying to join the Andromeda Space & Robotics Research Organization (ASRRO) at CUET.

After careful evaluation of submissions for the ${app.subteam} division, we regret to inform you that we are unable to offer you a position in this recruitment cycle due to high candidate volume and squad capacity limits.

We encourage you to participate in our open workshops, public astronomy sessions, and university tech competitions, and to apply again in the next cycle.

We wish you all the best in your academic and technical pursuits.

Best regards,
Executive Committee
Andromeda Space & Robotics Research Organization (ASRRO)
CUET`,
  });

  const openAppModal = (app: Application) => {
    setSelectedApp(app);
    setReviewNotes(app.review_notes || "");
    setEmailFeedback({ type: "", msg: "" });
    const template = app.status === "rejected" ? getRejectionTemplate(app) : getApprovalTemplate(app);
    setEmailSubject(template.subject);
    setEmailBody(template.body);
    setSendEmailOnDecision(true);
    setIsEmailEditorExpanded(true);
  };

  const handleStatusUpdate = async (id: number, status: "approved" | "rejected") => {
    setUpdatingApp(true);
    setEmailFeedback({ type: "", msg: "" });
    try {
      const res = await fetch("/api/membership/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          id, 
          status, 
          reviewNotes,
          sendEmail: sendEmailOnDecision,
          emailSubject,
          emailBody,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setApplications((prev) =>
          prev.map((app) => (app.id === id ? { ...app, ...data.application } : app))
        );
        if (selectedApp?.id === id) {
          setSelectedApp(data.application);
        }
        if (sendEmailOnDecision) {
          if (data.emailDispatched) {
            setEmailFeedback({
              type: "success",
              msg: `Recruit marked as ${status.toUpperCase()} and official decision email delivered to ${data.application.email}!`,
            });
          } else {
            setEmailFeedback({
              type: "error",
              msg: `Status updated to ${status.toUpperCase()}, but email failed: ${data.emailError || "SMTP not configured in Vercel"}.`,
            });
          }
        } else {
          setEmailFeedback({
            type: "success",
            msg: `Status successfully updated to ${status.toUpperCase()} (Email notification was skipped).`,
          });
        }
      } else {
        setEmailFeedback({ type: "error", msg: data.error || "Failed to update application." });
      }
    } catch (err: any) {
      console.error(err);
      setEmailFeedback({ type: "error", msg: err.message || "Failed to update application." });
    } finally {
      setUpdatingApp(false);
    }
  };

  const handleSendDirectEmail = async () => {
    if (!selectedApp) return;
    setSendingDirectEmail(true);
    setEmailFeedback({ type: "", msg: "" });
    try {
      const res = await fetch("/api/membership/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedApp.id,
          subject: emailSubject,
          message: emailBody,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setEmailFeedback({
          type: "success",
          msg: `Official notification email successfully dispatched to ${selectedApp.email}! Check your Gmail Sent folder.`,
        });
        setSelectedApp(data.application);
        setApplications((prev) =>
          prev.map((a) => (a.id === selectedApp.id ? { ...a, ...data.application } : a))
        );
      } else {
        setEmailFeedback({
          type: "error",
          msg: data.error || "Failed to send email. Check SMTP credentials in Vercel settings.",
        });
      }
    } catch (err: any) {
      setEmailFeedback({
        type: "error",
        msg: err.message || "Network error while attempting to send email.",
      });
    } finally {
      setSendingDirectEmail(false);
    }
  };

  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    setSmtpStatusResult(null);
    setShowSmtpModal(true);
    try {
      const res = await fetch("/api/admin/smtp-test");
      const data = await res.json();
      setSmtpStatusResult(data);
    } catch (err: any) {
      setSmtpStatusResult({ ok: false, message: err.message || "Failed to contact diagnostic endpoint." });
    } finally {
      setTestingSmtp(false);
    }
  };

  const handleCreateNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingNews(true);

    try {
      const res = await fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newsForm),
      });

      const data = await res.json();
      if (data.success) {
        setNewsList([data.newsItem, ...newsList]);
        setNewsForm({
          title: "",
          source: "",
          url: "",
          date: new Date().toISOString().split("T")[0],
          snippet: "",
          imageUrl: "",
          category: "National Press",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreatingNews(false);
    }
  };

  const handleDeleteNews = async (id: number) => {
    if (!confirm("Are you sure you want to delete this news article?")) return;

    try {
      const res = await fetch(`/api/news?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setNewsList(newsList.filter((item) => item.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingEvent(true);

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(eventForm),
      });

      const data = await res.json();
      if (data.success) {
        setEventsList([data.event, ...eventsList]);
        setEventForm({
          title: "",
          category: "Technical Workshop",
          date: "",
          time: "",
          venue: "CUET Campus, ME Seminar Hall",
          description: "",
          registrationLink: "",
          imageUrl: "",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreatingEvent(false);
    }
  };

  const handleDeleteEvent = async (id: number) => {
    if (!confirm("Are you sure you want to delete this event?")) return;

    try {
      const res = await fetch(`/api/events?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setEventsList(eventsList.filter((item) => item.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filtered applications list
  const filteredApps = applications.filter((app) => {
    if (appFilter !== "all" && app.status !== appFilter) return false;
    if (appSearch.trim() !== "") {
      const q = appSearch.toLowerCase();
      const matches =
        app.full_name.toLowerCase().includes(q) ||
        app.student_id.toLowerCase().includes(q) ||
        app.department.toLowerCase().includes(q) ||
        app.subteam.toLowerCase().includes(q) ||
        app.email.toLowerCase().includes(q);
      if (!matches) return false;
    }
    return true;
  });

  const pendingCount = applications.filter((a) => a.status === "pending").length;
  const approvedCount = applications.filter((a) => a.status === "approved").length;

  if (authChecking) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center text-sm font-sans">
        <div className="flex items-center gap-3">
          <Clock className="size-4 animate-spin text-cyan-300" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  // Not logged in -> Show Committee Login & Registration Gate
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4 font-sans">
        <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-xl p-8 shadow-2xl">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-zinc-800">
            <div className="flex items-center gap-2">
              <Shield className="size-4 text-cyan-300" />
              <span className="text-xs font-semibold text-cyan-300">
                ASRRO Admin
              </span>
            </div>
            <Link href="/" className="text-zinc-400 hover:text-white text-xs transition-colors">
              ← Back to Portal
            </Link>
          </div>

          <h2 className="font-heading text-2xl font-bold text-white mb-1.5">
            {isRegistering ? "Create Committee Account" : "Sign in to Admin"}
          </h2>
          <p className="text-sm text-zinc-400 mb-6">
            Manage recruitment applications, press releases, events, and projects.
          </p>

          {authError && (
            <div className="mb-4 p-3 bg-red-950/60 border border-red-500/40 rounded-md text-red-200 text-xs">
              {authError}
            </div>
          )}

          <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4 text-sm">
            {isRegistering && (
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Faria Anowara Adhora"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-md text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-300"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                placeholder="committee@asrrocuetbd.org"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-md text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-300"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-md text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-300"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 bg-cyan-400 hover:bg-cyan-300 text-zinc-950 font-semibold rounded-md transition-colors cursor-pointer mt-2 disabled:opacity-50"
            >
              {authLoading ? "Authenticating..." : isRegistering ? "Create Account" : "Sign In"}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-zinc-800 text-center text-xs">
            <button
              type="button"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setAuthError("");
              }}
              className="text-zinc-400 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              {isRegistering
                ? "Already have an account? Sign in"
                : "First-time committee member? Register here"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Logged in Committee Dashboard
  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-cyan-300 selection:text-zinc-950">
      {/* Top Bar */}
      <header className="border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="size-8 rounded-md bg-cyan-400 text-zinc-950 font-bold flex items-center justify-center font-mono text-xs">
              EC
            </div>
            <span className="font-heading font-bold text-base sm:text-lg text-white">ASRRO Admin</span>
          </Link>

          <span className="hidden sm:inline font-mono text-[11px] bg-zinc-900 text-cyan-300 px-2 py-0.5 border border-zinc-800 rounded-md capitalize">
            {currentUser.role}
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={handleTestSmtp}
            className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Verify Gmail SMTP connection status"
          >
            <Mail className="size-3.5 text-cyan-300" />
            <span className="hidden md:inline">Test SMTP</span>
          </button>

          <div className="text-right hidden sm:block">
            <span className="text-white font-semibold block">{currentUser.name}</span>
            <span className="text-[11px] text-zinc-400 font-mono block">{currentUser.email}</span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-1.5 bg-zinc-900 hover:bg-red-950/60 border border-zinc-800 hover:border-red-500/50 text-zinc-300 hover:text-red-200 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="size-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Dashboard Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
        {/* Metric Counters */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg">
            <span className="text-xs text-zinc-400 block">Applications</span>
            <span className="font-heading text-2xl font-bold text-white tabular-nums block mt-1">{applications.length}</span>
            <span className="text-xs text-cyan-300 mt-1 block">{pendingCount} pending review</span>
          </div>

          <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg">
            <span className="text-xs text-zinc-400 block">Approved Recruits</span>
            <span className="font-heading text-2xl font-bold text-emerald-400 tabular-nums block mt-1">{approvedCount}</span>
            <span className="text-xs text-zinc-500 mt-1 block">Active onboarding</span>
          </div>

          <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg">
            <span className="text-xs text-zinc-400 block">Press Releases</span>
            <span className="font-heading text-2xl font-bold text-white tabular-nums block mt-1">{newsList.length}</span>
            <span className="text-xs text-zinc-500 mt-1 block">Published on portal</span>
          </div>

          <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg">
            <span className="text-xs text-zinc-400 block">Events</span>
            <span className="font-heading text-2xl font-bold text-white tabular-nums block mt-1">{eventsList.length}</span>
            <span className="text-xs text-zinc-500 mt-1 block">Workshops &amp; launches</span>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex overflow-x-auto border-b border-zinc-800 mb-8 text-sm gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("applications")}
            className={`px-4 py-2.5 border-b-2 font-medium whitespace-nowrap flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "applications"
                ? "border-cyan-300 text-white"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Users className="size-4" />
            <span>Admissions ({applications.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("news")}
            className={`px-4 py-2.5 border-b-2 font-medium whitespace-nowrap flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "news"
                ? "border-cyan-300 text-white"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Newspaper className="size-4" />
            <span>Press &amp; News ({newsList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("events")}
            className={`px-4 py-2.5 border-b-2 font-medium whitespace-nowrap flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "events"
                ? "border-cyan-300 text-white"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Calendar className="size-4" />
            <span>Events ({eventsList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("projects")}
            className={`px-4 py-2.5 border-b-2 font-medium whitespace-nowrap flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "projects"
                ? "border-cyan-300 text-white"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Rocket className="size-4" />
            <span>Projects</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("committee")}
            className={`px-4 py-2.5 border-b-2 font-medium whitespace-nowrap flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "committee"
                ? "border-cyan-300 text-white"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <UserCog className="size-4" />
            <span>Committee</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("achievements")}
            className={`px-4 py-2.5 border-b-2 font-medium whitespace-nowrap flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "achievements"
                ? "border-cyan-300 text-white"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Trophy className="size-4" />
            <span>Achievements</span>
          </button>
        </div>

        {/* TAB 1: MEMBERSHIP APPLICATIONS */}
        {activeTab === "applications" && (
          <div className="space-y-6">
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 text-xs">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search by student ID, name, subteam..."
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-zinc-900 border border-zinc-800 rounded-md text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-300"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {["all", "pending", "approved", "rejected"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setAppFilter(st)}
                    className={`px-3 py-1.5 capitalize text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                      appFilter === st
                        ? "bg-cyan-400 text-zinc-950 border-cyan-400 font-semibold"
                        : "bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Applications Table */}
            {filteredApps.length === 0 ? (
              <div className="p-12 text-center border border-zinc-800 bg-zinc-900 rounded-lg text-sm text-zinc-400">
                No recruitment applications found under this filter.
              </div>
            ) : (
              <div className="border border-zinc-800 rounded-lg overflow-x-auto bg-zinc-900">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-950/60 border-b border-zinc-800 text-zinc-400 font-medium">
                    <tr>
                      <th className="p-3.5">Applicant</th>
                      <th className="p-3.5">Student ID</th>
                      <th className="p-3.5">Department &amp; Batch</th>
                      <th className="p-3.5">Preferred Subteam</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {filteredApps.map((app) => (
                      <tr key={app.id} className="hover:bg-zinc-800/40 transition-colors">
                        <td className="p-3.5">
                          <span className="text-white font-semibold block">{app.full_name}</span>
                          <span className="text-[11px] font-mono text-zinc-400 block">{app.email}</span>
                        </td>
                        <td className="p-3.5 font-mono text-cyan-300 font-semibold">{app.student_id}</td>
                        <td className="p-3.5 text-zinc-300">
                          {app.department} <span className="text-zinc-500">(&apos;{app.batch})</span>
                        </td>
                        <td className="p-3.5 text-zinc-200">{app.subteam}</td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded-md capitalize ${
                                app.status === "approved"
                                  ? "bg-emerald-950/70 text-emerald-300 border border-emerald-500/30"
                                  : app.status === "rejected"
                                  ? "bg-red-950/70 text-red-300 border border-red-500/30"
                                  : "bg-cyan-950/70 text-cyan-300 border border-cyan-400/30"
                              }`}
                            >
                              {app.status}
                            </span>
                            {app.email_sent_at && (
                              <span title={`Email sent on ${new Date(app.email_sent_at).toLocaleDateString()}`} className="text-emerald-400">
                                <Mail className="size-3.5" />
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => openAppModal(app)}
                            className="px-3 py-1.5 bg-zinc-800 hover:bg-cyan-400 text-zinc-100 hover:text-zinc-950 font-medium text-xs rounded-md transition-colors cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Eye className="size-3.5" />
                            <span>Review</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PRESS & NEWS CMS */}
        {activeTab === "news" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Create News Form */}
            <div className="lg:col-span-1 border border-zinc-800 bg-zinc-900 rounded-lg p-6 h-fit">
              <h3 className="font-heading text-base font-bold text-white mb-4 flex items-center gap-2">
                <Plus className="size-4 text-cyan-300" />
                <span>Publish Press News</span>
              </h3>

              <form onSubmit={handleCreateNews} className="space-y-3 font-mono text-xs">
                <div>
                  <label className="block text-zinc-400 uppercase mb-1">Headline / Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ASRRO Genesis-I Achieves Supersonic Apogee"
                    value={newsForm.title}
                    onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                    className="w-full px-3 py-2 bg-black border border-white/20 text-white focus:outline-none focus:border-cyan-300"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase mb-1">Source / Publication *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. The Daily Star / Prothom Alo"
                    value={newsForm.source}
                    onChange={(e) => setNewsForm({ ...newsForm, source: e.target.value })}
                    className="w-full px-3 py-2 bg-black border border-white/20 text-white focus:outline-none focus:border-cyan-300"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase mb-1">Source Link (URL) *</label>
                  <input
                    type="url"
                    required
                    placeholder="https://thedailystar.net/news/..."
                    value={newsForm.url}
                    onChange={(e) => setNewsForm({ ...newsForm, url: e.target.value })}
                    className="w-full px-3 py-2 bg-black border border-white/20 text-white focus:outline-none focus:border-cyan-300"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-zinc-400 uppercase mb-1">Date *</label>
                    <input
                      type="date"
                      required
                      value={newsForm.date}
                      onChange={(e) => setNewsForm({ ...newsForm, date: e.target.value })}
                      className="w-full px-3 py-2 bg-black border border-white/20 text-white focus:outline-none focus:border-cyan-300"
                    />
                  </div>

                  <div>
                    <label className="block text-zinc-400 uppercase mb-1">Category</label>
                    <select
                      value={newsForm.category}
                      onChange={(e) => setNewsForm({ ...newsForm, category: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-900 border border-white/20 text-white focus:outline-none focus:border-cyan-300"
                    >
                      <option value="National Press">National Press</option>
                      <option value="International Recognition">International</option>
                      <option value="Space Challenge">Space Challenge</option>
                      <option value="Rocketry Milestone">Rocketry</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase mb-1">Cover Image URL</label>
                  <input
                    type="text"
                    placeholder="/images/press/dailystar.jpg"
                    value={newsForm.imageUrl}
                    onChange={(e) => setNewsForm({ ...newsForm, imageUrl: e.target.value })}
                    className="w-full px-3 py-2 bg-black border border-white/20 text-white focus:outline-none focus:border-cyan-300"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase mb-1">Article Snippet *</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Summary of the newspaper coverage..."
                    value={newsForm.snippet}
                    onChange={(e) => setNewsForm({ ...newsForm, snippet: e.target.value })}
                    className="w-full px-3 py-2 bg-black border border-white/20 text-white focus:outline-none focus:border-cyan-300 font-sans"
                  />
                </div>

                <button
                  type="submit"
                  disabled={creatingNews}
                  className="w-full py-2.5 bg-cyan-300 hover:bg-white text-black font-black uppercase tracking-wider transition-colors cursor-pointer mt-2 disabled:opacity-50"
                >
                  {creatingNews ? "Broadcasting..." : "Publish to Portal"}
                </button>
              </form>
            </div>

            {/* Existing News List */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-heading text-lg font-black uppercase text-white mb-4">
                Published News & Media ({newsList.length})
              </h3>

              {newsList.length === 0 ? (
                <div className="p-8 text-center border border-white/10 bg-white/5 font-mono text-xs text-zinc-400">
                  No news items published yet. Fill out the form to broadcast media releases.
                </div>
              ) : (
                <div className="space-y-3">
                  {newsList.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 bg-[#060b18] border border-white/15 hover:border-white/30 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-mono text-[10px]">
                          <span className="text-cyan-300 font-bold uppercase">{item.source}</span>
                          <span className="text-zinc-500">•</span>
                          <span className="text-zinc-400">{item.date}</span>
                          <span className="px-1.5 py-0.2 bg-white/10 text-zinc-300 border border-white/20">
                            {item.category}
                          </span>
                        </div>

                        <h4 className="font-heading text-base font-black text-white">{item.title}</h4>
                        <p className="text-xs text-zinc-300 font-sans line-clamp-2">{item.snippet}</p>

                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-mono text-cyan-400 hover:underline pt-1"
                        >
                          <span>Open Source Article</span>
                          <ExternalLink className="size-3" />
                        </a>
                      </div>

                      <button
                        onClick={() => handleDeleteNews(item.id)}
                        className="p-2 bg-red-950/60 border border-red-500/40 text-red-300 hover:bg-red-900 transition-colors cursor-pointer shrink-0"
                        title="Delete News Article"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: EVENTS MANAGER */}
        {activeTab === "events" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Create Event Form */}
            <div className="lg:col-span-1 border border-white/15 bg-[#060b18] p-6 h-fit">
              <h3 className="font-heading text-lg font-black uppercase text-white mb-4 flex items-center gap-2">
                <Plus className="size-4 text-cyan-300" />
                <span>Create New Event</span>
              </h3>

              <form onSubmit={handleCreateEvent} className="space-y-3 font-mono text-xs">
                <div>
                  <label className="block text-zinc-400 uppercase mb-1">Event Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Genesis Sounding Rocket Hot-Fire"
                    value={eventForm.title}
                    onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                    className="w-full px-3 py-2 bg-black border border-white/20 text-white focus:outline-none focus:border-cyan-300"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-zinc-400 uppercase mb-1">Date *</label>
                    <input
                      type="date"
                      required
                      value={eventForm.date}
                      onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                      className="w-full px-3 py-2 bg-black border border-white/20 text-white focus:outline-none focus:border-cyan-300"
                    />
                  </div>

                  <div>
                    <label className="block text-zinc-400 uppercase mb-1">Time</label>
                    <input
                      type="text"
                      placeholder="e.g. 03:00 PM BST"
                      value={eventForm.time}
                      onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                      className="w-full px-3 py-2 bg-black border border-white/20 text-white focus:outline-none focus:border-cyan-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase mb-1">Category</label>
                  <select
                    value={eventForm.category}
                    onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-900 border border-white/20 text-white focus:outline-none focus:border-cyan-300"
                  >
                    <option value="Technical Workshop">Technical Workshop</option>
                    <option value="Rocket Launch">Rocket Launch</option>
                    <option value="Stargazing Session">Stargazing Night</option>
                    <option value="Hackathon">Competition / Hackathon</option>
                    <option value="Recruitment Orientation">Orientation</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase mb-1">Venue / Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CUET Central Ground / ME Lab"
                    value={eventForm.venue}
                    onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                    className="w-full px-3 py-2 bg-black border border-white/20 text-white focus:outline-none focus:border-cyan-300"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase mb-1">Registration Link (URL)</label>
                  <input
                    type="url"
                    placeholder="https://forms.gle/... or internal"
                    value={eventForm.registrationLink}
                    onChange={(e) => setEventForm({ ...eventForm, registrationLink: e.target.value })}
                    className="w-full px-3 py-2 bg-black border border-white/20 text-white focus:outline-none focus:border-cyan-300"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase mb-1">Event Description *</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe mission scope, eligibility, and equipment..."
                    value={eventForm.description}
                    onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                    className="w-full px-3 py-2 bg-black border border-white/20 text-white focus:outline-none focus:border-cyan-300 font-sans"
                  />
                </div>

                <button
                  type="submit"
                  disabled={creatingEvent}
                  className="w-full py-2.5 bg-cyan-300 hover:bg-white text-black font-black uppercase tracking-wider transition-colors cursor-pointer mt-2 disabled:opacity-50"
                >
                  {creatingEvent ? "Scheduling..." : "Schedule Event"}
                </button>
              </form>
            </div>

            {/* Existing Events List */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-heading text-lg font-black uppercase text-white mb-4">
                Scheduled Events ({eventsList.length})
              </h3>

              {eventsList.length === 0 ? (
                <div className="p-8 text-center border border-white/10 bg-white/5 font-mono text-xs text-zinc-400">
                  No upcoming events scheduled. Create a workshop or stargazing session.
                </div>
              ) : (
                <div className="space-y-3">
                  {eventsList.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 bg-[#060b18] border border-white/15 hover:border-white/30 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                          <span className="px-2 py-0.5 bg-cyan-300 text-black font-bold uppercase">
                            {item.category}
                          </span>
                          <span className="text-zinc-300 font-bold">{item.date}</span>
                          {item.time && <span className="text-zinc-400">@ {item.time}</span>}
                          <span className="text-zinc-500">•</span>
                          <span className="text-zinc-400">{item.venue}</span>
                        </div>

                        <h4 className="font-heading text-lg font-black text-white">{item.title}</h4>
                        <p className="text-xs text-zinc-300 font-sans">{item.description}</p>

                        {item.registration_link && (
                          <a
                            href={item.registration_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-mono text-cyan-300 hover:underline pt-1"
                          >
                            <span>Registration Portal</span>
                            <ExternalLink className="size-3" />
                          </a>
                        )}
                      </div>

                      <button
                        onClick={() => handleDeleteEvent(item.id)}
                        className="p-2 bg-red-950/60 border border-red-500/40 text-red-300 hover:bg-red-900 transition-colors cursor-pointer shrink-0"
                        title="Delete Event"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: PROJECTS MANAGER */}
        {activeTab === "projects" && <AdminProjectsTab />}

        {/* TAB 5: COMMITTEE MANAGER */}
        {activeTab === "committee" && <AdminCommitteeTab />}

        {/* TAB 6: ACHIEVEMENTS MANAGER */}
        {activeTab === "achievements" && <AdminAchievementsTab />}
      </div>

      {/* Review Modal */}
      {selectedApp && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedApp(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-zinc-900 border border-zinc-700 rounded-xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800 mb-4">
              <span className="font-mono text-xs text-cyan-300 font-semibold">
                Application #{selectedApp.id}
              </span>
              <button
                onClick={() => setSelectedApp(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h2 className="font-heading text-2xl font-black uppercase text-white">
                  {selectedApp.full_name}
                </h2>
                <div className="mt-1 flex flex-wrap gap-2 font-mono text-xs text-zinc-400">
                  <span>ID: <strong className="text-white">{selectedApp.student_id}</strong></span>
                  <span>•</span>
                  <span>Dept: <strong className="text-white">{selectedApp.department}</strong></span>
                  <span>•</span>
                  <span>Batch '{selectedApp.batch}</span>
                </div>
              </div>

              <div className="p-3 bg-white/5 border border-white/10 font-mono text-xs space-y-1">
                <div><span className="text-zinc-400">Email:</span> <a href={`mailto:${selectedApp.email}`} className="text-cyan-300 underline">{selectedApp.email}</a></div>
                <div><span className="text-zinc-400">Phone:</span> <a href={`tel:${selectedApp.phone}`} className="text-white">{selectedApp.phone}</a></div>
                <div><span className="text-zinc-400">Assigned Subteam:</span> <span className="text-white font-bold">{selectedApp.subteam}</span></div>
              </div>

              {selectedApp.skills && (
                <div>
                  <h4 className="font-mono text-xs uppercase text-zinc-400 mb-1 font-bold">Skills & Tools</h4>
                  <p className="text-xs text-zinc-200 font-sans bg-black/60 p-3 border border-white/10 whitespace-pre-wrap">
                    {selectedApp.skills}
                  </p>
                </div>
              )}

              {selectedApp.motivation && (
                <div>
                  <h4 className="font-mono text-xs uppercase text-zinc-400 mb-1 font-bold">Statement of Motivation</h4>
                  <p className="text-xs text-zinc-200 font-sans bg-black/60 p-3 border border-white/10 whitespace-pre-wrap">
                    {selectedApp.motivation}
                  </p>
                </div>
              )}

              {/* Email Delivery Status Information */}
              <div className="p-3 bg-black/60 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <div className="flex items-center gap-2">
                  <Mail className="size-4 text-cyan-400" />
                  <span className="text-zinc-400">EMAIL TELEMETRY:</span>
                  {selectedApp.email_sent_at ? (
                    <span className="text-emerald-400 font-bold">
                      Dispatched on {new Date(selectedApp.email_sent_at).toLocaleString()}
                    </span>
                  ) : (
                    <span className="text-zinc-500">No decision email recorded yet</span>
                  )}
                </div>

                {selectedApp.email_status && (
                  <span className="text-[10px] text-zinc-400 font-mono">
                    Status: <strong className="text-white">{selectedApp.email_status}</strong>
                  </span>
                )}
              </div>

              {/* Real-time Email Feedback Alert */}
              {emailFeedback.msg && (
                <div
                  className={`p-3 font-mono text-xs border rounded-sm ${
                    emailFeedback.type === "success"
                      ? "bg-emerald-950/80 border-emerald-500 text-emerald-200"
                      : "bg-red-950/80 border-red-500 text-red-200"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {emailFeedback.type === "success" ? (
                      <CheckCircle2 className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="size-4 text-red-400 shrink-0 mt-0.5" />
                    )}
                    <span>{emailFeedback.msg}</span>
                  </div>
                </div>
              )}

              {/* Internal Committee Review Notes */}
              <div>
                <label className="block font-mono text-xs uppercase text-zinc-400 mb-1 font-bold">
                  Internal Committee Review Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Optional internal interview notes or committee feedback..."
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-black border border-white/20 text-xs font-mono text-white focus:outline-none focus:border-cyan-300"
                />
              </div>

              {/* OFFICIAL APPLICANT EMAIL NOTIFICATION (EDITABLE OPTION) */}
              <div className="p-4 bg-cyan-950/20 border border-cyan-500/40 rounded-sm space-y-3 font-mono">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-bold text-cyan-300">
                    <input
                      type="checkbox"
                      checked={sendEmailOnDecision}
                      onChange={(e) => setSendEmailOnDecision(e.target.checked)}
                      className="size-4 accent-cyan-400 cursor-pointer"
                    />
                    <span>Send official email notification upon decision</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setIsEmailEditorExpanded(!isEmailEditorExpanded)}
                    className="text-[11px] text-cyan-400 hover:text-white underline cursor-pointer"
                  >
                    {isEmailEditorExpanded ? "Hide Email Editor" : "Modify Email Content"}
                  </button>
                </div>

                {isEmailEditorExpanded && (
                  <div className="pt-2 border-t border-cyan-500/20 space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-[10px] uppercase text-zinc-400 font-bold">
                          Email Subject Line
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const t = selectedApp.status === "rejected" ? getRejectionTemplate(selectedApp) : getApprovalTemplate(selectedApp);
                            setEmailSubject(t.subject);
                            setEmailBody(t.body);
                          }}
                          className="text-[10px] text-zinc-400 hover:text-cyan-300 transition-colors"
                        >
                          ↺ Reset Default Template
                        </button>
                      </div>
                      <input
                        type="text"
                        value={emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                        className="w-full px-3 py-1.5 bg-black border border-cyan-500/30 text-white font-mono text-xs focus:outline-none focus:border-cyan-400"
                        placeholder="Subject line..."
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase text-zinc-400 mb-1 font-bold">
                        Email Message Body (Admin Modified Option)
                      </label>
                      <textarea
                        rows={7}
                        value={emailBody}
                        onChange={(e) => setEmailBody(e.target.value)}
                        className="w-full px-3 py-2 bg-black border border-cyan-500/30 text-zinc-200 font-mono text-xs leading-relaxed focus:outline-none focus:border-cyan-400"
                        placeholder="Custom notification message to send to applicant..."
                      />
                      <span className="text-[10px] text-zinc-500 block mt-0.5">
                        Will be dispatched to: <strong className="text-cyan-400">{selectedApp.email}</strong> via Gmail SMTP.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono text-xs">
                  Current Status:{" "}
                  <strong className={`uppercase ${selectedApp.status === "approved" ? "text-emerald-400" : selectedApp.status === "rejected" ? "text-red-400" : "text-cyan-300"}`}>
                    {selectedApp.status}
                  </strong>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Resend / Send Email Now button (especially useful if already approved!) */}
                  <button
                    type="button"
                    disabled={sendingDirectEmail || updatingApp}
                    onClick={handleSendDirectEmail}
                    className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-black font-mono text-xs font-black uppercase transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50"
                    title="Dispatch this custom email right now to the recruit"
                  >
                    <Send className="size-3" />
                    <span>{sendingDirectEmail ? "Sending..." : "Dispatch Email Now"}</span>
                  </button>

                  <button
                    disabled={updatingApp || sendingDirectEmail}
                    onClick={() => handleStatusUpdate(selectedApp.id, "rejected")}
                    className="px-4 py-2 bg-red-950 hover:bg-red-900 border border-red-500/50 text-red-200 font-mono text-xs font-bold uppercase transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Reject
                  </button>

                  <button
                    disabled={updatingApp || sendingDirectEmail}
                    onClick={() => handleStatusUpdate(selectedApp.id, "approved")}
                    className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-black uppercase transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                  >
                    <CheckCircle2 className="size-3.5" />
                    <span>{updatingApp ? "Saving..." : "Approve Recruit"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SMTP Test Diagnostic Modal */}
      {showSmtpModal && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowSmtpModal(false)}
        >
          <div
            className="relative max-w-md w-full bg-[#09151f] border-2 border-cyan-500/50 p-6 shadow-2xl font-mono text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-cyan-500/20 mb-4">
              <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase">
                <Mail className="size-4" />
                <span>SMTP CONNECTION DIAGNOSTIC</span>
              </div>
              <button
                onClick={() => setShowSmtpModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            {testingSmtp ? (
              <div className="py-8 text-center space-y-3">
                <RefreshCw className="size-6 animate-spin text-cyan-400 mx-auto" />
                <p className="text-zinc-300">Testing connection to Gmail SMTP server (smtp.gmail.com:465)...</p>
              </div>
            ) : smtpStatusResult ? (
              <div className="space-y-4">
                <div
                  className={`p-4 border rounded-sm ${
                    smtpStatusResult.ok
                      ? "bg-emerald-950/80 border-emerald-500 text-emerald-200"
                      : "bg-red-950/80 border-red-500 text-red-200"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {smtpStatusResult.ok ? (
                      <CheckCircle2 className="size-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="size-5 text-red-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <strong className="block mb-1">
                        {smtpStatusResult.ok ? "SMTP Connection Successful!" : "SMTP Connection Failed"}
                      </strong>
                      <p className="text-[11px] leading-relaxed opacity-90">{smtpStatusResult.message}</p>
                    </div>
                  </div>
                </div>

                {!smtpStatusResult.ok && (
                  <div className="p-3 bg-black/60 border border-white/10 text-zinc-300 text-[11px] space-y-1.5 leading-relaxed">
                    <strong className="text-cyan-300 block uppercase">Troubleshooting Steps:</strong>
                    <div>1. Open Google Account &rarr; Security &rarr; App passwords.</div>
                    <div>2. Generate a new 16-character code (e.g. for `ASRRO Vercel`).</div>
                    <div>3. Go to Vercel Project Settings &rarr; Environment Variables.</div>
                    <div>4. Update <code className="text-cyan-300">SMTP_PASS</code> with the 16 characters (no spaces).</div>
                    <div>5. Click <strong>Redeploy</strong> in Vercel to load the new credentials.</div>
                  </div>
                )}

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    onClick={handleTestSmtp}
                    className="px-4 py-2 bg-cyan-950 border border-cyan-500/40 text-cyan-300 hover:text-white uppercase font-bold"
                  >
                    Test Again
                  </button>
                  <button
                    onClick={() => setShowSmtpModal(false)}
                    className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white uppercase font-bold"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
