import type { Pool } from "pg";
import { createClient } from "@/lib/supabase/server";
import { carregaRadarDeRisco } from "@/lib/leads/radar-de-risco";
import { customerSignal, salesSignal, signalSchema, type CaseRow, type Signal } from "./model";
import type { Role } from "@/lib/auth/types";

// Use local dates (not 24h intervals) so DST cannot change a week's boundaries.
export async function weekly(db: Pool, org: string) {
  const { rows } = await db.query<{
    day: string;
    zone: string;
    key: string;
    title: string;
    week: number;
    qty: number;
  }>(
    `
 with scope as (
 select timezone as zone,(now() at time zone timezone)::date as day from public.organizations where id=$1
 ), facts as (
 select 'sales:'||md5(i.description) as key,i.description as title,
 (day-1-(s.finalized_at at time zone zone)::date)/7 as week, i.quantity as qty
 from public.sales s join public.sale_items i on i.sale_id=s.id and i.organization_id=$1 cross join scope
 where s.organization_id=$1 and s.status='finalized' and s.reversed_at is null and s.cancelled_at is null
 and s.finalized_at >= ((day-35)::timestamp at time zone zone) and s.finalized_at < (day::timestamp at time zone zone)
 union all
 select 'deals','成交商机',(day-1-(l.closed_at at time zone zone)::date)/7,1
 from public.crm_leads l cross join scope where l.organization_id=$1 and l.status='won'
 and l.closed_at>=((day-35)::timestamp at time zone zone) and l.closed_at<(day::timestamp at time zone zone)
 )
 select day::text,zone,key,title,week,sum(qty)::float8 qty from scope left join facts on true group by day,zone,key,title,week
 `,
    [org],
  );
  const { day, zone } = rows[0]!;
  const deals = [0, 0, 0, 0, 0],
    volume = [0, 0, 0, 0, 0];
  const products = new Map<string, { title: string; counts: number[] }>();
  for (const row of rows) {
    if (!row.key) continue;
    if (row.key === "deals") {
      deals[row.week] = row.qty;
      continue;
    }
    const p = products.get(row.key) ?? { title: row.title, counts: [0, 0, 0, 0, 0] };
    p.counts[row.week] = row.qty;
    volume[row.week] = (volume[row.week] ?? 0) + row.qty;
    products.set(row.key, p);
  }
  const signals = [
    salesSignal("deals", "成交商机", "deals", deals, day, deals[0]! > 0),
    salesSignal("sales", "结算明细总量", "sales", volume, day, volume[0]! > 0),
    ...Array.from(products, ([key, p]) =>
      salesSignal(key, p.title, "sales", p.counts, day, volume[0]! > 0),
    ),
  ];
  return { day, zone, volume, deals, signals };
}
export async function observe(db: Pool, org: string, role: Role) {
  const [data, radar] = await Promise.all([
    weekly(db, org),
    createClient().then((client) =>
      carregaRadarDeRisco(client, { organizationId: org, humanRole: role, limit: 500 }),
    ),
  ]);
  for (const item of radar.items) {
    const signal = customerSignal(item);
    if (signal) data.signals.push(signal);
  }
  // A failed review must remain actionable even when the next radar scan
  // no longer lists the lead. Reopen only as a manual check, never infer loss.
  const { rows } = await db.query<{ id: string; signal: Signal }>(
    `select id,signal from crm_ops.cases c
 where c.organization_id=$1 and c.state='followup' and not exists (
 select 1 from crm_ops.cases newer where newer.organization_id=$1 and newer.signal_key=c.signal_key and newer.created_at>c.created_at and newer.state<>'rejected')`,
    [org],
  );
  for (const row of rows) {
    const before = signalSchema.parse(row.signal);
    const latest = data.signals.find((s) => s.key === before.key);
    if (latest?.alert) continue;
    const retry: Signal = {
      ...before,
      title: before.title,
      version: "verify/" + row.id,
      alert: true,
      fact: "复盘未解决 · 需人工复核",
      source: "前次方案 " + row.id + " · " + (latest?.fact ?? "本次无可比记录"),
      options: [
        "复核上次处理凭证及最新业务结果，不自动联系客户。",
        "核查数据完整性并提交人工复核结论。",
      ],
    };
    // Do not re-bind a missing/closed deal to a new write.
    delete retry.lead;
    delete retry.contact;
    if (latest) Object.assign(latest, retry);
    else data.signals.push(retry);
  }
  return data;
}
export async function readCases(db: Pool, org: string) {
  const { rows } = await db.query<CaseRow>(
    `select c.*,t.status task_status from crm_ops.cases c left join public.crm_tasks t on t.organization_id=$1 and t.id=c.task_id
 where c.organization_id=$1 and (c.state in ('pending','active') or c.id in (select id from crm_ops.cases where organization_id=$1 and state not in ('active','pending') order by created_at desc limit 100)) order by c.created_at desc`,
    [org],
  );
  return rows.map((c) => ({
    ...c,
    signal: signalSchema.parse(c.signal),
    review_signal: signalSchema.nullable().parse(c.review_signal),
  }));
}
