import type { Prospect, SearchInput } from "./schema";
export const markets = {
  us: { label: "美国", language: "en", prefix: "1" },
  de: { label: "德国", language: "de", prefix: "49" },
  gb: { label: "英国", language: "en", prefix: "44" },
  vn: { label: "越南", language: "vi", prefix: "84" },
  sg: { label: "新加坡", language: "en", prefix: "65" },
  cn: { label: "中国", language: "zh-CN", prefix: "86" },
  br: { label: "巴西", language: "pt-BR", prefix: "55" },
} as const;

// This is an explainable retrieval filter, never a qualification or intent score.
export function prospectFit(p: Prospect, search?: SearchInput) {
  const text = [p.name, p.category].filter(Boolean).join(" ").normalize("NFKC").toLowerCase();
  const match = (list = "") =>
    Array.from(
      new Set(
        list
          .normalize("NFKC")
          .toLowerCase()
          .split(/[,，;；\n]/)
          .map((v) => v.trim())
          .filter((v) => v && text.includes(v)),
      ),
    );
  const excluded = match(search?.exclude);
  const hits = match(search?.target || search?.niche);
  const reason = excluded.length
    ? "排除词命中 " + excluded.join("、")
    : hits.length
      ? "名称或行业命中 " + hits.join("、")
      : "名称与行业证据不足";
  return {
    reason,
    blocked: excluded.length > 0,
    rank: excluded.length ? -1 : hits.length,
    eligible: !!p.phone && !excluded.length,
  };
}
