import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ModuleParentLink } from "@/components/shell/ParentLink";
import { IdiomaProvider } from "@/lib/i18n/IdiomaProvider";
import { NAV_CATALOG, NAV_GROUPS } from "@/lib/navigation/catalogo";
import { parentPage } from "@/lib/navigation/parent";

const path = vi.hoisted(() => vi.fn(() => "/app/contacts/customer"));
vi.mock("next/navigation", () => ({ usePathname: path }));

it.each([
  ["/app/contacts/customer", "/app/contacts", "联系人"],
  ["/app/ai/agents/agent", "/app/ai/agents", "智能体"],
  ["/app/ai/agents/new", "/app/ai/agents", "智能体"],
  ["/app/ai/followups/flow", "/app/ai/followups", "跟进"],
  ["/app/integracao-dados/connection", "/app/integracao-dados", "外部数据"],
  ["/app/team/invite", "/app/team", "团队"],
  ["/app/settings/atualizacao", "/app/settings", "设置"],
  ["/app/settings/tenant/pipelines", "/app/crm", "CRM"],
  ["/app/ai/evolution", "/app/analise", "分析"],
])("links %s to its parent even on direct entry", (current, href, label) => {
  path.mockReturnValue(current);
  render(
    <IdiomaProvider locale="zh-CN">
      <ModuleParentLink />
    </IdiomaProvider>,
  );
  expect(screen.getByRole("link", { name: new RegExp("返回\\s*" + label) })).toHaveAttribute(
    "href",
    href,
  );
});
it("returns catalog entries to their actual hubs", () => {
  for (const entry of NAV_CATALOG) {
    const hub = NAV_GROUPS.find((g) => g.id === entry.group)?.hub;
    if (hub && entry.href !== "/app") expect(parentPage(entry.href)?.href).toBe(hub.href);
  }
});
it.each([
  "/app",
  "/app/settings",
  "/app/ai",
  "/app/crm",
  "/app/analise",
  "/app/ai/routers/id",
  "/app/extensions/id",
  "/app/ai/followups/enrollments/id",
  "/app/pipelines/id",
  "/app/lgpd/requests/id",
  "/app/inbox",
])("avoids redundant links at %s", (current) => {
  expect(parentPage(current)).toBeNull();
});
