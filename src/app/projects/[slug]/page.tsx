import React from "react";
import { notFound } from "next/navigation";
import { getProjectBySlugFromDb } from "@/lib/db";
import ProjectDetailView from "@/components/projects/ProjectDetailView";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlugFromDb(slug);
  if (!project) {
    return {
      title: "Project Not Found | ASRRO",
    };
  }
  return {
    title: `${project.title} — ${project.category} | ASRRO CUET`,
    description: project.summary,
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlugFromDb(slug);

  if (!project) {
    notFound();
  }

  return <ProjectDetailView project={project} />;
}
