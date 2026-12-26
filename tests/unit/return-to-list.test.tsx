import { expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import AdminInboxLayout from "@/app/admin/(protected)/inbox/layout";
import FollowupFlowsPage from "@/app/app/ai/followups/page";

const segment = vi.hoisted(() => vi.fn<() => string | null>());
vi.mock("next/navigation", () => ({ useSelectedLayoutSegment: segment }));
vi.mock("@/app/admin/(protected)/inbox/_components/InboxList", () => ({
  InboxList: () => <div>List</div>,
}));
vi.mock("@/lib/auth/server", () => ({
  requireAuth: async () => ({ idioma: "zh-CN" }),
  resolveActiveOrg: async () => ({ role: "manager", orgId: "org" }),
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: () => ({ select: () => ({ eq: () => ({ order: async () => ({ data: [] }) }) }) }),
  }),
}));
vi.mock("@/app/app/ai/followups/_components/FlowsList", () => ({
  FlowsList: () => <div>Flows</div>,
}));
vi.mock("@/app/app/ai/followups/_components/QueueTab", () => ({
  QueueTab: () => <div>Queue</div>,
}));

it("keeps the platform inbox mounted while providing a way out of a thread", () => {
  segment.mockReturnValue("thread");
  const { rerender } = render(<AdminInboxLayout>Thread</AdminInboxLayout>);
  const list = screen.getByText("List");
  expect(screen.getByRole("link")).toHaveAttribute("href", "/admin/inbox");
  segment.mockReturnValue(null);
  rerender(<AdminInboxLayout>Choose</AdminInboxLayout>);
  expect(screen.getByText("List")).toBe(list);
  expect(screen.queryByRole("link")).toBeNull();
});

it.each([
  ["fila", "Queue"],
  ["fluxos", "Flows"],
  ["unknown", "Flows"],
])("opens the intended follow-up tab for %s", async (aba, content) => {
  render(await FollowupFlowsPage({ searchParams: Promise.resolve({ aba }) }));
  expect(screen.getByText(content)).toBeVisible();
});
