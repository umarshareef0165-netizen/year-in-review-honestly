// Deterministic narrative generator — the fallback when Netlify AI Gateway is
// not reachable (e.g. local dev). The gateway path lives in
// netlify/functions/generate-story.ts and produces the same JSON shape.
import type { GhStats } from "./github";
export type Story = { headline: string; story: string; oneWord: string; superlative: string; source: "netlify-ai-gateway" | "deterministic-fallback" };
export function deterministicStory(s: GhStats): Story {
  const topLang = Object.entries(s.languages).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "code";
  const topRepo = s.topRepos[0];
  const busy = s.publicRepos >= 20 ? "prolific builder" : s.publicRepos >= 8 ? "steady shipper" : "focused maker";
  return {
    headline: `${s.username}: a year of ${topLang} and ${s.publicRepos} public repos`,
    story: `In 2026, ${s.username} (${s.name ?? "a GitHub builder"}) kept ${s.publicRepos} public repositories alive and collected ${s.totalStars} stars${topRepo ? `, led by ${topRepo.name} (${topRepo.stars} stars)` : ""}. ${topLang} was the year's home language. With ${s.followers} followers watching, the pattern is clear: a ${busy} who ships in public. The honest version? No vanity metrics — just repos, stars, and the language that actually got written.`,
    oneWord: s.totalStars >= 50 ? "Magnetic" : s.publicRepos >= 20 ? "Prolific" : "Steady",
    superlative: topRepo ? `Most-starred repo: ${topRepo.name}` : "Most consistent: showing up all year",
    source: "deterministic-fallback",
  };
}
