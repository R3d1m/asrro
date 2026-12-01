import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  query,
  initDb,
  isDbConfigured,
  getAchievementsSectionFromDb,
} from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { AchievementItem } from "@/data/achievementsData";

const DEFAULT_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=1000&q=80";

function sanitizeId(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

function normalizeAchievementBody(
  body: Record<string, unknown>,
  id: string,
  sortOrder: number
): AchievementItem {
  const localImage =
    typeof body.localImage === "string" && body.localImage.trim()
      ? body.localImage.trim()
      : "/images/achievements/nasa-world-champion.jpg";
  const fallbackImage =
    typeof body.fallbackImage === "string" && body.fallbackImage.trim()
      ? body.fallbackImage.trim()
      : DEFAULT_FALLBACK_IMAGE;

  return {
    id,
    year: String(body.year ?? "").trim(),
    badge: String(body.badge ?? "").trim(),
    title: String(body.title ?? "").trim(),
    organizer: String(body.organizer ?? "").trim(),
    score: typeof body.score === "string" ? body.score.trim() : "",
    featured: Boolean(body.featured),
    localImage,
    fallbackImage,
    details: String(body.details ?? "").trim(),
    sortOrder,
  };
}

export async function GET() {
  try {
    const section = await getAchievementsSectionFromDb();
    return NextResponse.json({
      success: true,
      heading: section.heading,
      subtitle: section.subtitle,
      achievements: section.items,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch achievements.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth(["committee", "admin"]);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    if (!isDbConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Set DATABASE_URL to save achievements." },
        { status: 503 }
      );
    }

    await initDb();
    const body = (await request.json()) as Record<string, unknown>;
    const title = String(body.title ?? "").trim();
    const year = String(body.year ?? "").trim();
    const badge = String(body.badge ?? "").trim();
    const organizer = String(body.organizer ?? "").trim();
    const details = String(body.details ?? "").trim();

    if (!title || !year || !badge || !organizer || !details) {
      return NextResponse.json(
        { error: "Title, year, badge, organizer, and details are required." },
        { status: 400 }
      );
    }

    let id = sanitizeId(String(body.id || title));
    if (!id) {
      id = `achievement-${Date.now()}`;
    }

    const existing = await query<{ id: string }>(
      `SELECT id FROM achievements WHERE id = $1`,
      [id]
    );
    if (existing.length > 0) {
      id = `${id}-${Date.now().toString().slice(-4)}`;
    }

    const maxOrderRes = await query<{ max_order: number | null }>(
      `SELECT MAX(sort_order) as max_order FROM achievements`
    );
    const nextOrder =
      typeof body.sortOrder === "number"
        ? body.sortOrder
        : (maxOrderRes[0]?.max_order ?? -1) + 1;

    const item = normalizeAchievementBody(body, id, nextOrder);

    await query(
      `INSERT INTO achievements (id, sort_order, data)
       VALUES ($1, $2, $3::jsonb)`,
      [id, nextOrder, JSON.stringify(item)]
    );

    revalidatePath("/");

    return NextResponse.json({
      success: true,
      achievement: item,
      message: "Achievement created successfully.",
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to create achievement.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await requireAuth(["committee", "admin"]);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    if (!isDbConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Set DATABASE_URL to save achievements." },
        { status: 503 }
      );
    }

    await initDb();
    const body = (await request.json()) as Record<string, unknown>;

    // 1. Update section heading & subtitle
    if (body.type === "header") {
      const heading = String(body.heading ?? "").trim();
      const subtitle = String(body.subtitle ?? "").trim();

      if (!heading || !subtitle) {
        return NextResponse.json(
          { error: "Section heading and subtitle are required." },
          { status: 400 }
        );
      }

      await query(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES ($1, $2::jsonb, CURRENT_TIMESTAMP)
         ON CONFLICT (key) DO UPDATE
         SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP`,
        ["achievements_section_header", JSON.stringify({ heading, subtitle })]
      );

      revalidatePath("/");

      return NextResponse.json({
        success: true,
        heading,
        subtitle,
        message: "Achievements section header updated.",
      });
    }

    // 2. Reorder achievement items
    if (body.type === "reorder" && Array.isArray(body.orderedIds)) {
      const orderedIds = body.orderedIds.map((v) => String(v));
      for (let i = 0; i < orderedIds.length; i++) {
        await query(
          `UPDATE achievements
           SET sort_order = $2,
               data = jsonb_set(data, '{sortOrder}', to_jsonb($2::int), true),
               updated_at = CURRENT_TIMESTAMP
           WHERE id = $1`,
          [orderedIds[i], i]
        );
      }

      revalidatePath("/");

      return NextResponse.json({
        success: true,
        message: "Achievement order updated.",
      });
    }

    // 3. Update an individual achievement item
    const id = sanitizeId(String(body.id ?? ""));
    const title = String(body.title ?? "").trim();
    const year = String(body.year ?? "").trim();
    const badge = String(body.badge ?? "").trim();
    const organizer = String(body.organizer ?? "").trim();
    const details = String(body.details ?? "").trim();

    if (!id || !title || !year || !badge || !organizer || !details) {
      return NextResponse.json(
        { error: "ID, title, year, badge, organizer, and details are required." },
        { status: 400 }
      );
    }

    const existingRows = await query<{ sort_order: number }>(
      `SELECT sort_order FROM achievements WHERE id = $1 LIMIT 1`,
      [id]
    );

    if (existingRows.length === 0) {
      return NextResponse.json(
        { error: "Achievement not found." },
        { status: 404 }
      );
    }

    const sortOrder =
      typeof body.sortOrder === "number"
        ? body.sortOrder
        : existingRows[0].sort_order;

    const item = normalizeAchievementBody(body, id, sortOrder);

    await query(
      `UPDATE achievements
       SET sort_order = $2, data = $3::jsonb, updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [id, sortOrder, JSON.stringify(item)]
    );

    revalidatePath("/");

    return NextResponse.json({
      success: true,
      achievement: item,
      message: "Achievement updated successfully.",
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to update achievement.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await requireAuth(["committee", "admin"]);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    if (!isDbConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Set DATABASE_URL to delete achievements." },
        { status: 503 }
      );
    }

    await initDb();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Achievement ID is required." },
        { status: 400 }
      );
    }

    const deleted = await query<{ id: string }>(
      `DELETE FROM achievements WHERE id = $1 RETURNING id`,
      [id]
    );

    if (deleted.length === 0) {
      return NextResponse.json(
        { error: "Achievement not found." },
        { status: 404 }
      );
    }

    revalidatePath("/");

    return NextResponse.json({
      success: true,
      message: "Achievement deleted successfully.",
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to delete achievement.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
