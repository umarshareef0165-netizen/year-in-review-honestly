// Netlify AI Gateway — the CORE primitive for this Track 2 entry.
// On Netlify, provider SDKs are instantiated with NO arguments and Netlify
// injects gateway credentials at runtime (OPENAI_API_KEY + OPENAI_BASE_URL).
// Do NOT set OPENAI_API_KEY / GEMINI_API_KEY in the dashboard — that would
// bypass gateway routing. Locally (no gateway) this function returns the
// deterministic fallback so the app still runs end to end.
//
// DIAGNOSTIC (temporary, Dec 11): POST with {"debug": true} in the body and
// the response includes env-var PRESENCE booleans only (never values) plus
// the gateway error message, so we can see inside the live function whether
// Netlify is injecting credentials. Remove before the Dec 14 freeze.
import type { Handler } from "@netlify/functions";
import { deterministicStory } from "../../lib/story";
import type { GhStats } from "../../lib/github";
export const handler: Handler = async (event) => {
  try {
    const stats = JSON.parse(event.body || "{}") as GhStats & { debug?: boolean };
    const debug = stats.debug === true;
    const present = (name: string) => Boolean(process.env[name] && process.env[name]!.length > 0);
    const diag = {
      env: {
        OPENAI_API_KEY: present("OPENAI_API_KEY"),
        OPENAI_BASE_URL: present("OPENAI_BASE_URL"),
        NETLIFY_AI_GATEWAY_KEY: present("NETLIFY_AI_GATEWAY_KEY"),
        NETLIFY_AI_GATEWAY_BASE_URL: present("NETLIFY_AI_GATEWAY_BASE_URL"),
        ANTHROPIC_API_KEY: present("ANTHROPIC_API_KEY"),
        GEMINI_API_KEY: present("GEMINI_API_KEY"),
      },
      model: "gpt-4o-mini",
      gatewayError: null as string | null,
    };
    const base = { headline: "", story: "", oneWord: "", superlative: "" };
    try {
      // Gateway path: dynamic import so local builds never require the SDK.
      const { default: OpenAI } = await import("openai");
      // No credentials passed: the SDK reads the gateway-injected env vars.
      // maxRetries 1 keeps a gateway failure fast (default 2 retries + backoff
      // made a failed call take ~12s); a healthy call succeeds on try one.
      const client = new OpenAI({ maxRetries: 1 });
      const res = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: `Write a year-in-review for GitHub user ${stats.username}: ${stats.publicRepos} public repos, ${stats.totalStars} stars, top languages ${JSON.stringify(stats.languages)}, top repo ${stats.topRepos?.[0]?.name ?? "none"}. Return JSON only: {headline, story (3 sentences, honest tone, no invented numbers), oneWord, superlative}.` }],
        response_format: { type: "json_object" },
      });
      const parsed = JSON.parse(res.choices[0]?.message?.content || "{}");
      return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...base, ...parsed, source: "netlify-ai-gateway", ...(debug ? { diag } : {}) }) };
    } catch (err) {
      // Gateway unreachable (e.g. not activated for this site, or local dev):
      // fall back to the deterministic narrator, labelled honestly.
      diag.gatewayError = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
      console.error("[generate-story] gateway failed:", err);
      const d = deterministicStory(stats);
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...d, ...(debug ? { diag } : {}) }),
      };
    }
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: String(e) }) };
  }
};
