import { NextResponse } from "next/server";
import { query, initDb, isDbConfigured, getCommitteeMembersFromDb } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { CommitteeMember } from "@/data/committeeData";

const ALLOWED_TIERS: CommitteeMember["tier"][] = ["presidency", "secretariat", "wing"];

function sanitizeId(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 110);
}

function mapRowToMember(row: {
  id: string;
  name: string;
  role: string;
  tier: string;
  image: string;
  department: string | null;
  batch: string | null;
}): CommitteeMember {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    tier: ALLOWED_TIERS.includes(row.tier as CommitteeMember["tier"])
      ? (row.tier as CommitteeMember["tier"])
      : "wing",
    image: row.image,
    department: row.department || undefined,
    batch: row.batch || undefined,
  };
}

export async function GET() {
  try {
    const members = await getCommitteeMembersFromDb();
    return NextResponse.json({
      success: true,
      members,
      dbConfigured: isDbConfigured(),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch committee members.";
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
        { error: "Database is not configured (DATABASE_URL missing)." },
        { status: 503 }
      );
    }

    await initDb();
    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const role = typeof body.role === "string" ? body.role.trim() : "";
    const tier: CommitteeMember["tier"] = ALLOWED_TIERS.includes(body.tier) ? body.tier : "wing";
    const image =
      typeof body.image === "string" && body.image.trim()
        ? body.image.trim()
        : "/images/asrrologo.png";
    const department = typeof body.department === "string" ? body.department.trim() : "";
    const batch = typeof body.batch === "string" ? body.batch.trim() : "";

    if (!name || !role) {
      return NextResponse.json(
        { error: "Member name and role/designation are required." },
        { status: 400 }
      );
    }

    const baseId = sanitizeId(typeof body.id === "string" && body.id.trim() ? body.id : name);
    const id = baseId || `member-${Date.now()}`;

    const existing = await query(`SELECT id FROM committee_members WHERE id = $1`, [id]);
    if (existing.length > 0) {
      return NextResponse.json(
        { error: `A committee member with ID "${id}" already exists.` },
        { status: 409 }
      );
    }

    const maxOrderRes = await query<{ max_order: number | null }>(
      `SELECT MAX(sort_order) as max_order FROM committee_members`
    );
    const nextOrder = (maxOrderRes[0]?.max_order ?? -1) + 1;

    const inserted = await query<{
      id: string;
      name: string;
      role: string;
      tier: string;
      image: string;
      department: string | null;
      batch: string | null;
    }>(
      `INSERT INTO committee_members (id, name, role, tier, image, department, batch, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, role, tier, image, department, batch`,
      [id, name, role, tier, image, department, batch, nextOrder]
    );

    return NextResponse.json({
      success: true,
      member: mapRowToMember(inserted[0]),
      message: "Committee member added successfully.",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to add committee member.";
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
        { error: "Database is not configured (DATABASE_URL missing)." },
        { status: 503 }
      );
    }

    await initDb();
    const body = await request.json();

    // Handle reorder request
    if (Array.isArray(body.orderedIds)) {
      const orderedIds = body.orderedIds.filter((x: unknown): x is string => typeof x === "string" && x.trim().length > 0);
      if (orderedIds.length === 0) {
        return NextResponse.json({ error: "orderedIds must be a non-empty list." }, { status: 400 });
      }
      for (let i = 0; i < orderedIds.length; i++) {
        await query(
          `UPDATE committee_members
           SET sort_order = $2, updated_at = CURRENT_TIMESTAMP
           WHERE id = $1`,
          [orderedIds[i], i]
        );
      }
      return NextResponse.json({
        success: true,
        message: "Committee order updated successfully.",
      });
    }

    const id = typeof body.id === "string" ? sanitizeId(body.id) : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const role = typeof body.role === "string" ? body.role.trim() : "";
    const tier: CommitteeMember["tier"] = ALLOWED_TIERS.includes(body.tier) ? body.tier : "wing";
    const image =
      typeof body.image === "string" && body.image.trim()
        ? body.image.trim()
        : "/images/asrrologo.png";
    const department = typeof body.department === "string" ? body.department.trim() : "";
    const batch = typeof body.batch === "string" ? body.batch.trim() : "";

    if (!id || !name || !role) {
      return NextResponse.json(
        { error: "Member ID, name, and role/designation are required." },
        { status: 400 }
      );
    }

    const updated = await query<{
      id: string;
      name: string;
      role: string;
      tier: string;
      image: string;
      department: string | null;
      batch: string | null;
    }>(
      `UPDATE committee_members
       SET name = $2,
           role = $3,
           tier = $4,
           image = $5,
           department = $6,
           batch = $7,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, name, role, tier, image, department, batch`,
      [id, name, role, tier, image, department, batch]
    );

    if (updated.length === 0) {
      return NextResponse.json({ error: "Committee member not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      member: mapRowToMember(updated[0]),
      message: "Committee member updated successfully.",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update committee member.";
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
        { error: "Database is not configured (DATABASE_URL missing)." },
        { status: 503 }
      );
    }

    await initDb();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Committee member ID is required." }, { status: 400 });
    }

    const deleted = await query<{ id: string }>(
      `DELETE FROM committee_members WHERE id = $1 RETURNING id`,
      [id]
    );

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Committee member not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Committee member removed successfully.",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete committee member.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
