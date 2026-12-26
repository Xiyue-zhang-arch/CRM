/**
 * OS QUADROS PRONTOS, POR TIPO DE NEGÓCIO.
 *
 * Existem por duas razões, e a segunda é a que importa mais:
 *
 * 1. São o PLANO B. Quando a chave de IA não está no lugar, não tem saldo, ou o
 *    provedor devolve algo que não vira funil, o passo continua entregando um
 *    quadro que faz sentido — em vez de devolver a pessoa ao funil de
 *    e-commerce que o gatilho semeou. Falhar fechado na ação, aberto na
 *    informação: a tela diz que a sugestão não veio e mostra os prontos.
 *
 * 2. São a RÉGUA. É contra estes exemplos que a sugestão da IA é pedida e
 *    comparada. Sem um alvo concreto, "sugira um funil" devolve cinco colunas
 *    com nomes de manual de vendas ("Prospecção", "MQL", "Fundo de funil") que
 *    não são o que o dono de uma clínica chama as coisas.
 *
 * ⚠️ TODA ETAPA CARREGA O PASSO. Um pacote que só desse os nomes trocaria um
 * quadro errado por um quadro certo e igualmente parado — ver o cabeçalho de
 * `proposta-de-funil.ts` para a medição.
 */
import type { PropostaDeFunil } from "@/lib/onboarding/proposta-de-funil";

export interface PacoteDeFunil {
  id: string;
  /**
   * Como o dono reconhece o próprio negócio nesta lista. Não é o nome do nicho
   * no material de marketing ("vertical de saúde") — é o que ele responderia se
   * alguém perguntasse o que ele faz.
   */
  comoSeApresenta: string;
  proposta: PropostaDeFunil;
}

export const PACOTES: readonly PacoteDeFunil[] = [
  {
    id: "clinica",
    comoSeApresenta: "诊所、门诊或美容院",
    proposta: {
      nome: "预约管理",
      etapas: [
        { nome: "新联系人", passo: "new" },
        { nome: "已回复", passo: "contacted" },
        { nome: "了解情况", passo: "qualifying" },
        { nome: "有意预约", passo: "qualified" },
        { nome: "选择时间", passo: "negotiating" },
        { nome: "预约成功", passo: "won" },
        { nome: "放弃预约", passo: "lost" },
      ],
    },
  },
  {
    id: "imobiliaria",
    comoSeApresenta: "房产中介或经纪人",
    proposta: {
      nome: "房产咨询",
      etapas: [
        { nome: "新意向客户", passo: "new" },
        { nome: "已回复", passo: "contacted" },
        { nome: "了解需求", passo: "qualifying" },
        { nome: "已匹配房源", passo: "qualified" },
        { nome: "安排看房", passo: "negotiating" },
        { nome: "已成交", passo: "won" },
        { nome: "已放弃", passo: "lost" },
      ],
    },
  },
  {
    id: "servicos",
    comoSeApresenta: "企业服务、代理或工程项目",
    proposta: {
      nome: "项目报价",
      etapas: [
        { nome: "新需求", passo: "new" },
        { nome: "已回复", passo: "contacted" },
        { nome: "了解项目", passo: "qualifying" },
        { nome: "已报价", passo: "qualified" },
        { nome: "洽谈中", passo: "negotiating" },
        { nome: "已成交", passo: "won" },
        { nome: "未成交", passo: "lost" },
      ],
    },
  },
  {
    id: "curso",
    comoSeApresenta: "课程、辅导或知识服务",
    proposta: {
      nome: "课程报名",
      etapas: [
        { nome: "新意向客户", passo: "new" },
        { nome: "已回复", passo: "contacted" },
        { nome: "答疑中", passo: "qualifying" },
        { nome: "有意报名", passo: "qualified" },
        { nome: "确认报名条件", passo: "negotiating" },
        { nome: "已报名", passo: "won" },
        { nome: "已放弃", passo: "lost" },
      ],
    },
  },
  {
    id: "loja",
    comoSeApresenta: "网店或实体店",
    proposta: {
      nome: "商品销售",
      etapas: [
        { nome: "新联系人", passo: "new" },
        { nome: "已回复", passo: "contacted" },
        { nome: "挑选商品", passo: "qualifying" },
        { nome: "确认购买", passo: "qualified" },
        { nome: "待付款", passo: "negotiating" },
        { nome: "已付款", passo: "won" },
        { nome: "未购买", passo: "lost" },
      ],
    },
  },
  {
    id: "generico",
    // Último de propósito: quem não se reconhece em nenhum dos outros já leu
    // todos antes de chegar aqui.
    comoSeApresenta: "其他行业",
    proposta: {
      nome: "客户跟进",
      etapas: [
        { nome: "新联系人", passo: "new" },
        { nome: "已回复", passo: "contacted" },
        { nome: "需求确认", passo: "qualifying" },
        { nome: "已发送方案", passo: "qualified" },
        { nome: "洽谈中", passo: "negotiating" },
        { nome: "已成交", passo: "won" },
        { nome: "未成交", passo: "lost" },
      ],
    },
  },
] as const;

/**
 * O pacote de último recurso.
 *
 * Existe como CONSTANTE e não como `PACOTES[0]` porque quem chama precisa de uma
 * garantia de que sempre há um: um índice fixo numa lista editável é a promessa
 * que se quebra na primeira reordenação, e o desfecho seria uma tela de
 * onboarding com `undefined` no lugar do quadro.
 */
export const PACOTE_PADRAO: PacoteDeFunil =
  PACOTES.find((p) => p.id === "generico") ??
  (() => {
    throw new Error("PACOTES sem o pacote genérico — ele é o último recurso do passo do funil");
  })();
