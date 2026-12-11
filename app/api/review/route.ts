import { NextResponse } from "next/server";
import { deterministicStory } from "@/lib/story";
import { fetchGhStats } from "@/lib/github";
// Netlify Database is the SECOND core primitive: every generated review is
// stored in the `reviews` table (see netlify/database/migrations). Locally /
// on Vercel there is no Netlify Database, so this route stores in-memory and
// labels the source honestly. On Netlify, set DATABASE_URL is NOT needed —
// @netlify/database reads the provisioned connection automatically.
const memory: unknown[] = [];
export async function POST(req: Request) {
  const { username } = (await req.json().catch(() => ({}))) as { username?: string };
  if (!username) return NextResponse.json({ error: "username required" }, { status: 400 });
  try {
    const stats = await fetchGhStats(username);
    // Try the Netlify Database path first (only resolves on Netlify).
    let stored: "netlify-database" | "local-fallback" = "local-fallback";
    try {
      const mod = await import("@netlify/database").catch(() => null) as unknown as { getDatabase?: () => { sql: (s: TemplateStringsArray, ...v: unknown[]) => Promise<unknown> } } | null;
      if (mod?.getDatabase) {
        const db = mod.getDatabase(); // throws MissingDatabaseConnectionError off Netlify
        const story0 = deterministicStory(stats);
        await db.sql`INSERT INTO reviews (username, year, headline, story, one_word, stats) VALUES (${username}, 2026, ${story0.headline}, ${story0.story}, ${story0.oneWord}, ${JSON.stringify(stats)}::jsonb)`;
        stored = "netlify-database";
      }
    } catch { /* falls through to local fallback */ }
    const story = deterministicStory(stats);
    if (stored === "local-fallback") memory.push({ username, stats, story, at: new Date().toISOString() });
    return NextResponse.json({ stats, story, stored, note: stored === "local-fallback" ? "Running outside Netlify: review kept in memory only. On Netlify it is stored in Netlify Database (reviews table)." : "Stored in Netlify Database." });
  } catch (e) { return NextResponse.json({ error: String(e) }, { status: 502 }); }
}
export async function GET() {
  return NextResponse.json({ recent: memory.slice(-10), stored: "local-fallback (in-memory on this host)" });
}
