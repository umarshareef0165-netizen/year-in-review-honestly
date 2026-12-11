// GitHub public API — unauthenticated (60 req/hour), no token needed.
export type GhStats = {
  username: string; name: string | null; publicRepos: number; followers: number;
  following: number; createdAt: string; languages: Record<string, number>;
  totalStars: number; topRepos: { name: string; stars: number; language: string | null; description: string | null }[];
  totalCommits2026: number | null;
};
export async function fetchGhStats(username: string): Promise<GhStats> {
  const h = { Accept: "application/vnd.github+json", "User-Agent": "year-in-review-honestly" };
  const u = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers: h, next: { revalidate: 3600 } });
  if (!u.ok) throw new Error(u.status === 404 ? `GitHub user "${username}" not found.` : `GitHub API ${u.status}`);
  const user = await u.json();
  const r = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`, { headers: h, next: { revalidate: 3600 } });
  const repos = r.ok ? await r.json() : [];
  const languages: Record<string, number> = {};
  let totalStars = 0;
  const topRepos = (Array.isArray(repos) ? repos : []).map((repo: { name: string; stargazers_count: number; language: string | null; description: string | null }) => {
    totalStars += repo.stargazers_count || 0;
    if (repo.language) languages[repo.language] = (languages[repo.language] || 0) + 1;
    return { name: repo.name, stars: repo.stargazers_count || 0, language: repo.language, description: repo.description };
  }).sort((a, b) => b.stars - a.stars).slice(0, 5);
  return { username: user.login, name: user.name, publicRepos: user.public_repos, followers: user.followers, following: user.following, createdAt: user.created_at, languages, totalStars, topRepos, totalCommits2026: null };
}
