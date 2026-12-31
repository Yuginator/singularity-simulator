# Singularity Simulator

开发仓库为 [Yuginator/singularity-simulator](https://github.com/Yuginator/singularity-simulator)，生产分支为 `main`。

游戏从 `site/index.html` 启动，无构建步骤。Vercel 仅发布 `site/`，沿用[原游戏地址](https://ai-cult-worldbuilding.vercel.app)。浏览器按域名和试玩槽分开保存进度。

## 开发入口

| 任务 | 从哪里开始 |
| --- | --- |
| 新产品、阶段、解锁条件、预算、获客加成 | `site/content/catalog.js` |
| 结算顺序、存档保护、迁移 | `site/core/week.js`、`saves.js`、`migrate.js` |
| 招募、满意度、声望、融资 | `site/systems/partners.js`、`reputation.js`、`finance.js` |
| 行业容量、增长、留存、单价及推理成本 | `site/systems/audience.js`、`pricing.js` |
| 企业晋级和降级 | `site/enterprise.js` |
| 星核与竞品的研发路线 | `site/systems/planner.js` 解析前置，`site/genesis.js` 和 `site/systems/rivals.js` 选择目标并调度 |
| 随机对手、经营理念、合作与游说 | `site/systems/industry.js`、`cooperation.js`、`parliament.js` |
| 智能阶段、全球首次突破、对手自我改进与并行研发 | `site/systems/intelligence.js`、`site/ui/industry.js` |
| 竞品发布、市场份额、成本归属 | `site/systems/rivals.js`、`markets.js`、`ledger.js` |
| 算力分配、租用、招聘与扩建 | `site/systems/capacity.js`、`site/ui/resources.js` |
| 就业、消费能力、定价与公众反应 | `site/systems/society.js`、`site/ui/society.js` |
| 季度快照和回看 | `site/quarterly.js`、`site/quarter-view.js` |
| 人物、项目界面 | `site/ui/team.js`、`site/ui/projects.js` |
| 游戏规则与模块组装 | `site/genesis.js`，浏览器和 Node 共用同一套接口 |
| 界面入口、操作和试玩 | `site/play.js`、`site/checkpoints.js` |

周结算先结账，再更新世界、完成项目、续研和调度。已付费的中断项目优先恢复。新机制接入时请保持随机数调用顺序，预览操作在副本上运行。声望模块用同步回调通知季报，回看历史只读快照。

产品编号是存档键。追加产品时保留已有编号，通过 `productJob(id)` 和 `productId(job)` 换算工位。添加新产品或研究方向时还需要迁移旧档中的项目、账本和季度快照，并检查竞品偏好、图标及试玩场景。特殊效果仍由对应系统实现。

`docs/PROJECT_CONTEXT.md` 和 `docs/design-context.txt` 记录早期原型。旧版入口 `company.html` 和 `classic.html` 仍可从游戏菜单打开。

## 验证

运行所有无依赖模拟测试（Node 22 或更高版本）。

```sh
for file in tests/*.cjs; do node "$file" || exit 1; done
```

`tests/replay.cjs` 用五个固定开局检查 260 周的完整存档指纹。规则或存档格式有意变更时，先审查差异，再更新基准。仅调整表现时应保持结果一致。

从仓库根目录运行以下三组研发模拟。要对比两版，可以在两个工作树根目录分别调用同一个脚本的绝对路径。

- `node tests/sim/network.cjs 300` 轮流追求六个文明项目。`hits` 统计每个商业节点在多少局中至少有一家竞品完成，`falseReady` 统计前置未满足却提示可研发的次数。胜率只代表脚本使用的固定策略。
- `node tests/sim/pressure.cjs 120` 使用第一组的前 120 个开局，取第 156 周结算后的资金、净利和信息市场份额中位数。各家公司分别按产品线编号排序，`portfolios` 统计六家对手合起来有几种不同的产品布局，不区分同一条线的版本。
- `node tests/sim/bottlenecks.cjs 30` 为火星基地、神经教育、无人兵工厂各构造 30 个缺少跨线前置的 ASI 开局。只授权产品经营，算力 36–43 卡，资金充足。统计 150 周内完成目标的局数和成功局平均用时。

用相同的 100 个开局对比标准订阅、低价扩张、领先后提价和全免费。每局最多 520 周。

```sh
for strategy in standard discount premium free; do node tests/sim/growth.cjs "$strategy" 100 || exit 1; done
```

`early` 统计进入任一行业前四周内份额过半的局数。`promotions` 依次记录每个阶段的达成局数和达成周数中位数。`majority` 按行业记录过半局数和从获客到过半所需周数中位数。未达成的局不计入中位数。用 `?trial=markets#markets` 查看各行业的实际用户数和上周流动。

`node tests/sim/capacity.cjs 100` 用相同的 100 个开局比较三种算力策略、额外长租 4 卡和提前扩建，共 700 局。每局最多 520 周，区分破产、失控、获胜和未结束。脚本使用同一套扩张打法，不能据此推断普通玩家的胜率。浏览器可用 `?trial=compute` 在同一周对比研发工期、服务和净利。

`node tests/sim/society.cjs 200` 按公司达到的最高智能阶段统计失业率峰值。用 `?trial=society` 进入「失业潮」独立试玩，查看六个市场的需求变化、调价和再就业基金。

桌面端检查需要 Playwright 和 Chromium。在仓库根目录运行 `python3 -m http.server 3000 --directory site`，再运行 `node tests/browser/cleanup.cjs`。可用环境变量 `CHROMIUM` 指定浏览器路径。测试使用隔离的浏览器上下文。


## 随机对手

正常开局按种子生成六家公司，档内的公司编号只用于关联账本、合同和市场记录。`D.fresh(seed, true)` 仅供需要固定初始公司的回归用例和教学场景使用。`?trial=rivals` 从随机行业的第 67 周开始，使用独立存档。点公司卡片，展开「经营理念」可看形成原因与经营影响。

`node tests/sim/industry.cjs 300 1 > /tmp/industry.jsonl` 从种子 1 连跑 300 局。玩家使用相同的扩张策略，选择产品、开源和技术乐观主义，延迟接管以完整观察 208 周。每行记录一局，含开局及第 52、104、208 周结算后的快照。行业领先者仅在仍经营该市场的六家对手中比较，−1 表示没有对手。游说记录的每对数字分别是实际立场、同一时刻去掉对手理念后重算的立场。1 支持，−1 反对，0 不表态。对照结果不写回游戏。

用 `?trial=race` 从全球首次 AGI 突破开始试玩。运行 `node tests/sim/intelligence.cjs 1`，将起始种子依次换成 101 和 201，合计观察 300 局各 208 周的智能竞赛。参数 0 另跑 100 局允许触发结局的对照组，沿用 `play.cjs` 的固定经营策略。

`node tests/sim/cloud.cjs cloud 60` 比较保留人类工程师和尽早改用 AI。把策略名换成 `build`、`bridge`，分别测试扩容只靠自建和建设期间租卡过渡。三组使用相同的 60 个种子，每局 260 周，继续经营到时限的对局记为未完成。退租、切换团队和裁员都是模拟玩家主动操作。

用 `?trial=cloud` 直接试租卡开工、退租和切换工程团队。云卡每卡每周 $3K，退租前持续计费。标准价自建 4 卡需 $160K，单组建设 4 周，投用后每卡每周维护费 $1K。模拟输出中的 `bill156` 为前三年自建投入、维护费、云租金和人类工程师工资之和（万美元，未计临时折扣）。`short156` 为同期总需求超过容量的周数，包含部分降速的周。

### 国家算力保障法

独立试玩档从第 144 周进入同一场听证会。用 `?trial=hearing-start` 旁听或联署，`?trial=hearing-star` 尝试免费教育换豁免，`?trial=hearing-giant` 修改建设许可并游说，`?trial=hearing-fab` 谈芯片供货和授权。重置当前试玩档可以重走其他方案。

正式局首次 ASI 突破满 4 周后，在议会下一次可开会时开始，仅触发一次。审议 12 周，51 票过半。修正案或否决动议未过半则保留政府原案。通过后留 8 周准备，生效前的机房订单保持原工期。云租金、公共服务资格和晶圆厂供货按周结算。同行沿用宏观成本模型。测试见 `tests/hearing.cjs` 和 `tests/browser/hearing.cjs`。

### 派系与国防后勤合同

在「社会与议会 → 派系关系」查看六方的社会影响力、对公司的态度和往来。成为明星企业或率先实现 AGI 后开放。影响力随社会状况变化，合计 100%，不直接换算成国会席位。关系从 −100 到 +100。当前立场只计一次，普通往来在 104 周内逐渐淡化，重大决定长期保留。

企业智能体运营满 4 周、国家安全集团关系 ≥−20 时，公司有机会在议会休会期间收到订单。新订单按最近 4 周平均收入确定 1–8 个仓库，规模在签约与后续修约期间固定。合同只计入公司总收入，不计入市场销售或授权费。签约时显示需增租的云卡，合同结束后云卡仍可手动退租。

- `?trial=factions` 从采购邀约开始，`?trial=audit` 从全单履行 20 周后开始，`?trial=leak` 从未处理违规、合同刚结束时开始。三个档位独立。
- 在 `site/content/faction-stories.js` 定义事件和分支。已有章节 ID 持久化，选择后的延时按结算周数计算。合同数组按周收入（万美元）、卡数、周数排列。当前支持一份专用算力合同。其他事件不要在这份合同期间发出新订单。
- `site/systems/factions.js` 管理关系和事件，`site/ui/factions.js` 负责展示。使用 `node tests/factions.cjs` 验证分支和结算，浏览器测试为 `tests/browser/factions.cjs`。
