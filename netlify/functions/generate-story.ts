// Netlify AI Gateway — the CORE primitive for this Track 2 entry.
// On Netlify, provider SDKs are instantiated with NO arguments and Netlify
// injects gateway credentials at runtime (OPENAI_API_KEY + OPENAI_BASE_URL).
// Do NOT set OPENAI_API_KEY / GEMINI_API_KEY in the dashboard — that would
// bypass gateway routing. Locally (no gateway) this function returns the
// deterministic fallback so the app still runs end to end.
import type { Handler } from "@netlify/functions";
import { deterministicStory } from "../../lib/story";
import type { GhStats } from "../../lib/github";
export const handler: Handler = async (event) => {
  try {
    const stats = JSON.parse(event.body || "{}") as GhStats;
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
      return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...base, ...parsed, source: "netlify-ai-gateway" }) };
    } catch (err) {
      // TEMPORARY DIAGNOSTIC (Dec 11, 2026): the live function kept returning
      // the fallback with no visible reason. Surface the gateway error message
      // and env presence (never the key value) so the failure can be fixed.
      // REMOVE gatewayError/gatewayEnv once the gateway path is verified live.
      console.error("[generate-story] gateway failed:", err);
      const d = deterministicStory(stats);
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...d,
          gatewayError: String(err).slice(0, 500),
          gatewayEnv: {
            openaiKeyPresent: Boolean(process.env.OPENAI_API_KEY),
            openaiBaseUrl: process.env.OPENAI_BASE_URL || null,
            netlifyGatewayKeyPresent: Boolean(process.env.NETLIFY_AI_GATEWAY_KEY),
            netlifyGatewayBaseUrl: process.env.NETLIFY_AI_GATEWAY_BASE_URL || null,
          },
        }),
      };
    }
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: String(e) }) };
  }
};
