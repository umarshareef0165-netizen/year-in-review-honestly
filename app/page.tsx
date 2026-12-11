"use client";
import { useState } from "react";
type Stats = { username: string; name: string | null; publicRepos: number; followers: number; following: number; totalStars: number; languages: Record<string, number>; topRepos: { name: string; stars: number; language: string | null; description: string | null }[] };
type Story = { headline: string; story: string; oneWord: string; superlative: string; source: string };
export default function Home() {
  const [u, setU] = useState("umarshareef0165-netizen");
  const [stats, setStats] = useState<Stats | null>(null);
  const [story, setStory] = useState<Story | null>(null);
  const [stored, setStored] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  async function generate() {
    setLoading(true); setErr(""); setStory(null);
    try {
      const r = await fetch("/api/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: u.trim() }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "failed");
      setStats(j.stats); setStory(j.story); setStored(j.stored + (j.note ? " — " + j.note : ""));
    } catch (e) { setErr(String(e)); } finally { setLoading(false); }
  }
  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 16px" }}>
      <h1 style={{ fontSize: 32, marginBottom: 4 }}>Year in Review, Honestly</h1>
      <p style={{ color: "#9cc3b8" }}>Your GitHub year — real numbers only, no vanity inflation. The narrative is written by a model through the <b>Netlify AI Gateway</b>; every review is stored in <b>Netlify Database</b>. Netlify Unwrapped, Track 2 (year in review).</p>
      <div style={{ display: "flex", gap: 8 }}>
        <input value={u} onChange={(e) => setU(e.target.value)} onKeyDown={(e) => e.key === "Enter" && generate()} placeholder="GitHub username" style={{ flex: 1, padding: 12, borderRadius: 8, border: "1px solid #2f4f47", background: "#10241f", color: "#fff" }} />
        <button onClick={generate} disabled={loading} style={{ padding: "12px 20px", borderRadius: 8, background: "#00ad9f", color: "#fff", border: 0, cursor: "pointer" }}>{loading ? "Writing…" : "Generate my 2026"}</button>
      </div>
      {err && <p style={{ color: "#f87171" }}>{err}</p>}
      {stats && story && (
        <section style={{ marginTop: 24, background: "#10241f", border: "1px solid #2f4f47", borderRadius: 12, padding: 20 }}>
          <p style={{ fontSize: 12, color: "#7fb3a6", margin: 0 }}>YOUR 2026 IN ONE WORD: <b style={{ color: "#5eead4", fontSize: 16 }}>{story.oneWord}</b></p>
          <h2 style={{ margin: "8px 0" }}>{story.headline}</h2>
          <p style={{ lineHeight: 1.7 }}>{story.story}</p>
          <p style={{ color: "#9cc3b8" }}>🏆 {story.superlative}</p>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap", marginTop: 16 }}>
            <span>📦 {stats.publicRepos} public repos</span><span>⭐ {stats.totalStars} stars</span>
            <span>👥 {stats.followers} followers</span><span>🧑‍💻 {Object.keys(stats.languages).join(", ") || "—"}</span>
          </div>
          <h3>Top repos</h3>
          <ul>{stats.topRepos.map((r) => (<li key={r.name}><b>{r.name}</b> — {r.stars} ⭐{r.language ? ` · ${r.language}` : ""}{r.description ? ` — ${r.description}` : ""}</li>))}</ul>
          <p style={{ fontSize: 12, color: "#7fb3a6" }}>Narrative source: {story.source} · Storage: {stored}</p>
          <button onClick={() => { navigator.clipboard?.writeText(`${story.headline}\n\n${story.story}`).catch(() => {}); }} style={{ padding: "8px 14px", borderRadius: 8, background: "#1e3a34", color: "#fff", border: "1px solid #2f4f47", cursor: "pointer" }}>Copy my review to share</button>
        </section>)}
      <footer style={{ marginTop: 40, fontSize: 12, color: "#5f857c" }}>Data: GitHub public API (unauthenticated). Narrative: Netlify AI Gateway on Netlify, deterministic fallback elsewhere — labelled on every review. Storage: Netlify Database on Netlify, in-memory fallback elsewhere — labelled too. No login, no keys in the repo.</footer>
    </main>
  );
}
