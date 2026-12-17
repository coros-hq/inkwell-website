/** GitHub star count, fetched at build time. Returns null if the request fails. */
export async function getStarCount(repo = "coros-hq/inkwell"): Promise<string | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return null;
    const { stargazers_count: n } = (await res.json()) as { stargazers_count?: number };
    if (typeof n !== "number") return null;
    return n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}k` : String(n);
  } catch {
    return null;
  }
}
