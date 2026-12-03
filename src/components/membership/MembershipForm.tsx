"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Send,
} from "lucide-react";

interface MembershipFormData {
  fullName: string;
  studentId: string;
  department: string;
  email: string;
  phone: string;
  subteam: string;
  skills: string;
  motivation: string;
}

type FieldErrors = Partial<Record<keyof MembershipFormData, string>>;

function deriveBatchFromStudentId(studentId: string): string {
  return studentId.trim().replace(/\D/g, "").slice(0, 2);
}

const SUBTEAMS = [
  {
    name: "Rocketry",
    desc: "Solid and hybrid rocket propulsion, aerodynamics, nozzle design and rocket launches.",
  },
  {
    name: "Autonomous UAVs & Drones",
    desc: "Autonomous drone flight controllers, RF spectrum tracking, computer vision and aerial telemetry.",
  },
  {
    name: "Space & Astronomy",
    desc: "deep-sky astrometry, planetary tracking, Radio astronomy and optical alignment.",
  },
  {
    name: "Robotics & Rovers",
    desc: "Rocker-bogie chassis mechanisms, ROS2 navigation, robotic manipulation and field autonomy.",
  },
  {
    name: "IoT and electronics",
    desc: "Microcontrollers, PCB layout, power systems and sensors.",
  },
  {
    name: "Software & machine learning",
    desc: "Full-stack web portals, edge computer vision and machine learning.",
  },
  {
    name: "Outreach, Media & Event Management",
    desc: "Sponsorships, press relations, brand design, documentary media and event logistics.",
  },
  {
    name: "Video Editing & Motion Graphics",
    desc: "Video editing, motion graphics and visual effects.",
  },
  {
    name: "Graphic Design",
    desc: "Event design, marketing materials and visual communication.",
  },
];

const DEPARTMENTS = [
  "Civil Engineering (CE)",
  "Electrical & Electronic Engineering (EEE)",
  "Mechanical Engineering (ME)",
  "Computer Science & Engineering (CSE)",
  "Electronics & Telecommunication Engineering (ETE)",
  "Petroleum & Mining Engineering (PME)",
  "Mechatronics and Industrial Engineering (MIE)",
  "Biomedical Engineering (BME)",
  "Materials & Metallurgical Engineering (MME)",
  "Urban & Regional Planning (URP)",
  "Architecture",
];

const INITIAL_FORM_DATA: MembershipFormData = {
  fullName: "",
  studentId: "",
  department: DEPARTMENTS[0],
  email: "",
  phone: "",
  subteam: SUBTEAMS[0].name,
  skills: "",
  motivation: "",
};

const INPUT_BASE_CLASS =
  "w-full px-3.5 py-2.5 bg-white border rounded-md text-sm text-zinc-950 placeholder:text-zinc-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700/20 focus-visible:border-cyan-700";

export default function MembershipForm() {
  const [formData, setFormData] = useState<MembershipFormData>(INITIAL_FORM_DATA);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [applicationId, setApplicationId] = useState<number | null>(null);
  const [submittedBatch, setSubmittedBatch] = useState<string>("");
  const [emailSent, setEmailSent] = useState<boolean | null>(null);

  const updateField = <K extends keyof MembershipFormData>(
    key: K,
    value: MembershipFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (errorMsg) setErrorMsg("");
  };

  const validate = (data: MembershipFormData): FieldErrors => {
    const errors: FieldErrors = {};
    if (!data.fullName.trim()) errors.fullName = "Enter your full name.";
    const derivedBatch = deriveBatchFromStudentId(data.studentId);
    if (!data.studentId.trim()) {
      errors.studentId = "Enter your CUET student ID.";
    } else if (derivedBatch.length < 2) {
      errors.studentId = "Enter a valid CUET student ID (starts with your 2-digit batch, e.g. 2104001).";
    }
    if (!data.department.trim()) errors.department = "Select your department.";
    if (!data.email.trim()) {
      errors.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    if (!data.phone.trim()) errors.phone = "Enter a phone or WhatsApp number.";
    if (!data.subteam.trim()) errors.subteam = "Choose a research division.";
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const errors = validate(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const firstKey = Object.keys(errors)[0];
      const el = document.getElementById(firstKey);
      el?.focus();
      return;
    }

    setIsSubmitting(true);

    try {
      const derivedBatch = deriveBatchFromStudentId(formData.studentId);
      const res = await fetch("/api/membership/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          batch: derivedBatch,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to submit your application right now.");
      }

      setApplicationId(typeof data.applicationId === "number" ? data.applicationId : null);
      setSubmittedBatch(typeof data.batch === "string" ? data.batch : derivedBatch);
      setEmailSent(Boolean(data.emailSent));
      setSubmitSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong. Check your connection and try again.";
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM_DATA);
    setFieldErrors({});
    setErrorMsg("");
    setApplicationId(null);
    setSubmittedBatch("");
    setEmailSent(null);
    setSubmitSuccess(false);
  };

  if (submitSuccess) {
    return (
      <div className="min-h-screen bg-zinc-50 text-zinc-950 pt-24 sm:pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white border border-zinc-200 rounded-lg p-6 sm:p-10">
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-zinc-200">
              <div className="flex items-center gap-3.5">
                <div className="size-11 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-zinc-950">
                    Application Received
                  </h1>
                  <p className="text-sm text-zinc-600 mt-0.5">
                    Submitted by {formData.fullName}
                  </p>
                </div>
              </div>

              {applicationId !== null && (
                <span className="font-mono text-xs font-semibold px-2.5 py-1 bg-zinc-100 border border-zinc-200 text-zinc-800 rounded-sm tabular-nums shrink-0">
                  Ref #{applicationId}
                </span>
              )}
            </div>

            <p className="mt-6 text-sm text-zinc-700 leading-relaxed">
              {emailSent
                ? `A confirmation email has been sent to ${formData.email}. If it does not arrive within a few minutes, check your spam folder.`
                : "Your application has been saved for Executive Committee review. You will receive an update by email once decisions are ready."}
            </p>

            <dl className="mt-6 border border-zinc-200 rounded-md divide-y divide-zinc-200 text-sm">
              <div className="px-4 py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="text-zinc-600">Student ID</dt>
                <dd className="font-mono font-medium text-zinc-950 tabular-nums">
                  {formData.studentId}
                </dd>
              </div>
              <div className="px-4 py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="text-zinc-600">Department &amp; Batch</dt>
                <dd className="font-medium text-zinc-950 sm:text-right">
                  {formData.department} · Batch{" "}
                  <span className="font-mono">
                    {submittedBatch || deriveBatchFromStudentId(formData.studentId)}
                  </span>
                </dd>
              </div>
              <div className="px-4 py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="text-zinc-600">Primary Division</dt>
                <dd className="font-medium text-zinc-950 sm:text-right">{formData.subteam}</dd>
              </div>
              <div className="px-4 py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="text-zinc-600">Confirmation Email</dt>
                <dd
                  className={`font-medium sm:text-right ${
                    emailSent ? "text-emerald-700" : "text-zinc-800"
                  }`}
                >
                  {emailSent ? `Sent to ${formData.email}` : "Queued for committee notification"}
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 focus-visible:ring-offset-2"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>Return to Portal</span>
              </Link>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center px-4 py-2.5 bg-white hover:bg-zinc-50 text-zinc-800 border border-zinc-300 text-sm font-medium rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 focus-visible:ring-offset-2"
              >
                Submit Another Application
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 selection:bg-zinc-950 selection:text-white pt-24 sm:pt-28 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Navigation Row */}
        <div className="pb-6 border-b border-zinc-200">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600 hover:text-zinc-950 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 rounded-sm"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to Portal</span>
          </Link>
        </div>

        <div className="pt-8 sm:pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Context Column */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            <div>
              <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-zinc-950 leading-[1.08]">
                Apply to Join ASRRO
              </h1>
              <p className="mt-3 text-sm sm:text-base text-zinc-600 leading-relaxed">
                Join CUET&apos;s student aerospace and robotics organization—building sounding rockets, autonomous aerial systems, planetary rovers, and optical instruments.
              </p>
            </div>

            <dl className="border-t border-zinc-200 pt-5 space-y-4 text-sm">
              <div>
                <dt className="font-semibold text-zinc-950">Eligibility</dt>
                <dd className="text-zinc-600 mt-0.5 leading-relaxed">
                  Open to current CUET students from any engineering, architecture, or planning department.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-zinc-950">Review &amp; Orientation</dt>
                <dd className="text-zinc-600 mt-0.5 leading-relaxed">
                  Applications are evaluated by the Executive Committee.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-zinc-950">Questions</dt>
                <dd className="text-zinc-600 mt-0.5 leading-relaxed">
                  Reach the team at{" "}
                  <a
                    href="mailto:asrro@cuet.ac.bd"
                    className="text-cyan-700 hover:text-cyan-800 underline underline-offset-4 font-medium"
                  >
                    asrro@cuet.ac.bd
                  </a>
                  .
                </dd>
              </div>
            </dl>

            {/* <div className="hidden lg:block bg-white border border-zinc-200 rounded-md p-4">
              <div className="text-xs font-medium text-zinc-600">Selected division</div>
              <div className="text-sm font-semibold text-zinc-950 mt-1">
                {selectedSubteam.name}
              </div>
              <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                {selectedSubteam.desc}
              </p>
            </div> */}
          </aside>

          {/* Right Application Sheet */}
          <div className="lg:col-span-8">
            {errorMsg && (
              <div
                role="alert"
                className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md text-red-900 text-sm flex items-start gap-3"
              >
                <AlertCircle className="size-4 shrink-0 text-red-700 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-white border border-zinc-200 rounded-lg p-6 sm:p-8 lg:p-10 space-y-8"
            >
              {/* Student Details */}
              <section aria-labelledby="section-student-details">
                <h2
                  id="section-student-details"
                  className="font-heading text-lg font-bold text-zinc-950 tracking-tight"
                >
                  Student Details
                </h2>
                <p className="text-sm text-zinc-600 mt-1">
                  Enter your CUET academic credentials as they appear on your student record.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Full Name <span className="text-cyan-700">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="e.g. Tanvin Ahmed"
                      value={formData.fullName}
                      onChange={(e) => updateField("fullName", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.fullName)}
                      aria-describedby={fieldErrors.fullName ? "fullName-error" : undefined}
                      className={`${INPUT_BASE_CLASS} ${
                        fieldErrors.fullName ? "border-red-500" : "border-zinc-300"
                      }`}
                    />
                    {fieldErrors.fullName && (
                      <p id="fullName-error" className="text-xs text-red-700 mt-1.5">
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="studentId"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Student ID <span className="text-cyan-700">*</span>
                    </label>
                    <input
                      id="studentId"
                      name="studentId"
                      type="text"
                      required
                      placeholder="e.g. 2104001"
                      value={formData.studentId}
                      onChange={(e) => updateField("studentId", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.studentId)}
                      aria-describedby={fieldErrors.studentId ? "studentId-error" : undefined}
                      className={`${INPUT_BASE_CLASS} tabular-nums ${
                        fieldErrors.studentId ? "border-red-500" : "border-zinc-300"
                      }`}
                    />
                    {fieldErrors.studentId && (
                      <p id="studentId-error" className="text-xs text-red-700 mt-1.5">
                        {fieldErrors.studentId}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="department"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Department <span className="text-cyan-700">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="department"
                        name="department"
                        value={formData.department}
                        onChange={(e) => updateField("department", e.target.value)}
                        aria-invalid={Boolean(fieldErrors.department)}
                        className={`${INPUT_BASE_CLASS} appearance-none pr-9 ${
                          fieldErrors.department ? "border-red-500" : "border-zinc-300"
                        }`}
                      >
                        {DEPARTMENTS.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="size-4 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                    </div>
                    {fieldErrors.department && (
                      <p className="text-xs text-red-700 mt-1.5">{fieldErrors.department}</p>
                    )}
                  </div>
                </div>
              </section>

              {/* Contact Information */}
              <section
                aria-labelledby="section-contact-info"
                className="border-t border-zinc-200 pt-8"
              >
                <h2
                  id="section-contact-info"
                  className="font-heading text-lg font-bold text-zinc-950 tracking-tight"
                >
                  Contact Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Email Address <span className="text-cyan-700">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="u2104001@student.cuet.ac.bd"
                      value={formData.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? "email-error" : "email-hint"}
                      className={`${INPUT_BASE_CLASS} ${
                        fieldErrors.email ? "border-red-500" : "border-zinc-300"
                      }`}
                    />
                    {fieldErrors.email ? (
                      <p id="email-error" className="text-xs text-red-700 mt-1.5">
                        {fieldErrors.email}
                      </p>
                    ) : (
                      <p id="email-hint" className="text-xs text-zinc-600 mt-1.5">
                        Used for your application receipt and interview notice.
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      WhatsApp or Phone <span className="text-cyan-700">*</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder="+8801XXXXXXXXX"
                      value={formData.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby={fieldErrors.phone ? "phone-error" : undefined}
                      className={`${INPUT_BASE_CLASS} tabular-nums ${
                        fieldErrors.phone ? "border-red-500" : "border-zinc-300"
                      }`}
                    />
                    {fieldErrors.phone && (
                      <p id="phone-error" className="text-xs text-red-700 mt-1.5">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* Primary Research Divisions */}
              <div className="border-t border-zinc-200 pt-8">
                <fieldset className="border-0 p-0 m-0">
                  <legend className="font-heading text-lg font-bold text-zinc-950 tracking-tight">
                    Primary Interests
                  </legend>
                  <p className="text-sm text-zinc-600 mt-1">
                    Select one or more divisions you want to join. Cross-team collaboration is encouraged after onboarding.
                  </p>

                  <div
                    id="subteam"
                    className="mt-4 border border-zinc-200 rounded-md divide-y divide-zinc-200 overflow-hidden"
                  >
                    {SUBTEAMS.map((team) => {
                      const selectedTeams = formData.subteam
                        ? formData.subteam.split(", ")
                        : [];
                      const isSelected = selectedTeams.includes(team.name);
                      return (
                        <label
                          key={team.name}
                          className={`flex items-start gap-3.5 px-4 py-3.5 cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-inset has-[:focus-visible]:ring-cyan-700 ${
                            isSelected
                              ? "bg-cyan-50/70"
                              : "bg-white hover:bg-zinc-50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            name="subteam"
                            value={team.name}
                            checked={isSelected}
                            onChange={(e) => {
                              const nextTeams = e.target.checked
                                ? [...selectedTeams, team.name]
                                : selectedTeams.filter((name) => name !== team.name);
                              updateField("subteam", nextTeams.join(", "));
                            }}
                            className="mt-1 size-4 accent-cyan-700 shrink-0 cursor-pointer"
                          />
                          <div className="min-w-0">
                            <span className="block text-sm font-semibold text-zinc-950">
                              {team.name}
                            </span>
                            <span className="block text-xs text-zinc-600 mt-0.5 leading-relaxed">
                              {team.desc}
                            </span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                  {fieldErrors.subteam && (
                    <p className="text-xs text-red-700 mt-1.5">{fieldErrors.subteam}</p>
                  )}
                </fieldset>
              </div>

              {/* Technical Background & Motivation */}
              <section
                aria-labelledby="section-background"
                className="border-t border-zinc-200 pt-8 space-y-5"
              >
                <div>
                  <h2
                    id="section-background"
                    className="font-heading text-lg font-bold text-zinc-950 tracking-tight"
                  >
                    Background &amp; Motivation
                  </h2>
                  <p className="text-sm text-zinc-600 mt-1">
                    Prior experience is helpful but not required—share any tools you have explored or what you want to learn.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="skills"
                    className="block text-sm font-medium text-zinc-900 mb-1.5"
                  >
                    Technical Skills &amp; Experience{" "}
                    <span className="text-zinc-500 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    id="skills"
                    name="skills"
                    rows={3}
                    placeholder="e.g. C/C++, Python, SolidWorks, Altium/KiCad, Arduino, OpenCV, React, 3D printing..."
                    value={formData.skills}
                    onChange={(e) => updateField("skills", e.target.value)}
                    className={`${INPUT_BASE_CLASS} border-zinc-300`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="motivation"
                    className="block text-sm font-medium text-zinc-900 mb-1.5"
                  >
                    Why do you want to join ASRRO?{" "}
                    <span className="text-zinc-500 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    id="motivation"
                    name="motivation"
                    rows={4}
                    placeholder="Share your interest in rocketry, robotics, UAVs, or space science and what you hope to build with the team."
                    value={formData.motivation}
                    onChange={(e) => updateField("motivation", e.target.value)}
                    className={`${INPUT_BASE_CLASS} border-zinc-300`}
                  />
                </div>
              </section>

              {/* Submit Action */}
              <div className="border-t border-zinc-200 pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                {/* <p className="text-xs text-zinc-600">
                  Reviewed by the ASRRO Executive Committee.
                </p> */}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto mx-auto px-6 py-3 bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold rounded-md transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 focus-visible:ring-offset-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      <span>Submitting Application...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Application</span>
                      <Send className="size-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
