import { useSyncExternalStore } from "react";

export const STAR_REPOSITORIES = [
  "HAMi",
  "HAMi-core",
  "volcano-vgpu-device-plugin",
  "HAMi-WebUI",
  "HAMi-DRA",
  "ascend-device-plugin",
  "k8s-dra-driver",
  "hami-vnpu-core",
  "gpu-descheduler",
  "ascend-dra-driver",
  "dcu-exporter",
  "KAI-resource-isolator",
  "amd-device-plugin",
  "dcu-dcgm",
  "amd-dra-driver",
  "amd-hami-core",
  "biren-device-plugin",
  "dra-lib",
  "enflame-dra-driver",
];
export const STAR_REPOSITORIES_TITLE = STAR_REPOSITORIES.join(" + ");

const REPOS_URL = "https://api.github.com/orgs/Project-HAMi/repos?type=public&per_page=100";
const CACHE_KEY = "hami_github_ecosystem_stars_v1";
const CACHE_TTL = 60 * 60 * 1000;
const FALLBACK_STARS = 6462; // Combined total on 2026-12-28.

export async function fetchGitHubStars() {
  const remaining = new Set(STAR_REPOSITORIES.map((name) => name.toLowerCase()));
  let total = 0;
  for (let page = 1; ; page++) {
    const response = await fetch(`${REPOS_URL}&page=${page}`, {
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);

    for (const { name, stargazers_count: stars } of await response.json()) {
      if (!remaining.delete(name.toLowerCase())) continue;
      if (!Number.isSafeInteger(stars) || stars < 0) throw new Error(`Invalid stars for ${name}`);
      total += stars;
    }
    if (!remaining.size) return total;
    if (!response.headers.get("Link")?.includes('rel="next"')) {
      throw new Error("Incomplete GitHub repository list");
    }
  }
}

function readCache() {
  try {
    const entry = JSON.parse(window.localStorage.getItem(CACHE_KEY));
    if (
      Number.isSafeInteger(entry?.total) &&
      entry.total >= 0 &&
      Number.isFinite(entry.updatedAt)
    ) {
      return entry;
    }
  } catch {
    // Storage may be blocked or contain invalid JSON.
  }
  return null;
}

// The navbar and home page can mount at different times and share one refresh.
const listeners = new Set();
let cached;
let refreshing = false;

async function refreshStars() {
  if (refreshing || (cached && Date.now() - cached.updatedAt < CACHE_TTL)) return;
  refreshing = true;
  try {
    const total = await fetchGitHubStars();
    cached = { total, updatedAt: Date.now() };
    for (const notify of listeners) notify();
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(cached));
  } catch {
    // Keep the last complete total in memory on API or storage failures.
  } finally {
    refreshing = false;
  }
}

function subscribe(notify) {
  listeners.add(notify);
  cached ??= readCache();
  refreshStars();
  return () => listeners.delete(notify);
}

export function useGitHubStars() {
  return useSyncExternalStore(
    subscribe,
    () => cached?.total ?? FALLBACK_STARS,
    () => FALLBACK_STARS,
  );
}
