"use client";
import { traduzir } from "@/lib/i18n/dicionario";
import Link from "next/link";

import { Card } from "@/components/ui/card";
import { CheckCircle, Warning } from "@/lib/ui/icons";
import type { LeadStage } from "@/lib/agent-engine/agent/lead-state";
import type { EvolutionPayload } from "@/lib/ai/evolution/aggregate";
import { ROTULO_DO_PASSO } from "@/lib/leads/agent-mapping";

function nomeiaPassos(steps: string[]): string {
  return steps.map((step) => traduzir(ROTULO_DO_PASSO[step as LeadStage] ?? step, "zh-CN")).join("、");
}

interface Lacuna {
  chave: string;
  texto: string;
  href?: string;
  cta?: string;
}

export function montaLacunas(gaps: EvolutionPayload["gaps"]): Lacuna[] {
  const out: Lacuna[] = [];
  for (const p of gaps.unmapped_agent_steps) {
    const closing = p.steps.filter((s) => s === "won" || s === "lost");
    const note = closing.length
      ? `${nomeiaPassos(closing)}只能对应漏斗中相应的成交或流失阶段。如缺少这些阶段，请联系系统管理员。`
      : "";
    out.push({
      chave: `unmapped-${p.pipeline_name}`,
      texto: `${p.pipeline_name}中，${nomeiaPassos(p.steps)}尚未对应到漏斗阶段。到达这些步骤时，客户卡片会留在原处。如需自动移动，你可以自行设置对应关系。${note}`,
      href: "/app/settings/tenant/pipelines",
      cta: "配置步骤对应的阶段",
    });
  }
  if (gaps.knowledge_empty > 0) {
    out.push({
      chave: "knowledge-empty",
      texto: `${gaps.knowledge_empty} 个客户问题未在知识库中找到可用的回答。请核对这些问题，补充缺少的资料。`,
      href: "/app/ai/knowledge/sources",
      cta: "打开知识库",
    });
  }
  if (gaps.knowledge_near_misses > 0) {
    out.push({
      chave: "knowledge-near",
      texto: `其中 ${gaps.knowledge_near_misses} 个问题有相似资料，但匹配度未达到使用要求。可以按客户常用的问法改写资料。`,
      href: "/app/ai/knowledge/sources",
      cta: "打开知识库",
    });
  }
  if (gaps.router_no_match > 0) {
    out.push({
      chave: "router-no-match",
      texto: `${gaps.router_no_match} 个会话未匹配分配规则，已转至默认客服。请检查是否需要增加相应规则。`,
      href: "/app/ai/routers",
      cta: "查看分配规则",
    });
  }
  if (gaps.router_failed > 0) {
    out.push({
      chave: "router-failed",
      texto: `${gaps.router_failed} 个会话因技术故障转至默认客服。请检查模型服务连接。`,
      href: "/app/ai/credentials",
      cta: "检查模型连接",
    });
  }
  return out;
}

export function boaNoticia(buscas: number, decisoes: number, funis: number): string {
  const results: string[] = [];
  const missing: string[] = [];
  if (buscas > 0) results.push("所有检索均找到匹配资料");
  else missing.push("没有知识库检索记录");
  if (decisoes > 0) results.push("所有会话均匹配分配规则");
  else missing.push("没有会话分配记录");
  if (funis > 0) results.push("每个接待步骤均有对应的漏斗阶段");
  else missing.push("尚未创建销售漏斗");
  if (!results.length) return `暂时无法判断是否存在问题。${missing.join("，")}。`;
  return `本期检查结果正常。${results.join("，")}。` +
    (missing.length ? `${missing.join("，")}，相关项目暂时无法评估。` : "");
}

export function EvolutionGaps({
  gaps,
  buscas,
  decisoes,
}: {
  gaps: EvolutionPayload["gaps"];
  /** Consultas à base no período — evidência da 1ª afirmação de `boaNoticia`. */
  buscas: number;
  /** Decisões de encaminhamento no período — evidência da 2ª afirmação. */
  decisoes: number;
}) {
  const lacunas = montaLacunas(gaps);

  if (lacunas.length === 0) {
    return (
      <Card className="flex items-start gap-3 p-5" data-testid="gaps-vazio">
        <CheckCircle size={20} className="mt-0.5 shrink-0 text-success-fg" aria-hidden />
        <p className="text-sm leading-relaxed">
          {boaNoticia(buscas, decisoes, gaps.pipelines_evaluated)}
        </p>
      </Card>
    );
  }

  return (
    <ul className="flex flex-col gap-3" data-testid="gaps-lista">
      {lacunas.map((l) => (
        <li key={l.chave}>
          <Card className="flex items-start gap-3 p-5">
            <Warning size={20} className="mt-0.5 shrink-0 text-warning-fg" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-relaxed">{l.texto}</p>
              {l.href && (
                <Link
                  href={l.href}
                  className="mt-2 inline-block text-sm font-medium text-accent underline underline-offset-4"
                >
                  {l.cta}
                </Link>
              )}
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
