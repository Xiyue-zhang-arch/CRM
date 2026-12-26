import { expect, it, vi } from "vitest";
import { createWorkbenchPreview } from "./workbench-preview";

it("coalesces cumulative snapshots, scopes writes and clears the preview", async () => {
  vi.useFakeTimers();
  try {
    const query = vi.fn().mockResolvedValue({});
    const preview = createWorkbenchPreview({ query } as never, "org", "run");
    preview.write("你");
    preview.write("你好");
    preview.write("你好🌏");
    await vi.advanceTimersByTimeAsync(90);
    await preview.close(false);
    preview.write("late");
    await vi.runAllTimersAsync();
    expect(query.mock.calls.map(([, values]) => values)).toEqual([
      ["org", "run", "你"],
      ["org", "run", "你好🌏"],
      ["org", "run", null],
    ]);
    expect(query.mock.calls[0]?.[0]).toContain("organization_id = $1 and id = $2 and status = 'running'");
  } finally {
    vi.useRealTimers();
  }
});

it("flushes a final fragment that arrived during an earlier write", async () => {
  const query = vi.fn().mockResolvedValue({});
  const preview = createWorkbenchPreview({ query } as never, "org", "run");
  preview.write("答");
  preview.write("答案");
  await preview.close(true);
  expect(query.mock.calls.at(-1)?.[1]).toEqual(["org", "run", "答案"]);
});
