import { NAV_CATALOG, NAV_GROUPS } from "./catalogo";

export type ParentPage = { href: string; label: string };

// A direct visit has no trustworthy history. Resolve the owning list first,
// then use the same hub assignment as the sidebar (not the URL prefix).
const lists = [
  [/^\/app\/contacts\/[^/]+$/, "/app/contacts"],
  [/^\/app\/ai\/agents\/[^/]+$/, "/app/ai/agents"],
  [/^\/app\/ai\/followups\/[^/]+$/, "/app/ai/followups"],
  [/^\/app\/integracao-dados\/[^/]+$/, "/app/integracao-dados"],
  [/^\/app\/team\/invite$/, "/app/team"],
] as const;

export function parentPage(pathname: string): ParentPage | null {
  const path = pathname.replace(/\/$/, "");
  const list = lists.find(([pattern]) => pattern.test(path))?.[1];
  if (list) {
    const item = NAV_CATALOG.find((d) => d.href === list);
    return item ? { href: item.href, label: item.label } : null;
  }
  if (path === "/app") return null;
  if (path === "/app/settings/atualizacao")
    return { href: "/app/settings", label: "Configurações" };
  const item = NAV_CATALOG.find((d) => d.href === path);
  const group = NAV_GROUPS.find((g) => g.id === item?.group);
  if (!group?.hub) return null;
  return {
    href: group.hub.href,
    label: group.id === "organizacao" ? group.hub.label : group.label,
  };
}
