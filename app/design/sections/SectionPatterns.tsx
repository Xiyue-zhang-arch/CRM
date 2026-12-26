"use client";

const inboxList = [
  { name: "李梅",  preview: "确认地址？", ts: "14h32", initial: "MS", active: true },
  { name: "吴涛", preview: "已附凭证",     ts: "14h28", initial: "JP" },
  { name: "陈欣",  preview: "可以换尺码吗？",       ts: "13h51", initial: "AB" },
  { name: "王磊",  preview: "商品已送达…",       ts: "12h17", initial: "CL" },
];

export function SectionPatterns() {
  return (
    <div className="ds-section">
      <h2 className="ds-display">组合布局</h2>
      <p className="ds-lede">
        查看常用业务页面的布局。
      </p>

      {/* Inbox 3 colunas */}
      <h3>三栏收件箱</h3>
      <div
        className="ds-card"
        style={{
          padding: 0,
          overflow: "hidden",
          display: "grid",
          gridTemplateColumns: "260px 1fr 320px",
          height: 420,
        }}
      >
        <div style={{ borderRight: "1px solid var(--ds-border)", padding: 12, display: "flex", flexDirection: "column", gap: 6 }}>
          <input className="ds-input" placeholder="搜索…" />
          {inboxList.map((c) => (
            <div
              key={c.name}
              className="ds-list-item"
              style={{
                background: c.active ? "var(--ds-accent-soft)" : undefined,
                borderColor: c.active ? "var(--ds-accent)" : undefined,
              }}
            >
              <div className="ds-avatar ds-avatar--sm">{c.initial}</div>
              <div className="body">
                <div className="title" style={{ fontSize: 12.5 }}>{c.name}</div>
                <div className="preview" style={{ fontSize: 11.5 }}>{c.preview}</div>
              </div>
              <div className="meta"><span className="ts">{c.ts}</span></div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "12px 18px", borderBottom: "1px solid var(--ds-border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>李梅</div>
              <div style={{ fontSize: 12, color: "var(--ds-text-muted)" }}>+55 11 9 9943-1102 · 订单 #12443</div>
            </div>
            <span className="ds-badge ds-badge--success">处理中</span>
          </div>
          <div style={{ flex: 1, padding: 18, display: "flex", flexDirection: "column", gap: 8, overflow: "auto" }}>
            <div className="ds-bubble in">你好，请确认收货地址。</div>
            <div className="ds-bubble out">海棠路 144 号</div>
            <div className="ds-bubble in">好的。</div>
          </div>
          <div style={{ padding: 12, borderTop: "1px solid var(--ds-border)", display: "flex", gap: 8 }}>
            <input className="ds-input" placeholder="请输入…" style={{ flex: 1 }} />
            <button className="ds-btn ds-btn--primary">发送</button>
          </div>
        </div>

        <div style={{ borderLeft: "1px solid var(--ds-border)", padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <div className="ds-avatar ds-avatar--lg">MS<span className="ds-avatar-status" /></div>
            <div style={{ fontWeight: 600 }}>李梅</div>
            <div style={{ fontSize: 12, color: "var(--ds-text-muted)" }}>成为客户的时间为 2024 年 3 月</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span className="ds-key">LTV</span><span className="ds-display" style={{ fontSize: 22, fontWeight: 600 }}>R$ 4.882,40</span>
            <span className="ds-key">订单</span><span style={{ fontSize: 14 }}>12 笔，近 90 天 3 笔</span>
          </div>
        </div>
      </div>

      {/* Kanban */}
      <h3>销售漏斗看板</h3>
      <div className="ds-kanban">
        {[
          { title: "待付款", n: 3 },
          { title: "已付款", n: 4 },
          { title: "备货中", n: 2 },
          { title: "已发货", n: 5 },
        ].map((col) => (
          <div className="ds-kanban-col" key={col.title}>
            <header><span>{col.title}</span><span>{col.n}</span></header>
            {Array.from({ length: 2 }).map((_, i) => (
              <div className="ds-kanban-card" key={i}>
                <div className="row">
                  <span className="title">订单 #{(12440 + i + col.n).toString()}</span>
                  <span className="value">R$ {(150 + i * 88).toFixed(2).replace(".", ",")}</span>
                </div>
                <div style={{ fontSize: 12, color: "var(--ds-text-muted)" }}>客户 {i + 1} · pix</div>
                <div className="row">
                  <span className="ds-badge ds-badge--neutral">2 件商品</span>
                  <span className="ds-avatar ds-avatar--sm">RM</span>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Settings page */}
      <h3>设置页布局</h3>
      <div className="ds-card" style={{ padding: 0, display: "grid", gridTemplateColumns: "200px 1fr" }}>
        <nav style={{ borderRight: "1px solid var(--ds-border)", padding: 16, display: "flex", flexDirection: "column", gap: 2 }}>
          {["账户", "团队", "渠道", "WhatsApp", "账单", "API 与 Webhook"].map((n, i) => (
            <button key={n} className="ds-nav-link" data-active={i === 2}>{n}</button>
          ))}
        </nav>
        <div style={{ padding: 24 }}>
          <h3 style={{ marginTop: 0 }}>已连接渠道</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 14, border: "1px solid var(--ds-border)", borderRadius: 8 }}>
              <div>
                <div style={{ fontWeight: 500 }}>WhatsApp Business · Maud 商店</div>
                <div style={{ fontSize: 12, color: "var(--ds-text-muted)" }}>已连接 4 个月</div>
              </div>
              <span className="ds-badge ds-badge--success">启用</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 14, border: "1px solid var(--ds-border)", borderRadius: 8 }}>
              <div>
                <div style={{ fontWeight: 500 }}>Instagram Direct</div>
                <div style={{ fontSize: 12, color: "var(--ds-text-muted)" }}>令牌已过期，请重新连接</div>
              </div>
              <button className="ds-btn ds-btn--secondary">重新连接</button>
            </div>
          </div>
        </div>
      </div>

      {/* Loading + Error states */}
      <h3>加载和错误状态</h3>
      <div className="ds-grid-2">
        <div className="ds-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="ds-skel" style={{ width: "50%", height: 16 }} />
          <div className="ds-skel" style={{ width: "90%", height: 12 }} />
          <div className="ds-skel" style={{ width: "75%", height: 12 }} />
          <div className="ds-skel" style={{ width: "40%", height: 12 }} />
        </div>
        <div className="ds-card" style={{ borderColor: "var(--ds-error)" }}>
          <div className="ds-key" style={{ color: "var(--ds-error)" }}>错误 · 503</div>
          <div className="ds-display" style={{ fontSize: 18, fontWeight: 600, marginTop: 6 }}>WhatsApp 暂时不可用</div>
          <p style={{ fontSize: 13, color: "var(--ds-text-muted)", marginTop: 8, lineHeight: 1.5 }}>
            目前无法连接 WAHA，将在 30 秒后重试。
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button className="ds-btn ds-btn--secondary">立即重试</button>
            <button className="ds-btn ds-btn--ghost">查看状态</button>
          </div>
        </div>
      </div>
    </div>
  );
}
