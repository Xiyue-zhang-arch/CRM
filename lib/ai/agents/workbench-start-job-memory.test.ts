import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { JobRow } from "@/lib/agent-engine/queue/queue";
import type { Pool } from "pg";

const mocks = vi.hoisted(() => ({
  model: vi.fn(),
  event: vi.fn(async () => 1),
  query: vi.fn(),
  admin: vi.fn(),
  save: vi.fn(),
  collaboration: vi.fn(),
  selectPlan: vi.fn(),
}));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: mocks.admin }));
vi.mock("@/lib/agent-engine/agent/pi-turn-execution", () => ({
  executePiTurnModelCall: mocks.model,
}));
vi.mock("@/lib/ai/agents/workbench-events", () => ({ appendWorkbenchEvent: mocks.event }));
vi.mock("@/lib/agent-engine/db/request-pool", () => ({
  getRequestPool: () => ({ query: mocks.query }),
}));
vi.mock("@/lib/agent-engine/agent/request-deps", () => ({
  requestTurnDeps: () => ({ crmCfg: {}, llmCfg: {}, log: {}, runtime: {} }),
}));
vi.mock("@/lib/ai/agents/workbench-job-lease", () => ({ assertWorkbenchJobLease: vi.fn() }));
vi.mock("@/lib/agent-engine/agent/agent-config", () => ({
  loadAgentVersionConfig: async () => ({
    systemPrompt: "CRM playbook",
    model: "test",
    maxSteps: 8,
  }),
}));
vi.mock("@/lib/agent-engine/edge/crm/mcp-tools", () => ({
  buildMcpTurnTools: async () => ({ tools: {}, cleanup: vi.fn() }),
}));
vi.mock("@/lib/ai/agents/workbench-scope", () => ({
  resolveWorkbenchScope: async () => ({
    contactId: null,
    leadId: null,
    conversationId: null,
    pipelineId: null,
  }),
}));
vi.mock("@/lib/ai/agents/collaboration", () => ({
  selectCollaborationPlan: mocks.selectPlan,
  collaborationPlanForMission: (plan: unknown) => plan,
}));
vi.mock("@/lib/ai/agents/workbench-collaboration", () => ({
  runWorkbenchCollaboration: mocks.collaboration,
}));
import { OPERATING_DEMO_TASK, OPERATING_TASK } from "./builtins";
import { runWorkbenchStartJob } from "./workbench-start-job";

const job = {
  id: "job1",
  organization_id: "org1",
  payload: { runId: "run1" },
  attempts: 1,
  max_attempts: 3,
} as unknown as JobRow;
const pool = { query: mocks.query } as unknown as Pool;
const policyRow = {
  id: "version3",
  version_id: "version3",
  organization_id: "org1",
  version_number: 3,
  content: "Published organization policy",
  created_at: "2026-10-01T00:00:00Z",
  published_at: "2026-10-01T00:00:00Z",
};

let builtinKey: string | null;
let task: string;
beforeEach(() => {
  builtinKey = null;
  task = "Check CRM";
  vi.clearAllMocks();
  mocks.selectPlan.mockReturnValue(null);
  mocks.collaboration.mockResolvedValue(null);
  mocks.model.mockRejectedValue(new Error("stop_after_model_input"));
  mocks.query.mockImplementation(async (sql: string) => ({
    rows: sql.includes("from org_memory_pointers") ? [policyRow] : sql.includes("with deals as")
      ? [{ snapshot: { at: "2026-12-01T00:00:00Z", leads: [], tasks: [] } }] : [],
  }));
  mocks.admin.mockReturnValue({
    from: (table: string) => {
      const data =
        table === "ai_workbench_runs"
          ? {
              id: "run1",
              status: "running",
              agent_id: "agent1",
              task,
              mode: "inspect",
              runtime_state: { versionId: "agent-version1" },
              mission_id: null,
              scope: {},
              budget: {},
            }
          : table === "ai_agents" ? { builtin_key: builtinKey } : table === "ai_agent_action_proposals"
            ? []
            : null;
      const builder = {
        select: () => builder,
        upsert: () => builder,
        order: () => builder,
        limit: () => builder,
        update: (row: unknown) => {
          mocks.save(row);
          return builder;
        },
        in: () => builder,
        eq: () => builder,
        maybeSingle: async () => ({ data, error: null }),
        then: (resolve: (result: unknown) => unknown) =>
          Promise.resolve(resolve({ data, error: null })),
      };
      return builder;
    },
  });
});

describe("Supervisor reporting", () => {
  it.each([OPERATING_TASK, OPERATING_DEMO_TASK])("preloads read-only reports for %s", async (prompt) => {
    builtinKey = "crm_supervisor";
    task = prompt;
    await expect(runWorkbenchStartJob(job, pool, "worker1")).rejects.toThrow("stop_after_model_input");
    const input = mocks.model.mock.calls[0]![1];
    expect(input.messages[0].content).toContain(prompt === OPERATING_TASK ? "财务接口未接入" : "跨系统经营报告｜");
    expect(Object.keys(input.tools)).toEqual(["submit_workbench_result"]);
    expect(mocks.selectPlan).not.toHaveBeenCalled();
  });
  it("persists the computed snapshot alongside the supervisor summary", async () => {
    builtinKey = "crm_supervisor";
    task = OPERATING_TASK;
    mocks.model.mockImplementationOnce(async (_deps, input) => {
      await input.tools.submit_workbench_result.execute({
        summary: "当前没有商机。", evidence: [], missingInformation: [], nextStep: "", wakeCondition: "none",
      });
      return { result: { text: "", turnCount: 1, runtimeMessages: [] }, events: [] };
    });
    await runWorkbenchStartJob(job, pool, "worker1");
    expect(mocks.save).toHaveBeenCalledWith(expect.objectContaining({
      status: "completed",
      final_text: "当前没有商机。",
      runtime_state: expect.objectContaining({ operatingDashboard: expect.objectContaining({ demo:false, leads:0 }) }),
    }));
  });
  it.each(["crm_supervisor","sales_operations"])("limits ad hoc reporting to the supervisor (%s)", async (key) => {
    builtinKey = key;
    await expect(runWorkbenchStartJob(job, pool, "worker1")).rejects.toThrow("stop_after_model_input");
    const input = mocks.model.mock.calls[0]![1];
    expect(Boolean(input.tools.crm_operating_report)).toBe(key === "crm_supervisor");
    if (key === "crm_supervisor") {
      const response = await input.tools.crm_operating_report.execute({ days: 7 });
      expect(response.report).toContain("财务接口未接入");
    }
  });
});

describe("Workbench initial organization memory", () => {
  it("injects published policies before any model/tool decision and emits body-free provenance", async () => {
    await expect(runWorkbenchStartJob(job, pool, "worker1")).rejects.toThrow(
      "stop_after_model_input",
    );
    expect(mocks.model).toHaveBeenCalledOnce();
    const input = mocks.model.mock.calls[0]![1];
    expect(input.system).toContain("CRM playbook\n\n=== memória da organização");
    expect(input.system).toContain(policyRow.content);
    expect(input.system).toContain("Revisão: sha256:");
    expect(mocks.event).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        type: "context_loaded",
        payload: {
          orgMemoryRevision: expect.stringMatching(/^sha256:/),
          orgMemoryVersionId: "version3",
          orgMemoryVersionNumber: 3,
          orgMemoryEntriesCount: 0,
          memoryResolution: "current_published",
        },
      }),
    );
  });

  it("passes the same policy-bearing configuration to specialists and retains it in their system prompt", async () => {
    mocks.selectPlan.mockReturnValue({ key: "test-plan" });
    await expect(runWorkbenchStartJob(job, pool, "worker1")).rejects.toThrow(
      "stop_after_model_input",
    );
    expect(mocks.collaboration).toHaveBeenCalledWith(
      expect.objectContaining({
        agentConfig: expect.objectContaining({
          systemPrompt: expect.stringContaining(policyRow.content),
        }),
      }),
    );
    const specialist = readFileSync("lib/ai/agents/workbench-collaboration.ts", "utf8");
    expect(specialist).toMatch(/system:\s*\[\s*(?:\/\/[^\n]*\n\s*)*childConfig\.systemPrompt/);
  });

  it("does not call the model when the policy database fails", async () => {
    mocks.query.mockRejectedValue(new Error("memory_database_unavailable"));
    await expect(runWorkbenchStartJob(job, pool, "worker1")).rejects.toThrow(
      "memory_database_unavailable",
    );
    expect(mocks.model).not.toHaveBeenCalled();
    expect(mocks.collaboration).not.toHaveBeenCalled();
  });
});
