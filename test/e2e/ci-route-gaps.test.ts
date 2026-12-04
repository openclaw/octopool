import { env } from "cloudflare:workers";
import { describe, expect, it, vi } from "vitest";
import { bearer, jsonResponse, relay, seedPool } from "./harness";

const check = {
  id: 123,
  name: "CI",
  head_sha: "0123456789abcdef0123456789abcdef01234567",
  status: "completed",
  conclusion: "success",
  completed_at: "2020-01-01T00:00:00Z",
  output: { title: "Passed", summary: "All checks passed", annotations_count: 0 },
  app: { id: 1, slug: "ci" },
};
const groups = {
  total_count: 1,
  concurrency_groups: [
    {
      group_name: "deploy",
      group_url: "https://github.com/openclaw/octopool/actions",
      group_members: [],
    },
  ],
};

describe.each([
  { tail: "check-runs/123", kind: "check_run_view", body: check, fresh: 300 },
  {
    tail: "check-runs/123",
    kind: "check_run_view",
    body: { ...check, status: "in_progress", conclusion: null, completed_at: null },
    fresh: 60,
  },
  {
    tail: "actions/runs/1/concurrency_groups",
    kind: "run_concurrency_groups",
    body: groups,
    fresh: 60,
  },
])("CI relay $kind with $fresh-second freshness", ({ tail, kind, body, fresh }) => {
  const path = `/repos/openclaw/octopool/${tail}`;

  it("relays the exact pooled body and caches with bounded CI freshness", async () => {
    await seedPool();
    let pooled = 0;
    let anonymous = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async (input, init) => {
        const request = new Request(input, init);
        if (bearer(request) === "test-org-token") return jsonResponse({ private: false });
        expect(new URL(request.url).pathname).toBe(path);
        if (bearer(request) === "test-primary-token") {
          pooled++;
          return jsonResponse(body);
        }
        expect(bearer(request)).toBeUndefined();
        anonymous++;
        return jsonResponse({}, 503);
      }),
    );
    expect(await (await relay(path)).json()).toMatchObject({
      body,
      identity: { id: "primary" },
      relay: { route_kind: kind, cache: "miss", cacheable: true },
    });
    expect(await (await relay(path)).json()).toMatchObject({ body, relay: { cache: "hit" } });
    expect(pooled).toBe(1);
    expect(anonymous).toBeGreaterThan(0);
    expect(
      await env.DB.prepare(
        "SELECT unixepoch(expires_at) - unixepoch(created_at) AS fresh, unixepoch(stale_expires_at) - unixepoch(expires_at) AS stale FROM github_cache_entries LIMIT 1",
      ).first(),
    ).toEqual({ fresh, stale: 300 });
    expect(
      await (await relay(path, undefined, { headers: { "cache-control": "max-age=0" } })).json(),
    ).toMatchObject({ body, relay: { cache: "miss" } });
    expect(pooled).toBe(2);
    expect(
      await env.DB.prepare(
        "SELECT route_kind, route_key FROM audit_events ORDER BY rowid LIMIT 1",
      ).first(),
    ).toEqual({
      route_kind: kind,
      route_key: `GET ${path.replace(/\/\d+/, "/:id")}`,
    });
  });

  it("uses successful anonymous reads as public proof", async () => {
    await seedPool();
    const upstream = vi.fn<typeof fetch>(async (input, init) => {
      const request = new Request(input, init);
      expect(bearer(request)).toBeUndefined();
      expect(new URL(request.url).pathname).toBe(path);
      return jsonResponse(body);
    });
    vi.stubGlobal("fetch", upstream);
    expect(await (await relay(path)).json()).toMatchObject({
      body,
      relay: { route_kind: kind, cache: "miss" },
    });
    expect(await (await relay(path)).json()).toMatchObject({ body, relay: { cache: "hit" } });
    expect(upstream).toHaveBeenCalledTimes(1);
  });

  it("denies private repositories without publishing the pooled body", async () => {
    await seedPool();
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async (input, init) => {
        const request = new Request(input, init);
        if (bearer(request) === "test-org-token") return jsonResponse({ private: true });
        if (bearer(request) === "test-primary-token") return jsonResponse(body);
        expect(bearer(request)).toBeUndefined();
        return jsonResponse({}, 404);
      }),
    );
    const response = await relay(path);
    expect(response.status).toBe(424);
    const result = await response.json();
    expect(result).toMatchObject({
      error: { code: "fallback_local", details: { reason: "repo_not_public" } },
    });
    expect(result).not.toHaveProperty("body");
    expect(
      await env.DB.prepare("SELECT COUNT(*) AS count FROM github_cache_entries").first(),
    ).toEqual({ count: 0 });
  });
});
