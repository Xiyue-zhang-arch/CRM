"use client";

import { useState } from "react";

function Stack({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div className="ds-key" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontSize: 10 }}>{label}</div>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>{children}</div>
    </div>
  );
}

export function SectionComponents() {
  const [showModal, setShowModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [tab, setTab] = useState("inbox");
  const [loading, setLoading] = useState(false);

  return (
    <div className="ds-section">
      <h2 className="ds-display">组件</h2>
      <p className="ds-lede">
        查看默认、悬停、聚焦、激活、禁用、加载和错误状态。组件随配色、字体和密度实时变化。
      </p>

      {/* Buttons */}
      <h3>按钮</h3>
      <div className="ds-card" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <Stack label="样式">
          <button className="ds-btn ds-btn--primary">确认发送</button>
          <button className="ds-btn ds-btn--secondary">取消</button>
          <button className="ds-btn ds-btn--ghost">推迟</button>
          <button className="ds-btn ds-btn--destructive">删除会话</button>
          <button className="ds-btn ds-btn--link">查看详情</button>
        </Stack>
        <Stack label="状态">
          <button className="ds-btn ds-btn--primary">默认</button>
          <button className="ds-btn ds-btn--primary" disabled>已禁用</button>
          <button
            className="ds-btn ds-btn--primary"
            onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1400); }}
            disabled={loading}
          >
            {loading ? <span className="ds-spinner" /> : null}
            {loading ? "发送中…" : "加载中"}
          </button>
        </Stack>
      </div>

      {/* Inputs */}
      <h3>输入框</h3>
      <div className="ds-card" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div>
          <label className="ds-label">客户邮箱</label>
          <input className="ds-input" placeholder="li@example.com" />
        </div>
        <div>
          <label className="ds-label">姓名</label>
          <input className="ds-input" defaultValue="李梅" />
        </div>
        <div>
          <label className="ds-label">搜索会话</label>
          <div style={{ position: "relative" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--ds-text-muted)" }}>
              <circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input className="ds-input" placeholder="订单、客户、电话…" style={{ paddingLeft: 32 }} />
          </div>
        </div>
        <div>
          <label className="ds-label">CPF（格式错误）</label>
          <input className="ds-input" defaultValue="000.000.000-00" aria-invalid="true" />
          <span style={{ color: "var(--ds-error)", fontSize: 11.5, marginTop: 4, display: "block" }}>CPF 无效，请检查号码</span>
        </div>
        <div>
          <label className="ds-label">已禁用</label>
          <input className="ds-input" defaultValue="bloqueado" disabled />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label className="ds-label">回复</label>
          <textarea className="ds-input" rows={4} placeholder="输入回复内容…" style={{ height: "auto", padding: 12, resize: "vertical" }} />
        </div>
      </div>

      {/* Badges */}
      <h3>状态标签</h3>
      <div className="ds-card ds-row">
        <span className="ds-badge ds-badge--neutral"><span className="dot" style={{ background: "var(--ds-text-muted)" }} />待处理</span>
        <span className="ds-badge ds-badge--info"><span className="dot" style={{ background: "var(--ds-info)" }} />待跟进</span>
        <span className="ds-badge ds-badge--success"><span className="dot" style={{ background: "var(--ds-success)" }} />已解决</span>
        <span className="ds-badge ds-badge--accent"><span className="dot" style={{ background: "var(--ds-accent)" }} />赢单</span>
        <span className="ds-badge ds-badge--error"><span className="dot" style={{ background: "var(--ds-error)" }} />输单</span>
        <span className="ds-badge ds-badge--warning"><span className="dot" style={{ background: "var(--ds-warning)" }} />SLA</span>
      </div>

      {/* Avatars */}
      <h3>头像</h3>
      <div className="ds-card ds-row">
        <span className="ds-avatar ds-avatar--sm">RM</span>
        <span className="ds-avatar">MS<span className="ds-avatar-status" /></span>
        <span className="ds-avatar ds-avatar--lg">JP</span>
        <div className="ds-avatar-group">
          <span className="ds-avatar">MS</span>
          <span className="ds-avatar" style={{ background: "color-mix(in srgb, var(--ds-info) 18%, transparent)", color: "var(--ds-info)" }}>JP</span>
          <span className="ds-avatar" style={{ background: "color-mix(in srgb, var(--ds-warning) 18%, transparent)", color: "var(--ds-warning)" }}>+3</span>
        </div>
      </div>

      {/* Cards */}
      <h3>卡片</h3>
      <div className="ds-grid-3">
        <div className="ds-card">
          <div className="ds-key">今日收入</div>
          <div className="ds-display" style={{ fontSize: 28, fontWeight: 600, marginTop: 6 }}>R$ 12.443,00</div>
          <div style={{ fontSize: 12, color: "var(--ds-success)", marginTop: 4 }}>比昨天增长 8.4%</div>
        </div>
        <div className="ds-card ds-card--interactive">
          <div className="ds-key">待处理会话</div>
          <div className="ds-display" style={{ fontSize: 28, fontWeight: 600, marginTop: 6 }}>27</div>
          <div style={{ fontSize: 12, color: "var(--ds-text-muted)", marginTop: 4 }}>悬停展开</div>
        </div>
        <div className="ds-card">
          <div className="ds-key">SLA</div>
          <div className="ds-display" style={{ fontSize: 28, fontWeight: 600, marginTop: 6 }}>97.2%</div>
          <div style={{ fontSize: 12, color: "var(--ds-warning)", marginTop: 4 }}>3 个会话即将超时</div>
        </div>
      </div>

      {/* ConversationItem + KanbanCard */}
      <h3>会话与看板卡片</h3>
      <div className="ds-grid-2">
        <div>
          <div className="ds-key" style={{ marginBottom: 8 }}>会话列表项</div>
          <div className="ds-list">
            <div className="ds-list-item">
              <div className="ds-avatar">MS<span className="ds-avatar-status" /></div>
              <div className="body">
                <div className="title">李梅</div>
                <div className="preview">确认收货地址</div>
              </div>
              <div className="meta">
                <span className="ts">14h32</span>
                <span className="ds-badge ds-badge--accent">新消息</span>
              </div>
            </div>
            <div className="ds-list-item">
              <div className="ds-avatar">JP</div>
              <div className="body">
                <div className="title">吴涛</div>
                <div className="preview">已付款，附上转账凭证</div>
              </div>
              <div className="meta">
                <span className="ts">14h28</span>
              </div>
            </div>
          </div>
        </div>
        <div>
          <div className="ds-key" style={{ marginBottom: 8 }}>看板卡片</div>
          <div className="ds-kanban-card" style={{ background: "var(--ds-surface)" }}>
            <div className="row">
              <span className="title">订单 #12443</span>
              <span className="value">R$ 1.234,56</span>
            </div>
            <div style={{ fontSize: 12, color: "var(--ds-text-muted)" }}>李梅 · 常客</div>
            <div className="row">
              <div className="tags">
                <span className="ds-badge ds-badge--info">pix</span>
                <span className="ds-badge ds-badge--warning">剩余不足 1 小时</span>
              </div>
              <span className="ds-avatar ds-avatar--sm">RM</span>
            </div>
          </div>
        </div>
      </div>

      <div className="ds-card" style={{ marginTop: 16 }}>
        <div className="ds-key" style={{ marginBottom: 12 }}>消息气泡</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 480 }}>
          <div className="ds-bubble in">你好，想确认一下收货地址。</div>
          <div className="ds-bubble out">
            好的，李女士。地址是海棠路 144 号 23 室，对吗？
            <div className="meta">14h32 · ✓✓</div>
          </div>
          <div className="ds-bubble in">对的，请发货。</div>
        </div>
      </div>

      {/* Tabs */}
      <h3>选项卡</h3>
      <div className="ds-card">
        <div className="ds-tabs">
          {([["inbox", "收件箱"], ["pedidos", "订单"], ["clientes", "客户"], ["relatorios", "报表"]] as const).map(([id, label]) => (
            <button key={id} className="ds-tab" data-active={tab === id} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>
        <div style={{ padding: "20px 4px", fontSize: 13.5, color: "var(--ds-text-muted)" }}>
          选项卡内容 <span className="ds-mono" style={{ color: "var(--ds-accent)" }}>/{tab}</span>.
        </div>
      </div>

      {/* Tooltip + Modal + Toast triggers */}
      <h3>提示、弹窗与通知</h3>
      <div className="ds-card ds-row">
        <span className="ds-tooltip-host">
          <button className="ds-btn ds-btn--secondary">悬停查看提示</button>
          <span className="ds-tooltip">快捷键 ⌘K</span>
        </span>
        <button className="ds-btn ds-btn--primary" onClick={() => setShowModal(true)}>打开弹窗</button>
        <button className="ds-btn ds-btn--secondary" onClick={() => { setShowToast(true); setTimeout(() => setShowToast(false), 2600); }}>
          显示通知
        </button>
      </div>

      {/* Skeleton */}
      <h3>骨架屏</h3>
      <div className="ds-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="ds-skel" style={{ width: "60%", height: 16 }} />
        <div className="ds-skel" style={{ width: "85%", height: 12 }} />
        <div className="ds-skel" style={{ width: "40%", height: 12 }} />
        <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
          <div className="ds-skel" style={{ width: 32, height: 32, borderRadius: "50%" }} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
            <div className="ds-skel" style={{ width: "30%", height: 14 }} />
            <div className="ds-skel" style={{ width: "70%", height: 12 }} />
          </div>
        </div>
      </div>

      {/* Empty */}
      <h3>空状态</h3>
      <div className="ds-empty">
        <div className="marker">暂无会话</div>
        <div className="ds-display" style={{ fontSize: 18, fontWeight: 600 }}>处理完毕</div>
        <div style={{ fontSize: 13, color: "var(--ds-text-muted)", maxWidth: 360 }}>
          收件箱已清空。
        </div>
        <button className="ds-btn ds-btn--ghost" style={{ marginTop: 6 }}>查看待处理订单</button>
      </div>

      {/* Floating modal */}
      {showModal && (
        <div className="ds-modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="ds-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ds-display" style={{ fontSize: 20, fontWeight: 600, marginBottom: 6 }}>
              归档会话？
            </div>
            <p style={{ fontSize: 13.5, color: "var(--ds-text-muted)", marginBottom: 18 }}>
              与李梅的会话将移入历史记录，之后可随时恢复。
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button className="ds-btn ds-btn--ghost" onClick={() => setShowModal(false)}>取消</button>
              <button className="ds-btn ds-btn--primary" onClick={() => setShowModal(false)}>归档</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {showToast && (
        <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 50 }}>
          <div className="ds-toast">
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--ds-success)", marginTop: 6 }} />
            <div>
              <div style={{ fontWeight: 500, fontSize: 13.5 }}>消息已发送</div>
              <div style={{ fontSize: 12, color: "var(--ds-text-muted)" }}>李梅 · WhatsApp</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
