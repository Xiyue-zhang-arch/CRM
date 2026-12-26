"use client";
import { useState, useRef, useEffect } from "react";
import { OperatingFlow } from "./OperatingFlow";
import {
  Maximize,
  Minimize,
  Radio,
  Wallet,
  Clock3,
  ChevronDown,
  Target,
  Layers3,
  AlertTriangle,
  ChartColumn,
  ChartNoAxesCombined,
  ReceiptText,
  ListChecks,
  ClipboardCheck,
  Bell,
  Lightbulb,
} from "lucide-react";
import type { OperatingDashboardData } from "@/lib/ai/agents/operating-report";
import css from "./OperatingDashboard.module.css";

const labels: Record<string, string> = {
  accepted: "已验收",
  rejected: "验收失败",
  unverified: "待核验",
  overdue: "已逾期",
  pending: "待办",
  in_progress: "进行中",
};
function date(iso: string) {
  return new Date(iso).toISOString().slice(0, 16).replace("T", " ");
}
function amount(value: string | null) {
  return (
    value?.split("，").map((part) => {
      const [code, num] = part.split(" ");
      return (
        <span key={code}>
          {code === "CNY" ? "¥" : code + " "}
          {num?.replace(/\.00$/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
        </span>
      );
    }) ?? "—"
  );
}

export function OperatingDashboard({
  data: d,
  summary,
}: {
  data: OperatingDashboardData;
  summary: string | null;
}) {
  const [filter, setFilter] = useState("all");
  const total = d.pending + d.working + d.done;
  const pct = (value: number) => (total ? (value * 100) / total : 0);
  const parts = [
    { name: "已完成", count: d.done, color: "var(--good)" },
    { name: "进行中", count: d.working, color: "var(--flow-blue)" },
    { name: "待办", count: d.pending, color: "var(--neutral)" },
  ];
  const risks = [
    { name: "任务逾期", value: d.overdue, base: d.pending + d.working },
    { name: "商机停滞", value: d.stale.length, base: d.open },
    { name: "验收失败", value: d.rejected, base: d.approved + d.rejected },
    { name: "回款逾期", value: d.unpaid.length, base: d.matched },
  ];
  const kpis = [
    { icon: Layers3, name: "商机总量", value: d.leads, hint: "跟进中 " + d.open + " 笔" },
    {
      icon: Target,
      name: "已成交",
      value: d.won,
      hint: "近 " + d.days + " 天成交 " + d.recent + " 笔",
    },
    {
      icon: Wallet,
      name: "累计实收",
      value: amount(d.paid),
      hint: d.paid
        ? "匹配 " + d.matched + " / " + d.won + " 笔成交"
        : d.finance === "已读取"
          ? "暂无匹配账单"
          : "财务" + d.finance,
    },
    {
      icon: Clock3,
      name: "逾期欠款",
      value: d.debt ? amount(d.debt) : d.matched ? "0" : "—",
      hint: d.matched ? d.unpaid.length + " 笔逾期" : "暂无可核对账单",
    },
  ];
  const tasks = d.tasks.filter((t) => filter === "all" || t.status === filter);
  const root = useRef<HTMLElement>(null);
  const [full, setFull] = useState(false);
  useEffect(() => {
    const change = () => setFull(document.fullscreenElement === root.current);
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  const outcome = [
    { name: "通过", value: d.approved, color: "var(--good)" },
    { name: "失败", value: d.rejected, color: "var(--risk)" },
    { name: "待核验", value: d.missing, color: "var(--neutral)" },
  ];
  const notices = [
    { name: "回款逾期", value: d.unpaid.length, detail: "核对财务账单" },
    { name: "验收失败", value: d.rejected, detail: "安排返工复验" },
    { name: "任务逾期", value: d.overdue, detail: "确认交付时间" },
    { name: "商机停滞", value: d.stale.length, detail: "跟进客户需求" },
  ].filter((row) => row.value);
  return (
    <section ref={root} aria-label="经营看板" className={css.board} data-operating-board="">
      <header className={css.hero}>
        <h2>跨系统经营看板</h2>
        <time dateTime={d.at}>{date(d.at)} UTC</time>
        <div>

          <button
            type="button"
            aria-label={full ? "退出全屏" : "全屏查看"}
            onClick={() => {
              if (full) void document.exitFullscreen();
              else void root.current?.requestFullscreen?.();
            }}
          >
            {full ? <Minimize size={16} /> : <Maximize size={16} />}
          </button>
        </div>
      </header>
      <div className={css.metrics}>
        {kpis.map(({ icon: Icon, name, value }) => (
          <div key={name}>
            <i>
              <Icon size={19} />
            </i>
            <div>
              {name}
              <strong>{value}</strong>
            </div>
          </div>
        ))}
      </div>
      <div className={css.layout}>
        <div className={css.center}>
          <OperatingFlow data={d} />
          <section className={css.analysis}>
            <h3>
              <Lightbulb size={18} />
              主管建议
            </h3>
            <p>{summary || "经营数据已更新"}</p>
          </section>
        </div>
        <div className={css.left}>
          <section>
            <h3>
              <ChartNoAxesCombined size={18} />
              销售概览 <small>单位 · 笔</small>
            </h3>
            <div className={css.tiles}>
              {[
                ["跟进中", d.open],
                ["已成交", d.won],
                ["近 " + d.days + " 天成交", d.recent],
                ["停滞超 " + d.days + " 天", d.stale.length],
              ].map(([name, value]) => (
                <div key={name}>
                  {name}
                  <b>{value}</b>
                </div>
              ))}
            </div>
          </section>
          <section>
            <h3>
              <ChartColumn size={18} />
              异常分布<small>异常 / 可核查</small>
            </h3>
            <div className={css.bars}>
              {risks.map((r) => (
                <div key={r.name}>
                  {r.name}
                  <div>
                    <i style={{ width: (r.base ? (r.value / r.base) * 100 : 0) + "%" }} />
                  </div>
                  <span>
                    {r.base ? (
                      <>
                        <b>{r.value}</b> / {r.base}
                      </>
                    ) : (
                      "—"
                    )}
                  </span>
                </div>
              ))}
            </div>
          </section>
          <section>
            <h3>
              <ReceiptText size={18} />
              回款核对
              <small>
                已匹配 {d.matched} / {d.won}
              </small>
            </h3>
            <div className={css.money}>
              {kpis.slice(2).map((k) => (
                <div key={k.name}>
                  {k.name}
                  <strong>{k.value}</strong>
                  <small>{k.hint}</small>
                </div>
              ))}
            </div>
          </section>
        </div>
        <div className={css.right}>
          <section>
            <h3>
              <ListChecks size={18} />
              任务进度<small>有效 {total} 项</small>
            </h3>
            <div className={css.progress}>
              <div
                className={css.ring}
                style={{
                  background: total
                    ? "conic-gradient(var(--good) " +
                      pct(d.done) +
                      "%, var(--flow-blue) 0 " +
                      pct(d.done + d.working) +
                      "%, var(--neutral) 0)"
                    : "var(--track)",
                }}
              >
                <div>
                  <strong>{total ? Math.round(pct(d.done)) + "%" : "—"}</strong>完成率
                </div>
              </div>
              <div className={css.legend}>
                {parts.map((p) => (
                  <div key={p.name}>
                    <i style={{ background: p.color }} />
                    {p.name}
                    <b>{p.count}</b>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <section>
            <h3>
              <ClipboardCheck size={18} />
              交付验收<small>已完成 {d.done} 项</small>
            </h3>
            <div className={css.accept}>
              <div className={css.stack}>
                {outcome.map((o) => (
                  <i
                    key={o.name}
                    style={{
                      background: o.color,
                      width: (d.done ? (o.value / d.done) * 100 : 0) + "%",
                    }}
                  />
                ))}
              </div>
              <div>
                {outcome.map((o) => (
                  <span key={o.name}>
                    {o.name}
                    <b>{o.value}</b>
                  </span>
                ))}
              </div>
            </div>
          </section>
          <section>
            <h3>
              <Bell size={18} />
              异常提醒<small>本次快照</small>
            </h3>
            <div className={css.alerts}>
              {notices.map((n) => (
                <div key={n.name}>
                  <AlertTriangle size={13} />
                  {n.name}
                  <b>{n.value}</b>
                  <small>{n.detail}</small>
                </div>
              ))}
              {!notices.length && <p>可核查数据中暂无异常</p>}
            </div>
          </section>
        </div>
      </div>
      <div className={css.sources}>
        <Radio size={15} />
        CRM 已读取<span>财务 · {d.demo ? "本地" : d.finance}</span>
        <span>验收 · {d.demo ? "本地" : d.delivery}</span>
        <span>已取消 {d.cancelled} 项</span>
      </div>
      <details className={css.details}>
        <summary>
          查看任务与凭证 <ChevronDown size={16} />
        </summary>
        {d.scope && <p>统计范围　{d.scope}</p>}
        <p>
          近 {d.days} 天成交金额　{amount(d.recentAmount)}　缺失 {d.missingAmount} 笔
        </p>
        {d.unpaid.map((i) => (
          <p key={i.lead}>
            逾期 {amount(i.amount)} · {i.reference.replace(/^DEMO-/, "")} · 商机 {i.lead} · 到期 {date(i.due)} UTC
          </p>
        ))}
        {!!d.stale.length && (
          <details>
            <summary>停滞商机（{d.stale.length}）</summary>
            {d.stale.map((id) => (
              <p key={id}>{id}</p>
            ))}
          </details>
        )}
        <select aria-label="筛选任务" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">全部有效任务</option>
          {Object.entries(labels).map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
        {tasks.map((t) => (
          <details key={t.id}>
            <summary>
              <b>{labels[t.status] ?? t.status}</b>
              {t.title}
              <ChevronDown size={14} />
            </summary>
            <p>
              负责人 {t.owner ?? "待分配"} · 期限 {t.due ? date(t.due) + " UTC" : "未设定"} · 凭证{" "}
              {t.reference?.replace(/^DEMO-/, "") ?? "暂无"}
            </p>
            <p>任务编号 {t.id}</p>
          </details>
        ))}
        {!tasks.length && <p>暂无符合条件的任务</p>}
      </details>
    </section>
  );
}
