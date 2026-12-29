import { it, expect, vi } from "vitest";
import { compareWeeks, customerSignal, salesSignal, commands } from "@/lib/operations/model";
import { normalizeProspect, searchSchema } from "@/lib/prospecting/schema";
import { prospectFit } from "@/lib/prospecting/fit";
import { workflowGroups } from "@/lib/navigation/registry";
import { startSearch } from "@/lib/prospecting/provider";
import { transition } from "@/lib/operations/transition";
import type { Pool } from "pg";

it("四个完整历史周、足够基数且下降至少两成才提示", () => {
  expect(compareWeeks([8, 10, 10, 10, 10])).toMatchObject({ base: 10, change: -20, alert: true });
  expect(compareWeeks([9, 10, 10, 10, 10]).alert).toBe(false);
  expect(compareWeeks([1, 10, 0, 10, 10]).alert).toBe(false);
  expect(compareWeeks([1, 2, 2, 2, 2]).alert).toBe(false);
  expect(salesSignal("a", "A", "sales", [0, 6, 7, 8, 9], "2026-12-15", false).alert).toBe(false);
  expect(salesSignal("a", "A", "sales", [0, 6, 7, 8, 9], "2026-12-15", true).alert).toBe(true);
});
it("回访保护与跟进中的商机不重复派单", () => {
  const row = {
    id: crypto.randomUUID(),
    title: "询盘",
    contact_id: null,
    owner_user_id: null,
    last_activity_at: null,
    hours_since_activity: 105,
    risk: "em_risco",
    in_flight: false,
  };
  expect(customerSignal(row)?.lead).toBe(row.id);
  expect(customerSignal({ ...row, in_flight: true })).toBeNull();
  expect(customerSignal({ ...row, risk: "em_voo" })).toBeNull();
});
it("地区传给搜索服务，未带区号的海外电话不可直接外发", async () => {
  const raw = {
    title: "Gear Systems",
    categoryName: "Factory",
    placeId: "a",
    phone: "+49 30 123456",
  };
  const p = normalizeProspect(raw, "de")!;
  expect(p.phone).toBe("+4930123456");
  expect(normalizeProspect({ ...raw, phone: "030123456" }, "de")?.phone).toBeNull();
  expect(normalizeProspect(raw, "us")?.phone).toBeNull();
  const search = searchSchema.parse({
    name: "Test",
    location: "Berlin",
    market: "de",
    target: "factory,零售",
    exclude: "gear",
    niche: "systems",
  });
  expect(prospectFit(p, search).eligible).toBe(false);
  expect(prospectFit(p, { ...search, exclude: "" }).rank).toEqual(1);
  const fetcher = vi
    .fn()
    .mockResolvedValue(new Response(JSON.stringify({ data: { id: "1", status: "RUNNING" } })));
  vi.stubGlobal("fetch", fetcher);
  try {
    await startSearch("local", search);
    expect(JSON.parse(fetcher.mock.calls[0]![1].body)).toMatchObject({
      countryCode: "de",
      language: "de",
    });
  } finally {
    vi.unstubAllGlobals();
  }
});
it("按角色显示经营中心及客户拓展，菜单不重复", () => {
  for (const role of ["viewer", "agent", "manager", "admin"] as const) {
    const paths = workflowGroups(false, role).flatMap((g) => g.items.map((d) => d.href));
    expect(paths[0]).toBe("/app");
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.includes("/app/prospecting")).toBe(role === "admin");
    expect(paths.includes("/app/operations")).toBe(["manager", "admin"].includes(role));
  }
});
it("驳回过期证据，失败时回滚且不派单", async () => {
  const db = {
    query: vi.fn(async (sql: string) =>
      sql.includes("select role") ? { rows: [{ role: "manager" }] } : { rows: [] },
    ),
    release: vi.fn(),
  };
  const cmd = commands.parse({
    action: "submit",
    key: "a",
    version: "old",
    evidence: "单据缺失",
    plan: "补查单据",
    owner: crypto.randomUUID(),
    due: "2099-01-01T00:00:00Z",
  });
  await expect(
    transition({ connect: async () => db } as unknown as Pool, "org", "actor", cmd, []),
  ).rejects.toThrow("异常已变化");
  expect(db.query).toHaveBeenLastCalledWith("rollback");
  expect(db.release).toHaveBeenCalled();
});

it("网页研究只用授权组织下的公开信息，丢弃不可打开的来源", async () => {
  const { webEvidence, webEnabled } = await import("@/lib/prospecting/web-evidence");
  vi.stubEnv("BRAVE_SEARCH_ORGS", "tenant");
  vi.stubEnv("BRAVE_SEARCH_API_KEY", "key");
  const request = vi.fn().mockResolvedValue(
    new Response(
      JSON.stringify({
        web: {
          results: [
            { title: "不可信", url: "javascript:void(0)" },
            { title: "官网", url: "https://example.org" },
          ],
        },
      }),
    ),
  );
  vi.stubGlobal("fetch", request);
  const db = {
    query: vi
      .fn()
      .mockResolvedValue({
        rows: [{ name: "ACME", location: "Tokyo", category: "Sensors", note: "internal" }],
      }),
  };
  try {
    expect(webEnabled("other")).toBe(false);
    await expect(webEvidence(db as unknown as Pool, "other", "id")).rejects.toThrow();
    expect(request).not.toHaveBeenCalled();
    const value = await webEvidence(db as unknown as Pool, "tenant", "id");
    expect(value.results).toHaveLength(1);
    expect(request.mock.calls[0]![0]).not.toContain("internal");
    expect(request.mock.calls[0]![1].headers["X-Subscription-Token"]).toBe("key");
  } finally {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  }
});
