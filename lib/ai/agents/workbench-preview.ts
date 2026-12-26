import type pg from "pg";

// Keep a single replaceable snapshot outside the durable event ledger.
// A slow database must never queue one write per token.
export function createWorkbenchPreview(pool: pg.Pool, org: string, run: string) {
  let latest = "";
  let published = "";
  let pending: Promise<void> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let closed = false;

  async function save(text: string | null) {
    try {
      await pool.query(
        `update public.ai_workbench_runs
            set runtime_state = case when $3::text is null
              then runtime_state - 'textPreview'
              else jsonb_set(runtime_state, '{textPreview}', to_jsonb($3::text)) end
          where organization_id = $1 and id = $2 and status = 'running'`,
        [org, run, text],
      );
    } catch {
      // Preview is optional. Final result persistence has its own error handling.
    }
  }

  function flush() {
    timer = undefined;
    if (closed || latest === published) return;
    published = latest;
    pending = save(published).finally(() => {
      pending = undefined;
      if (!closed) timer = setTimeout(flush, 80);
    });
  }

  return {
    write(text: string) {
      if (closed) return;
      latest = text;
      if (!pending && !timer) flush();
    },
    async close(success: boolean) {
      closed = true;
      clearTimeout(timer);
      await pending;
      // The normal run checkpoint replaces runtime_state with the final result.
      // Keep the last snapshot available while that checkpoint is prepared.
      if (success && latest !== published) await save(latest);
      if (!success && published) await save(null);
    },
  };
}
