"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CaretLeft } from "@/lib/ui/icons";
import { useT } from "@/hooks/i18n/useT";
import { parentPage, type ParentPage } from "@/lib/navigation/parent";

export function ParentLink({ href, label, compact = false }: ParentPage & { compact?: boolean }) {
  const t = useT();
  const text = t("Voltar") + " " + t(label);
  return (
    <Link
      href={href}
      title={text}
      aria-label={text}
      className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1 rounded-xl border border-border bg-surface/70 px-2 text-sm font-medium text-text-muted transition-colors hover:bg-accent-soft hover:text-accent lg:min-h-9"
    >
      <CaretLeft size={16} weight="bold" aria-hidden />
      <span className={compact ? "hidden max-w-40 truncate lg:inline" : undefined}>{text}</span>
    </Link>
  );
}

export function ModuleParentLink() {
  const parent = parentPage(usePathname());
  return parent ? <ParentLink {...parent} compact /> : null;
}
