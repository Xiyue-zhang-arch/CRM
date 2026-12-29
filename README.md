# Pi Native CRM

销售人员可以在一个工作区里筛选潜在客户、推进报价、跟进交付。主管能从销量下降或客户久未跟进的提示进入调查，请 Agent 整理证据，审批处理方案，再凭执行结果决定结案或继续跟进。

[工作台](#今日工作台) · [客户拓展](#客户开发与沟通) · [销售推进](#销售推进) · [订单与结算](#订单与结算) · [经营异常与复盘](#经营异常与复盘) · [跨系统经营看板](#跨系统经营看板) · [33 秒视频](#工作台交互视频) · [快速开始](#快速开始)

## 今日工作台

销售人员打开首页就能查看客户消息、在途商机和即将到期的任务。主管还能看到团队的商机金额、各阶段分布和最近的 Agent 调查记录。点击一条运行记录可以回到工作台查看详情。

![主管首页与新版侧栏，展示客户数量、商机金额、Agent 活动、到期任务和销售漏斗](docs/images/readme/home.png)

| 侧栏分组 | 从哪里开始 | 要做的决定 |
| --- | --- | --- |
| 我的工作 | 今日工作台、Agent–CRM 工作台、任务、日程 | 今天先跟进谁，哪些事项需要主管介入？ |
| 客户开发与沟通 | 客户拓展、会话收件箱、联系人、快速回复 | 哪些企业值得核实，客户上次提出了什么要求？ |
| 销售推进 | 销售漏斗、风险雷达、跟进、产品 | 哪笔商机卡在报价阶段，是否已约好下次沟通？ |
| 订单与结算 | 服务单、账单 | 哪些服务已结算，实际收到多少款项？ |
| 经营管理 | 经营异常与复盘、绩效、广告、活动 | 异常依据是什么，处理后是否已有证据支持结案？ |

管理员还可以在 **AI 管理中心**、**渠道接入** 和 **设置** 中维护分配规则、消息渠道与团队权限。菜单随角色和组织配置变化。

## 经营异常与复盘

**一款打印机最近 7 天结算了 42 件，比前四周周均的 60 件少了 18 件。如何判断是否需要补货？**

在 **经营管理** 中打开 **经营异常与复盘**。主管先点 **查看来源** 核对服务单，再点 **请主管 Agent 调查**。工作台会带入当前异常的数值、时间范围和来源，等待用户提交只读调查。缺货、促销结束、结算延迟都需要逐项核实。

![异常调查页展示成交商机、结算明细、客户跟进风险，以及桌面条码打印机下降 30% 的调查依据和备选方案](docs/images/readme/investigation.png)

| 主管审批 | 执行与验收 |
| --- | --- |
| ![主管检查仓库日报编号、负责人和截止日期，可以批准派单或退回](docs/images/readme/approval.png) | ![任务已完成，主管查看最新观测与仓库日报，选择结案或转回调查](docs/images/readme/verification.png) |
| 批准前再次核对异常和负责人。批准后系统创建一条高优先级内部任务。 | 仓库日报确认缺货两天，仍缺少受影响的订单数。主管可记录证据缺口，转回调查。 |

**任务完成后仍需验收。** 负责人在任务列表登记进度，主管回到原调查记录核对最新数据和凭证。审批只授权创建内部任务，对外发消息、付款和调拨都需要另行授权。

<details>
<summary>查看销量和客户风险的判定规则</summary>

- **销量**按组织时区取最近 7 个完整自然日，与此前四周的周均值比较。前四周每周都有记录、周均至少 5 件、本期有结算数据且降幅达到 20% 时提示。全组织本期无记录时，先检查数据同步。
- **统计范围**包括已结算且未冲销的商品和服务明细，按同名项目汇总。同名项目可能包含不同规格，核实单品原因时应回查订单。成交商机数单独统计。
- **客户风险**来自风险雷达，检查最多 500 笔开放商机，排除已有有效跟进安排的记录。调查中可以打开客户资料，核对上次沟通和已约定的下一步。

详见[业务改造与验收方案](docs/crm-operations-plan.md)。

</details>

## 客户开发与沟通

管理员在 **客户拓展** 中选定市场、地区和行业，填写目标词与排除词。下图以新加坡包装设备经销商为例。第一家企业同时命中两个目标词，最后一家命中排除词，无法加入本次触达。

![目标客户初筛显示四家企业的匹配依据、公开资料检索入口和本次选中的一家企业](docs/images/readme/prospecting.png)

企业搜索需要配置 Apify。可选的 Brave Search 会返回公开网页的标题、摘要和原文链接，供销售核对主体和业务范围。名称和行业只用于初筛，采购意向需要另行确认。勾选企业不会发送消息。

[查看联系人列表](docs/images/readme/contacts.png) · [查看客户搜索配置与额度说明](docs/crm-operations-plan.md#一期操作与配置)

## 销售推进

销售漏斗按业务阶段展示商机。列头汇总数量与金额，卡片显示客户、负责人和停滞时间。通过 **切换销售漏斗** 可以在企业销售与电商订单之间切换。

![销售漏斗从初步咨询、需求确认、方案报价到合同洽谈，按阶段汇总商机](docs/images/readme/pipeline.png)

| 风险雷达 | 跟进任务 |
| --- | --- |
| ![风险雷达优先显示缺少下一步安排的客户](docs/images/readme/radar.png) | ![任务列表按逾期、今天和本周分组](docs/images/readme/tasks.png) |
| 优先看没有下一步安排的客户，再核对负责人和回访时间。 | 按截止时间安排工作，登记执行状态。经营异常派发的任务也在这里处理。 |

## 订单与结算

用 **服务单** 记录项目与结算明细，在 **账单** 按日期核对收支。图中 16 张服务单合计计费 12,800，已付款记录合计 11,200。两者统计范围不同，判断是否逾期还需要核对付款期限和具体账单。

![账单按日期汇总收入、支出、余额、客单价，并按付款方式、服务项目、客户和负责人展开](docs/images/readme/billing.png)

## 跨系统经营看板

在 **我的工作** 中打开 **Agent–CRM 工作台**，选择 **CRM 主管 Agent**。经营报告按当前组织和权限读取可用的数据源。跨系统经营报告可以用本地财务与验收接口演示核对过程。

![跨系统经营看板同时展示销售、回款、任务进度、验收结果和异常提醒](docs/images/readme/operations.png)

展开 **查看任务与凭证**，按商机编号核对账单，按任务编号核对验收结果。下图中两笔账单各逾期 600 元。筛选 **验收失败** 后，可以展开任务，查看负责人、期限和凭证编号。

![两笔逾期账单及三项验收失败任务，第一项展开显示交付凭证](docs/images/readme/operations-evidence.png)

## Agent 工作台

选择业务范围和执行模式后提交任务。工作台显示进度和回答，**运行详情** 保留工具调用、结果和用量。Web 服务保存运行记录，Worker 在后台执行。需要审批的操作会暂停等待确认。

| 内置 Agent | 适用任务 |
| --- | --- |
| CRM 情报员 | 核对客户资料、历史会话和商机，列出判断依据 |
| 销售运营 Agent | 排查停滞商机，安排跟进，更新销售阶段 |
| 客户沟通 Agent | 根据会话和知识库起草回复，核对承诺并建议何时转人工 |
| CRM 主管 Agent | 汇总经营指标，核查回款与交付异常，发起专项调查 |

[查看工作台界面](docs/images/readme/workbench.png) · [了解客户记忆与来源核验](docs/specs/customer-memory-loop.md)

## 工作台交互视频

[![播放 33 秒工作台操作视频，查看主管如何生成报告并核对交付凭证](docs/images/readme/crm-video.jpg)](docs/videos/CRM-3000.mp4)

[查看视频](docs/videos/CRM-3000.mp4) · [下载 MP4](https://github.com/Xiyue-zhang-arch/CRM/raw/refs/heads/main/docs/videos/CRM-3000.mp4)

**00:00** 提交只读经营报告　 **00:08** 切换任务和验收视图　 **00:20** 筛选验收失败任务，核对凭证

> 图中数据仅用于说明功能。新版首页、客户初筛、账单与异常处理截图使用当前 React 组件和 3000 主应用样式，在浏览器中载入示例数据。部分销售页面和视频保留了先前版本的侧栏，入口以本页首图为准。视频使用本地任务响应，未调用线上模型或外部财务、验收系统。

## 快速开始

准备 Node.js 22 或更高版本、pnpm 9.15.9、Supabase 和 Redis。以下使用 PowerShell，已有项目可跳过克隆步骤。

```powershell
git clone https://github.com/Xiyue-zhang-arch/CRM.git
Set-Location CRM
pnpm install --frozen-lockfile

if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
if (-not (Test-Path .env)) { New-Item -ItemType File .env }
```

1. **配置环境**　在 `.env.local` 填写 Supabase 地址、认证密钥、数据库连接串、Redis 和服务端加密配置。将 `NEXT_PUBLIC_APP_URL` 设为 `http://localhost:3000`。使用自己的账号时，设置 `CRM_DEMO_MODE=false`。详见[开发配置指南](docs/SETUP.md)。
2. **准备数据库**　仅首次创建空库时，确认 `SUPABASE_DB_URL` 指向目标开发库，并在已安装 Bash 和 `psql` 的环境执行 `pnpm db:migrate`。该命令启用扩展并应用[数据库基线](supabase/baseline.sql)。已有环境按[迁移清单](supabase/migrations/MANIFEST.md)核对待执行的迁移。启用经营异常与复盘前，请确认已应用 [0416 经营调查迁移](supabase/migrations/20261228090000_0416_operating_cases.sql)。
3. **启动服务**　在项目根目录的不同终端分别运行下表命令。

| 命令 | 用途 |
| --- | --- |
| `pnpm dev --port 3000` | 启动 Web 页面和 API |
| `pnpm worker` | 消费队列中的任务，执行 Agent |
| `pnpm dev:crons` | 需要本地定时调度时启动 |

打开[登录页](http://localhost:3000/login)，使用邮箱、用户名或已验证的手机号登录。用户名取已验证邮箱中 `@` 前的部分，且该前缀须唯一。确认账号已加入组织，再为组织配置模型凭据和默认模型，即可进入 [Agent 工作台](http://localhost:3000/app/ai/workbench)。

## 开发文档

项目采用 Next.js、React、TypeScript、Tailwind CSS、Supabase 和 Pi Agent Core。页面与 API 位于 `app/`，业务逻辑和工具在 `lib/`，后台执行进程在 `workers/`。

| 主题 | 入口 |
| --- | --- |
| 架构与业务 | [文档目录](docs/index.md) · [Agent 架构](docs/architecture/README.md) · [商机任务状态](docs/architecture/mission-state.md) · [客户记忆](docs/specs/customer-memory-loop.md) |
| 外部服务 | [Mem0、WeKnora 与 Langfuse](docs/integrations/agent-services.md) · [本地部署](infra/local-agent-services/README.md) · [飞书协作](docs/architecture/internal-collaboration-feishu.md) |
| 测试与验收 | [浏览器测试配置](tests/e2e/configs/README.md) · [历史验收记录](docs/testing/system-acceptance-fixes-2026-10-03.md) |

常用检查包括 `pnpm typecheck`、`pnpm lint` 和 `pnpm test:unit`。数据库检查使用 `pnpm test:db`，浏览器测试使用 `pnpm test:e2e`。请为测试准备独立数据库。

本项目保留原版权声明，遵循 [MIT 许可证](LICENSE)。
