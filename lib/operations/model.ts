import { z } from "zod";

export const signalSchema = z.object({
  key: z.string(),
  kind: z.enum(["sales", "customer", "deals"]),
  title: z.string(),
  weeks: z.array(z.number()).optional(),
  fact: z.string(),
  source: z.string(),
  options: z.array(z.string()),
  lead: z.string().uuid().optional(),
  contact: z.string().uuid().nullable().optional(),
  owner: z.string().uuid().nullable().optional(),
  version: z.string(),
  alert: z.boolean(),
});
export type Signal = z.infer<typeof signalSchema>;
export const commands = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("submit"),
    key: z.string().min(1).max(100),
    version: z.string().max(200),
    evidence: z.string().trim().min(4).max(1500),
    plan: z.string().trim().min(4).max(1200),
    owner: z.string().uuid(),
    due: z.string().datetime(),
  }),
  z.object({ action: z.literal("approve"), id: z.string().uuid() }),
  z.object({
    action: z.enum(["reject", "closed", "followup"]),
    id: z.string().uuid(),
    note: z.string().trim().min(4).max(1500),
  }),
]);
export type Command = z.infer<typeof commands>;
export type CaseRow = {
  id: string;
  signal: Signal;
  state: "pending" | "active" | "rejected" | "closed" | "followup";
  plan: string;
  evidence: string;
  owner_id: string | null;
  due_at: string;
  task_id: string | null;
  task_status: string | null;
  outcome: string | null;
  created_at: string;
  review_signal: Signal | null;
  decided_at: string | null;
  reviewed_at: string | null;
  created_by: string | null;
  decided_by: string | null;
  reviewed_by: string | null;
};
export type Overview = {
  observedAt: number;
  signals: Signal[];
  day: string;
  zone: string;
  volume: number[];
  deals: number[];
  cases: CaseRow[];
  org: string;
  actor: string;
};

export function compareWeeks(values: number[]) {
  const current = values[0] ?? 0;
  const base = values.slice(1).reduce((a, b) => a + b, 0) / 4;
  const ready = base >= 5 && values.slice(1).every((v) => v > 0);
  const change = base > 0 ? Math.round(100 * (current / base - 1)) : null;
  return { current, base, change, ready, alert: ready && current <= base * 0.8 };
}

export function salesSignal(
  key: string,
  title: string,
  kind: "sales" | "deals",
  week: number[],
  day: string,
  hasCurrentData: boolean,
): Signal {
  const { current, base, change, ready, alert } = compareWeeks(week);
  const unit = kind === "sales" ? "件" : "笔";
  const context = !ready
    ? "历史样本不足"
    : !hasCurrentData
      ? "本期无记录，先核对同步"
      : ((change ?? 0) > 0 ? "+" : "") + change + "%";
  return {
    key,
    title,
    kind,
    weeks: week,
    alert: alert && hasCurrentData,
    version: day + "/" + week.join("/"),
    fact: "近 7 天 " + current + unit + " · 前四周周均 " + base + unit + " · " + context,
    source:
      (kind === "sales" ? "已结算未冲销明细，同名合计" : "成交日期与已赢单状态") +
      " · 前四周由近到远 " +
      week.slice(1).join(" / ") +
      " · 截至 " +
      day +
      " 零时",
    options:
      kind === "sales"
        ? [
            "核对历史订单和库存记录，标注缺货日期，提交补货建议及成本。",
            "核对价格、流量与促销变动，按渠道列出变化及替代解释。",
          ]
        : [
            "核查报价后的停滞商机，按负责人列出下一步与期限。",
            "核对成交日期、撤销记录和渠道来源，区分漏记与业务下降。",
          ],
  };
}
export function customerSignal(x: {
  id: string;
  title: string;
  contact_id: string | null;
  owner_user_id: string | null;
  last_activity_at: string | null;
  hours_since_activity: number;
  risk: string;
  in_flight: boolean;
}): Signal | null {
  if (x.in_flight || !["critico", "em_risco"].includes(x.risk)) return null;
  return {
    key: "lead:" + x.id,
    kind: "customer",
    alert: true,
    title: x.title,
    lead: x.id,
    contact: x.contact_id,
    owner: x.owner_user_id,
    version: [x.risk, x.last_activity_at, x.owner_user_id, x.contact_id].join("/"),
    fact:
      (x.risk === "critico" ? "优先核查" : "跟进风险") +
      " · " +
      Math.floor(x.hours_since_activity) +
      " 小时无商机活动",
    source:
      "风险雷达 · 商机 " + x.id + " · 最近活动 " + (x.last_activity_at ?? "未记录，按创建时间计算"),
    options: [
      "核对客户最后一次明确诉求和报价记录，准备回复草稿，发送前单独确认。",
      "复核预约、退订和已有跟进，联系负责人补齐下一步，暂不对外触达。",
    ],
  };
}
