import { expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { buildOperatingReport } from "@/lib/ai/agents/operating-report";
import { OperatingDashboard } from "./OperatingDashboard";

const at = "2026-12-23T12:00:00Z";
const task = {
  id: "00000000-0000-4000-8000-000000000001",
  title: "验收交付",
  due_date: at,
  lead_id: null,
  assigned_to: null,
  status: "done",
} as const;

it("separates simulated acceptance, completed and overdue tasks, and filters details", async () => {
  const { dashboard } = await buildOperatingReport(
    {
      at,
      leads: [],
      tasks: [
        task,
        {
          ...task,
          id: "00000000-0000-4000-8000-000000000002",
          title: "确认期限",
          status: "pending",
          due_date: "2026-12-21T12:00:00Z",
        },
      ],
    },
    "org",
    "demo",
    new AbortController().signal,
  );
  render(<OperatingDashboard data={dashboard} summary="先处理逾期任务。" />);
  expect(screen.getByText("50%")).toBeVisible();
  expect(screen.getByText("财务 · 本地")).toBeVisible();
  expect(screen.queryByText(/模拟|演示/)).toBeNull();
  expect(screen.getByRole("img", { name: /有效任务2.*任务逾期1.*验收失败1/ })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "商机与回款" }));
  expect(screen.getByText("当前范围内暂无商机")).toBeVisible();
  const toggle = screen.getByText("查看任务与凭证");
  expect(toggle.closest("details")?.open).toBe(false);
  fireEvent.click(toggle);
  fireEvent.change(screen.getByLabelText("筛选任务"), { target: { value: "overdue" } });
  expect(screen.getByText("确认期限")).toBeVisible();
  expect(screen.queryByText("验收交付")).toBeNull();
});

it("does not count missing invoices as payments or missing receipts as accepted", async () => {
  const lead = {
    id: task.id,
    status: "won",
    currency: "CNY",
    value_cents: 100,
    closed_at: at,
    touched: at,
  };
  const { dashboard } = await buildOperatingReport(
    { at, leads: [lead], tasks: [task] },
    "org",
    {},
    new AbortController().signal,
  );
  render(<OperatingDashboard data={dashboard} summary={null} />);
  expect(screen.getByRole("img", { name: /全部商机1.*已成交1.*未匹配账单1/ })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "任务与验收" }));
  expect(screen.getByRole("img", { name: /已完成1.*待核验1/ })).toBeVisible();
});
it("keeps disconnected sources and an empty denominator distinct from zero", async () => {
  const { dashboard } = await buildOperatingReport(
    { at, leads: [], tasks: [] },
    "org",
    {},
    new AbortController().signal,
  );
  render(<OperatingDashboard data={dashboard} summary={null} />);
  expect(screen.getByText("财务未接入")).toBeVisible();
  expect(screen.queryByText("0%")).toBeNull();
  expect(screen.queryByText("¥0")).toBeNull();
});
