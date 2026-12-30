import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fetchGitHubStars,
  refreshStars,
  STAR_REPOSITORIES,
  subscribeToStars,
} from "./githubStars.js";

const expectedNames = [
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
const repos = expectedNames.map((name, index) => ({ name, stargazers_count: index }));

test("selects exactly the approved repositories without duplicates", () => {
  assert.deepEqual(STAR_REPOSITORIES.toSorted(), expectedNames.toSorted());
});

test("sums the 19 selected repositories once, including zero-star repositories", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.json([
      { name: "website", stargazers_count: 100 },
      { name: "dcu-vgpu-device-plugin", stargazers_count: 200 },
      ...repos,
      { name: "hami", stargazers_count: 300 },
    ]),
  );

  assert.equal(await fetchGitHubStars(), 171); // 0 + 1 + ... + 18
  assert.equal(request.mock.callCount(), 1);
  const url = new URL(request.mock.calls[0].arguments[0]);
  assert.equal(url.pathname, "/orgs/Project-HAMi/repos");
  assert.equal(url.searchParams.get("type"), "public");
  assert.equal(url.searchParams.get("per_page"), "100");
});

test("follows pagination until every selected repository is accounted for", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async (url) => {
    if (new URL(url).searchParams.get("page") === "1") {
      return Response.json(repos.slice(1), {
        headers: { Link: '<https://api.github.com/orgs/Project-HAMi/repos?page=2>; rel="next"' },
      });
    }
    return Response.json([{ name: "hami", stargazers_count: 10 }]);
  });
  assert.equal(await fetchGitHubStars(), 181);
  assert.equal(request.mock.callCount(), 2);
});

test("rejects a partial total even when only a zero-star repository is missing", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json(repos.slice(1)));
  await assert.rejects(fetchGitHubStars(), /Incomplete/);
});

test("rejects invalid counts and GitHub rate limits", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.json([{ name: "HAMi", stargazers_count: null }, ...repos.slice(1)]),
  );
  await assert.rejects(fetchGitHubStars(), /Invalid stars/);
  request.mock.mockImplementation(async () => new Response(null, { status: 403 }));
  await assert.rejects(fetchGitHubStars(), /403/);
});

test("shares one request and preserves a real zero total without local storage", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.json(expectedNames.map((name) => ({ name, stargazers_count: 0 }))),
  );
  const [navbar, homepage] = await Promise.all([refreshStars(), refreshStars()]);
  assert.equal(request.mock.callCount(), 1);
  assert.equal(navbar.total, 0);
  assert.equal(homepage.total, 0);
});

test("never falls back to stale data when a refresh fails or returns a partial list", async (t) => {
  const now = Date.now();
  t.mock.method(Date, "now", () => now);
  const entry = { total: 1234, updatedAt: now - 3_600_000 + 1 };
  const setItem = t.mock.fn();
  globalThis.window = { localStorage: { getItem: () => JSON.stringify(entry), setItem } };
  t.after(() => delete globalThis.window);

  const request = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 403 }),
  );
  assert.deepEqual(await refreshStars(), entry);
  assert.equal(request.mock.callCount(), 0);

  entry.updatedAt -= 1;
  assert.equal(await refreshStars(), null);
  request.mock.mockImplementation(async () => Response.json(repos.slice(1)));
  assert.equal(await refreshStars(), null);
  assert.equal(request.mock.callCount(), 2);
  assert.equal(setItem.mock.callCount(), 0);
});

test("retries every five minutes while subscribed and resumes hourly refreshes on success", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  const fiveMinutes = 5 * 60 * 1000;
  const oneHour = 60 * 60 * 1000;
  const unavailable = async () => new Response(null, { status: 503 });
  const request = t.mock.method(globalThis, "fetch", unavailable);
  const advance = async (ms) => {
    t.mock.timers.tick(ms);
    await new Promise(setImmediate);
  };

  const navbar = t.mock.fn();
  const stopNavbar = subscribeToStars(navbar);
  t.after(stopNavbar);
  await advance(0);
  const stopHomepage = subscribeToStars(() => {});
  t.after(stopHomepage);
  await advance(fiveMinutes - 1);
  assert.equal(request.mock.callCount(), 1);
  await advance(1);
  assert.equal(request.mock.callCount(), 2);
  assert.equal(navbar.mock.callCount(), 0);

  stopHomepage();
  request.mock.mockImplementation(async () => Response.json(repos));
  await advance(fiveMinutes);
  assert.equal(request.mock.callCount(), 3);
  assert.equal(navbar.mock.callCount(), 1);
  await advance(oneHour - 1);
  assert.equal(request.mock.callCount(), 3);
  request.mock.mockImplementation(unavailable);
  await advance(1);
  assert.equal(request.mock.callCount(), 4);
  stopNavbar();
  await advance(fiveMinutes);
  assert.equal(request.mock.callCount(), 4);
});
