# Year in Review, Honestly — Netlify Unwrapped, Track 2 (year in review)

Turns a GitHub username into a shareable 2026 year-in-review page: real stats
from the GitHub public API, a narrative written by a model called through the
**Netlify AI Gateway**, and the review stored in **Netlify Database**.
One primitive demonstrated deeply = the winner pattern (Netlify Dynamic Site
Challenge 2024: Visual Feast, Build with Blobs, Clever Caching).

## The two primitives (core features, not garnish)
1. **Netlify AI Gateway** — `netlify/functions/generate-story.ts`. The OpenAI
   SDK is instantiated with NO arguments; Netlify injects gateway credentials
   at runtime. Do NOT set `OPENAI_API_KEY` / `GEMINI_API_KEY` — that would
   bypass gateway routing. Locally the function falls back to the deterministic
   narrator in `lib/story.ts` and labels it.
2. **Netlify Database** — `netlify/database/migrations/001_reviews.sql`
   (`reviews`, `github_cache`, `rate_limits` tables). `app/api/review/route.ts`
   inserts every generated review via `@netlify/database`. Outside Netlify it
   keeps reviews in memory and labels that honestly.

## Run locally (Netlify primitives fall back gracefully)
```
npm install
npm run build
npm run dev   # http://localhost:3000
```

## Deploy on Netlify — HIS step (needs his Netlify sign-in; agents cannot do it)
1. Create a Netlify account (free credit-based plan) at netlify.com, or sign in.
2. Import this repo/folder as a new site (or `netlify deploy` from his machine).
   Build command `npm run build`, publish `.next`, functions `netlify/functions`.
   The `@netlify/plugin-nextjs` in netlify.toml handles the Next.js runtime.
3. In the Netlify dashboard, provision **Netlify Database** for the site
   (migrations in netlify/database/migrations apply automatically) and confirm
   **AI Gateway** is enabled (no keys to add — gateway is keyless).
4. Verify the live URL loads, generate a review for `umarshareef0165-netizen`,
   confirm the narrative source reads `netlify-ai-gateway` and storage reads
   `netlify-database`.
5. Submit at https://www.netlify.com/unwrapped/submit/ with: live site URL,
   theme "year in review", primitive "Netlify AI Gateway" (+ Database),
   Netlify team slug. Keep the site live and frozen (no new production deploys)
   after submitting until winners are announced Dec 18.
6. Do NOT reuse GiftSmith (Track 1 app) — this is a new app created Dec 11, 2026.

## Rules verified 2026-12-11 (netlify.com/unwrapped/rules)
- Track 2: Dec 8, 12:00 AM PT – Dec 14, 11:59 PM PT. Judging Dec 15–17.
  Winners announced Fri Dec 18 on the finale livestream.
- App must be NEW (created on/after Dec 1, 2026), deployed on Netlify, publicly
  accessible and free through Dec 31, 2026, using AI Gateway or Database as a
  core feature. Solo or team of 2; 18+.
- Pakistan is NOT in the excluded list (Belarus, Brazil, China, Crimea, Cuba,
  Donetsk/Luhansk, Hong Kong, Iran, North Korea, Quebec, Russia, Syria,
  Venezuela + sanctioned regions) — VERIFIED eligible.
- Prizes: $10,000 cash total — grand $3,000/$1,500/$1,000; each track's top 3
  $1,000/$750/$500, plus Netlify credits. Judged by CEO Matt Biilmann + SVP
  Product Wade Wegner on creativity / use of the primitive / polish (equal).
- One app per theme; no new production deploys after the deadline until
  winners are announced.

## Status
Built, deployed to Netlify and SUBMITTED (Track 2, Dec 11, 2026 — live at
https://year-in-review-honestly.netlify.app/). Netlify Database verified live
(reviews stored, `stored: netlify-database`).

**AI Gateway — NOT ACTIVE on this site (verified Dec 11, 2026).** The gateway
function is deployed and reachable, and `/api/review` now calls it, but the
live function reports the OpenAI SDK throwing "Missing credentials" and a
runtime env check showed NONE of the four gateway variables injected
(`OPENAI_API_KEY`, `OPENAI_BASE_URL`, `NETLIFY_AI_GATEWAY_KEY`,
`NETLIFY_AI_GATEWAY_BASE_URL` all absent) — not even the pair the docs say is
"always injected". Team settings show "AI Features: Enabled" and the site has
had several production deploys, so the remaining lever is in the Netlify
dashboard: confirm the team is on a credit-based plan (not legacy) and that AI
Gateway is enabled at the SITE level (Site settings → AI), then make a fresh
production deploy and re-check the narrative source. Until then the app
honestly labels every narrative `deterministic-fallback`. No API key was
added and no billing was enabled; do NOT add a provider key to work around
this — that would bypass the gateway and break the Track 2 premise.
