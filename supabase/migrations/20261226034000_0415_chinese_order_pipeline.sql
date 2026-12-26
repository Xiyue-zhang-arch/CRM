-- Localize the built-in order board without changing its integration keys or sales flags.
CREATE OR REPLACE FUNCTION "public"."fn_seed_default_pipeline_for_org"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
declare
  v_pipeline_id uuid;
  v_position numeric := 1000;
  r record;
begin
  insert into public.crm_pipelines (organization_id, name, slug, is_default, position)
  values (new.id, '电商订单管理', 'pedidos', true, 1000)
  returning id into v_pipeline_id;

  for r in
    select * from (values
      ('购物车未结算',  'carrinho_abandonado',  false, false),
      ('待付款', 'aguardando_pagamento', false, false),
      ('已付款',                 'pago',                 true,  false),
      ('备货中',        'em_separacao',         false, false),
      ('已发货',              'enviado',              false, false),
      ('已签收',             'entregue',             false, false),
      ('售后服务',           'pos_venda',            false, false),
      ('已取消',            'cancelado',            false, true)
    ) as t(stage_name, stage_slug, won, lost)
  loop
    insert into public.crm_stages (organization_id, pipeline_id, name, slug, position, is_won, is_lost)
    values (new.id, v_pipeline_id, r.stage_name, r.stage_slug, v_position, r.won, r.lost);
    v_position := v_position + 1000;
  end loop;

  return new;
end$$;

-- Preserve names edited by an operator.
update public.crm_pipelines set name = '电商订单管理'
where slug = 'pedidos' and name = 'Pedidos';

update public.crm_stages s set name = names.label
from public.crm_pipelines p, (values
  ('carrinho_abandonado', 'Carrinho abandonado', '购物车未结算'),
  ('aguardando_pagamento', 'Aguardando pagamento', '待付款'),
  ('pago', 'Pago', '已付款'),
  ('em_separacao', 'Em separação', '备货中'),
  ('enviado', 'Enviado', '已发货'),
  ('entregue', 'Entregue', '已签收'),
  ('pos_venda', 'Pós-venda', '售后服务'),
  ('cancelado', 'Cancelado', '已取消')
) as names(slug, original, label)
where p.slug = 'pedidos' and s.pipeline_id = p.id and s.organization_id = p.organization_id
  and s.slug = names.slug and s.name = names.original;

create or replace function public.fn_semear_tipos_de_agendamento(p_organization_id uuid)
returns integer
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_criados integer := 0;
  r record;
begin
  for r in
    select * from (values
      ('咨询',    'consulta',    'consulta', 30, 1000::numeric),
      ('会议',     'reuniao',     'reuniao',  30, 2000::numeric),
      ('客户接待', 'atendimento', 'outro',    30, 3000::numeric)
    ) as t(nome, slug, categoria, duracao, posicao)
  loop
    insert into public.calendar_event_types
      (organization_id, name, slug, category, duration_minutes, position)
    values
      (p_organization_id, r.nome, r.slug, r.categoria, r.duracao, r.posicao)
    on conflict (organization_id, slug) do nothing;

    if found then
      v_criados := v_criados + 1;
    end if;
  end loop;

  return v_criados;
end;
$$;

-- 默认语言只影响新记录，保留已设置的客户偏好。
alter table public.organizations alter column locale set default 'zh-CN';
alter table public.ai_faq_items alter column locale set default 'zh-CN';

update public.calendar_event_types e set name = names.label
from (values
  ('consulta', 'Consulta', '咨询'),
  ('reuniao', 'Reunião', '会议'),
  ('atendimento', 'Atendimento', '客户接待')
) as names(slug, original, label)
where e.slug = names.slug and e.name = names.original;

-- 仅更新内置模型的原始说明，不改变模型标识、定价字段或用户配置。
update public.ai_models m set description = names.label
from (values
  ('Cheap/fast — atendimentos curtos e classificação', '响应快、成本低，适合简短咨询和分类。'),
  ('Flagship Anthropic — raciocínio complexo', 'Anthropic 旗舰模型，适合复杂推理。'),
  ('Geração anterior do Opus.', '上一代 Opus 模型。'),
  ('O mais capaz da Anthropic para trabalho agêntico complexo.', '适合需要多步推理的复杂智能体任务。'),
  ('Default recomendado — equilíbrio custo/qualidade', '默认推荐，兼顾成本和质量。'),
  ('Alto desempenho para atendimento e agentes. Preço de introdução ($2/$10 por milhão) até 31/08/2026; depois volta a $3/$15 — reveja este preço nessa data.', '适合客服和智能体任务。目录记录的优惠期截至 2026 年 8 月 31 日，之后每百万输入和输出词元的价格分别从 2 和 10 美元调整为 3 和 15 美元，请核对当前价格。'),
  ('O mais barato da DeepSeek, para atendimento de volume. Tem desconto automático do trecho repetido da conversa.', '适合大批量客服会话，重复上下文可享受缓存优惠。'),
  ('O mais capaz da linha v4, para conversas que exigem raciocínio. Também desconta o trecho repetido da conversa.', '适合需要推理的复杂对话，重复上下文可享受缓存优惠。'),
  ('Cheap/fast Google', 'Google 低成本快速模型。'),
  ('O mais barato da linha Gemini.', 'Gemini 系列的低成本模型。'),
  ('Flagship Google', 'Google 旗舰模型。'),
  ('Prévia; preço sobe para $4/$18 por milhão acima de 200 mil tokens de entrada.', '预览版。输入超过 20 万词元时，目录标注的每百万输入和输出词元价格分别为 4 和 18 美元。'),
  ('Compat — uso legado', '兼容旧版应用。'),
  ('Flagship OpenAI', 'OpenAI 旗舰模型。'),
  ('Cheap/fast OpenAI', 'OpenAI 低成本快速模型。'),
  ('Raciocínio estendido; custo alto.', '支持深度推理，成本较高。'),
  ('O mais barato da linha 5.6, para classificação e tarefas simples.', '5.6 系列低成本模型，适合分类和简单任务。'),
  ('O mais capaz da linha 5.6.', '5.6 系列高性能模型。'),
  ('Equilíbrio de custo e capacidade da linha 5.6.', '5.6 系列均衡型模型，兼顾成本和能力。'),
  ('O modelo que indexa e consulta o seu material. Trocar exige reindexar tudo de uma vez.', '用于知识库索引与检索。更换模型后需重建全部索引。')
) as names(original, label)
where m.description = names.original;
