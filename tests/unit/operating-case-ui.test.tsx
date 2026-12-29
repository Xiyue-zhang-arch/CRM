import { it, expect, vi, afterEach } from "vitest";
import { cleanup, fireEvent, screen, render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Operations } from "@/app/app/operations/Operations";
import { salesSignal } from "@/lib/operations/model";
const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock("@/lib/api/client", () => ({ apiClient: api }));
afterEach(cleanup);
it("由异常提交方案、派单、回到验收并记录结果", async () => {
  const periods = [6, 10, 10, 10, 10];
  const signal = salesSignal("sales", "结算明细总量", "sales", periods, "2026-12-10", true);
  const org = crypto.randomUUID(),
    actor = crypto.randomUUID(),
    id = crypto.randomUUID(),
    task_id = crypto.randomUUID();
  let rows: Record<string, unknown>[] = [];
  api.get.mockImplementation(async (path: string) => ({
    data: path.includes("team")
      ? [{ user_id: actor, full_name: "负责人甲" }]
      : {
          org,
          actor,
          observedAt: Date.now(),
          deals: periods,
          volume: periods,
          signals: [{ ...signal, key: "deals", alert: false }, signal],
          cases: rows,
          day: "2026-12-10",
          zone: "UTC",
        },
  }));
  api.post.mockImplementation(async (_path, { command, expectedOrg }) => {
    expect(expectedOrg).toEqual(org);
    if (command.action === "submit")
      rows = [
        {
          ...command,
          signal,
          id,
          owner_id: command.owner,
          due_at: command.due,
          created_at: new Date().toISOString(),
          state: "pending",
        },
      ];
    if (command.action === "approve")
      rows = [{ ...rows[0], state: "active", task_id, task_status: "done" }];
    if (command.action === "closed")
      rows = [{ ...rows[0], state: "closed", outcome: command.note }];
    return { data: { id } };
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Operations orgId={org} />
    </QueryClientProvider>,
  );
  fireEvent.change(await screen.findByLabelText(/调查依据/), {
    target: { value: "核实单据 A001" },
  });
  fireEvent.change(screen.getByLabelText(/截止时间/), { target: { value: "2099-01-01T12:00" } });
  fireEvent.click(screen.getByText("提交审批"));
  fireEvent.click(await screen.findByText("批准并派发任务"));
  expect((await screen.findByText(/打开关联任务/)).getAttribute("href")).toContain(task_id);
  fireEvent.change(screen.getByLabelText("处理说明"), { target: { value: "凭证 B001 已复核" } });
  fireEvent.click(screen.getByText("确认凭证并结案"));
  expect(await screen.findByText("凭证 B001 已复核")).toBeTruthy();
  expect(api.post.mock.calls.map((c) => c[1].command.action)).toEqual([
    "submit",
    "approve",
    "closed",
  ]);
});
