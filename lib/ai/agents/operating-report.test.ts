import { it, expect, vi } from "vitest";
import { operatingReport } from "./operating-report";
import {
  demoSources,
  readSnapshot,
  type Snapshot,
  type OperatingSources,
} from "./operating-snapshot";
import type { Pool } from "pg";

const at = "2026-11-10T12:00:00Z";
const old = "2026-11-01T12:00:00Z";
const id = "00000000-0000-4000-8000-000000000001";
const other = "00000000-0000-4000-8000-000000000002";
const signal = new AbortController().signal;
const lead = {
  id,
  status: "won",
  currency: "BRL",
  value_cents: 10023,
  closed_at: at,
  touched: old,
};
const task = {
  id,
  title: "确认交付",
  lead_id: id,
  assigned_to: null,
  due_date: old,
  status: "done",
} as const;
const snapshot: Snapshot = {
  at,
  leads: [lead, { ...lead, id: other, currency: "CNY" }],
  tasks: [task, { ...task, id: other, status: "in_progress" }],
};
const report = (sources: OperatingSources | "demo") =>
  operatingReport(snapshot, "org", sources, signal);

it("separates currencies, CRM status and unknown outcomes", async () => {
  const text = await report({});
  expect(text).toContain("BRL 100.23，CNY 100.23");
  expect(text).toContain("缺凭证待核验 1");
  expect(text).toContain("未完成中逾期 1");
  expect(text).not.toContain("实收");
  expect(text).not.toContain("DEMO");
});
it("flags payment gaps and rejected work with demo provenance", async () => {
  const text = await report("demo");
  expect(text).toContain("未连接外部系统");
  expect(text).toContain("欠款 CNY 600.00");
  expect(text).toContain("未通过 1");
  expect(text).toContain("ACCEPT-1");
  expect(text).toContain("INV-1");
});
it.each(["tenant", "duplicate", "scope", "error"])(
  "rejects invalid finance %s independently",
  async (reason) => {
    const sources = demoSources();
    const text = await report({
      ...sources,
      finance: async (req) => {
        if (reason === "error") throw Error("private");
        const result = await sources.finance!(req);
        if (reason === "tenant") result.organization_id = "foreign";
        if (reason === "duplicate") result.rows.push(result.rows[0]!);
        if (reason === "scope") result.rows[0]!.lead_id = "00000000-0000-4000-8000-000000000003";
        return result;
      },
    });
    expect(text).toContain("财务接口不可用");
    expect(text).not.toContain("欠款");
    expect(text).toContain("未通过 1");
  },
);
it("discards future receipts and ignores cancelled tasks", async () => {
  const text = await operatingReport(
    { ...snapshot, tasks: [task, { ...task, id: other, status: "cancelled" }] },
    "org",
    {
      delivery: async () => ({
        organization_id: "org",
        rows: [
          {
            task_id: id,
            reference: "receipt",
            verdict: "accepted",
            recorded_at: "2027-01-01T00:00:00Z",
          },
        ],
      }),
    },
    signal,
  );
  expect(text).toContain("缺凭证待核验 1");
  expect(text).toContain("未完成中逾期 0");
});
it("fails closed without membership or with truncated results", async () => {
  const query = vi
    .fn()
    .mockResolvedValueOnce({ rows: [] })
    .mockResolvedValueOnce({ rows: [{ snapshot: { ...snapshot, leads: Array(501).fill(lead) } }] });
  const read = () =>
    readSnapshot({ query } as unknown as Pool, {
      actorId: "a",
      organizationId: "org",
      pipelineId: "p",
      contactId: "c",
      leadId: id,
    });
  await expect(read()).rejects.toThrow("access_denied");
  await expect(read()).rejects.toThrow("over_500");
  expect(query).toHaveBeenCalledWith(expect.stringContaining("t.organization_id=$1"), [
    "org",
    "a",
    "p",
    id,
    "c",
  ]);
});
it("propagates cancellation", async () => {
  await expect(operatingReport(snapshot, "org", "demo", AbortSignal.abort())).rejects.toThrow();
});
