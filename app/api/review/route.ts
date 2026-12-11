import { NextResponse } from "next/server";
import { deterministicStory } from "@/lib/story";
import { fetchGhStats } from "@/lib/github";
// Netlify Database is the SECOND core primitive: every generated review is
// stored in the `reviews` table (see netlify/database/migrations). Locally /
// on Vercel there is no Netlify Database, so this route stores in-memory and
// labels the source honestly. On Netlify, set DATABASE_URL is NOT needed —
// @netlify/database reads the provisioned connection automatically.
//
// Narrative path: the story is written by a model through the Netlify AI
// Gateway, which lives in a Netlify Function (netlify/functions/
// generate-story.ts) — the gateway is only callable from Functions, never
// from the browser or from build-time code. This route fetches that function
// on the same host and falls back to the deterministic narrator (labelled)
// whenever the gateway is unreachable, e.g. local dev.
const memory: unknown[] = [];
export async function POST(req: Request) {
  const { username } = (await req.json().catch(() => ({}))) as { username?: string };
  if (!username) return NextResponse.json({ error: "username required" }, { status: 400 });
  try {
    const stats = await fetchGhStats(username);
    // 1. Narrative: try the Netlify AI Gateway function first.
    let story = deterministicStory(stats);
    let gatewayError: string | undefined;
    try {
      const fnUrl = new URL("/.netlify/functions/generate-story", req.url);
      const fnRes = await fetch(fnUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(stats),
        signal: AbortSignal.timeout(25000),
      });
      if (fnRes.ok) {
        const fnJson = (await fnRes.json()) as typeof story & { gatewayError?: string };
        if (fnJson.headline && fnJson.story) {
          story = {
            headline: fnJson.headline,
            story: fnJson.story,
            oneWord: fnJson.oneWord || story.oneWord,
            superlative: fnJson.superlative || story.superlative,
            source: fnJson.source === "netlify-ai-gateway" ? "netlify-ai-gateway" : "deterministic-fallback",
          };
        }
        if (fnJson.gatewayError) gatewayError = fnJson.gatewayError;
      }
    } catch { /* gateway unreachable (e.g. local dev) — keep the fallback */ }
    // 2. Storage: try the Netlify Database path (only resolves on Netlify).
    // The FINAL story (gateway or labelled fallback) is what gets stored.
    let stored: "netlify-database" | "local-fallback" = "local-fallback";
    try {
      const mod = await import("@netlify/database").catch(() => null) as unknown as { getDatabase?: () => { sql: (s: TemplateStringsArray, ...v: unknown[]) => Promise<unknown> } } | null;
      if (mod?.getDatabase) {
        const db = mod.getDatabase(); // throws MissingDatabaseConnectionError off Netlify
        await db.sql`INSERT INTO reviews (username, year, headline, story, one_word, stats) VALUES (${username}, 2026, ${story.headline}, ${story.story}, ${story.oneWord}, ${JSON.stringify(stats)}::jsonb)`;
        stored = "netlify-database";
      }
    } catch { /* falls through to local fallback */ }
    if (stored === "local-fallback") memory.push({ username, stats, story, at: new Date().toISOString() });
    return NextResponse.json({
      stats,
      story,
      stored,
      note: stored === "local-fallback" ? "Running outside Netlify: review kept in memory only. On Netlify it is stored in Netlify Database (reviews table)." : "Stored in Netlify Database.",
      ...(gatewayError ? { gatewayError } : {}),
    });
  } catch (e) { return NextResponse.json({ error: String(e) }, { status: 502 }); }
}
export async function GET() {
  return NextResponse.json({ recent: memory.slice(-10), stored: "local-fallback (in-memory on this host)" });
}
