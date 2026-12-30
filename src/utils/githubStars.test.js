import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchGitHubStars, STAR_REPOSITORIES } from "./githubStars.js";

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
