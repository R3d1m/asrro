import { Pool, neon } from "@neondatabase/serverless";
import { alumniData } from "@/data/alumniData";
import { allProjectsList, projectsData, ProjectData } from "@/data/projectsData";
import { committeeMembers, CommitteeMember } from "@/data/committeeData";
import {
  AchievementItem,
  AchievementsSectionContent,
  DEFAULT_ACHIEVEMENTS_HEADING,
  DEFAULT_ACHIEVEMENTS_SUBTITLE,
  defaultAchievements,
  defaultAchievementsSection,
} from "@/data/achievementsData";
import { defaultPressNews, PressNewsItem } from "@/data/pressData";

export type ProjectThemeColor = "amber" | "emerald" | "cyan" | "sky" | "blue";

export interface ProjectWithTheme extends ProjectData {
  themeColor?: ProjectThemeColor;
}

const DEFAULT_THEME_BY_SLUG: Record<string, ProjectThemeColor> = {
  starlap: "cyan",
  "cuas-uav": "emerald",
  "canal-drone": "cyan",
  asrroscope: "sky",
  "cuet-bus": "blue",
};

const connectionString = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || "";

// Neon connection pool for standard parameterized queries
let pool: Pool | null = null;

if (connectionString) {
  pool = new Pool({
    connectionString,
  });
}

export function isDbConfigured(): boolean {
  return Boolean(connectionString && pool !== null);
}

export async function query<T = any>(text: string, params?: any[]): Promise<T[]> {
  if (!pool) {
    if (!connectionString) {
      console.warn("⚠️ DATABASE_URL is not set. Database query skipped.");
      return [];
    }
    pool = new Pool({ connectionString });
  }

  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result.rows as T[];
  } finally {
    client.release();
  }
}

// Auto-initialize schema and seed initial alumni if empty
let schemaInitialized = false;

export async function initDb(): Promise<boolean> {
  if (schemaInitialized || !isDbConfigured()) return false;

  try {
    // 1. Users table (for Committee, Admin, Alumni, Members)
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'alumni',
        alumni_id VARCHAR(100),
        department VARCHAR(100),
        batch VARCHAR(50),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Membership Applications table
    await query(`
      CREATE TABLE IF NOT EXISTS membership_applications (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        student_id VARCHAR(100) NOT NULL,
        department VARCHAR(100) NOT NULL,
        batch VARCHAR(50) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        subteam VARCHAR(100) NOT NULL,
        skills TEXT,
        motivation TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        review_notes TEXT,
        reviewed_by VARCHAR(255),
        email_status VARCHAR(150),
        email_sent_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Migration safe additions for existing deployments
    await query(`
      ALTER TABLE membership_applications ADD COLUMN IF NOT EXISTS email_status VARCHAR(150);
      ALTER TABLE membership_applications ADD COLUMN IF NOT EXISTS email_sent_at TIMESTAMPTZ;
    `);

    // 3. Events table
    await query(`
      CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        category VARCHAR(100) NOT NULL DEFAULT 'Workshop',
        date VARCHAR(100) NOT NULL,
        time VARCHAR(100),
        venue VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        registration_link VARCHAR(500),
        image_url VARCHAR(500),
        status VARCHAR(50) NOT NULL DEFAULT 'published',
        created_by VARCHAR(255),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 4. Press & News table
    await query(`
      CREATE TABLE IF NOT EXISTS press_news (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        source VARCHAR(255) NOT NULL,
        url VARCHAR(500) NOT NULL,
        date VARCHAR(100) NOT NULL,
        snippet TEXT NOT NULL,
        image_url VARCHAR(500),
        category VARCHAR(100) NOT NULL DEFAULT 'National Press',
        created_by VARCHAR(255),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 5. Alumni Profiles table
    await query(`
      CREATE TABLE IF NOT EXISTS alumni_profiles (
        id VARCHAR(100) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        department VARCHAR(255) NOT NULL,
        academic_session VARCHAR(50),
        batch VARCHAR(50) NOT NULL,
        graduation_year VARCHAR(50),
        position_in_committee VARCHAR(100),
        current_workplace VARCHAR(255),
        higher_studies VARCHAR(255),
        research_interests TEXT[],
        about_me TEXT,
        research_gate VARCHAR(500),
        google_scholar VARCHAR(500),
        image VARCHAR(500),
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Seed alumni if table is empty
    const existingAlumni = await query(`SELECT COUNT(*) as count FROM alumni_profiles`);
    if (existingAlumni.length > 0 && parseInt(existingAlumni[0].count, 10) === 0) {
      console.log("🌱 Seeding initial 19 alumni records into Neon DB...");
      for (const a of alumniData) {
        await query(
          `INSERT INTO alumni_profiles (
            id, name, department, academic_session, batch, graduation_year,
            position_in_committee, current_workplace, higher_studies,
            research_interests, about_me, research_gate, google_scholar, image
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
          ON CONFLICT (id) DO NOTHING`,
          [
            a.id,
            a.name,
            a.department,
            a.academicSession || "",
            a.batch,
            a.graduationYear || "",
            a.positionInCommittee || "",
            a.currentWorkplace || "",
            a.higherStudies || "",
            a.researchInterests || [],
            a.aboutMe || "",
            a.researchGate || "",
            a.googleScholar || "",
            a.image || "",
          ]
        );
      }
      console.log("✅ Seeded initial alumni successfully.");
    }

    // 6. Projects table
    await query(`
      CREATE TABLE IF NOT EXISTS projects (
        slug VARCHAR(120) PRIMARY KEY,
        theme_color VARCHAR(50) NOT NULL DEFAULT 'cyan',
        sort_order INTEGER NOT NULL DEFAULT 0,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);

    const existingProjects = await query(`SELECT COUNT(*) as count FROM projects`);
    if (existingProjects.length > 0 && parseInt(existingProjects[0].count, 10) === 0) {
      for (let i = 0; i < allProjectsList.length; i++) {
        const p = allProjectsList[i];
        const themeColor = DEFAULT_THEME_BY_SLUG[p.slug] ?? "cyan";
        await query(
          `INSERT INTO projects (slug, theme_color, sort_order, data)
           VALUES ($1, $2, $3, $4::jsonb)
           ON CONFLICT (slug) DO NOTHING`,
          [p.slug, themeColor, i, JSON.stringify(p)]
        );
      }
    }

    // 7. Achievements table & Site Settings table
    await query(`
      CREATE TABLE IF NOT EXISTS achievements (
        id VARCHAR(120) PRIMARY KEY,
        sort_order INTEGER NOT NULL DEFAULT 0,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);

    const existingAchievements = await query(`SELECT COUNT(*) as count FROM achievements`);
    if (existingAchievements.length > 0 && parseInt(existingAchievements[0].count, 10) === 0) {
      for (let i = 0; i < defaultAchievements.length; i++) {
        const item = defaultAchievements[i];
        await query(
          `INSERT INTO achievements (id, sort_order, data)
           VALUES ($1, $2, $3::jsonb)
           ON CONFLICT (id) DO NOTHING`,
          [item.id, item.sortOrder ?? i, JSON.stringify(item)]
        );
      }
    }

    await query(`
      CREATE TABLE IF NOT EXISTS site_settings (
        key VARCHAR(120) PRIMARY KEY,
        value JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await query(
      `INSERT INTO site_settings (key, value)
       VALUES ($1, $2::jsonb)
       ON CONFLICT (key) DO NOTHING`,
      [
        "achievements_section_header",
        JSON.stringify({
          heading: DEFAULT_ACHIEVEMENTS_HEADING,
          subtitle: DEFAULT_ACHIEVEMENTS_SUBTITLE,
        }),
      ]
    );

    const pressSeedRows = await query<{ key: string }>(
      `SELECT key FROM site_settings WHERE key = $1 LIMIT 1`,
      ["press_news_seeded"]
    );
    if (pressSeedRows.length === 0) {
      const existingPress = await query<{ count: string }>(
        `SELECT COUNT(*) as count FROM press_news`
      );
      if (existingPress.length > 0 && parseInt(existingPress[0].count, 10) === 0) {
        for (const item of defaultPressNews) {
          await query(
            `INSERT INTO press_news (title, source, url, date, snippet, image_url, category, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [
              item.title,
              item.source,
              item.url,
              item.date,
              item.snippet,
              item.imageUrl,
              item.category,
              "System Seed",
            ]
          );
        }
      }
      await query(
        `INSERT INTO site_settings (key, value)
         VALUES ($1, $2::jsonb)
         ON CONFLICT (key) DO NOTHING`,
        ["press_news_seeded", JSON.stringify({ seeded: true })]
      );
    }

    // 7. Executive Committee Members table
    await query(`
      CREATE TABLE IF NOT EXISTS committee_members (
        id VARCHAR(120) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(255) NOT NULL,
        tier VARCHAR(50) NOT NULL DEFAULT 'wing',
        image VARCHAR(500) NOT NULL,
        department VARCHAR(255) DEFAULT '',
        batch VARCHAR(100) DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);

    const existingCommittee = await query(`SELECT COUNT(*) as count FROM committee_members`);
    if (existingCommittee.length > 0 && parseInt(existingCommittee[0].count, 10) === 0) {
      for (let i = 0; i < committeeMembers.length; i++) {
        const m = committeeMembers[i];
        await query(
          `INSERT INTO committee_members (id, name, role, tier, image, department, batch, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO NOTHING`,
          [
            m.id,
            m.name,
            m.role,
            m.tier,
            m.image,
            m.department || "",
            m.batch || "",
            i,
          ]
        );
      }
    }

    schemaInitialized = true;
    return true;
  } catch (error) {
    console.error("❌ Failed to initialize database schema:", error);
    return false;
  }
}

export async function getProjectsFromDb(): Promise<ProjectWithTheme[]> {
  if (!isDbConfigured()) {
    return allProjectsList.map((p) => ({
      ...p,
      themeColor: DEFAULT_THEME_BY_SLUG[p.slug] ?? "cyan",
    }));
  }
  try {
    await initDb();
    const rows = await query<{ slug: string; theme_color: string; data: ProjectData }>(
      `SELECT slug, theme_color, data FROM projects ORDER BY sort_order ASC, updated_at ASC`
    );
    if (rows.length === 0) {
      return allProjectsList.map((p) => ({
        ...p,
        themeColor: DEFAULT_THEME_BY_SLUG[p.slug] ?? "cyan",
      }));
    }
    return rows.map((row) => ({
      ...row.data,
      slug: row.slug,
      themeColor: (row.theme_color as ProjectThemeColor) || "cyan",
    }));
  } catch (err) {
    console.error("Failed to fetch projects from DB, falling back to static data:", err);
    return allProjectsList.map((p) => ({
      ...p,
      themeColor: DEFAULT_THEME_BY_SLUG[p.slug] ?? "cyan",
    }));
  }
}

export async function getProjectBySlugFromDb(slug: string): Promise<ProjectWithTheme | null> {
  if (!isDbConfigured()) {
    const fallback = projectsData[slug];
    return fallback
      ? { ...fallback, themeColor: DEFAULT_THEME_BY_SLUG[slug] ?? "cyan" }
      : null;
  }
  try {
    await initDb();
    const rows = await query<{ slug: string; theme_color: string; data: ProjectData }>(
      `SELECT slug, theme_color, data FROM projects WHERE slug = $1 LIMIT 1`,
      [slug]
    );
    if (rows.length > 0) {
      return {
        ...rows[0].data,
        slug: rows[0].slug,
        themeColor: (rows[0].theme_color as ProjectThemeColor) || "cyan",
      };
    }
    const fallback = projectsData[slug];
    return fallback
      ? { ...fallback, themeColor: DEFAULT_THEME_BY_SLUG[slug] ?? "cyan" }
      : null;
  } catch (err) {
    console.error("Failed to fetch project by slug from DB:", err);
    const fallback = projectsData[slug];
    return fallback
      ? { ...fallback, themeColor: DEFAULT_THEME_BY_SLUG[slug] ?? "cyan" }
      : null;
  }
}

const ALLOWED_COMMITTEE_TIERS: CommitteeMember["tier"][] = ["presidency", "secretariat", "wing"];

export async function getCommitteeMembersFromDb(): Promise<CommitteeMember[]> {
  if (!isDbConfigured()) {
    return committeeMembers;
  }
  try {
    await initDb();
    const rows = await query<{
      id: string;
      name: string;
      role: string;
      tier: string;
      image: string;
      department: string | null;
      batch: string | null;
    }>(
      `SELECT id, name, role, tier, image, department, batch
       FROM committee_members
       ORDER BY sort_order ASC, updated_at ASC`
    );
    if (rows.length === 0) {
      return committeeMembers;
    }
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      role: row.role,
      tier: ALLOWED_COMMITTEE_TIERS.includes(row.tier as CommitteeMember["tier"])
        ? (row.tier as CommitteeMember["tier"])
        : "wing",
      image: row.image,
      department: row.department || undefined,
      batch: row.batch || undefined,
    }));
  } catch (err) {
    console.error("Failed to fetch committee members from DB, falling back to static data:", err);
    return committeeMembers;
  }
}

export async function getAchievementsSectionFromDb(): Promise<AchievementsSectionContent> {
  if (!isDbConfigured()) {
    return defaultAchievementsSection;
  }
  try {
    await initDb();
    const [rows, headerRows] = await Promise.all([
      query<{ id: string; sort_order: number; data: AchievementItem }>(
        `SELECT id, sort_order, data FROM achievements ORDER BY sort_order ASC, updated_at ASC`
      ),
      query<{ value: { heading?: string; subtitle?: string } }>(
        `SELECT value FROM site_settings WHERE key = $1 LIMIT 1`,
        ["achievements_section_header"]
      ),
    ]);

    const header = headerRows[0]?.value;
    const items =
      rows.length > 0
        ? rows.map((row) => ({
            ...row.data,
            id: row.id,
            sortOrder: row.sort_order,
          }))
        : defaultAchievements;

    return {
      heading: header?.heading?.trim() || DEFAULT_ACHIEVEMENTS_HEADING,
      subtitle: header?.subtitle?.trim() || DEFAULT_ACHIEVEMENTS_SUBTITLE,
      items,
    };
  } catch (err) {
    console.error("Failed to fetch achievements from DB, falling back to static data:", err);
    return defaultAchievementsSection;
  }
}

export async function getPressNewsFromDb(): Promise<PressNewsItem[]> {
  if (!isDbConfigured()) {
    return defaultPressNews;
  }
  try {
    await initDb();
    const rows = await query<{
      id: number;
      title: string;
      source: string;
      url: string;
      date: string;
      snippet: string;
      image_url: string | null;
      category: string | null;
    }>(
      `SELECT id, title, source, url, date, snippet, image_url, category
       FROM press_news
       ORDER BY id DESC`
    );

    if (rows.length === 0) {
      return [];
    }

    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      source: row.source,
      url: row.url,
      date: row.date,
      snippet: row.snippet,
      imageUrl: row.image_url || "",
      category: row.category || "National Press",
    }));
  } catch (err) {
    console.error("Failed to fetch press news from DB, falling back to static data:", err);
    return defaultPressNews;
  }
}
