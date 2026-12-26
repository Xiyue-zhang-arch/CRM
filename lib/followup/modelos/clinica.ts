/**
 * OS QUATRO FOLLOW-UPS DE UMA CLÍNICA — consulta, exame, cirurgia e falta.
 *
 * São as quatro vezes em que um paciente some no meio do caminho, e cada uma
 * tem um relógio próprio: quem parou de responder no meio da marcação volta em
 * dias; quem está decidindo uma cirurgia volta em semanas, e cobrar esse em
 * dias é o jeito mais rápido de virar bloqueio. Por isso são quatro modelos e
 * não um com prazos configuráveis: o prazo É o modelo.
 *
 * ⚠️ TRÊS REGRAS QUE OS TEXTOS OBEDECEM, E QUE NÃO SÃO ESTILO:
 *
 * 1. **Nenhum texto nomeia doença, exame, especialidade ou procedimento.**
 *    "o exame que o médico pediu", nunca o nome do exame. Dado de saúde é dado
 *    pessoal SENSÍVEL (LGPD art. 11), e a mensagem aparece na tela de bloqueio
 *    do celular, às vezes lida por outra pessoa. O modo `text` do nó de ação não interpola nada
 *    — não há como um campo da ficha vazar para dentro da mensagem, e
 *    `modelos.test.ts` reprova texto com `{{` para que continue assim.
 * 2. **Nenhum texto promete horário, preço ou prazo clínico.** "posso ver os
 *    horários", nunca "tenho quinta às 14h": a mensagem é escrita hoje e enviada
 *    daqui a três semanas, e a agenda não é consultada para montá-la.
 * 3. **Nenhum texto nomeia a clínica.** Uma imagem serve todas as marcas
 *    (doutrina de marca própria); o nome do remetente já vai no canal.
 *
 * ⚠️ `cancel_on_reply: true` NOS QUATRO, e é a decisão de produto mais
 * importante deste arquivo. Respondeu qualquer coisa — "oi", "quem é?", "pode
 * ser quinta" — a inscrição é CANCELADA (`outcome='replied'`) e a conversa volta
 * para quem atende, agente ou humano. O contrário (o fluxo seguir roteando por
 * palavra-chave) põe um robô falando por cima de um paciente que acabou de
 * responder uma pergunta de saúde. Quem marca a consulta é o atendimento, que
 * tem a agenda na mão; o follow-up só existe para o silêncio.
 */
import type { ModeloDeFollowup } from "./tipos";
import { montarEscada } from "./escada";

const MIN_MS = 60_000;
const DIA_MS = 86_400_000;

/** Quem responde um follow-up está falando com o atendimento, não com o fluxo. */
const O_ATENDIMENTO_ASSUME = "客户已回复，由客服继续沟通。";

export const MODELOS_DE_CLINICA: readonly ModeloDeFollowup[] = [
  {
    id: "clinica-consulta-retomada",
    nicho: "clinica",
    nome: "就诊预约跟进",
    jornada: "Consulta",
    resumo:
      "O paciente perguntou sobre consulta, a conversa parou antes de marcar e ninguém voltou nela.",
    oQueDispara: "Um dia inteiro sem o paciente responder, com a marcação em aberto.",
    pedeEtapa: false,
    // `pause`: atendente assumiu a conversa, o follow-up espera. Não cancela —
    // se o atendimento não fechar a marcação, a escada continua de onde parou.
    handoffPolicy: "pause",
    gatilho: () => ({
      kind: "silence",
      params: { threshold_minutes: 24 * 60 },
      cancel_on_reply: true,
    }),
    grafo: montarEscada({
      prazoDeRespostaMs: 2 * DIA_MS,
      sim: { rotulo: "希望预约", padrao: "帮我预约" },
      notaDeResposta: O_ATENDIMENTO_ASSUME,
      toques: [
        {
          rotulo: "跟进预约",
          texto:
            "你好，上次咨询后还没有确定时间。如果仍有需要，可以回复“帮我预约”，我来查询可选时段。",
        },
        {
          esperaAntesMs: 2 * DIA_MS,
          rotulo: "询问方便的时段",
          texto:
            "你好，如果还想预约，请告诉我上午还是下午方便，我会根据你的时间查询。",
        },
        {
          esperaAntesMs: 4 * DIA_MS,
          rotulo: "最后一次提醒",
          texto:
            "这是本次预约的最后一次提醒。如果之后有需要，随时可以回复这条消息。",
        },
      ],
    }),
  },

  {
    id: "clinica-exame-marcar",
    nicho: "clinica",
    nome: "检查预约跟进",
    jornada: "Exame",
    resumo:
      "Saiu o pedido de exame e o paciente ainda não marcou. O fluxo cobra por duas semanas e sai de cena.",
    oQueDispara: "O negócio entrar na etapa do funil que você escolher.",
    pedeEtapa: true,
    handoffPolicy: "pause",
    gatilho: ({ stageId }) => ({
      kind: "stage_change",
      params: { stage_id: stageId! },
      cancel_on_reply: true,
    }),
    grafo: montarEscada({
      prazoDeRespostaMs: 3 * DIA_MS,
      sim: { rotulo: "希望预约", padrao: "帮我预约" },
      notaDeResposta: O_ATENDIMENTO_ASSUME,
      toques: [
        {
          // Um dia de espera, e não zero: a etapa quase sempre muda DURANTE a
          // conversa, e mandar na mesma hora é falar por cima de quem atende.
          esperaAntesMs: DIA_MS,
          rotulo: "询问预约意向",
          texto:
            "你好，你之前咨询的检查还没有预约。如需查询可选时段，请回复“帮我预约”。",
        },
        {
          esperaAntesMs: 3 * DIA_MS,
          rotulo: "询问方便的时段",
          texto:
            "你好，如果还需要安排检查，可以告诉我上午或下午哪个时段更方便。",
        },
        {
          esperaAntesMs: 5 * DIA_MS,
          rotulo: "结束预约跟进",
          texto:
            "这是本次检查预约的最后一次提醒。如果已经在别处安排好了，可以告诉我，我会结束跟进。",
        },
      ],
    }),
  },

  {
    id: "clinica-cirurgia-decisao",
    nicho: "clinica",
    nome: "术前咨询跟进",
    jornada: "Cirurgia",
    resumo:
      "Quem foi avaliado e não marcou não desistiu: está decidindo. O fluxo acompanha por quase três meses, sem pressionar.",
    oQueDispara: "O negócio entrar na etapa do funil que você escolher.",
    pedeEtapa: true,
    // `pause` também aqui: a decisão de uma cirurgia passa por conversa com
    // médico e família, e essa conversa é sempre humana. O fluxo espera.
    handoffPolicy: "pause",
    gatilho: ({ stageId }) => ({
      kind: "stage_change",
      params: { stage_id: stageId! },
      cancel_on_reply: true,
    }),
    grafo: montarEscada({
      prazoDeRespostaMs: 5 * DIA_MS,
      sim: { rotulo: "希望继续咨询", padrao: "继续咨询" },
      notaDeResposta: O_ATENDIMENTO_ASSUME,
      toques: [
        {
          esperaAntesMs: 3 * DIA_MS,
          rotulo: "询问是否需要答疑",
          texto:
            "你好，上次沟通后还有哪些疑问？你可以在这里留言，不必急着作决定。",
        },
        {
          esperaAntesMs: 10 * DIA_MS,
          rotulo: "确认安排和准备事项",
          texto:
            "你好，如果想再了解安排、准备事项或可选日期，可以留言，我会请同事协助。",
        },
        {
          esperaAntesMs: 21 * DIA_MS,
          rotulo: "邀请继续咨询",
          texto:
            "距离上次沟通已经有一段时间。如果希望再次咨询，请回复“继续咨询”，我来联系团队确认时间。",
        },
        {
          esperaAntesMs: 30 * DIA_MS,
          rotulo: "告知后续联系方式",
          texto:
            "这是本次咨询的最后一次提醒。以后需要继续沟通时，随时可以在这里留言。",
        },
      ],
    }),
  },

  {
    id: "clinica-falta-remarcar",
    nicho: "clinica",
    nome: "未到场改期跟进",
    jornada: "Falta",
    resumo:
      "A falta foi confirmada na agenda e o horário ficou vago. O fluxo oferece outra data em vez de deixar o paciente sumir.",
    oQueDispara: "Alguém confirmar na agenda que o paciente não compareceu.",
    pedeEtapa: false,
    handoffPolicy: "pause",
    gatilho: () => ({ kind: "appointment_no_show", cancel_on_reply: true }),
    grafo: montarEscada({
      prazoDeRespostaMs: 2 * DIA_MS,
      sim: { rotulo: "希望改期", padrao: "帮我改期" },
      notaDeResposta: O_ATENDIMENTO_ASSUME,
      toques: [
        {
          // Duas horas, não na mesma hora: a confirmação da falta costuma ser
          // registrada logo depois do horário, e o paciente pode estar a
          // caminho, preso no trânsito ou resolvendo o que o fez faltar.
          esperaAntesMs: 120 * MIN_MS,
          rotulo: "询问改期意向",
          texto:
            "你好，今天没能按原定时间见面。如需另选日期，请回复“帮我改期”，我来查询可用时段。",
        },
        {
          esperaAntesMs: 2 * DIA_MS,
          rotulo: "询问日期和时段",
          texto:
            "你好，如果希望调整时间，请告诉我星期几和哪个时段更方便，我来查询。",
        },
        {
          esperaAntesMs: 5 * DIA_MS,
          rotulo: "结束跟进",
          texto:
            "如果之后想重新安排时间，可以直接回复这条消息。此次提醒后，我们将停止跟进。",
        },
      ],
    }),
  },
];
