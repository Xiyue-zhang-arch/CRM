import { z } from "zod";
import type { Pool } from "pg";
import { checkRateLimit } from "@/lib/ai/dispatcher/rate-limit";
import { ProspectingError } from "./provider";
import { safePublicLink } from "./schema";

export function webEnabled(org: string) {
  return (
    !!process.env.BRAVE_SEARCH_API_KEY?.trim() &&
    (process.env.BRAVE_SEARCH_ORGS ?? "")
      .split(",")
      .map((o) => o.trim())
      .includes(org)
  );
}

const page = z.object({ title: z.string(), url: z.string(), description: z.string().optional() });
const response = z.object({ web: z.object({ results: z.array(page) }).optional() });

export function parseResults(value: unknown) {
  return (response.parse(value).web?.results ?? [])
    .flatMap((row) => {
      const url = safePublicLink(row.url);
      return url
        ? [
            {
              url,
              title: row.title.slice(0, 160),
              description: (row.description ?? "").slice(0, 450),
            },
          ]
        : [];
    })
    .slice(0, 5);
}

// Only public Maps fields leave the tenant, never internal ICP rules, contacts or lead notes.
export async function webEvidence(pool: Pool, org: string, id: string) {
  if (!webEnabled(org)) throw new ProspectingError("当前组织未开通网页核查。", 403);
  const row = (
    await pool.query<{ name: string; category: string | null; location: string | null }>(
      `select p.data->>'name' as name,p.data->>'category' as category,c.search->>'location' as location
 from prospecting_candidates p join prospecting_campaigns c on c.organization_id=p.organization_id and c.id=p.campaign_id
 where p.organization_id=$1 and p.id=$2`,
      [org, id],
    )
  ).rows[0];
  if (!row?.name) throw new ProspectingError("找不到候选企业。", 404);
  if (!(await checkRateLimit("prospecting-evidence:" + org, 10, 60)).allowed)
    throw new ProspectingError("本分钟查询次数已用完。", 429);
  const q = [row.name, row.category, row.location].filter(Boolean).join(" ").slice(0, 260);
  const params = new URLSearchParams({ q, count: "5", text_decorations: "false" });
  try {
    const res = await fetch("https://api.search.brave.com/res/v1/web/search?" + params, {
      headers: {
        "X-Subscription-Token": process.env.BRAVE_SEARCH_API_KEY!.trim(),
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(12000),
      redirect: "error",
      cache: "no-store",
    });
    if (!res.ok) throw Error();
    return { results: parseResults(await res.json()), at: new Date().toISOString() };
  } catch {
    throw new ProspectingError("网页查询未完成，请核对服务配置和额度。", 502);
  }
}
