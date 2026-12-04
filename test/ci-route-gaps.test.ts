import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cacheTTLSeconds,
  staleCacheSeconds,
  supportsStaleWhileRevalidate,
} from "../src/cache-policy";
import { defaultPolicy } from "../src/config";
import { classifyRoute, validateRelayRequest } from "../src/policy";
import { capabilitiesForRouteKind } from "../src/route-manifest";
import type { RelayRequest } from "../src/types";

const policy = defaultPolicy("openclaw");
const request = (tail: string): RelayRequest => ({
  pool: "maintainers",
  method: "GET",
  path: `/repos/openclaw/octopool/${tail}`,
});
afterEach(() => vi.restoreAllMocks());

describe.each([
  ["check-runs/123", "check_run_view", "check-runs/:id"],
  [
    "actions/runs/1/concurrency_groups",
    "run_concurrency_groups",
    "actions/runs/:id/concurrency_groups",
  ],
] as const)("CI route %s", (tail, kind, key) => {
  it("uses numeric IDs and the public-repository pool boundary", () => {
    expect(classifyRoute(request(tail), policy)).toMatchObject({
      kind,
      owner: "openclaw",
      repo: "octopool",
      resource: "core",
      cacheable: true,
      publicOnly: false,
      routeKey: `GET /repos/openclaw/octopool/${key}`,
    });
    expect(capabilitiesForRouteKind(kind)).toEqual({
      publicApi: true,
      fallback: "pool",
      anonymousRepoProof: true,
    });
    const other = { ...request(tail), path: `/repos/other/repo/${tail}` };
    expect(classifyRoute(other, policy).publicOnly).toBe(true);
    expect(() => classifyRoute(other, { ...policy, allow_public_repos: false })).toThrow(
      expect.objectContaining({ code: "owner_denied" }),
    );
    for (const invalid of [tail.replace(/\d+/, "abc"), `${tail}/rerequest`, `${tail}/extra`]) {
      expect(() => classifyRoute(request(invalid), policy)).toThrow(
        expect.objectContaining({ code: "route_denied" }),
      );
    }
  });

  it.each(["POST", "PATCH", "PUT", "DELETE", "HEAD"])("denies %s", (method) => {
    const write = { ...request(tail), method };
    expect(() => validateRelayRequest(write)).toThrow(
      expect.objectContaining({ code: "method_denied" }),
    );
    expect(() => classifyRoute(write, policy)).toThrow(
      expect.objectContaining({ code: "method_denied" }),
    );
  });

  it.each(["app_id", "page", "per_page", "unknown"])("denies query %s", (key) => {
    expect(() => classifyRoute({ ...request(tail), query: { [key]: "1" } }, policy)).toThrow(
      expect.objectContaining({ code: "route_denied" }),
    );
  });
});

it("keeps single check runs mutable after completion", () => {
  const now = Date.parse("2026-12-04T12:00:00Z");
  vi.spyOn(Date, "now").mockReturnValue(now);
  const route = classifyRoute(request("check-runs/123"), policy);
  const ttl = (body: unknown) => cacheTTLSeconds(route, { status: 200, headers: {}, body });
  const timestamp = (age: number) => new Date(now - age * 1000).toISOString();
  for (const [age, expected] of [
    [0, 60],
    [900, 90],
    [3600, 300],
    [86400, 300],
    [-100, 60],
  ]) {
    expect(ttl({ status: "completed", completed_at: timestamp(age!) })).toBe(expected);
  }
  expect(
    ttl({ status: "completed", completed_at: timestamp(3600), updated_at: timestamp(900) }),
  ).toBe(90);
  for (const status of ["queued", "in_progress", "waiting", undefined]) {
    expect(ttl({ status, completed_at: timestamp(86400) })).toBe(60);
  }
  for (const completed_at of [undefined, null, "invalid", 123]) {
    expect(ttl({ status: "completed", completed_at })).toBe(60);
  }
  expect(ttl({ status: "completed", completed_at: timestamp(3600), updated_at: "invalid" })).toBe(
    60,
  );
  expect(ttl(null)).toBe(60);
  expect(staleCacheSeconds(route, 300)).toBe(300);
  expect(supportsStaleWhileRevalidate(route.kind)).toBe(true);
});

it("never gives concurrency groups a completed CI TTL", () => {
  const route = classifyRoute(request("actions/runs/1/concurrency_groups"), policy);
  for (const body of [
    { total_count: 0, concurrency_groups: [] },
    { total_count: 1, concurrency_groups: [{ group_name: "deploy", group_members: [] }] },
    { status: "completed", updated_at: "2020-01-01T00:00:00Z" },
  ]) {
    const ttl = cacheTTLSeconds(route, { status: 200, headers: {}, body });
    expect(ttl).toBe(60);
    expect(staleCacheSeconds(route, ttl)).toBe(300);
  }
  expect(supportsStaleWhileRevalidate(route.kind)).toBe(false);
});
