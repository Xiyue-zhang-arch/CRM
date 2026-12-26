import { addDays, format, startOfWeek } from "date-fns";

import type { Agendamento, HorarioLivre, Pessoa } from "./tipos";

/**
 * Dados de mentira da vitrine.
 *
 * O ANCORA é fixo e não é `new Date()`. Uma vitrine ancorada no relógio faria a
 * spec medir um alvo diferente a cada execução — e pior, passaria de manhã e
 * falharia de madrugada, que é um modo de falha que esta base já pagou mais de
 * uma vez (invariantes que só passavam dentro da janela de atendimento).
 *
 * Escolhido uma quarta-feira às 14h37: dia útil no meio da semana, com a régua
 * do agora caindo num ponto quebrado — se ela estivesse em hora cheia, um erro
 * de arredondamento de meia hora passaria despercebido.
 */
export const ANCORA = new Date(2026, 7, 26, 14, 37, 0); // 2026-08-26, quarta

export const PESSOAS: Pessoa[] = [
  { id: "ana", nome: "林安", trilha: 1 },
  { id: "bruno", nome: "陈博", trilha: 2 },
  { id: "clara", nome: "张晴", trilha: 3 },
  { id: "davi", nome: "王达", trilha: 4 },
];

function em(dia: Date, hora: number, minuto: number): string {
  const d = new Date(dia);
  d.setHours(hora, minuto, 0, 0);
  return d.toISOString();
}

const SEG = startOfWeek(ANCORA, { weekStartsOn: 0 });

/**
 * Uma semana com densidade realista de clínica pequena: cheia em alguns dias,
 * vazia no domingo, com uma ocupação vinda do Google e um cancelado — os três
 * estados que a grade precisa desenhar diferente.
 */
export const AGENDAMENTOS: Agendamento[] = [
  { id: "c1", titulo: "初次评估", quemSeraAtendido: "夏琳", responsavelId: "ana", comeca: em(addDays(SEG, 1), 9, 0), termina: em(addDays(SEG, 1), 9, 45), tipo: "咨询", origem: "ui", situacao: "confirmed" },
  { id: "c2", titulo: "复诊", quemSeraAtendido: "方远", responsavelId: "bruno", comeca: em(addDays(SEG, 1), 10, 30), termina: em(addDays(SEG, 1), 11, 0), tipo: "复诊", origem: "ui", situacao: "confirmed" },
  { id: "c3", titulo: "实地看房", quemSeraAtendido: "苏先生一家", responsavelId: "clara", comeca: em(addDays(SEG, 2), 14, 0), termina: em(addDays(SEG, 2), 15, 30), tipo: "看房", origem: "ui", situacao: "confirmed" },
  { id: "c4", titulo: "团队午餐", responsavelId: "ana", comeca: em(addDays(SEG, 3), 12, 0), termina: em(addDays(SEG, 3), 13, 0), origem: "google_sync", situacao: "confirmed" },
  { id: "c5", titulo: "咨询", quemSeraAtendido: "周莉", responsavelId: "ana", comeca: em(addDays(SEG, 3), 15, 0), termina: em(addDays(SEG, 3), 15, 30), tipo: "咨询", origem: "ui", situacao: "confirmed" },
  { id: "c6", titulo: "诊疗安排", quemSeraAtendido: "乔明", responsavelId: "davi", comeca: em(addDays(SEG, 3), 16, 0), termina: em(addDays(SEG, 3), 17, 30), tipo: "诊疗安排", origem: "ui", situacao: "pending" },
  { id: "c7", titulo: "复诊", quemSeraAtendido: "蒋毅", responsavelId: "bruno", comeca: em(addDays(SEG, 4), 8, 30), termina: em(addDays(SEG, 4), 9, 0), tipo: "复诊", origem: "ui", situacao: "cancelled" },
  { id: "c8", titulo: "商务会议", quemSeraAtendido: "绿野商行", responsavelId: "clara", comeca: em(addDays(SEG, 4), 11, 0), termina: em(addDays(SEG, 4), 12, 0), tipo: "通话", origem: "ui", situacao: "confirmed" },
  { id: "c9", titulo: "私人安排", responsavelId: "clara", comeca: em(addDays(SEG, 5), 9, 0), termina: em(addDays(SEG, 5), 11, 0), origem: "google_sync", situacao: "confirmed" },
  { id: "c10", titulo: "咨询", quemSeraAtendido: "苏菲", responsavelId: "davi", comeca: em(addDays(SEG, 5), 13, 30), termina: em(addDays(SEG, 5), 14, 15), tipo: "咨询", origem: "ui", situacao: "confirmed" },
  // Um passado JÁ RESOLVIDO, de propósito: sem ele o teste da decisão 17 só
  // poderia provar que os botões APARECEM, e não que eles somem depois de a
  // pessoa já ter respondido "aconteceu?".
  { id: "c12", titulo: "咨询", quemSeraAtendido: "费琳", responsavelId: "bruno", comeca: em(addDays(SEG, 1), 15, 0), termina: em(addDays(SEG, 1), 15, 30), tipo: "咨询", origem: "ui", situacao: "completed" },
  { id: "c11", titulo: "临时加约", quemSeraAtendido: "李承", responsavelId: "ana", comeca: em(ANCORA, 16, 0), termina: em(ANCORA, 16, 30), tipo: "咨询", origem: "ui", situacao: "confirmed" },
];

/**
 * Horários livres por dia, para o painel de marcação.
 *
 * De propósito NEM TODO dia tem: a quinta fica vazia para provar que dia sem
 * horário nasce apagado e não clicável — se todos tivessem, a spec não teria
 * como distinguir "apagou o dia certo" de "não apaga nunca".
 */
export const HORARIOS_POR_DIA: Record<string, HorarioLivre[]> = (() => {
  const mapa: Record<string, HorarioLivre[]> = {};
  const grade: Array<[number, number]> = [
    [9, 0], [9, 30], [10, 0], [10, 30], [11, 0], [14, 0], [14, 30], [15, 0], [15, 30], [16, 0],
  ];
  for (const offset of [1, 2, 3, 5, 8, 9, 10]) {
    const dia = addDays(SEG, offset);
    mapa[format(dia, "yyyy-MM-dd")] = grade.map(([h, m]) => ({
      instante: em(dia, h, m),
      rotulo: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
    }));
  }
  return mapa;
})();
