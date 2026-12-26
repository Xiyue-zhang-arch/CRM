"use client";

import { TYPOS } from "../lib/tokens";
import type { TypoId } from "../lib/tokens";
import { useVariant } from "../lib/variant-context";

const TYPO_FONTS: Record<TypoId, { display: string; body: string }> = {
  "bricolage-jakarta": {
    display: "var(--font-bricolage)",
    body: "var(--font-jakarta)",
  },
  "fraunces-manrope": {
    display: "var(--font-fraunces)",
    body: "var(--font-manrope)",
  },
  atkinson: {
    display: "var(--font-atkinson)",
    body: "var(--font-atkinson)",
  },
  "source-plex": {
    display: "var(--font-source-serif)",
    body: "var(--font-plex-sans)",
  },
};

const SAMPLE_PROSE =
  "订单 #12443 已于 14:32 发货。客户通过 WhatsApp 确认了收货地址，智能体建议跟进付款凭证。";

function PairBlock({ id }: { id: TypoId }) {
  const v = useVariant();
  const fonts = TYPO_FONTS[id];
  const meta = TYPOS[id];
  const active = v.typo === id;

  return (
    <div style={{ marginBottom: 36 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div>
          <h3 style={{ margin: 0 }}>
            {meta.name}
            {active && <span className="ds-badge ds-badge--accent" style={{ marginLeft: 10 }}>活跃</span>}
          </h3>
          <p style={{ fontSize: 13, color: "var(--ds-text-muted)", marginTop: 4 }}>
            {meta.description} · 字号 {meta.scale}
          </p>
        </div>
        <button
          className="ds-btn ds-btn--secondary"
          onClick={() => v.setTypo(id)}
          disabled={active}
        >
          应用字体组合
        </button>
      </div>

      <div className="ds-pair-preview" style={{ fontFamily: fonts.body }}>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 56, lineHeight: 1.05, letterSpacing: "-0.03em" }}>
          让每次服务更从容
        </div>
        <div style={{ fontFamily: fonts.display, fontWeight: 600, fontSize: 36, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
          二级标题 · 今日收件箱
        </div>
        <div style={{ fontFamily: fonts.display, fontWeight: 600, fontSize: 24 }}>三级标题 · 待处理订单</div>
        <div style={{ fontFamily: fonts.display, fontWeight: 500, fontSize: 18 }}>四级标题 · 会话 #482</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 6 }}>
          <div>
            <div className="ds-key" style={{ marginBottom: 4 }}>正文 · 常规</div>
            <p style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 1.55 }}>{SAMPLE_PROSE}</p>
          </div>
          <div>
            <div className="ds-key" style={{ marginBottom: 4 }}>正文 · 斜体与粗体</div>
            <p style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 1.55 }}>
              <strong>李梅</strong> 已回复 <em>“我已付款”</em> 于 14:32，正在等待确认。
            </p>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <div className="ds-key" style={{ marginBottom: 4 }}>等宽数字</div>
            <div style={{ fontFamily: fonts.body, fontVariantNumeric: "tabular-nums lining-nums", fontSize: 15 }}>
              <div>R$ 1.234,56</div>
              <div>R$ 9.998,01</div>
              <div>R$&nbsp;&nbsp;&nbsp;&nbsp;42,00</div>
            </div>
          </div>
          <div>
            <div className="ds-key" style={{ marginBottom: 4 }}>比例数字</div>
            <div style={{ fontFamily: fonts.body, fontVariantNumeric: "proportional-nums", fontSize: 15 }}>
              <div>今日 1,234 个会话</div>
              <div>服务达标率 98%</div>
              <div>14h32 · 16h05 · 18h11</div>
            </div>
          </div>
        </div>

        <div className="ds-key">字重对比</div>
        <div style={{ display: "flex", gap: 18, alignItems: "baseline", flexWrap: "wrap", fontFamily: fonts.display }}>
          <span style={{ fontWeight: 300, fontSize: 28 }}>细体 300</span>
          <span style={{ fontWeight: 400, fontSize: 28 }}>常规 400</span>
          <span style={{ fontWeight: 500, fontSize: 28 }}>中等 500</span>
          <span style={{ fontWeight: 700, fontSize: 28 }}>粗体 700</span>
          <span style={{ fontWeight: 800, fontSize: 28 }}>特粗 800</span>
        </div>

        <div style={{ fontSize: 13, color: "var(--ds-text-muted)", fontFamily: fonts.body }}>
          小字与时间
        </div>
        <div style={{ fontSize: 11, color: "var(--ds-text-muted)", fontFamily: fonts.body, textTransform: "uppercase", letterSpacing: "0.08em" }}>
          说明与状态
        </div>
      </div>
    </div>
  );
}

export function SectionTypography() {
  return (
    <div className="ds-section">
      <h2 className="ds-display">字体</h2>
      <p className="ds-lede">
        四组字体组合，重点检查长时间阅读的舒适度、等宽数字、字重和斜体。
      </p>

      <PairBlock id="bricolage-jakarta" />
      <PairBlock id="fraunces-manrope" />
      <PairBlock id="atkinson" />
      <PairBlock id="source-plex" />
    </div>
  );
}
