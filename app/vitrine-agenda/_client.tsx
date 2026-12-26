"use client";

import { useLocaleDeData } from "@/hooks/i18n/useLocaleDeData";


import { format } from "date-fns";
import * as React from "react";

import { AgendaCarregando, AgendaComErro } from "@/components/agenda/estados";
import { ANCORA, AGENDAMENTOS, HORARIOS_POR_DIA, PESSOAS } from "@/components/agenda/dados-de-mentira";
import { FiltroDePessoas } from "@/components/agenda/FiltroDePessoas";
import { GradeDaAgenda } from "@/components/agenda/GradeDaAgenda";
import { HistoricoDaAgenda } from "@/components/agenda/HistoricoDaAgenda";
import { PainelDeMarcacao } from "@/components/agenda/PainelDeMarcacao";
import { corDaTrilha, TRILHAS } from "@/components/agenda/paleta";
import type { VisaoDaAgenda } from "@/components/agenda/tipos";
import { EmptyAgenda } from "@/components/empty";
import { Button } from "@/components/ui/button";
import { CalendarPlus, CaretLeft, CaretRight } from "@/lib/ui/icons";
import { cn } from "@/lib/utils";
import { useTheme } from "@/lib/theme";

const VISOES: Array<{ id: VisaoDaAgenda; rotulo: string }> = [
  { id: "dia", rotulo: "日" },
  { id: "semana", rotulo: "周" },
  { id: "mes", rotulo: "月" },
];

function Secao({
  titulo,
  descricao,
  children,
  id,
}: {
  titulo: string;
  descricao: string;
  children: React.ReactNode;
  id: string;
}) {
  return (
    <section id={id} data-testid={`secao-${id}`} className="space-y-3">
      <div>
        <h2 className="text-base font-semibold tracking-tight">{titulo}</h2>
        <p className="mt-0.5 max-w-2xl text-sm text-text-muted">{descricao}</p>
      </div>
      {children}
    </section>
  );
}

export function VitrineDaAgenda() {
  const localeDaData = useLocaleDeData();
  const [visao, setVisao] = React.useState<VisaoDaAgenda>("semana");
  const [isolada, setIsolada] = React.useState<string | null>(null);
  const { theme, setTheme } = useTheme();

  const visiveis = React.useMemo(
    () => (isolada === null ? AGENDAMENTOS : AGENDAMENTOS.filter((c) => c.responsavelId === isolada)),
    [isolada],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-10 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">日程组件预览</h1>
          <p className="text-sm text-muted-foreground">
            预览日历、时段和预约组件的不同状态。
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {/* O alternador existe para a prova: a spec troca o tema e remede as
              cores, porque uma paleta só está certa quando está certa nos dois. */}
          <Button
            variant="outline"
            size="sm"
            data-testid="alternar-tema"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            主题 {theme === "dark" ? "深色" : "浅色"}
          </Button>
        </div>
      </header>

      <Secao
        id="paleta"
        titulo="八种日程颜色"
        descricao="用八种颜色区分不同客服，同时显示姓名首字，方便辨认。"
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TRILHAS.map(({ trilha, nome }) => (
            <div
              key={trilha}
              data-testid={`amostra-trilha-${trilha}`}
              className="flex items-center gap-2 rounded-md border border-border bg-surface p-2"
            >
              <span
                data-testid={`swatch-${trilha}`}
                className="h-8 w-8 shrink-0 rounded-sm"
                style={{ backgroundColor: corDaTrilha(trilha) }}
                aria-hidden
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{nome}</p>
                <p className="font-mono text-[10px] text-text-subtle">进度 {trilha}</p>
              </div>
            </div>
          ))}
        </div>
      </Secao>

      <Secao
        id="grade"
        titulo="日历视图"
        descricao="支持按日、周和月查看。带斜纹的时段来自 Google 日历，仅供查看。"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" aria-label="上一周期">
                <CaretLeft size={16} weight="bold" aria-hidden />
              </Button>
              <Button variant="ghost" size="icon" aria-label="下一周期">
                <CaretRight size={16} weight="bold" aria-hidden />
              </Button>
            </div>
            <span data-testid="periodo" className="text-sm font-semibold first-letter:uppercase">
              {format(ANCORA, "yyyy年M月", { locale: localeDaData })}
            </span>
          </div>

          {/* `flex-wrap` porque no celular o filtro de pessoas e o alternador de
              visão somam 433px numa tela de 390 — medido. Sem a quebra, o
              alternador saía pela direita, e o `overflow-x: hidden` do
              `globals.css` cortava em silêncio: sem barra de rolagem, sem aviso,
              sem como trocar de visão. */}
          <div className="flex flex-wrap items-center gap-3">
            <FiltroDePessoas pessoas={PESSOAS} isolada={isolada} onIsolar={setIsolada} />
            <div
              data-testid="alternador-de-visao"
              className="flex items-center gap-0.5 rounded-md border border-border bg-surface p-0.5"
            >
              {VISOES.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  data-testid={`visao-${v.id}`}
                  aria-pressed={visao === v.id}
                  onClick={() => setVisao(v.id)}
                  className={cn(
                    "rounded-sm px-2.5 py-1 text-xs transition-colors duration-fast ease-out",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500",
                    visao === v.id
                      ? "bg-accent font-semibold text-accent-foreground"
                      : "text-text-muted hover:bg-surface-elevated hover:text-text",
                  )}
                >
                  {v.rotulo}
                </button>
              ))}
            </div>
            <Button size="sm">
              <CalendarPlus size={16} weight="bold" aria-hidden />
              <span>新建预约</span>
            </Button>
          </div>
        </div>

        <GradeDaAgenda
          visao={visao}
          ancora={ANCORA}
          agora={ANCORA}
          pessoas={PESSOAS}
          agendamentos={visiveis}
          className="h-[560px]"
        />
      </Secao>

      <Secao
        id="marcacao"
        titulo="预约面板"
        descricao="选择日期后显示可用时段。选择时间并确认即可预约。"
      >
        <PainelDeMarcacao
          ancora={ANCORA}
          agora={ANCORA}
          responsavel={PESSOAS[0]!}
          horariosPorDia={HORARIOS_POR_DIA}
          quemSeraAtendido={{ nome: "夏琳", aceitaMensagem: true }}
        />
      </Secao>

      <Secao
        id="sem-lembrete"
        titulo="客户已退订消息"
        descricao="客户仍可预约，系统会在确认前提示不发送提醒。"
      >
        <PainelDeMarcacao
          ancora={ANCORA}
          agora={ANCORA}
          responsavel={PESSOAS[2]!}
          horariosPorDia={HORARIOS_POR_DIA}
          quemSeraAtendido={{ nome: "方远", aceitaMensagem: false }}
        />
      </Secao>

      <Secao
        id="historico"
        titulo="预约记录"
        descricao="按时间查看客户的预约记录和可用操作。"
      >
        <HistoricoDaAgenda
          agendamentos={AGENDAMENTOS}
          pessoas={PESSOAS}
          agora={ANCORA}
          className="h-[420px]"
        />
      </Secao>

      <Secao
        id="nao-configurado"
        titulo="暂无开放时段"
        descricao="区分尚未发布日程、时区未设置和关联日历停止同步三种情况。"
      >
        <PainelDeMarcacao
          ancora={ANCORA}
          agora={ANCORA}
          responsavel={PESSOAS[3]!}
          horariosPorDia={{}}
          publicouHorarios={false}
          fusoSuposto
          fontesDefasadas={[{ nome: "Google · ana@example.com", desde: "昨天 18:00" }]}
        />
      </Secao>

      <Secao
        id="estados"
        titulo="页面状态"
        descricao="空白、加载和出错状态"
      >
        <div className="rounded-lg border border-border bg-surface">
          <EmptyAgenda primary={{ label: "创建预约类型", onClick: () => {} }} />
        </div>
        <div className="flex h-[280px]">
          <AgendaCarregando />
        </div>
        <div className="flex h-[200px]">
          <AgendaComErro
            motivo="Google 日历授权已失效。重新连接前，暂时无法查看外部预约。"
            onTentarDeNovo={() => {}}
          />
        </div>
      </Secao>
    </div>
  );
}
