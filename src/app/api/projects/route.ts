import { NextResponse } from "next/server";
import { query, initDb, getProjectsFromDb, ProjectThemeColor } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ProjectData } from "@/data/projectsData";

const ALLOWED_THEMES: ProjectThemeColor[] = ["amber", "emerald", "cyan", "sky", "blue"];

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  try {
    const projects = await getProjectsFromDb();
    return NextResponse.json({ success: true, projects });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch projects.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth(["committee", "admin"]);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    await initDb();
    const body = await request.json();
    const rawSlug = body.slug || body.title || "";
    const slug = sanitizeSlug(rawSlug);
    const themeColor: ProjectThemeColor = ALLOWED_THEMES.includes(body.themeColor)
      ? body.themeColor
      : "cyan";

    if (!slug || !body.title || !body.category || !body.summary) {
      return NextResponse.json(
        { error: "Title, slug, category, and description are required." },
        { status: 400 }
      );
    }

    const existing = await query(`SELECT slug FROM projects WHERE slug = $1`, [slug]);
    if (existing.length > 0) {
      return NextResponse.json(
        { error: `A project with slug "${slug}" already exists.` },
        { status: 409 }
      );
    }

    const maxOrderRes = await query<{ max_order: number | null }>(
      `SELECT MAX(sort_order) as max_order FROM projects`
    );
    const nextOrder = (maxOrderRes[0]?.max_order ?? 0) + 1;

    const projectData: ProjectData = {
      slug,
      index: String(nextOrder + 1).padStart(2, "0"),
      code: (body.code || `ASRRO-${slug.toUpperCase().slice(0, 6)}`).trim(),
      title: body.title.trim(),
      fullTitle: (body.fullTitle || body.title).trim(),
      category: body.category.trim(),
      status: (body.status || "ACTIVE PROGRAM").trim(),
      subdomain: (body.subdomain || "asrrocuetbd.org").trim(),
      heroImage: (body.heroImage || "/images/projects/starlap.png").trim(),
      summary: body.summary.trim(),
      overview: Array.isArray(body.overview) ? body.overview : [body.summary.trim()],
      objectives: Array.isArray(body.objectives) ? body.objectives : [],
      specs: Array.isArray(body.specs) ? body.specs : [],
      subteams: Array.isArray(body.subteams) ? body.subteams : [],
      gallery: Array.isArray(body.gallery) ? body.gallery : [],
      team: body.team || { leadership: [], members: [], advisors: [] },
    };

    await query(
      `INSERT INTO projects (slug, theme_color, sort_order, data)
       VALUES ($1, $2, $3, $4::jsonb)`,
      [slug, themeColor, nextOrder, JSON.stringify(projectData)]
    );

    return NextResponse.json({
      success: true,
      project: { ...projectData, themeColor },
      message: "Project created successfully.",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create project.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await requireAuth(["committee", "admin"]);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    await initDb();
    const body = await request.json();
    const slug = sanitizeSlug(body.slug || "");

    if (!slug || !body.title || !body.category || !body.summary) {
      return NextResponse.json(
        { error: "Slug, title, category, and description are required." },
        { status: 400 }
      );
    }

    const themeColor: ProjectThemeColor = ALLOWED_THEMES.includes(body.themeColor)
      ? body.themeColor
      : "cyan";

    const projectData: ProjectData = {
      slug,
      index: body.index || "01",
      code: (body.code || `ASRRO-${slug.toUpperCase().slice(0, 6)}`).trim(),
      title: body.title.trim(),
      fullTitle: (body.fullTitle || body.title).trim(),
      category: body.category.trim(),
      status: (body.status || "ACTIVE PROGRAM").trim(),
      subdomain: (body.subdomain || "asrrocuetbd.org").trim(),
      heroImage: (body.heroImage || "/images/projects/starlap.png").trim(),
      summary: body.summary.trim(),
      overview: Array.isArray(body.overview) ? body.overview : [body.summary.trim()],
      objectives: Array.isArray(body.objectives) ? body.objectives : [],
      specs: Array.isArray(body.specs) ? body.specs : [],
      subteams: Array.isArray(body.subteams) ? body.subteams : [],
      gallery: Array.isArray(body.gallery) ? body.gallery : [],
      team: body.team || { leadership: [], members: [], advisors: [] },
    };

    const updated = await query(
      `UPDATE projects
       SET theme_color = $2, data = $3::jsonb, updated_at = CURRENT_TIMESTAMP
       WHERE slug = $1
       RETURNING slug`,
      [slug, themeColor, JSON.stringify(projectData)]
    );

    if (updated.length === 0) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      project: { ...projectData, themeColor },
      message: "Project updated successfully.",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update project.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await requireAuth(["committee", "admin"]);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    await initDb();
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    if (!slug) {
      return NextResponse.json({ error: "Project slug is required." }, { status: 400 });
    }

    await query(`DELETE FROM projects WHERE slug = $1`, [slug]);
    return NextResponse.json({ success: true, message: "Project deleted successfully." });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete project.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
