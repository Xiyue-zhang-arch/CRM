export const OPERATING_DEMO_TASK = "请生成近 7 天跨系统经营报告，结合财务和验收记录，列出经营异常、任务进度和结果凭证。";

// 兼容旧版经营报告，保留服务器存档与用户自定义任务原文。
export function operatingTaskLabel(task: string) {
  return task === "【模拟经营演示】请生成近 7 天经营报告。使用模拟财务和验收接口，列出异常、任务进度及结果凭证，明确区分 CRM 记录与模拟数据。"
    ? OPERATING_DEMO_TASK
    : task;
}

export function operatingSummaryLabel(text: string) {
  return text.replace(/^模拟演示\s*·\s*/, "")
    .replace(/模拟(财务|验收|回款)/g, "$1")
    .replace(/模拟数据/g, "本地记录");
}
