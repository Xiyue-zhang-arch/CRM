import { randomUUID } from "node:crypto";
import { z } from "zod";
import { audit } from "@/lib/audit";
import { requireRole } from "@/lib/auth/require-role";
import { requireSupportWrite } from "@/lib/impersonate/support";
import { getRequestPool } from "@/lib/agent-engine/db/request-pool";
import { ok, fail } from "@/lib/api/wrappers";
import { commands } from "@/lib/operations/model";
import { observe, readCases } from "@/lib/operations/read";
import { transition, CaseConflict } from "@/lib/operations/transition";

export const dynamic = "force-dynamic";
export async function GET() {
  const requestId = randomUUID();
  const auth = await requireRole("manager", { requestId, resource: "operating_cases" });
  if (!auth.ok) return auth.response;
  const org = auth.org.orgId;
  try {
    const db = getRequestPool();
    const [data, cases] = await Promise.all([observe(db, org, auth.org.role), readCases(db, org)]);
    return ok(
      { ...data, cases, org, observedAt: Date.now(), actor: auth.user.id },
      { requestId, headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return fail("internal_error", "经营数据读取失败，请核对数据库与迁移状态。", 503, { requestId });
  }
}
export async function POST(req: Request) {
  const denied = await requireSupportWrite();
  if (denied) return denied;
  const requestId = randomUUID();
  const auth = await requireRole("manager", { requestId, resource: "operating_cases" });
  if (!auth.ok) return auth.response;
  const parsed = z
    .object({ expectedOrg: z.string().uuid(), command: commands })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success || parsed.data.expectedOrg !== auth.org.orgId)
    return fail("validation_failed", "请检查当前组织、填写内容与期限。", 422, { requestId });
  const org = auth.org.orgId,
    cmd = parsed.data.command;
  try {
    const pool = getRequestPool();
    const signals =
      cmd.action === "reject" ? [] : (await observe(pool, org, auth.org.role)).signals;
    const data = await transition(pool, org, auth.user.id, cmd, signals);
    await audit({
      organizationId: org,
      actorUserId: auth.user.id,
      action: `operating_case.${cmd.action}` as const,
      resourceType: "operating_cases",
      resourceId: data.id,
      requestId,
      metadata: { task_id: data.taskId },
    });
    return ok(data, { requestId });
  } catch (e) {
    if (e instanceof CaseConflict) return fail("state_conflict", e.message, 409, { requestId });
    return fail("internal_error", "处理失败，请刷新核对方案状态。", 503, { requestId });
  }
}
