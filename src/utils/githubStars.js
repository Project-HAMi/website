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

function isStarCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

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
      if (!isStarCount(stars)) throw new Error(`Invalid stars for ${name}`);
      total += stars;
    }
    if (!remaining.size) return total;
    if (!response.headers.get("Link")?.includes('rel="next"')) {
      throw new Error("Incomplete GitHub repository list");
    }
  }
}

async function readOrFetchStars() {
  try {
    const { total, updatedAt } = JSON.parse(window.localStorage.getItem(CACHE_KEY)) ?? {};
    const age = Date.now() - updatedAt;
    if (isStarCount(total) && Number.isFinite(updatedAt) && age >= 0 && age < CACHE_TTL) {
      return { total, updatedAt };
    }
  } catch {
    // Storage may be unavailable or contain malformed JSON.
  }

  const entry = { total: await fetchGitHubStars(), updatedAt: Date.now() };
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    // The live total is still usable without storage.
  }
  return entry;
}

// Share the result and expiry timer even when the navbar mounts after the homepage.
const listeners = new Set();
let starCount = null;
let refreshTimer;
let pending;

function publish(value) {
  if (starCount === value) return;
  starCount = value;
  for (const notify of listeners) notify();
}

export function refreshStars() {
  if (pending) return pending;
  clearTimeout(refreshTimer);
  publish(null);

  pending = readOrFetchStars()
    .catch(() => null)
    .then((entry) => {
      pending = null;
      if (entry && listeners.size) {
        refreshTimer = setTimeout(refreshStars, entry.updatedAt + CACHE_TTL - Date.now());
        publish(entry.total);
      }
      return entry;
    });
  return pending;
}

function subscribe(notify) {
  listeners.add(notify);
  if (listeners.size === 1) refreshStars();
  return () => {
    listeners.delete(notify);
    if (!listeners.size) {
      clearTimeout(refreshTimer);
      starCount = null;
    }
  };
}

export function useGitHubStars() {
  return useSyncExternalStore(
    subscribe,
    () => starCount,
    () => null,
  );
}
