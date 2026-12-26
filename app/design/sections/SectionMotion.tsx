"use client";

import { useState, useEffect } from "react";
import { MOTION } from "../lib/tokens";

export function SectionMotion() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [staggerKey, setStaggerKey] = useState(0);
  const [pageKey, setPageKey] = useState(0);
  const [drag, setDrag] = useState(false);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(false), 2400);
      return () => clearTimeout(t);
    }
  }, [toast]);

  return (
    <div className="ds-section">
      <h2 className="ds-display">动效</h2>
      <p className="ds-lede">
        动效帮助区分界面状态。四种时长（
        <span className="ds-mono">120 / 200 / 320 / 420ms</span>）分别采用不同的缓动曲线。
      </p>

      <div className="ds-card" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 18 }}>
        {Object.entries(MOTION).map(([k, m]) => (
          <div key={k}>
            <div className="ds-key">motion-{k}</div>
            <div className="ds-val">{m.duration}</div>
            <div style={{ fontSize: 10, color: "var(--ds-text-muted)" }}>{m.easing}</div>
          </div>
        ))}
      </div>

      <h3>页面切换</h3>
      <div className="ds-card">
        <button className="ds-btn ds-btn--secondary" onClick={() => setPageKey((k) => k + 1)}>切换页面</button>
        <div
          key={pageKey}
          style={{
            marginTop: 14,
            padding: 24,
            background: "var(--ds-surface-elevated)",
            borderRadius: 8,
            animation: "ds-page-in 320ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          <div className="ds-display" style={{ fontSize: 20, fontWeight: 600 }}>页面 {pageKey + 1}</div>
          <p style={{ fontSize: 13, color: "var(--ds-text-muted)", marginTop: 6 }}>
            淡入并向上移动 6 像素，持续 320 毫秒。
          </p>
        </div>
        <style jsx>{`
          @keyframes ds-page-in {
            from { opacity: 0; transform: translateY(6px); }
            to   { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </div>

      <h3>弹窗进入与退出</h3>
      <div className="ds-card">
        <button className="ds-btn ds-btn--primary" onClick={() => setModal(true)}>打开</button>
        {modal && (
          <div className="ds-modal-backdrop" onClick={() => setModal(false)}>
            <div className="ds-modal" onClick={(e) => e.stopPropagation()}>
              <div className="ds-display" style={{ fontSize: 18, fontWeight: 600 }}>确认发送？</div>
              <p style={{ fontSize: 13, color: "var(--ds-text-muted)", margin: "8px 0 16px" }}>
                遮罩淡入 200 毫秒，弹窗上移并放大，持续 320 毫秒。
              </p>
              <button className="ds-btn ds-btn--primary" onClick={() => setModal(false)}>关闭</button>
            </div>
          </div>
        )}
      </div>

      <h3>通知滑入</h3>
      <div className="ds-card">
        <button className="ds-btn ds-btn--secondary" onClick={() => setToast(true)}>显示通知</button>
        {toast && (
          <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 60 }}>
            <div className="ds-toast">
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--ds-info)", marginTop: 6 }} />
              <div>
                <div style={{ fontWeight: 500, fontSize: 13.5 }}>订单已标记为已付款</div>
                <div style={{ fontSize: 12, color: "var(--ds-text-muted)" }}>#12443 · 已同步</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <h3>悬停状态</h3>
      <div className="ds-grid-3">
        <div className="ds-card ds-card--interactive">
          <div className="ds-key">卡片悬停</div>
          <p style={{ fontSize: 12, color: "var(--ds-text-muted)", marginTop: 6 }}>边框与位移</p>
        </div>
        <div className="ds-card">
          <div className="ds-key">按钮悬停</div>
          <button className="ds-btn ds-btn--primary" style={{ marginTop: 8 }}>试试悬停</button>
        </div>
        <div className="ds-card">
          <div className="ds-key">列表项悬停</div>
          <div className="ds-list-item" style={{ marginTop: 8 }}>
            <div className="ds-avatar ds-avatar--sm">MS</div>
            <div className="body"><div className="title">李梅</div><div className="preview">悬停突出显示</div></div>
            <div className="meta"><span className="ts">14h32</span></div>
          </div>
        </div>
      </div>

      <h3>拖放预览</h3>
      <div className="ds-card">
        <button className="ds-btn ds-btn--secondary" onClick={() => setDrag((d) => !d)}>
          {drag ? "松开" : "开始拖动"}
        </button>
        <div
          className="ds-kanban-card"
          style={{
            marginTop: 12,
            transform: drag ? "rotate(-1.5deg) translateY(-3px) scale(1.02)" : "rotate(0) translateY(0) scale(1)",
            boxShadow: drag ? "0 12px 32px -6px rgba(20,18,14,0.18)" : "none",
            transition: "transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 200ms",
            cursor: drag ? "grabbing" : "grab",
            maxWidth: 280,
          }}
        >
          <div className="row">
            <span className="title">订单 #12443</span>
            <span className="value">R$ 1.234,56</span>
          </div>
          <div style={{ fontSize: 12, color: "var(--ds-text-muted)" }}>李梅 · Pix</div>
        </div>
      </div>

      <h3>骨架屏渐变</h3>
      <div className="ds-card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div className="ds-skel" style={{ width: "60%", height: 14 }} />
        <div className="ds-skel" style={{ width: "85%", height: 12 }} />
        <div className="ds-skel" style={{ width: "40%", height: 12 }} />
      </div>

      <h3>依次显示</h3>
      <div className="ds-card">
        <button className="ds-btn ds-btn--secondary" onClick={() => setStaggerKey((k) => k + 1)}>重播</button>
        <div className="ds-stagger" key={staggerKey} style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
          {["李梅", "吴涛", "陈欣", "王磊", "张婷"].map((n) => (
            <div key={n} className="ds-list-item">
              <div className="ds-avatar ds-avatar--sm">{n.split(" ").map((p) => p[0]).join("")}</div>
              <div className="body">
                <div className="title">{n}</div>
                <div className="preview">消息内容</div>
              </div>
              <div className="meta"><span className="ts">14h32</span></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
