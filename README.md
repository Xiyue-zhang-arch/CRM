# Pi Native CRM

销售团队用它管理客户、推进商机和安排跟进。主管在同一张看板上核对成交、回款和交付结果，发现异常后可以直接查到对应的账单和任务。

[交互视频](#工作台交互视频) · [经营看板](#跨系统经营看板) · [首页导航](#首页导航) · [Agent 工作台](#agent-工作台) · [快速开始](#快速开始) · [开发文档](#开发文档)

## 工作台交互视频

[![点击查看 33 秒操作视频，主管在工作台选择跨系统经营报告](docs/images/readme/crm-video.jpg)](docs/videos/CRM-3000.mp4)

**[▶ 查看 33 秒交互视频](docs/videos/CRM-3000.mp4)** · [下载 MP4](https://github.com/Xiyue-zhang-arch/CRM/raw/refs/heads/main/docs/videos/CRM-3000.mp4)

- **00:00**　选择跨系统经营报告，以只读模式提交任务。
- **00:08**　全屏查看经营看板，核对逾期回款，切换到任务与验收视图。
- **00:20**　展开任务明细，筛选验收失败的任务，查看负责人和凭证编号。

录屏使用 3000 端口的新版工作台和经营看板组件。任务响应使用本地样本，未调用线上模型或外部财务、验收系统。

## 跨系统经营看板

**近 7 天成交 3,000 元，还有 1,200 元逾期未收。** 团队已完成 5 项任务，其中 3 项未通过验收。主管可以先核对两笔尾款，再安排返工。

![跨系统经营看板展示 14 笔商机的跟进与回款分布、任务完成率、交付验收和异常提醒](docs/images/readme/operations.png)

在 **AI 智能体** 下打开 **Agent–CRM 工作台**，选择 **CRM 主管 Agent**。两个快捷任务均为只读，数据来源不同。

| 快捷任务 | 数据来源 | 适合做什么 |
| --- | --- | --- |
| 经营报告 | 当前权限范围内的 CRM 记录和已接入的数据源 | 检查商机停滞、任务逾期和缺少凭证的交付，报告会标明未接入的来源 |
| 跨系统经营报告 | 当前范围内的 CRM 记录和本地财务、验收记录 | 按商机编号核对回款，按任务编号核对验收结果 |

### 从异常查到凭证

展开 **查看任务与凭证**。账单 `INV-1` 和 `INV-3` 分别逾期 600 元，可以逐笔核对商机编号和到期日。再筛选 **验收失败**，展开锦云科技的交付任务，即可查看负责人、期限和凭证 `ACCEPT-1`。

![两笔逾期账单和三项验收失败任务，首项已展开并显示交付凭证](docs/images/readme/operations-evidence.png)

> 本页截图由当前版本的页面组件在浏览器中渲染，使用独立样本数据。图中的财务和验收记录来自本地接口，尚未连接外部财务或验收系统。

## 首页导航

| 左侧分组 | 功能入口 | 可以解决的问题 |
| --- | --- | --- |
| 客服 | [风险雷达](#风险雷达) | 哪些客户一直在等回复，哪些已经安排了回访？ |
| CRM | [销售漏斗](#销售漏斗) | 每笔商机处在哪个阶段，谁负责推进？ |
| CRM | [联系人](#联系人) | 如何找到客户最近的活动和业务标签？ |
| CRM | [任务](#任务) | 哪些工作已逾期，今天先处理什么？ |
| AI 智能体 | [Agent 工作台](#agent-工作台) | 如何让 Agent 调查商机、准备回复或生成经营报告？ |

### 风险雷达

先看顶部没有安排下一步的客户，再按风险等级检查停滞时间和负责人。对已有回访计划的客户，页面会显示预计跟进时间，避免重复联系。

![风险雷达列出两条缺少下一步安排的需求，并区分严重、存在风险和进行中的记录](docs/images/readme/radar.png)

### 销售漏斗

每列代表一个业务阶段，列头汇总商机数量和金额。可以按负责人、状态、标签或逾期情况筛选。使用左上角的 **切换销售漏斗**，即可在销售业务和电商订单管理之间切换，也可以直接返回列表。

![销售漏斗按初步咨询、需求确认、方案报价、合同洽谈和已成交分列，卡片显示金额与负责人](docs/images/readme/pipeline.png)

### 联系人

按姓名、邮箱或电话搜索客户，结合标签和最近活动时间安排回访。批量整理客户资料时，可以导入 CSV 或检查重复联系人。

![联系人列表展示搜索、标签筛选、最近活动、客户状态和批量导入入口](docs/images/readme/contacts.png)

### 任务

列表按已逾期、今天和本周分组，优先级和截止时间显示在每个任务下方。切换到日历可以按日期安排工作。交付类任务勾选完成后，主管仍可在经营看板核查验收结果。

![任务列表按时间分组，突出显示逾期尾款核实和门店上线确认两项工作](docs/images/readme/tasks.png)

### Agent 工作台

选择 Agent、业务范围和执行模式，再提交任务。工作台会即时显示提交状态，随后展示运行进度和逐步生成的回答。打开 **运行详情** 可核对工具调用、结果和用量。

![CRM 主管 Agent 工作台提供经营报告、跨系统经营报告、漏斗健康检查、跟进队列盘点和运行成本复盘入口](docs/images/readme/workbench.png)

| 内置 Agent | 适用任务 |
| --- | --- |
| CRM 情报员 | 整理客户资料、历史会话和商机，列出判断依据 |
| 销售运营 Agent | 排查停滞商机，安排跟进，更新销售阶段 |
| 客户沟通 Agent | 根据会话和知识库起草回复，核对承诺，提出转人工建议 |
| CRM 主管 Agent | 汇总经营指标，核查回款和交付异常，分派专项调查 |

**执行与审批**　Web 服务保存任务和运行记录，Worker 在后台执行。工具按组织、成员权限和任务范围访问数据。需要审批的操作会停下来等待确认，生成回复草稿不会自动发给客户。

**知识与记忆**　Agent 可检索知识库和已确认的客户记忆。负责人可以查看原文依据、修改或驳回记忆候选。跨多次运行的商机任务还可保存目标、截止时间与验收条件。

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
2. **准备数据库**　仅首次创建空库时，确认 `SUPABASE_DB_URL` 指向目标开发库，并在已安装 Bash 和 `psql` 的环境执行 `pnpm db:migrate`。该命令启用扩展并应用[数据库基线](supabase/baseline.sql)。已有环境按[迁移清单](supabase/migrations/MANIFEST.md)核对待执行的迁移。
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
