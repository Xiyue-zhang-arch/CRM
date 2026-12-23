# Pi Native CRM

Pi Native CRM 为销售主管提供一张经营看板。主管可以核对成交与回款、追踪任务进度，再根据验收凭证找出需要返工的任务。销售人员可以从商机发起跟进，审核 Agent 起草的回复。

[跨系统经营看板](#跨系统经营看板) · [销售跟进](#销售跟进) · [运行演示](#运行演示) · [快速开始](#快速开始) · [架构说明](docs/architecture/README.md) · [服务接入](docs/integrations/agent-services.md) · [验证记录](docs/testing/system-acceptance-fixes-2026-10-03.md)

## 跨系统经营看板

**3 笔成交，哪两笔还没收齐款？5 项任务已完成，哪三项需要返工？** CRM 主管 Agent 按商机编号核对财务账单，按任务编号核对交付验收记录，把优先处理的事项放在看板顶部。

![经营概览显示 3 笔成交、实收 1,800 元、逾期欠款 1,200 元，环形图展示任务完成率，条形图展示四类异常](docs/images/readme/operations.png)

> 两张截图均由工作台的经营看板组件渲染，使用虚构 CRM 记录和示例短评。财务、验收数据由模拟接口生成，尚未连接真实外部系统。

### 从异常查到凭证

展开 **查看任务与凭证**，可以沿两条线索核查本次经营报告。

| 主管关心的问题 | 看板发现 | 明细中的依据 |
| --- | --- | --- |
| 哪些款项需要跟进？ | 近 7 天成交 ¥3,000，累计实收 ¥1,800 | 账单 `DEMO-INV-1` 和 `DEMO-INV-3` 各逾期 ¥600，可查看对应商机和到期时间 |
| 哪些任务需要返工？ | 5 项任务已完成，2 项验收通过，3 项未通过 | 筛选「验收失败」，展开星桥商贸的交付任务，可查负责人、期限和凭证 `DEMO-ACCEPT-1` |

![展开任务与凭证，显示两笔逾期账单及三项验收失败任务，其中星桥商贸的任务已展开](docs/images/readme/operations-evidence.png)

### 在工作台查看经营报告

按[快速开始](#快速开始)启动 Web 服务和 Worker，配置组织模型。使用主管或管理员账号登录 [Agent 工作台](http://localhost:3000/app/ai/workbench)，选择 **CRM 主管 Agent**，点击下列快捷任务并提交。

- **跨系统经营演示** 使用当前范围内的 CRM 记录和模拟财务、验收数据。保留预填任务原文即可运行，结果随所选范围变化。
- **经营报告** 只读取已接入的数据。财务未接入时实收金额显示为「—」，已完成但缺少验收凭证的任务列为待核验。

两个快捷任务均为只读。看板提供跟进建议，催款和返工仍由负责人安排。

## 销售跟进

**一次跟进，两种结果。** 林晓梅询问企业官网改版的报价。销售人员在商机详情中点击「委托 Agent 跟进」，展开工作台的 **6 步执行记录**，可以看到跟进任务已在演示环境中创建，给客户的回复仍是草稿。

![销售运营 Agent 展开六步执行记录，分别显示本地 CRM 变更和待审核的回复草稿](docs/images/readme/workbench.png)

> 本节的销售跟进截图来自仓库的[交互演示](#运行演示)。页面使用虚构客户和本地模拟结果，不调用在线模型、不写入业务数据库，也不会向客户发送消息。

### 从会话回到商机

在**会话收件箱**选择林晓梅。中间是客户的询价记录，右侧是客户资料和关联商机。销售人员可以直接核对公司、负责人和商机金额。

![会话收件箱并排显示客户列表、林晓梅的询价记录和关联的官网改版商机](docs/images/readme/inbox.png)

在**销售看板**中找到「林晓梅 — 企业官网改版」。这笔 ¥12,800 的商机处于「新客户」阶段，下一步是确认需求。点击卡片即可打开详情，查看备注或委托 Agent 跟进。

![销售看板中的五笔商机按新客户、已联系、方案沟通和已成交分列，卡片显示金额和跟进时间](docs/images/readme/pipeline.png)

### 审核回复与撤销变更

工作台显示本轮结束后，点击「查看待确认草稿与 CRM 变更」。右侧面板分别列出内部任务和客户回复。已创建的内部跟进任务可以撤销，尚未发送的客户回复可以批准或拒绝。演示中的批准仅模拟入队。

![任务与运行记录面板展示可撤销的跟进任务、回复草稿和批准或拒绝按钮](docs/images/readme/review.png)

### 核对报价与交期

另一个案例在**能力实验室**中。星桥商贸希望以 ¥10,000 成交并在 10 月 9 日交付。当前标准价为 ¥12,000，降幅约 16.67%，超过案例设定的 5% 审批门槛。右侧可以核对价格版本和交付规则，确认哪些条件还需审批。

![能力实验室把客户提出的价格和日期与已发布的价格版本、审批规则及交付限制并排展示](docs/images/readme/pricing.png)

## 运行演示

以下命令启动 **3008 端口的静态销售演示**，涵盖收件箱、销售看板、跟进审核和报价实验。体验[跨系统经营看板](#在工作台查看经营报告)请使用 3000 端口的工作台。

静态演示需要 Node.js 22 或更高版本，无需配置数据库或模型密钥。

```bash
git clone https://github.com/Xiyue-zhang-arch/CRM.git
cd CRM
node scripts/serve-agent-demo.mjs
```

1. 打开[会话收件箱](http://127.0.0.1:3008/#/app/inbox)，查看林晓梅的询价。
2. 打开[销售看板](http://127.0.0.1:3008/#/app/pipelines/demo)，点击官网改版商机，选择「委托 Agent 跟进」。
3. 在工作台发送预填任务，展开执行记录，再查看待确认草稿与 CRM 变更。
4. 点击顶部「能力实验室」，选择「开始实验」，查看报价与交期审核。

[演示工作台](http://127.0.0.1:3008/#/app/ai/workbench)还提供「真实模型录制」，用于回放脱敏的历史输入输出、工具调用和评测结果。需要连接自己的数据和模型时，请按[快速开始](#快速开始)启动 Web 服务和 Worker。

## 核心功能

### Agent 工作台

- 以任务和 CRM 对象为入口，支持只读调查与行动模式。
- 在同一条时间线上查看上下文、决策、工具调用、Observation 和状态变化。
- 查看模型绑定、Token 用量、工具次数、预算与终止原因。
- 通过持久化事件和 SSE 续读，在刷新后回放执行过程。

### 四个内置 Agent

| Agent          | 职责                                                          |
| -------------- | ------------------------------------------------------------- |
| CRM 情报员     | 汇总客户、历史会话、商机、知识与记忆，形成带证据的客户画像    |
| 销售运营 Agent | 排查停滞商机、更新字段、调整阶段、安排后续跟进                |
| 客户沟通 Agent | 结合会话和知识起草回复，核对承诺依据，提出转人工动作          |
| CRM 主管 Agent | 生成经营看板，核查商机停滞、回款逾期和验收异常，组织专职 Agent 协作 |

组织预装内置 Agent，并提供可直接选择的场景任务。内置原件保持锁定，通过“复制并定制”创建自己的 Agent；原件跟随组织默认模型，副本固定创建时的模型配置。

### 受控执行 Harness

- Agent 的 CRM 读写经过工具端口，权限、组织作用域和目标范围贯穿执行。
- 按读取、可逆写入、外部动作和不可逆动作分类管理工具。
- 自动执行读取与具备业务补偿能力的写入，对外动作通过人工确认。
- 保存字段差异、审计记录和撤销动作，将批准后的工具结果带回后续执行。
- 支持暂停、恢复、取消、执行租约、重试和累计预算控制。

### 多 Agent 与商机 Mission

- 主管 Agent 组织只读专职 Agent 调查，使用父子 Run 保存各自的上下文与结果。
- 独立调查支持并行执行，父 Run 统一管理业务写入和预算。
- 商机 Mission 保存目标、验收条件、截止时间和跨运行进度。
- 将客户回复、内部协作回复和负责人补充方向接入任务续跑。
- 通过结构化结果、证据核验与方向版本，关联任务判断和 CRM 动作。

### 知识与记忆

- 本地 RAG 与 WeKnora Wiki 检索接口，为回答提供知识来源、页面版本与引用。
- 会话收口和任务完成可生成带原文证据的记忆候选，在报告或联系人页由负责人确认、改写或驳回。
- 已确认记忆支持有效期、锁定、复核与替换；每次模型请求刷新 SQL，报告和草稿展示使用记录并可纠错。
- Mem0 接入检索排序、记忆同步、删除与清理回执。
- 组织记忆、客户记忆、知识材料和运行历史分层管理，SQL 保持业务事实源。[查看记忆闭环与验收](docs/specs/customer-memory-loop.md)。
- 组织 Skill、版本和参考资料加载接口，为 Agent 提供领域能力。

### Eval 与可观测性

- 围绕任务结果、证据、工具可靠性、策略遵守和记忆覆盖进行评测。
- 结合确定性检查、真实模型语义评审与回归样例，保存评分依据。
- Langfuse 接收模型与工具边界的 Trace、用量和 Eval 分数。
- 通过持久化投递队列、去重与重试关联 CRM Run 和外部观测记录。
- 在工作台回看真实模型录制、工具调用及评测结果，复用脱敏验证样例。

## 工作原理

```text
自然语言任务 + CRM 对象
          │
          ▼
上下文构建：CRM · Wiki · Memory · Skills · 历史 Run
          │
          ▼
Pi Agent Loop ◄────────────── 工具结果 / 人工确认
          │                              ▲
          ▼                              │
Harness：权限 · 范围 · 策略 · 预算 · 审批 · 恢复
          │                              │
          ▼                              │
CRM 工具端口 ───────► 业务操作 ───────► Observation
          │
          ▼
CRM 状态变化 + Run Events + Trace + Eval
```

CRM 产品层通过自有接口调用运行内核；Pi 类型封装在适配层中。CRM 数据库保存业务事实，Run、事件与检查点保存执行状态。知识和记忆提供依据，工具负责动作，评测负责反馈。

## 灵活集成

- **模型**：组织级真实凭据、默认模型绑定、固定模型版本，以及 OpenAI、Anthropic、Google 和兼容模型接口。
- **Memory**：Mem0 客户记忆适配器，与 CRM 确认事实、同步队列和生命周期管理衔接。
- **LLM Wiki**：WeKnora 知识检索与来源接口，与本地 RAG、组织知识权限衔接。
- **Trace / Eval**：Langfuse 项目绑定、OTLP Trace 和评测分数投递。
- **WhatsApp**：WAHA 会话与消息工具，将客户沟通纳入审批和审计。
- **飞书内部协作**：企业身份映射、成员绑定、消息队列、回复关联与任务续跑接口。

第三方服务按组织绑定和启用，接入配置由服务端管理。模型凭据与服务凭据在服务端保管，不写入运行事件或提交记录。

## 快速开始

### 本地开发

准备 Node.js 22+、pnpm，以及开发用 Supabase 和 Redis 配置。

```bash
git clone https://github.com/Xiyue-zhang-arch/CRM.git
cd CRM
pnpm install --frozen-lockfile

# 仅在配置文件不存在时创建，保留已有配置
test -e .env.local || cp .env.example .env.local
test -e .env || touch .env
```

按照 [开发配置指南](docs/SETUP.md)填写 Supabase、Redis、应用地址及服务端加密配置；新开发数据库按指南初始化。已有数据库按迁移流程更新。

在不同终端中启动：

```bash
# Web
pnpm dev --port 3000

# Agent 执行进程
pnpm worker

# 本地辅助调度
pnpm dev:crons
```

打开 [本地工作台](http://localhost:3000/app/ai/workbench)，登录后在组织模型配置页绑定真实模型凭据，选择内置 Agent、CRM 对象和任务开始运行。

Mem0、WeKnora 与 Langfuse 的本地服务部署和组织绑定，见 [本地服务指南](infra/local-agent-services/README.md)与[接入契约](docs/integrations/agent-services.md)。

### 常用命令

| 命令                             | 用途                         |
| -------------------------------- | ---------------------------- |
| `pnpm dev`                       | 启动开发 Web 服务            |
| `pnpm worker`                    | 启动 Agent 执行进程          |
| `pnpm dev:crons`                 | 启动本地辅助调度             |
| `pnpm ai:agents:ensure-builtins` | 为已有组织幂等补齐内置 Agent |
| `pnpm typecheck`                 | 类型检查                     |
| `pnpm lint`                      | 代码检查                     |
| `pnpm test:unit`                 | 单元测试                     |
| `pnpm test:db`                   | 数据库不变量与隔离检查       |
| `pnpm test:e2e`                  | 浏览器测试                   |
| `pnpm test:e2e:acceptance`       | 专项验收测试                 |
| `pnpm test:e2e:live`             | 真实模型场景测试             |
| `pnpm build`                     | 构建应用                     |

## 项目状态

当前为内部研发版本，主分支围绕 Agent 工作台、受控 CRM 工具、多 Agent 协作、商机 Mission、知识记忆和 Eval 持续迭代。

- **真实运行记录**：已沉淀真实模型、多 Agent、Mem0 / WeKnora / Langfuse 联调与脱敏回放。[查看运行记录](docs/testing/agent-services-real-run-2026-10-03.md) · [查看三服务联调](docs/testing/local-agent-services-connected-2026-10-03.md)
- **系统复验记录**：2026-10-03 完成单元测试、数据库不变量、关键浏览器场景及真实模型复验。[查看复验报告](docs/testing/system-acceptance-fixes-2026-10-03.md)
- **工程复核记录**：2026-10-05 类型检查、lint、构建与全量单测通过，单测 1,324 个文件、12,958 项通过。[查看工程复核](docs/testing/repository-hygiene-2026-10-05.md)

执行记录用于证明实际链路，业务结果由证据与验收条件核验；详细测量范围保存在对应报告中。

## 技术与目录

基于 Next.js、React、TypeScript、Tailwind CSS、Supabase、Pi Agent Core / Pi AI，以及 Vitest、Playwright 构建。

| 目录                  | 内容                                              |
| --------------------- | ------------------------------------------------- |
| `app/`、`components/` | CRM 页面、Agent 工作台与产品 API                  |
| `lib/`                | CRM 领域逻辑、工具、Harness、知识记忆与服务适配器 |
| `workers/`            | 后台 Agent 执行                                   |
| `supabase/`           | 数据库基线、迁移与权限规则                        |
| `infra/`              | 服务部署与接入配置                                |
| `tests/`              | 单元、数据库与浏览器测试                          |
| `examples/`           | 演示场景与回放入口                                |
| `docs/`               | 架构、规格、配置与验证记录                        |
| `evidence/`           | 文档引用的验证证据                                |

本地输出放在 `output/`、`tmp/` 或 `scratchpad/`，历史交接放在 `docs/handoffs/`。环境文件、真实凭据、客户数据和数据库备份不进入版本库。

## 文档

- [文档入口](docs/index.md)
- [Agent 架构](docs/architecture/README.md)
- [商机 Mission 与执行状态](docs/architecture/mission-state.md)
- [飞书内部协作接口](docs/architecture/internal-collaboration-feishu.md)
- [Memory、Wiki 与 Langfuse 接入](docs/integrations/agent-services.md)
- [本地服务启动与联调](infra/local-agent-services/README.md)
- [专项 E2E 测试入口](tests/e2e/configs/README.md)

内部开发先阅读 [AGENTS.md](AGENTS.md)与[CLAUDE.md](CLAUDE.md)。本项目包含继承代码，遵循 [MIT 许可及原版权声明](LICENSE)。
