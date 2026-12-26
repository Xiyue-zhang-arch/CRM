import {
  demoSources,
  readSources,
  type OperatingSources,
  type Snapshot,
} from "./operating-snapshot";

function money(rows: { currency: string; amount: number }[]) {
  const grouped = new Map<string, bigint>();
  for (const r of rows) grouped.set(r.currency, (grouped.get(r.currency) ?? 0n) + BigInt(r.amount));
  return (
    Array.from(
      grouped,
      ([currency, value]) =>
        currency + " " + value / 100n + "." + String(value % 100n).padStart(2, "0"),
    ).join("，") || "无可汇总金额"
  );
}

export async function buildOperatingReport(
  s: Snapshot,
  organizationId: string,
  mode: "demo" | OperatingSources,
  signal: AbortSignal,
  days = 7,
) {
  const demo = mode === "demo";
  const { finance, delivery } = await readSources(
    s,
    organizationId,
    demo ? demoSources() : mode,
    signal,
  );
  const now = Date.parse(s.at);
  const since = now - days * 86400000;
  const open = s.leads.filter((l) => l.status === "open");
  const stale = open.filter((l) => Date.parse(l.touched) < since);
  const won = s.leads.filter((l) => l.status === "won");
  const recent = won.filter(
    (l) => l.closed_at && Date.parse(l.closed_at) >= since && Date.parse(l.closed_at) <= now,
  );
  const valued = recent.flatMap((l) =>
    l.currency && /^[A-Z]{3}$/.test(l.currency) && l.value_cents !== null && l.value_cents >= 0
      ? [{ currency: l.currency, amount: l.value_cents }]
      : [],
  );
  const done = s.tasks.filter((t) => t.status === "done");
  const active = s.tasks.filter((t) => t.status === "in_progress" || t.status === "pending");
  const overdue = active.filter((t) => t.due_date && Date.parse(t.due_date) < now);
  const invoices = [...finance.rows.values()];
  const unpaid = invoices.filter(
    (i) => i.billed_cents > i.paid_cents && Date.parse(i.due_at) < now,
  );
  const rejected = done.filter((t) => delivery.rows.get(t.id)?.verdict === "rejected");
  const missing = done.filter((t) => !delivery.rows.has(t.id));
  const lines = [
    demo
      ? "跨系统经营报告｜CRM 来自当前数据库，财务和验收使用本地预置记录，未连接外部系统。仅用于只读分析，不执行收付款或验收操作。"
      : "经营快照｜CRM 当前范围",
    "截至 " + s.at + "。财务接口" + finance.status + "，验收接口" + delivery.status + "。",
    "商机共 " +
      s.leads.length +
      "，进行中 " +
      open.length +
      "，已成交 " +
      won.length +
      "。近 " +
      days +
      " 天按成交时间统计 " +
      recent.length +
      " 笔，" +
      money(valued) +
      "。金额缺失或无效 " +
      (recent.length - valued.length) +
      " 笔。成交时间缺失 " +
      won.filter((l) => !l.closed_at).length +
      " 笔。",
    "异常检查｜超过 " +
      days +
      " 天无活动的在途商机 " +
      stale.length +
      "（无活动时间时按创建时间计算）。" +
      stale
        .slice(0, 3)
        .map((l) => l.id)
        .join(" "),
    "任务进度｜待办 " +
      active.filter((t) => t.status === "pending").length +
      "，进行中 " +
      active.filter((t) => t.status === "in_progress").length +
      "，完成 " +
      done.length +
      "，取消 " +
      (s.tasks.length - active.length - done.length) +
      "。未完成中逾期 " +
      overdue.length +
      "，无期限 " +
      active.filter((t) => !t.due_date).length +
      "，未分配 " +
      active.filter((t) => !t.assigned_to).length +
      "。",
    "财务" +
      "｜已匹配成交商机 " +
      invoices.length +
      "/" +
      won.length +
      "。未匹配部分回款未知。",
  ];
  if (invoices.length) {
    lines.push(
      "匹配部分累计实收 " +
        money(invoices.map((i) => ({ currency: i.currency, amount: i.paid_cents }))) +
        "。逾期未足额到账 " +
        unpaid.length +
        " 笔" +
        (unpaid.length
          ? "，欠款 " +
            money(
              unpaid.map((i) => ({ currency: i.currency, amount: i.billed_cents - i.paid_cents })),
            )
          : "") +
        "。",
    );
    for (const i of unpaid.slice(0, 3))
      lines.push("核对回款 " + i.reference + "，商机 " + i.lead_id + "，到期 " + i.due_at + "。");
  }
  lines.push(
    "验收" +
      "｜已完成任务中，通过 " +
      (delivery.rows.size - rejected.length) +
      "，未通过 " +
      rejected.length +
      "，缺凭证待核验 " +
      missing.length +
      "。",
  );
  const priority = [
    ...rejected,
    ...overdue,
    ...missing,
    ...active.filter((t) => !overdue.includes(t)),
    ...done.filter((t) => delivery.rows.get(t.id)?.verdict === "accepted"),
  ];
  if (priority.length)
    lines.push(
      "跟进明细（优先列出验收失败和逾期，显示 " +
        Math.min(10, priority.length) +
        "/" +
        priority.length +
        " 条非取消任务）",
    );
  for (const t of priority.slice(0, 10)) {
    const receipt = delivery.rows.get(t.id);
    const next = receipt
      ? (receipt.verdict === "accepted" ? "验收通过" : "验收未通过，安排返工") +
        " " +
        receipt.reference +
        " " +
        receipt.recorded_at
      : t.status === "done"
        ? "完成待核验，请补验收凭证"
        : overdue.includes(t)
          ? "逾期，请确认进度"
          : t.status === "pending"
            ? "待办"
            : "进行中";
    lines.push(
      next +
        " ｜ " +
        t.title.replace(/[\r\n\t]/g, " ") +
        " (" +
        t.id +
        ")，负责人 " +
        (t.assigned_to ?? "待分配") +
        "，期限 " +
        (t.due_date ?? "未设定"),
    );
  }
  const dashboard = {
    version: 1 as const,
    demo,
    at: s.at,
    days,
    leads: s.leads.length,
    open: open.length,
    won: won.length,
    recent: recent.length,
    recentAmount: valued.length ? money(valued) : null,
    missingAmount: recent.length - valued.length,
    stale: stale.map((l) => l.id),
    pending: active.filter((t) => t.status === "pending").length,
    working: active.filter((t) => t.status === "in_progress").length,
    done: done.length,
    cancelled: s.tasks.length - active.length - done.length,
    overdue: overdue.length,
    approved: delivery.rows.size - rejected.length,
    rejected: rejected.length,
    missing: missing.length,
    finance: finance.status,
    delivery: delivery.status,
    matched: invoices.length,
    paid: invoices.length
      ? money(invoices.map((i) => ({ currency: i.currency, amount: i.paid_cents })))
      : null,
    debt: unpaid.length
      ? money(unpaid.map((i) => ({ currency: i.currency, amount: i.billed_cents - i.paid_cents })))
      : null,
    unpaid: unpaid.map((i) => ({
      reference: i.reference,
      lead: i.lead_id,
      due: i.due_at,
      amount: money([{ currency: i.currency, amount: i.billed_cents - i.paid_cents }]),
    })),
    tasks: priority.map((t) => ({
      id: t.id,
      title: t.title,
      owner: t.assigned_to,
      due: t.due_date,
      status:
        delivery.rows.get(t.id)?.verdict ??
        (t.status === "done" ? "unverified" : overdue.includes(t) ? "overdue" : t.status),
      reference: delivery.rows.get(t.id)?.reference ?? null,
    })),
  };
  return { text: lines.join("\n"), dashboard };
}

export type OperatingDashboardData = Awaited<
  ReturnType<typeof buildOperatingReport>
>["dashboard"] & { scope?: string };
export async function operatingReport(...args: Parameters<typeof buildOperatingReport>) {
  return (await buildOperatingReport(...args)).text;
}
