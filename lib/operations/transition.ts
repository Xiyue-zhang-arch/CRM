import type { Pool, PoolClient } from "pg";
import { signalSchema, type Command, type Signal, type CaseRow } from "./model";

export class CaseConflict extends Error {}
function requireFresh(signals: Signal[], key: string, version: string) {
  const signal = signals.find((s) => s.key === key);
  if (!signal?.alert || signal.version !== version)
    throw new CaseConflict("异常已变化，请重新调查或退回方案。");
  return signal;
}

async function member(db: PoolClient, org: string, actor: string, manager: boolean) {
  const result = await db.query(
    "select role from public.user_organizations where organization_id=$1 and user_id=$2 and revoked_at is null and accepted_at is not null for share",
    [org, actor],
  );
  if (
    !(manager ? ["admin", "manager"] : ["admin", "manager", "agent"]).includes(result.rows[0]?.role)
  )
    throw new CaseConflict("成员不可用或权限已更新。");
}

export async function transition(
  pool: Pool,
  org: string,
  actor: string,
  cmd: Command,
  signals: Signal[],
) {
  const db = await pool.connect();
  try {
    await db.query("begin");
    await member(db, org, actor, true);
    let id: string;
    let taskId: string | null = null;
    if (cmd.action === "submit") {
      const signal = requireFresh(signals, cmd.key, cmd.version);
      if (Date.parse(cmd.due) <= Date.now()) throw new CaseConflict("截止时间必须在未来。");
      await member(db, org, cmd.owner, false);
      const row = await db.query(
        "insert into crm_ops.cases (organization_id,signal_key,signal,evidence,plan,owner_id,due_at,created_by) values ($1,$2,$3,$4,$5,$6,$7,$8) returning id",
        [org, signal.key, signal, cmd.evidence, cmd.plan, cmd.owner, cmd.due, actor],
      );
      id = row.rows[0].id;
    } else {
      id = cmd.id;
      const row = (
        await db.query<CaseRow>(
          "select * from crm_ops.cases where organization_id=$1 and id=$2 for update",
          [org, id],
        )
      ).rows[0];
      if (!row || row.state !== (["approve", "reject"].includes(cmd.action) ? "pending" : "active"))
        throw new CaseConflict("方案已处理或不可用，请刷新。");
      const signal = signalSchema.parse(row.signal);
      if (cmd.action === "approve") {
        requireFresh(signals, signal.key, signal.version);
        if (!row.owner_id || new Date(row.due_at).getTime() <= Date.now())
          throw new CaseConflict("负责人失效或期限已过，请退回重提。");
        await member(db, org, row.owner_id, false);
        if (signal.lead) {
          const lead = await db.query(
            "select id from public.crm_leads where organization_id=$1 and id=$2 and status='open' and contact_id is not distinct from $3 for share",
            [org, signal.lead, signal.contact],
          );
          if (!lead.rowCount) throw new CaseConflict("商机状态已变更。");
        }
        const task = await db.query(
          `insert into public.crm_tasks(organization_id,title,description,due_date,assigned_to,created_by,priority,lead_id,contact_id)
 values($1,$2,$3,$4,$5,$6,'high',$7,$8) returning id`,
          [
            org,
            ("经营跟进 · " + signal.title).slice(0, 240),
            row.plan + "\n仅限内部处理，对客操作须另行审批。\n方案编号 " + id,
            row.due_at,
            row.owner_id,
            actor,
            signal.lead ?? null,
            signal.contact ?? null,
          ],
        );
        taskId = task.rows[0].id;
        await db.query(
          "update crm_ops.cases set state='active',task_id=$3,decided_by=$4,decided_at=now() where organization_id=$1 and id=$2",
          [org, id, taskId, actor],
        );
      } else if (cmd.action === "reject") {
        await db.query(
          "update crm_ops.cases set state='rejected',outcome=$3,decided_by=$4,decided_at=now() where organization_id=$1 and id=$2",
          [org, id, cmd.note, actor],
        );
      } else {
        const task = (
          await db.query(
            "select status from public.crm_tasks where organization_id=$1 and id=$2 for share",
            [org, row.task_id],
          )
        ).rows[0];
        if (
          task?.status !== "done" &&
          !(cmd.action === "followup" && (!task || task.status === "cancelled"))
        )
          throw new CaseConflict("请先处理关联任务。");
        const current = signals.find((x) => x.key === signal.key) ?? null;
        await db.query(
          "update crm_ops.cases set state=$3,outcome=$4,review_signal=$5,reviewed_by=$6,reviewed_at=now() where organization_id=$1 and id=$2",
          [org, id, cmd.action, cmd.note, current, actor],
        );
      }
    }
    await db.query("commit");
    return { id, taskId };
  } catch (e) {
    await db.query("rollback");
    if ((e as { code?: string }).code === "23505")
      throw new CaseConflict("这一异常已有待审或执行中的方案。");
    throw e;
  } finally {
    db.release();
  }
}
