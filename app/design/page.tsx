"use client";

import { useState } from "react";
import { Switcher } from "./components/Switcher";
import { SectionTokens } from "./sections/SectionTokens";
import { SectionPalettes } from "./sections/SectionPalettes";
import { SectionTypography } from "./sections/SectionTypography";
import { SectionDensity } from "./sections/SectionDensity";
import { SectionComponents } from "./sections/SectionComponents";
import { SectionPatterns } from "./sections/SectionPatterns";
import { SectionMotion } from "./sections/SectionMotion";
import { SectionIcons } from "./sections/SectionIcons";
import { useVariant } from "./lib/variant-context";
import { PALETTES, TYPOS, DENSITIES } from "./lib/tokens";

type SectionId =
  | "tokens" | "paletas" | "tipografia" | "densidade"
  | "componentes" | "padroes" | "motion" | "icones";

const NAV: Array<{ id: SectionId; label: string }> = [
  { id: "tokens",      label: "样式变量" },
  { id: "paletas",     label: "配色" },
  { id: "tipografia",  label: "字体" },
  { id: "densidade",   label: "密度" },
  { id: "componentes", label: "组件" },
  { id: "padroes",     label: "组合布局" },
  { id: "motion",      label: "动效" },
  { id: "icones",      label: "图标" },
];

export default function DesignShowcasePage() {
  const [active, setActive] = useState<SectionId>("tokens");
  const v = useVariant();

  const content = (() => {
    switch (active) {
      case "tokens":      return <SectionTokens />;
      case "paletas":     return <SectionPalettes />;
      case "tipografia":  return <SectionTypography />;
      case "densidade":   return <SectionDensity />;
      case "componentes": return <SectionComponents />;
      case "padroes":     return <SectionPatterns />;
      case "motion":      return <SectionMotion />;
      case "icones":      return <SectionIcons />;
    }
  })();

  return (
    <div className="ds-shell">
      <aside className="ds-sidebar">
        <h1>Pi Native CRM</h1>
        <div className="ds-sub">设计系统 · v0.1</div>

        <div className="ds-nav-section">基础样式</div>
        {NAV.slice(0, 4).map((n) => (
          <button
            key={n.id}
            className="ds-nav-link"
            data-active={active === n.id}
            onClick={() => setActive(n.id)}
          >
            {n.label}
          </button>
        ))}

        <div className="ds-nav-section">组件</div>
        {NAV.slice(4, 6).map((n) => (
          <button
            key={n.id}
            className="ds-nav-link"
            data-active={active === n.id}
            onClick={() => setActive(n.id)}
          >
            {n.label}
          </button>
        ))}

        <div className="ds-nav-section">视觉体验</div>
        {NAV.slice(6).map((n) => (
          <button
            key={n.id}
            className="ds-nav-link"
            data-active={active === n.id}
            onClick={() => setActive(n.id)}
          >
            {n.label}
          </button>
        ))}

        <div style={{ marginTop: 32, padding: 12, border: "1px solid var(--ds-border)", borderRadius: 8, fontSize: 11, color: "var(--ds-text-muted)", lineHeight: 1.55 }}>
          <div style={{ color: "var(--ds-accent)", fontFamily: "var(--ds-font-mono)", marginBottom: 6 }}>已选</div>
          <div>配色 · <span style={{ color: "var(--ds-text)" }}>{PALETTES[v.palette].name}</span></div>
          <div>字体 · <span style={{ color: "var(--ds-text)" }}>{TYPOS[v.typo].name}</span></div>
          <div>密度 · <span style={{ color: "var(--ds-text)" }}>{DENSITIES[v.density].label}</span></div>
          <div>主题 · <span style={{ color: "var(--ds-text)" }}>{v.theme}</span></div>
        </div>
      </aside>

      <main className="ds-canvas">
        <div className="ds-topbar">
          <div className="ds-topbar-title">
            设计系统预览
            <small>通过侧栏浏览，使用右上角切换样式</small>
          </div>
          <Switcher />
        </div>

        <div className="ds-scroll">
          <div className="ds-banner">
            <h1>设计系统预览</h1>
            <p>
              从侧边栏选择组件，在右上角切换
              <strong> 配色、字体、密度</strong> 。浏览器会保存你的选项。当前组合为 <em>配色、字体和密度</em>.
            </p>
          </div>
          {content}
        </div>
      </main>
    </div>
  );
}
