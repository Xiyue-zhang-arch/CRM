import type { Pool } from "pg";
import { z } from "zod";

export type ReportScope = {
  organizationId: string;
  actorId: string | null;
  pipelineId: string | null;
  leadId: string | null;
  contactId: string | null;
};

const id = z.string().uuid();
const date = z.string().datetime({ offset: true });
const snapshotSchema = z.object({
  at: date,
  leads: z
    .array(
      z.object({
        id,
        status: z.string(),
        currency: z.string().nullable(),
        value_cents: z.number().int().nullable(),
        closed_at: date.nullable(),
        touched: date,
      }),
    )
    .max(500),
  tasks: z
    .array(
      z.object({
        id,
        title: z.string(),
        lead_id: id.nullable(),
        assigned_to: id.nullable(),
        due_date: date.nullable(),
        status: z.enum(["pending", "in_progress", "done", "cancelled"]),
      }),
    )
    .max(500),
});
export type Snapshot = z.infer<typeof snapshotSchema>;

// One statement keeps both lists on the same database snapshot. Never report a truncated total.
export async function readSnapshot(pool: Pool, scope: ReportScope): Promise<Snapshot> {
  const { rows } = await pool.query(
    `
    with deals as (
      select id,status,currency,value_cents,closed_at,coalesce(last_activity_at,created_at) touched
      from public.crm_leads where organization_id=$1
        and ($3::uuid is null or pipeline_id=$3)
        and ($4::uuid is null or id=$4)
        and ($5::uuid is null or contact_id=$5)
      order by id limit 501
    ), tasks as (
      select t.id,left(t.title,64) title,t.lead_id,t.assigned_to,t.due_date,t.status
      from public.crm_tasks t where t.organization_id=$1 and (
        t.lead_id in (select id from deals)
        or (t.lead_id is null and $3 is null and $4 is null and ($5 is null or t.contact_id=$5))
      ) order by due_date nulls last,id limit 501
    )
    select json_build_object('at',now(),
      'leads',coalesce((select json_agg(d) from deals d),'[]'),
      'tasks',coalesce((select json_agg(t) from tasks t),'[]')) snapshot
    from public.user_organizations where organization_id=$1 and user_id=$2
      and accepted_at is not null and revoked_at is null and role in ('manager','admin')
  `,
    [scope.organizationId, scope.actorId, scope.pipelineId, scope.leadId, scope.contactId],
  );
  if (!rows.length) throw new Error("operating_report_access_denied");
  const result = snapshotSchema.safeParse(rows[0].snapshot);
  if (!result.success) throw new Error("operating_report_invalid_or_over_500_narrow_scope");
  return result.data;
}

// One consolidated invoice per lead and one latest acceptance per task.
// Adapters map external IDs to CRM IDs before returning, with no free-form text.
const reference = z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/);
const cents = z.number().int().nonnegative();
const invoice = z
  .object({
    lead_id: id,
    reference,
    currency: z.string().regex(/^[A-Z]{3}$/),
    billed_cents: cents,
    paid_cents: cents,
    due_at: date,
  })
  .strict();
const acceptance = z
  .object({
    task_id: id,
    reference,
    verdict: z.enum(["accepted", "rejected"]),
    recorded_at: date,
  })
  .strict();
export type Invoice = z.infer<typeof invoice>;
export type Acceptance = z.infer<typeof acceptance>;
type Request = {
  organization_id: string;
  as_of: string;
  ids: readonly string[];
  signal: AbortSignal;
};
export type OperatingSources = {
  finance?: (input: Request) => Promise<{ organization_id: string; rows: Invoice[] }>;
  delivery?: (input: Request) => Promise<{ organization_id: string; rows: Acceptance[] }>;
};

export function demoSources(): OperatingSources {
  return {
    finance: async ({ organization_id, ids, as_of }) => ({
      organization_id,
      rows: ids.map((lead_id, i) => ({
        lead_id,
        reference: "INV-" + (i + 1),
        currency: "CNY",
        billed_cents: 100000,
        paid_cents: i % 2 ? 100000 : 40000,
        due_at: new Date(Date.parse(as_of) - 86400000).toISOString(),
      })),
    }),
    delivery: async ({ organization_id, ids, as_of }) => ({
      organization_id,
      rows: ids.map((task_id, i) => ({
        task_id,
        reference: "ACCEPT-" + (i + 1),
        verdict: i % 2 ? "accepted" : "rejected",
        recorded_at: as_of,
      })),
    }),
  };
}

async function loadSource<T>(
  fetchRows: ((input: Request) => Promise<unknown>) | undefined,
  request: Request,
  schema: z.ZodType<T>,
  key: (row: T) => string,
) {
  const rows = new Map<string, T>();
  if (!fetchRows) return { status: "未接入", rows };
  const controller = new AbortController();
  const signal = AbortSignal.any([request.signal, controller.signal]);
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    signal.throwIfAborted();
    const response = await Promise.race([
      fetchRows({ ...request, signal }),
      new Promise<never>((_, reject) => {
        signal.addEventListener("abort", () => reject(new Error("aborted")), { once: true });
      }),
    ]);
    const data = z
      .object({
        organization_id: z.literal(request.organization_id),
        rows: z.array(schema).max(500),
      })
      .strict()
      .parse(response);
    for (const row of data.rows) {
      const k = key(row);
      if (!request.ids.includes(k) || rows.has(k)) throw new Error("invalid_source_key");
      rows.set(k, row);
    }
    return { status: "已读取", rows };
  } catch {
    request.signal.throwIfAborted();
    rows.clear();
    return { status: "不可用或校验失败", rows };
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
}

export async function readSources(
  snapshot: Snapshot,
  organization_id: string,
  sources: OperatingSources,
  signal: AbortSignal,
) {
  const base = { organization_id, as_of: snapshot.at, signal };
  const [finance, delivery] = await Promise.all([
    loadSource(
      sources.finance,
      { ...base, ids: snapshot.leads.filter((l) => l.status === "won").map((l) => l.id) },
      invoice,
      (r) => r.lead_id,
    ),
    loadSource(
      sources.delivery,
      { ...base, ids: snapshot.tasks.filter((t) => t.status === "done").map((t) => t.id) },
      acceptance.refine((r) => Date.parse(r.recorded_at) <= Date.parse(snapshot.at)),
      (r) => r.task_id,
    ),
  ]);
  signal.throwIfAborted();
  return { finance, delivery };
}
