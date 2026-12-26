import { expect, it } from "vitest";
import { parseFaqMarkdown } from "./faq";

it("正确读取中文问答，保留内容中的冒号和换行", () => {
  const items = parseFaqMarkdown("## 问题：几点发货？\n## 回答：每天 16:00。\n周末除外。\n## 问题: 能换货吗？\n## 回答: 可以。");
  expect(items).toMatchObject([
    { question: "几点发货？", answer: "每天 16:00。\n周末除外。", locale: "zh-CN" },
    { question: "能换货吗？", answer: "可以。" },
  ]);
});

it("仍可读取旧版问答文件及其语言设置", () => {
  const items = parseFaqMarkdown("---\nlocale: pt-BR\n---\n## Pergunta: A?\n## Resposta: B.");
  expect(items).toMatchObject([{ question: "A?", answer: "B.", locale: "pt-BR" }]);
});
