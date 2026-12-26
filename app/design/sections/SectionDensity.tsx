"use client";

import { DENSITIES } from "../lib/tokens";
import type { DensityId } from "../lib/tokens";
import { useVariant } from "../lib/variant-context";

const MOCK = [
  { name: "李梅",   preview: "确认收货地址", ts: "14h32", initial: "MS", badge: "novo" },
  { name: "吴涛",  preview: "已付款，附上凭证",        ts: "14h28", initial: "JP", badge: null },
  { name: "陈欣",   preview: "能换个尺码吗？",                ts: "13h51", initial: "AB", badge: null },
  { name: "王磊",   preview: "收到的商品破损了",          ts: "12h17", initial: "CL", badge: "urg" },
  { name: "张婷", preview: "感谢你的帮助",          ts: "11h44", initial: "FR", badge: null },
];

function DensityList({ id }: { id: DensityId }) {
  const d = DENSITIES[id];
  return (
    <div
      className="ds-list"
      style={{
        // Override CSS vars locally so each panel shows its own density.
        ["--density-row-h" as string]: d.rowH,
        ["--density-gap" as string]: d.gap,
        ["--density-pad-x" as string]: d.padX,
        ["--density-pad-y" as string]: d.padY,
      } as React.CSSProperties}
    >
      {MOCK.map((m) => (
        <div className="ds-list-item" key={m.name}>
          <div className="ds-avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
            {m.initial}
            <span className="ds-avatar-status" />
          </div>
          <div className="body">
            <div className="title">{m.name}</div>
            <div className="preview">{m.preview}</div>
          </div>
          <div className="meta">
            <span className="ts">{m.ts}</span>
            {m.badge && (
              <span className={`ds-badge ${m.badge === "urg" ? "ds-badge--error" : "ds-badge--accent"}`}>
                {m.badge}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function SectionDensity() {
  const v = useVariant();
  return (
    <div className="ds-section">
      <h2 className="ds-display">密度</h2>
      <p className="ds-lede">
        三种信息密度可调节会话列表的行高与间距，方便客服在长时间工作时减少滚动。
      </p>

      {(Object.keys(DENSITIES) as DensityId[]).map((id) => {
        const d = DENSITIES[id];
        const active = v.density === id;
        return (
          <div key={id} style={{ marginBottom: 32 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div>
                <h3 style={{ margin: 0 }}>
                  {d.label}
                  {active && <span className="ds-badge ds-badge--accent" style={{ marginLeft: 10 }}>活跃</span>}
                </h3>
                <p style={{ fontSize: 12.5, color: "var(--ds-text-muted)", marginTop: 4 }}>
                  行高 <span className="ds-mono">{d.rowH}</span> · 间距 <span className="ds-mono">{d.gap}</span>
                  {" · "}内边距 <span className="ds-mono">{d.padY} {d.padX}</span>
                </p>
              </div>
              <button className="ds-btn ds-btn--secondary" onClick={() => v.setDensity(id)} disabled={active}>
                应用
              </button>
            </div>
            <DensityList id={id} />
          </div>
        );
      })}
    </div>
  );
}
