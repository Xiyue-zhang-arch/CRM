"use client";

import { copyToClipboard } from "@/lib/clipboard";

import { PALETTES } from "../lib/tokens";
import type { ColorScale, PaletteId } from "../lib/tokens";
import { useVariant } from "../lib/variant-context";

const STOPS: Array<keyof ColorScale> = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

function Swatches({ scale, onDarkAfter = 600 }: { scale: ColorScale; onDarkAfter?: number }) {
  return (
    <div className="ds-swatch-grid">
      {STOPS.map((stop) => {
        const hex = scale[stop];
        const onDark = Number(stop) >= onDarkAfter;
        return (
          <button
            key={String(stop)}
            type="button"
            className="ds-swatch"
            data-on-dark={onDark}
            style={{ background: hex }}
            onClick={() => void copyToClipboard(hex)}
            title={`${stop} · ${hex} (clique para copiar)`}
          >
            <span>{stop}</span>
          </button>
        );
      })}
    </div>
  );
}

export function SectionPalettes() {
  const v = useVariant();

  return (
    <div className="ds-section">
      <h2 className="ds-display">配色</h2>
      <p className="ds-lede">
        五组低饱和配色。每组提供 11 级强调色与 11 级中性色，浅色与深色模式 <em>分别设计</em>，独立调色。
      </p>

      {Object.values(PALETTES).map((p) => {
        const active = v.palette === p.id;
        return (
          <div key={p.id} style={{ marginBottom: 36 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <h3 style={{ margin: 0 }}>
                  {p.name}
                  {active && <span className="ds-badge ds-badge--accent" style={{ marginLeft: 10 }}>活跃</span>}
                </h3>
                <p style={{ fontSize: 13, color: "var(--ds-text-muted)", marginTop: 4 }}>{p.description}</p>
              </div>
              <button
                className="ds-btn ds-btn--secondary"
                onClick={() => v.setPalette(p.id as PaletteId)}
                disabled={active}
              >
                应用配色
              </button>
            </div>

            <div className="ds-card">
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div>
                  <div className="ds-key" style={{ marginBottom: 6 }}>强调色</div>
                  <Swatches scale={p.accent} />
                </div>
                <div>
                  <div className="ds-key" style={{ marginBottom: 6 }}>中性色 · 浅色</div>
                  <Swatches scale={p.neutralLight} />
                </div>
                <div>
                  <div className="ds-key" style={{ marginBottom: 6 }}>中性色 · 深色</div>
                  <Swatches scale={p.neutralDark} />
                </div>
                <div>
                  <div className="ds-key" style={{ marginBottom: 6 }}>状态色 · 浅色和深色</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 6 }}>
                    {(["success", "warning", "error", "info"] as const).map((s) => (
                      <div key={`l-${s}`} style={{ background: p.states.light[s], color: "#fff", padding: "8px 10px", borderRadius: 6, fontSize: 11, fontFamily: "var(--ds-font-mono)" }}>
                        L · {s}
                      </div>
                    ))}
                    {(["success", "warning", "error", "info"] as const).map((s) => (
                      <div key={`d-${s}`} style={{ background: p.states.dark[s], color: "#0a0908", padding: "8px 10px", borderRadius: 6, fontSize: 11, fontFamily: "var(--ds-font-mono)" }}>
                        D · {s}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="ds-light-dark">
                  <div className="ds-preview-light" style={{ background: p.surfaces.light.bg, color: p.surfaces.light.text, border: `1px solid ${p.surfaces.light.border}` }}>
                    <div className="ds-preview-label">浅色预览</div>
                    <div style={{ background: p.surfaces.light.surface, border: `1px solid ${p.surfaces.light.border}`, borderRadius: 8, padding: 14 }}>
                      <div style={{ fontFamily: "var(--ds-font-display)", fontWeight: 600, marginBottom: 4 }}>订单 #12443</div>
                      <div style={{ fontSize: 12, color: p.surfaces.light.textMuted }}>14:32 已发送 · 客户已回复</div>
                      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                        <button style={{ background: p.accent[600], color: "#fff", border: "none", padding: "6px 12px", borderRadius: 4, fontSize: 12, cursor: "pointer" }}>回复</button>
                        <button style={{ background: "transparent", color: p.accent[600], border: `1px solid ${p.surfaces.light.border}`, padding: "6px 12px", borderRadius: 4, fontSize: 12, cursor: "pointer" }}>归档</button>
                      </div>
                    </div>
                  </div>
                  <div className="ds-preview-dark" style={{ background: p.surfaces.dark.bg, color: p.surfaces.dark.text, border: `1px solid ${p.surfaces.dark.border}` }}>
                    <div className="ds-preview-label">深色预览</div>
                    <div style={{ background: p.surfaces.dark.surface, border: `1px solid ${p.surfaces.dark.border}`, borderRadius: 8, padding: 14 }}>
                      <div style={{ fontFamily: "var(--ds-font-display)", fontWeight: 600, marginBottom: 4 }}>订单 #12443</div>
                      <div style={{ fontSize: 12, color: p.surfaces.dark.textMuted }}>14:32 已发送 · 客户已回复</div>
                      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                        <button style={{ background: p.accent[400], color: "#0a0908", border: "none", padding: "6px 12px", borderRadius: 4, fontSize: 12, cursor: "pointer" }}>回复</button>
                        <button style={{ background: "transparent", color: p.accent[400], border: `1px solid ${p.surfaces.dark.border}`, padding: "6px 12px", borderRadius: 4, fontSize: 12, cursor: "pointer" }}>归档</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
