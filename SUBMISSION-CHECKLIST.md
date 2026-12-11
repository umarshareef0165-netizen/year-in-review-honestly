# Netlify Unwrapped Track 2 — submission checklist (SUBMITTED Dec 11, 2026)
- [x] App built (Next.js + TypeScript), `npm run build` passes locally
- [x] GitHub stats via public API verified locally
- [x] AI Gateway + Database integration points written, env-var wiring documented,
      deterministic/local fallbacks labelled
- [x] Netlify sign-in + deploy done (live https://year-in-review-honestly.netlify.app/)
- [x] Netlify Database provisioned; live test shows `stored: netlify-database`
- [x] Submitted at https://www.netlify.com/unwrapped/submit/ (Track 2, "Year in
      review", primitive "Netlify AI Gateway") — confirmation page "Your app is in!",
      no confirmation number issued
- [ ] **GATEWAY STILL FALLING BACK (Dec 11, verified live):** `/api/review` now
      calls the gateway function and the DB stores the final story, but the live
      function reports "Missing credentials" — NONE of the four gateway env vars
      is injected (checked at runtime). Needs a dashboard step: confirm the team
      is on a credit-based plan (not legacy) + AI Gateway enabled at SITE level,
      then fresh production deploy and re-check narrative source. Do NOT add a
      provider key or enable billing as a workaround.
- [ ] Freeze the site after the Dec 14, 11:59 PM PT deadline (no new production
      deploys until winners announced Dec 18) — deploys before the deadline to
      fix the gateway are fine and expected
