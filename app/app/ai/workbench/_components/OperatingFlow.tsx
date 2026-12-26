import { useId, useState } from "react";
import type { OperatingDashboardData } from "@/lib/ai/agents/operating-report";
import css from "./OperatingDashboard.module.css";

function band(x: number, y: number, endX: number, endY: number, width: number) {
  const mid = (x + endX) / 2;
  return `M${x} ${y} C${mid} ${y} ${mid} ${endY} ${endX} ${endY} v${width} C${mid} ${endY + width} ${mid} ${y + width} ${x} ${y + width}Z`;
}

export function OperatingFlow({ data: d }: { data: OperatingDashboardData }) {
  const [tasks, setTasks] = useState(() => !d.leads && Boolean(d.pending + d.working + d.done));
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const active = d.pending + d.working;
  const total = tasks ? active + d.done : d.leads;
  const other = d.leads - d.open - d.won;
  const groups = (
    tasks
      ? [
          {
            name: "未完成",
            count: active,
            color: "var(--flow-blue)",
            rows: [
              { name: "任务逾期", count: d.overdue, color: "var(--risk)" },
              { name: "其余未完成", count: active - d.overdue, color: "var(--flow-blue)" },
            ],
          },
          {
            name: "已完成",
            count: d.done,
            color: "var(--good)",
            rows: [
              { name: "验收通过", count: d.approved, color: "var(--good)" },
              { name: "验收失败", count: d.rejected, color: "var(--risk)" },
              { name: "待核验", count: d.missing, color: "var(--neutral)" },
            ],
          },
        ]
      : [
          {
            name: "跟进中",
            count: d.open,
            color: "var(--flow-blue)",
            rows: [
              { name: "跟进停滞", count: d.stale.length, color: "var(--risk)" },
              { name: "未停滞", count: d.open - d.stale.length, color: "var(--flow-blue)" },
            ],
          },
          {
            name: "已成交",
            count: d.won,
            color: "var(--good)",
            rows: [
              { name: "回款逾期", count: d.unpaid.length, color: "var(--risk)" },
              { name: "未见逾期", count: d.matched - d.unpaid.length, color: "var(--good)" },
              { name: "未匹配账单", count: d.won - d.matched, color: "var(--neutral)" },
            ],
          },
          { name: "其他状态", count: other, color: "var(--neutral)", rows: [] },
        ]
  ).filter((g) => g.count > 0);
  // Every ribbon uses the same count scale. Reserve label space separately
  // so even one record out of 500 can be read without inflating its share.
  const scale = total ? 164 / total : 0;
  const gap = 18;
  const layout = groups.map((g) => {
    const rows = g.rows
      .filter((r) => r.count > 0)
      .map((r) => ({ ...r, height: Math.max(34, r.count * scale + 10) }));
    return {
      ...g,
      rows,
      height: Math.max(
        60,
        g.count * scale,
        rows.reduce((sum, r) => sum + r.height, 0),
      ),
    };
  });
  const results = layout.flatMap((g) => g.rows);
  const height = Math.max(294, layout.reduce((sum, g) => sum + g.height + gap, 0) - gap);
  const groupGap = (height - layout.reduce((sum, g) => sum + g.height, 0)) / (layout.length + 1);
  const resultGap = (height - results.reduce((sum, r) => sum + r.height, 0)) / (results.length + 1);
  const label = tasks ? "有效任务" : "全部商机";
  const name = tasks ? "任务与验收" : "商机与回款";
  const description = layout
    .map((g) => g.name + g.count + " " + g.rows.map((r) => r.name + r.count).join("，"))
    .join("。");
  return (
    <section className={css.flow}>
      <div className={css.flowHeading}>
        <h3>业务流向</h3>
        <div role="group" aria-label="选择业务视图">
          <button type="button" aria-pressed={!tasks} onClick={() => setTasks(false)}>
            商机与回款
          </button>
          <button type="button" aria-pressed={tasks} onClick={() => setTasks(true)}>
            任务与验收
          </button>
        </div>
      </div>
      {total ? (
        <svg
          viewBox={`0 0 556 ${height + 42}`}
          role="img"
          aria-label={name + "，" + label + total + "。" + description}
        >
          <g fontSize="14" fill="var(--color-text-muted)">
            <text x="4" y="17">
              CRM 记录
            </text>
            <text x="240" y="17" textAnchor="middle">
              {tasks ? "执行状态" : "商机状态"}
            </text>
            <text x="433" y="17">
              {tasks ? "交付核查" : "跟进与回款"}
            </text>
          </g>
          <g transform="translate(0 36)">
            {layout.map((g, i) => {
              const before = layout.slice(0, i);
              const from = (height - 164) / 2 + before.reduce((sum, r) => sum + r.count * scale, 0);
              const top = before.reduce((sum, r) => sum + r.height + groupGap, groupGap);
              const center = top + g.height / 2;
              const start = center - (g.count * scale) / 2;
              const grad = id + "g" + i;
              return (
                <g key={g.name}>
                  <defs>
                    <linearGradient id={grad}>
                      <stop stopColor="var(--flow-blue)" stopOpacity=".31" />
                      <stop offset="1" stopColor={g.color} stopOpacity=".42" />
                    </linearGradient>
                  </defs>
                  <path d={band(88, from, 196, start, g.count * scale)} fill={`url(#${grad})`} />
                  <rect
                    x="196"
                    y={start}
                    width="7"
                    height={g.count * scale}
                    rx="3"
                    fill={g.color}
                  />
                  <rect
                    x="203"
                    y={start}
                    width="82"
                    height={g.count * scale}
                    fill={g.color}
                    opacity=".11"
                  />
                  <text
                    x="243"
                    y={center - 6}
                    textAnchor="middle"
                    fontSize="16"
                    fill="var(--color-text)"
                  >
                    {g.name}
                  </text>
                  <text
                    x="243"
                    y={center + 20}
                    textAnchor="middle"
                    fontSize="23"
                    fontWeight="700"
                    fill="var(--color-text)"
                  >
                    {g.count}
                  </text>
                  {g.rows.map((r, j) => {
                    const prev = g.rows.slice(0, j);
                    const y = start + prev.reduce((sum, s) => sum + s.count * scale, 0);
                    const mid =
                      results
                        .slice(0, results.indexOf(r))
                        .reduce((sum, s) => sum + s.height + resultGap, resultGap) +
                      r.height / 2;
                    const end = mid - (r.count * scale) / 2;
                    const key = grad + "r" + j;
                    return (
                      <g key={r.name}>
                        <defs>
                          <linearGradient id={key}>
                            <stop stopColor={g.color} stopOpacity=".4" />
                            <stop offset="1" stopColor={r.color} stopOpacity=".34" />
                          </linearGradient>
                        </defs>
                        <path d={band(285, y, 415, end, r.count * scale)} fill={`url(#${key})`} />
                        <rect
                          x="415"
                          y={end}
                          width="7"
                          height={r.count * scale}
                          rx="3"
                          fill={r.color}
                        />
                        <text x="433" y={mid + 6} fontSize="16" fill="var(--color-text)">
                          {r.name}
                        </text>
                        <text
                          x="554"
                          y={mid + 7}
                          textAnchor="end"
                          fontSize="20"
                          fontWeight="700"
                          fill="var(--color-text)"
                        >
                          {r.count}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
            <rect
              x="79"
              y={(height - 164) / 2}
              width="9"
              height="164"
              rx="4"
              fill="var(--flow-blue)"
            />
            <text
              x="36"
              y={height / 2 - 9}
              textAnchor="middle"
              fontSize="16"
              fill="var(--color-text)"
            >
              {label}
            </text>
            <text
              x="36"
              y={height / 2 + 24}
              textAnchor="middle"
              fontSize="30"
              fontWeight="700"
              fill="var(--color-text)"
            >
              {total}
            </text>
          </g>
        </svg>
      ) : (
        <p>当前范围内暂无{tasks ? "有效任务" : "商机"}</p>
      )}
      {total > 0 && (
        <div className={css.compactFlow}>
          <strong>
            {label} · {total}
          </strong>
          {layout.map((g) => (
            <div key={g.name}>
              <b>
                {g.name} {g.count}
              </b>
              <div>
                {g.rows.map((r) => (
                  <div key={r.name}>
                    <span>{r.name}</span>
                    <b>{r.count}</b>
                    <i style={{ width: (r.count / g.count) * 100 + "%", background: r.color }} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <small>
        {tasks
          ? "仅核验已完成任务，缺少验收凭证的列为待核验。"
          : `超过 ${d.days} 天无活动视为停滞。仅核对已匹配账单的逾期情况。`}
      </small>
    </section>
  );
}
