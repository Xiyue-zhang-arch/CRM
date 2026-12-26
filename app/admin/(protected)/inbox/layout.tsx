"use client";

import type { ReactNode } from "react";
import { useSelectedLayoutSegment } from "next/navigation";
import { ParentLink } from "@/components/shell/ParentLink";
import { InboxList } from "./_components/InboxList";

/**
 * 3-column layout: list (360px fixed) | thread (flex) | side panel (320px fixed)
 * Below desktop width, show the list or its thread, keeping list filters mounted.
 */
export default function AdminInboxLayout({ children }: { children: ReactNode }) {
  const hasThread = useSelectedLayoutSegment() !== null;
  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* ── Conversation list — fixed 360px ── */}
      <aside
        className={`${hasThread ? "hidden lg:flex" : "flex"} h-full w-full shrink-0 flex-col border-r border-border lg:w-[360px]`}
      >
        <InboxList />
      </aside>

      {/* ── Thread + side panel area ── */}
      <div
        className={`${hasThread ? "flex" : "hidden lg:flex"} min-w-0 flex-1 flex-col overflow-hidden`}
      >
        {hasThread && (
          <div className="mb-2 px-2">
            <ParentLink href="/admin/inbox" label="Inbox" />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
