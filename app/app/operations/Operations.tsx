"use client";
import Link from "next/link";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import type { CaseRow, Command, Overview, Signal } from "@/lib/operations/model";

const labels = {
  pending: "待审批",
  active: "执行与验收",
  history: "复盘记录",
  investigate: "异常调查",
};
const types = { customer: "客户跟进", sales: "结算销量", deals: "商机转化" };
const result = {
  closed: "已结案",
  followup: "需跟进",
  rejected: "已退回",
  pending: "待审批",
  active: "执行中",
};
type Tab = keyof typeof labels;
type Member = { user_id: string; full_name: string | null };
const field = "block w-full rounded-xl border bg-background p-3 text-sm mt-1";
const muted = "text-sm leading-6 text-muted-foreground";
const card = "rounded-2xl border bg-card shadow-sm p-5";
const date = (v: string) => new Date(v).toLocaleString("zh-CN", { hour12: false });
function name(m: Member) {
  return m.full_name || "成员 " + m.user_id.slice(0, 8);
}

function Trend({ values }: { values: number[] }) {
  const max = Math.max(...values);
  if (max === 0) return null;
  return (
    <div className="mt-4 flex items-end gap-2" aria-label="前四周与最近一周对比">
      {values
        .slice()
        .reverse()
        .map((v, i) => (
          <div key={i} className="min-w-0 flex-1 text-center text-xs tabular-nums">
            <div>{v}</div>
            <div
              className={
                "mx-auto my-1 w-3/4 rounded-t-sm " + (i === 4 ? "bg-primary" : "bg-primary/25")
              }
              style={{ height: Math.round((v / max) * 54) }}
            />
            <span className="text-muted-foreground">
              {i === 4 ? "本期" : "前" + (4 - i) + "周"}
            </span>
          </div>
        ))}
    </div>
  );
}
function Detail({
  signal,
  row,
  data,
  members,
  busy,
  run,
}: {
  signal: Signal;
  row?: CaseRow;
  data: Overview;
  members: Member[];
  busy: boolean;
  run: (c: Command) => void;
}) {
  const [plan, setPlan] = useState(signal.options[0] ?? "");
  const [note, setNote] = useState("");
  const latest = data.signals.find((s) => s.key === signal.key);
  const person = (id: string | null) => members.find((m) => m.user_id === id);
  const who = (id: string | null) => {
    const m = person(id);
    return m ? name(m) : (id?.slice(0, 8) ?? "已移除");
  };
  const done = row?.task_status === "done";
  const lost = !row?.task_status || row.task_status === "cancelled";
  const canReview = row?.state === "active" && (done || lost);
  const link = "/app/ai/workbench?investigate=" + encodeURIComponent(signal.key);
  return (
    <article className={card + " min-w-0 space-y-4 break-words"}>
      <div className="flex flex-wrap gap-2 text-sm font-semibold text-primary">
        {types[signal.kind]} · {row ? result[row.state] : "待核查"}
      </div>
      <h2 className="text-xl font-bold">{signal.title}</h2>
      <div className="rounded-xl bg-muted/60 p-4">
        <p className="font-semibold">{signal.fact}</p>
        <p className={muted}>{signal.source}</p>
        {signal.weeks && <Trend values={signal.weeks} />}
      </div>
      {data.cases.find((c) => c.signal.key === signal.key && c.outcome && c.id !== row?.id) &&
        !row && (
          <p className={muted}>
            上次处理　{data.cases.find((c) => c.signal.key === signal.key && c.outcome)?.outcome}
          </p>
        )}
      <div className="flex flex-wrap gap-4 text-sm text-primary">
        <Link
          href={
            signal.contact
              ? "/app/contacts/" + signal.contact
              : signal.kind === "sales"
                ? "/app/comandas"
                : signal.lead
                  ? "/app/radar"
                  : "/app/kanban"
          }
        >
          查看来源
        </Link>
        {latest && (
          <Link href={link} target="_blank" rel="noopener">
            请主管 Agent 调查 ↗
          </Link>
        )}
        {row?.task_id && (
          <Link href={"/app/tasks?task=" + row.task_id} target="_blank" rel="noopener">
            打开关联任务 ↗
          </Link>
        )}
      </div>
      {!row ? (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            run({
              action: "submit",
              key: signal.key,
              version: signal.version,
              plan,
              evidence: String(f.get("evidence")),
              owner: String(f.get("owner")),
              due: new Date(String(f.get("due"))).toISOString(),
            });
          }}
        >
          <label className="block font-medium">
            调查依据与待验证原因
            <textarea
              className={field}
              name="evidence"
              minLength={4}
              maxLength={1500}
              required
              placeholder="记录核对过的单据、会话或活动编号，区分事实和推测。"
            />
          </label>
          <p className="font-medium">备选处理办法</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {signal.options.map((o, i) => (
              <button
                type="button"
                key={o}
                aria-pressed={plan === o}
                onClick={() => setPlan(o)}
                className={
                  "rounded-xl border p-3 text-left text-sm leading-6 " +
                  (plan === o ? "border-primary bg-primary/5" : "")
                }
              >
                <b>方案 {i + 1}　</b>
                {o}
              </button>
            ))}
          </div>
          <label className="block font-medium">
            执行内容与验收要求
            <textarea
              className={field}
              required
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              minLength={4}
              maxLength={1200}
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <label className="min-w-0 flex-1">
              负责人
              <select
                key={members.length}
                className={field}
                required
                name="owner"
                defaultValue={person(signal.owner ?? null)?.user_id ?? data.actor}
              >
                {members.map((m) => (
                  <option key={m.user_id} value={m.user_id}>
                    {name(m)}
                  </option>
                ))}
              </select>
            </label>
            <label className="min-w-0">
              截止时间（本机）
              <input type="datetime-local" required name="due" className={field} />
            </label>
          </div>
          <p className={muted}>审批后只创建内部任务。外发、付款和调拨需另行授权。</p>
          <Button disabled={busy || !members.length}>提交审批</Button>
        </form>
      ) : (
        <div className="space-y-3 text-sm leading-6">
          <p>
            <b>调查记录　</b>
            {row.evidence}
          </p>
          <p>
            <b>执行要求　</b>
            {row.plan}
          </p>
          <p>
            负责人 {who(row.owner_id)}　截止 {date(row.due_at)}
          </p>
          <p className={muted}>
            {who(row.created_by)} 提交于 {date(row.created_at)}
            {row.decided_at && " · " + who(row.decided_by) + " 审核于 " + date(row.decided_at)}
          </p>
          {row.state === "pending" && (
            <>
              <p className={muted}>批准将创建一条高优先级内部任务，不会直接联系客户。</p>
              <Button
                disabled={
                  busy ||
                  !latest?.alert ||
                  latest.version !== signal.version ||
                  new Date(row.due_at).getTime() <= data.observedAt
                }
                onClick={() => run({ action: "approve", id: row.id })}
              >
                批准并派发任务
              </Button>
              {(!latest?.alert ||
                latest.version !== signal.version ||
                new Date(row.due_at).getTime() <= data.observedAt) && (
                <p>异常已变化或已过期，请退回重提。</p>
              )}
            </>
          )}
          {row.state === "active" && (
            <>
              <p>
                <b>任务状态　</b>
                {done
                  ? "已完成，待核对凭证"
                  : lost
                    ? "已取消或移除"
                    : row.task_status === "pending"
                      ? "待办"
                      : "进行中"}
              </p>
              <p>当前观测　{latest?.fact ?? "当前数据未覆盖该记录，请人工核验"}</p>
              <p className={muted}>
                任务完成或风险消失不代表经营结果已改善。请检查业务凭证和其他可能原因。
              </p>
            </>
          )}
          {(row.state === "pending" || canReview) && (
            <>
              <textarea
                className={field}
                value={note}
                maxLength={1500}
                onChange={(e) => setNote(e.target.value)}
                aria-label="处理说明"
                placeholder={canReview ? "填入凭证编号、结果和后续决定" : "退回时填写原因"}
              />
              <div className="flex flex-wrap gap-2">
                {(row.state === "pending"
                  ? (["reject"] as const)
                  : done
                    ? (["closed", "followup"] as const)
                    : (["followup"] as const)
                ).map((action) => (
                  <Button
                    variant="outline"
                    key={action}
                    disabled={busy || note.trim().length < 4}
                    onClick={() => run({ action, id: row.id, note })}
                  >
                    {action === "reject"
                      ? "退回方案"
                      : action === "closed"
                        ? "确认凭证并结案"
                        : "记录未解决，转回调查"}
                  </Button>
                ))}
              </div>
            </>
          )}
          {row.reviewed_at && (
            <p>
              复盘时观测　{row.review_signal?.fact ?? "缺少可比记录"} · {who(row.reviewed_by)} ·{" "}
              {date(row.reviewed_at)}
            </p>
          )}
          {row.outcome && <p className="rounded-xl bg-muted p-3">{row.outcome}</p>}
        </div>
      )}
    </article>
  );
}

export function Operations({ orgId }: { orgId: string }) {
  const [tab, setTab] = useState<Tab>("investigate");
  const [selected, select] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const client = useQueryClient();
  const overview = useQuery({
    queryKey: ["operations", orgId],
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: Overview }>("/api/v1/operations");
      if (data.org !== orgId) throw Error("组织已切换，请重新加载。");
      return data;
    },
    refetchOnWindowFocus: true,
    retry: false,
  });
  const people = useQuery({
    queryKey: ["ops-members", orgId],
    queryFn: async () => (await apiClient.get<{ data: Member[] }>("/api/v1/team/assignable")).data,
  });
  const data = overview.data;
  if (!data)
    return (
      <div className={card}>
        {overview.isError ? (
          <Button onClick={() => overview.refetch()}>读取失败，重试</Button>
        ) : (
          "正在核对结算明细与商机…"
        )}
      </div>
    );
  const cases = data.cases;
  const pending = cases.filter((c) => c.state === "pending");
  const active = cases.filter((c) => c.state === "active");
  const history = cases.filter((c) => !["pending", "active"].includes(c.state));
  const investigating = data.signals.filter(
    (s) =>
      s.alert &&
      ![...pending, ...active].some((c) => c.signal.key === s.key) &&
      !history.some(
        (c) => c.state === "closed" && c.signal.key === s.key && c.signal.version === s.version,
      ),
  );
  const counts = {
    investigate: investigating.length,
    pending: pending.length,
    active: active.length,
    history: history.length,
  };
  const rows =
    tab === "pending" ? pending : tab === "active" ? active : tab === "history" ? history : [];
  const items =
    tab === "investigate"
      ? investigating.map((signal) => ({ id: signal.key, signal }))
      : rows.map((c) => ({ id: c.id, signal: c.signal }));
  const focus = items.find((i) => i.id === selected) ?? items[0];
  async function run(command: Command) {
    setBusy(true);
    setNotice("");
    try {
      const { data: res } = await apiClient.post<{ data: { id: string } }>("/api/v1/operations", {
        command,
        expectedOrg: orgId,
      });
      await overview.refetch();
      if (command.action === "approve") await client.invalidateQueries({ queryKey: ["crm_tasks"] });
      setTab(
        command.action === "submit"
          ? "pending"
          : command.action === "approve"
            ? "active"
            : command.action === "followup"
              ? "investigate"
              : "history",
      );
      select(
        command.action === "followup"
          ? (active.find((c) => c.id === res.id)?.signal.key ?? "")
          : res.id,
      );
      setNotice(
        command.action === "approve" ? "已派发内部任务，可在任务列表处理。" : "记录已保存。",
      );
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "操作未完成，请刷新核对。");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto w-full max-w-7xl space-y-5 p-4 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">经营异常与复盘</h1>
          <p className={muted}>
            {data.zone} · 截至 {data.day} 零时的 7 天结算数据 · 客户风险按当前状态
          </p>
        </div>
        <Button
          variant="outline"
          disabled={busy || overview.isFetching}
          onClick={() => overview.refetch()}
        >
          重新核查
        </Button>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {data.signals.slice(0, 2).map((s, i) => (
          <section className={card} key={s.key}>
            <p className={muted}>{s.title}</p>
            <p className="my-2 text-2xl font-bold">
              {(i ? data.volume : data.deals).every((v) => v === 0)
                ? "暂无记录"
                : s.fact.split(" · ")[0]}
            </p>
            <p className={muted}>{s.fact.split(" · ").slice(1).join(" · ")}</p>
            <Trend values={i ? data.volume : data.deals} />
          </section>
        ))}
        <section className={card}>
          <p className={muted}>客户跟进风险</p>
          <p className="my-2 text-2xl font-bold">
            {data.signals.filter((s) => s.kind === "customer" && s.lead).length} 笔
          </p>
          <Link className="text-sm text-primary" href="/app/radar">
            查看风险雷达
          </Link>
        </section>
      </div>
      <details className={muted}>
        <summary className="cursor-pointer">数据范围与判定规则</summary>
        结算明细含服务，按同名合并，非退款后商品净销量。前四周每周有记录、周均至少
        5，本期有数据且较周均下降至少 20% 时提示。组织本期无记录先核对同步。客户按雷达扫描最多 500
        笔开放商机，排除跟进中的项目。历史显示最近 100 条。
      </details>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(labels) as Tab[]).map((t) => (
          <Button
            key={t}
            variant={t === tab ? "default" : "outline"}
            aria-pressed={tab === t}
            disabled={busy}
            onClick={() => {
              setTab(t);
              select("");
              setNotice("");
            }}
          >
            {labels[t]}　{counts[t]}
          </Button>
        ))}
      </div>
      <div role="status">
        {overview.isError
          ? "刷新失败，当前为上次结果。"
          : people.isError
            ? "负责人读取失败，请刷新页面。"
            : notice}
      </div>
      {focus ? (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(240px,1fr)_minmax(0,2fr)]">
          <div className="space-y-2">
            {items.map(({ id, signal }) => (
              <button
                type="button"
                key={id}
                disabled={busy}
                onClick={() => select(id)}
                aria-pressed={id === focus.id}
                className={
                  "block w-full rounded-xl border p-4 text-left " +
                  (id === focus.id ? "border-primary bg-primary/5" : "bg-card")
                }
              >
                <span className="text-xs font-semibold text-primary">{types[signal.kind]}</span>
                <span className="my-1 block font-semibold break-words">{signal.title}</span>
                <span className={muted}>{signal.fact}</span>
              </button>
            ))}
          </div>
          <Detail
            key={tab + focus.id + focus.signal.version}
            signal={focus.signal}
            row={rows.find((c) => c.id === focus.id)}
            data={data}
            members={people.data ?? []}
            busy={busy || overview.isError}
            run={run}
          />
        </div>
      ) : (
        <p className={card}>当前没有{labels[tab]}记录。</p>
      )}
    </main>
  );
}
