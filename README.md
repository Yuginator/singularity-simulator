# Singularity Simulator

开发仓库为 [Yuginator/singularity-simulator](https://github.com/Yuginator/singularity-simulator)，生产分支为 `main`。

游戏从 `site/index.html` 启动，无构建步骤。Vercel 仅发布 `site/`，沿用[原游戏地址](https://ai-cult-worldbuilding.vercel.app)。浏览器按域名和试玩槽分开保存进度。

## 第一次接手

从仓库根目录启动静态服务器，在浏览器打开 <http://127.0.0.1:3000/>。加上 `?trial=compute` 可直接进入算力不足的场景，使用独立存档。

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory site
```

先跟踪一个完整操作。以调价为例，`site/ui/pricing.js` 展示报价，`site/play.js` 的 `respond` 检查待处理事件和只读状态，`site/ui/commerce-actions.js` 转交规则层执行。浏览器和 Node 共用 `site/genesis.js` 组装的游戏接口 `D`。一局可保存的状态是 `g`，由 `D.fresh(seed)` 创建。用 `node tests/browser/preview.cjs` 检查取消、刷新和确认三个动作，首次运行的环境配置见[验证](#验证)。

浏览器按 `site/index.html` 的脚本顺序加载。新增共用模块时，同时接入浏览器入口与 Node 的 CommonJS 依赖，保持规则层不依赖 DOM。旧版入口 `company.html` 和 `classic.html` 仍可从菜单打开，改共享资源时也要检查这两个页面。

## 开发入口

| 任务 | 从哪里开始 |
| --- | --- |
| 新产品、阶段、解锁条件、预算、获客加成 | `site/content/catalog.js` |
| 周结算、存档格式与迁移 | `site/core/week.js`、`schema.js`、`saves.js`、`migrate.js` |
| 经营预测与实际扣费 | `site/systems/economy.js`、`ledger.js` |
| 法案、派系立场与理念树 | `site/content/policy.js`、`site/values.js`、`site/systems/legislation.js`、`parliament.js` |
| 文明项目、终局与剧情 | `site/content/catalog.js` 的 `worldSpecs`、`site/systems/civilization.js`、`economy-crisis.js`、`economy-acts.js`、`defense.js` |
| 人物身份、头像与历史记录 | `site/core/people.js`、`site/systems/careers.js`、`site/quarterly.js` |
| 招募、满意度、声望、融资 | `site/systems/partners.js`、`reputation.js`、`finance.js` |
| 行业容量、增长、留存、单价及推理成本 | `site/systems/audience.js`、`pricing.js` |
| 企业晋级和降级 | `site/enterprise.js` |
| 星核与竞品的研发路线 | `site/systems/planner.js` 解析前置，`site/genesis.js` 和 `site/systems/rivals.js` 选择目标并调度 |
| 随机对手、经营理念、合作与游说 | `site/systems/industry.js`、`cooperation.js`、`parliament.js` |
| 智能阶段、全球首次突破、对手自我改进与并行研发 | `site/systems/intelligence.js`、`site/ui/industry.js` |
| 竞品发布、市场份额、成本归属 | `site/systems/rivals.js`、`markets.js`、`ledger.js` |
| 算力分配、租用、招聘与扩建 | `site/systems/cloud.js`、`site/systems/rival-cloud.js`、`site/systems/capacity.js`、`site/ui/resources.js` |
| 就业、消费能力、定价与公众反应 | `site/systems/society.js`、`site/ui/society.js` |
| 季度快照和回看 | `site/quarterly.js`、`site/quarter-view.js` |
| 人物、项目界面 | `site/ui/team.js`、`site/ui/projects.js` |
| 游戏规则与模块组装 | `site/genesis.js`，浏览器和 Node 共用同一套接口 |
| 界面操作与试玩 | `site/play.js`、`site/ui/*-actions.js`、`site/content/trials.js`、`site/checkpoints.js` |

### 修改规则时保持的约定

- **周结算**　`D.tick(g)` 在待选事件或已结束时返回 `false`。无界面调用跳过发布选择时走零开销方案。优先恢复已付费的中断项目，再结账、更新世界、完成项目、续研和调度，最后处理季度与下一周的事件。随机数调用顺序会影响整局。核对 `tests/operations.cjs`、`tests/replay.cjs`。
- **预计与实际**　查询和渲染不应改变本局。预览包含调价、重新分配算力等写操作时，在副本上模拟。确认时重新校验，账本在结算时扣费。核对 `tests/economy.cjs`、`tests/browser/preview.cjs`。
- **存档**　产品、市场、权限和政策编号已经写进存档，追加编号，保留旧值。改变产品、市场或权限数组长度时，在 `core/schema.js` 追加版本，在 `core/migrate.js` 补齐已知旧版并核对账本和季度快照。未知版本、长度不符的带版本存档应被保护。核对 `tests/saves.cjs`、`tests/invariants.cjs`。
- **人物**　候选槽位可以复用，头像可以改变。新记录用 `People.id` 或 `People.snapshot` 保存身份，用 `People.matches` 核对人物。季报和发布会保留当时的姓名与头像。核对 `tests/interviews.cjs`、`tests/quarterly.cjs`。

### 常见改动清单

| 想增加什么 | 同时检查哪些地方 | 先跑哪些测试 |
| --- | --- | --- |
| 产品或文明项目 | 在目录定义稳定键、前置、市场和预算，用 `productJob(id)` 与 `productId(job)` 换算工位。补 `ui/network-layout.js` 坐标、图标、竞品偏好和存档迁移。文明项目另填 `worldSpecs` 的 `flow` 和 `endingIds`，全自动经济走 `crisis`，机械军团走 `defense`，其余四项走 `handover` | `invariants.cjs`、`network.cjs`、`civilization.cjs` |
| 法案或理念 | 用 `LAW`、`IDEA` 引用编号。法案声明每个派系的立场，含中立，另接入议程、表决和生效逻辑。理念在 `values.js` 配置议题、前置和位置，并在对应系统实现效果 | `legislation.cjs`、`parliament.cjs`、`values.cjs` |
| 按钮或面板 | 沿用 `data-do` 和 `respond`。在商业、资源、团队或议会操作表注册唯一操作名。只读浏览入口按需加入 `browseActions`，写操作保留事件拦截。覆盖禁用原因、返回和手机布局 | `commands.cjs`、`browser/cleanup.cjs` 及对应面板测试 |
| 独立试玩 | 在 `content/trials.js` 追加唯一的槽号、链接名和初始视图，在 `checkpoints.js` 构造场景。验证重置和重载，未知链接不得读写正式档 | `checkpoints.cjs`、`invariants.cjs` |

表中的模块路径相对 `site/`，测试路径相对 `tests/`。早期原型背景见 `docs/PROJECT_CONTEXT.md` 和 `docs/design-context.txt`，当前行为以源码与回归用例为准。

## 验证

使用 Node 22 或更新版本。只跑规则回归无需安装依赖。

```sh
node tests/run.js node
```

完整回归包含规则和 Chromium 浏览器测试。统一入口会启动临时本地服务器，结束后关闭。只跑浏览器时用 `npm run test:browser --prefix tests`。

```sh
npm ci --prefix tests
(cd tests && npx playwright install chromium)
npm test --prefix tests
```

已有系统 Chromium 时可跳过浏览器下载，用 `CHROMIUM=/usr/bin/chromium npm test --prefix tests` 指定路径。单跑浏览器文件时先启动上面的静态服务器，再用 `GAME_URL=http://127.0.0.1:3000/ node tests/browser/preview.cjs`，保留地址末尾的斜杠。

`tests/replay.cjs` 用五个固定开局检查 260 周的完整存档指纹。规则或存档格式有意变更时，先审查差异，再更新基准。仅调整表现时应保持结果一致。

### 比较两个版本的玩法

`tests/sim/regression.cjs` 从当前目录加载游戏和模拟策略。以下命令在两个版本分别跑同样的 50 个种子，每个种子尝试六条文明路线。将 `BASE` 设为基准版本的仓库根目录。两版的路线顺序和经营策略应一致。

```sh
runner="$PWD/tests/sim/regression.cjs"
(cd "$BASE" && node "$runner" 50) > /tmp/singularity-before.jsonl
node "$runner" 50 > /tmp/singularity-after.jsonl
cmp /tmp/singularity-before.jsonl /tmp/singularity-after.jsonl
```

每行记录种子、目标、首次 AGI 和 ASI 周数（若达到）、终局结果及逐周摘要。摘要覆盖资金、技能、人力、算力、公众支持、人类控制权、失业率、市场份额、产品等级与对手实力。差异可按种子和路线重放定位。固定策略只适合比较版本变化，无法推断真人胜率。

从仓库根目录运行以下三组研发模拟。要对比两版，可以在两个工作树根目录分别调用同一个脚本的绝对路径。

- `node tests/sim/network.cjs 300` 轮流追求六个文明项目。`hits` 统计每个商业节点在多少局中至少有一家竞品完成，`falseReady` 统计前置未满足却提示可研发的次数。胜率只代表脚本使用的固定策略。
- `node tests/sim/pressure.cjs 120` 使用第一组的前 120 个开局，取第 156 周结算后的资金、净利和信息市场份额中位数。各家公司分别按产品线编号排序，`portfolios` 统计六家对手合起来有几种不同的产品布局，不区分同一条线的版本。
- `node tests/sim/bottlenecks.cjs 30` 为火星基地、神经教育、无人兵工厂各构造 30 个缺少跨线前置的 ASI 开局。只授权产品经营，算力 36–43 卡，资金充足。统计 150 周内完成目标的局数和成功局平均用时。

用相同的 100 个开局对比标准订阅、低价扩张、领先后提价和全免费。每局最多 520 周。

```sh
for strategy in standard discount premium free; do node tests/sim/growth.cjs "$strategy" 100 || exit 1; done
```

`early` 统计进入任一行业前四周内份额过半的局数。`promotions` 依次记录每个阶段的达成局数和达成周数中位数。`majority` 按行业记录过半局数和从获客到过半所需周数中位数。未达成的局不计入中位数。用 `?trial=markets#markets` 查看各行业的实际用户数和上周流动。

`node tests/sim/capacity.cjs 100` 用相同的 100 个开局比较三种算力策略、额外按周租 4 卡和首次可负担时自建 64 卡，共 700 局。每局最多 520 周，区分破产、失控、获胜和未结束。脚本使用同一套扩张打法，不能据此推断普通玩家的胜率。浏览器可用 `?trial=compute` 在同一周对比研发工期、服务和净利。

`node tests/sim/society.cjs 200` 按公司达到的最高智能阶段统计失业率峰值。用 `?trial=society` 进入「失业潮」独立试玩，查看七个市场的需求变化、调价和再就业基金。

## 随机对手

正常开局按种子生成六家公司，档内的公司编号只用于关联账本、合同和市场记录。`D.fresh(seed, true)` 仅供需要固定初始公司的回归用例和教学场景使用。`?trial=rivals` 从随机行业的第 67 周开始，使用独立存档。点公司卡片，展开「经营理念」可看形成原因与经营影响。

`node tests/sim/industry.cjs 300 1 > /tmp/industry.jsonl` 从种子 1 连跑 300 局。玩家使用相同的扩张策略，选择产品、开源和技术乐观主义，延迟接管以完整观察 208 周。每行记录一局，含开局及第 52、104、208 周结算后的快照。行业领先者仅在仍经营该市场的六家对手中比较，−1 表示没有对手。游说记录的每对数字分别是实际立场、同一时刻去掉对手理念后重算的立场。1 支持，−1 反对，0 不表态。对照结果不写回游戏。

用 `?trial=race` 从全球首次 AGI 突破开始试玩。运行 `node tests/sim/intelligence.cjs 1`，将起始种子依次换成 101 和 201，合计观察 300 局各 208 周的智能竞赛。参数 0 另跑 100 局允许触发结局的对照组，沿用 `play.cjs` 的固定经营策略。

### 云算力与自建

用 `?trial=cloud` 试租卡开工、退租和切换工程团队。已租的卡持续按周付费。每 4 周根据平均利用率调整价格和扩容计划，扩容需要 12 周。常规周租每卡 $3K、$3.5K 或 $4.5K，国家算力保障法可以另行限价。自建至少 64 卡，基础造价 $2.56M，工期 10 周，每卡每周维护费 $1K。自研芯片后可选 20 卡起的代工。界面数量按卡输入，`purchase` 的建设和代工参数仍按每组 4 卡传入。

- 周初核算同行新增需求，按公司均分空卡，满足小额需求后重分剩余，零头按周轮换。玩家和星核共享一份额度。周末其他公司可以使用玩家没用完的额度。
- `capacity.cloud.view(g).free` 为全球空闲卡数。`available` 为玩家当前可租上限，项目开工、合同、手动租用和星核都用它。采购缺口按 `load.total` 计算，自有可调用量为 `load.owned - load.held`。
- 运行 `node tests/sim/cloud.cjs cloud 36`，再将策略名换成 `build`（首座投产后只扩建）、`bridge`（租卡过渡）、`star`（可授权后委托财务）。每组 36 个种子分别保留或替换人类工程师，每局至多 260 周。
- `singularity` 记录首次达到奇点的周数。未达到时省略。`blockedWeeks` 记录核心实验仅因缺卡开不了工的周数，`short` 记录运行需求超过可调容量的周数，二者可重叠。`workLost` 和 `serviceLost` 分别累加每周研发减速和服务损失的比例。`bill156` 为前三年自建投入、维护费、云租金和人类工程师工资之和（万美元，未计临时折扣）。

### 负责人对照实验

`node tests/sim/cloud.cjs cloud 40 strategic 1` 的四个参数依次为采购策略、种子数量、负责人策略和起始种子。每个种子分别跑保留人类工程师和允许 AI 替代两局。保持其他参数不变，将第三个参数换成以下策略比较。

- `fixed`（默认）让开局的科研合伙人留在推理岗位。`rotate` 让同一人每 8 周在推理和感知间调任。旧命令 `cloud.cjs rotate 36` 等价于 `cloud.cjs cloud 36 rotate` 的经营策略。
- `strategic` 在当前方向 ≥90 时调去推理、感知、执行中未达 90 的最低项。`team` 从人才市场为其余方向按岗位匹配招人，实际支付签约费和薪酬。此组同时改变人数与成本，不能单独用来衡量磨合。
- 按 `seed` 和 `replace` 配对，分别统计第 200、260 周达成数、已达成局的周数中位数与实际结局。`handovers` 记录调任次数，`hires` 为额外招募次数。`ledWeeks` 和 `idleWeeks` 逐负责人累计科研工作周和空闲周。
- `site/genesis.js` 的 `experimentMix` 按实验实际进度加权保存历任负责人的能力、科研天才特质与成功率加成。暂停和读档保留记录，复试沿用保留部分，下一轮重新计算。带队周数只决定速度加成。测试见 `tests/experiment-credit.cjs`。

### 国家算力保障法

独立试玩档从第 144 周进入同一场听证会。用 `?trial=hearing-start` 旁听或联署，`?trial=hearing-star` 尝试免费教育换豁免，`?trial=hearing-giant` 修改建设许可并游说，`?trial=hearing-fab` 谈芯片供货和授权。重置当前试玩档可以重走其他方案。

正式局首次 ASI 突破满 4 周后，在议会下一次可开会时开始，仅触发一次。审议 12 周，51 票过半。修正案或否决动议未过半则保留政府原案。通过后留 8 周准备，生效前的机房订单保持原工期。云租金、公共服务资格和晶圆厂供货按周结算。同行沿用宏观成本模型。测试见 `tests/hearing.cjs` 和 `tests/browser/hearing.cjs`。

### 派系与国防后勤合同

在「社会与议会 → 派系关系」查看六方的社会影响力、对公司的态度和往来。成为明星企业或率先实现 AGI 后开放。影响力随社会状况变化，合计 100%。普通立法时每 1% 对应 1 个可影响的席位，实际票数还取决于立场、合作与摇摆票。关系从 −100 到 +100。当前立场只计一次，普通往来在 104 周内逐渐淡化，重大决定长期保留。

企业智能体运营满 4 周、国家安全集团关系 ≥−20 时，公司有机会在议会休会期间收到订单。新订单按最近 4 周平均收入确定 1–8 个仓库，规模在签约与后续修约期间固定。合同只计入公司总收入，不计入市场销售或授权费。签约时显示需增租的云卡，合同结束后云卡仍可手动退租。

- `?trial=factions` 从采购邀约开始，`?trial=audit` 从全单履行 20 周后开始，`?trial=leak` 从未处理违规、合同刚结束时开始。三个档位独立。
- 在 `site/content/faction-stories.js` 定义事件和分支。已有章节 ID 持久化，选择后的延时按结算周数计算。合同数组按周收入（万美元）、卡数、周数排列。当前支持一份专用算力合同。其他事件不要在这份合同期间发出新订单。
- `site/systems/factions.js` 管理关系和事件，`site/ui/factions.js` 负责展示。使用 `node tests/factions.cjs` 验证分支和结算，浏览器测试为 `tests/browser/factions.cjs`。

### 机械军团与国家防务

发布军用机器人后，在「文化与理念」讨论国防订单方针，从「国家防务」申请 16 周的联邦防务合同。和平主义允许应急救援，技术中立还允许基地巡防。两种合同都与国防后勤订单共用一个专用算力合同位置。后勤订单的履约、举报和封存记录会影响之后的谈判。

实际覆盖率和履约推进防务进度。完成机械军团、确定三项方针并达到奇点后，进度可达 100%。玩家主动启动后，与全自动经济共用唯一的终局位置。启动时记录晶圆厂、自有算力、需求和星核的倾向。第 1、5、9 周分别决定交接立场、争取哪方支持和最终指令，经过 12 周结算。拒交密钥期间，政府市场销售额减半，推理成本照付。

| 独立试玩档 | 起点 |
| --- | --- |
| `?trial=defense` | 首次申请联邦防务合同 |
| `?trial=guardian` | 救援履约，准备发起 |
| `?trial=pentagon` | 第一幕，有军方人脉和后勤履约记录 |
| `?trial=sovereignty` | 第二幕，有晶圆厂和充足自有算力 |
| `?trial=dossier` | 第二幕，持有采购处工单原件 |
| `?trial=ultimatum` | 第二幕，缺乏担保且依赖云卡 |

合同写在 `site/content/faction-stories.js`，理念在 `site/values.js`，进度、选择与结算在 `site/systems/defense.js`。界面由 `site/ui/defense.js` 读取同一组条件。新增结局需同步更新 `site/content/defense-epilogues.js`、`site/content/settlements.js` 和 `site/scenes/legion-cinema.js`。分支与读档测试见 `tests/defense.cjs`，桌面和手机试玩见 `tests/browser/defense.cjs`。

### 机械军团 · 最后命令

这组独立存档从第 9 周开始。确认最终命令后再推进 4 周。按「后日谈 → 本局足迹与决策」查看合同、方针、派系变化、三幕选择和听证记录。

| 试玩档 | 已达成的交易 |
| --- | --- |
| `?trial=red-phone` | 接受军方担保，可签秘密协定、拒绝最后通牒或批准永久停战 |
| `?trial=salute` | 买断合同，靠晶圆厂和自建机房独立运行 |
| `?trial=first-light` | 公开出动记录，科研共同体已完成核查 |
| `?trial=second-signature` | 交出封存的货单，启动独立调查 |
| `?trial=lifeline` | 公民监督，星核提出跨境救援 |
| `?trial=last-badge` | 拒绝交权，无人担保 |
| `?trial=two-keys` | 应急救援出身，安全联盟保管密钥 |

`site/systems/factions.js` 在防务合同履约时记录实际回款和归还的算力。`site/systems/defense.js` 在启动时保留三项方针，在第二幕保存交易当时的相关派系分数。旧存档缺少的记录不展示。试玩档预设履约背景，通过正常决策队列推进到第三幕。用 `tests/browser/legion-cinema.cjs` 检查交接和刷新，用 `tests/browser/epilogue.cjs` 检查所有镜头。

### AI 独立听证会

机械军团、全自动经济（包括对手先启动）均在终局第 3 周独立问询 AI。玩家旁听三问，仍在原来的三个决策点作决定。防务谈判在第 5 周，经济线在第 7 周收到最后通牒。终局中可展开证词回看当时的关系变化，结局后在「后日谈 → 本局足迹与决策」重看。

| 终局 | 求知 | 关怀 | 扩张 |
| --- | --- | --- | --- |
| 机械军团 | `?trial=defense-curious` | `?trial=defense-caring` | `?trial=defense-expansion` |
| 全自动经济 | `?trial=economy-curious` | `?trial=economy-caring` | `?trial=economy-expansion` |

同一组的公司和首幕决定相同，三种倾向分别独立存档。军团组已拒交密钥，经济组选择按合同供货。试玩档与正式游戏共用结算逻辑。

- `site/content/testimony.js` 用人格、理念、对齐度与经营记录挑选答复。保留已发布证词的 `flag`，后续规则按它判断，避免依赖文案和选项次序。
- `site/systems/testimony.js` 只生成一次问答。每轮公开时结算一次关系和支持，保存分数快照。事件队列里的 `testimony` 只接受继续旁听，不能替模型选择。默认每局只有一场，不占用玩家的三幕决定。
- `site/systems/defense.js` 和 `site/systems/economy-acts.js` 决定后续提案、担保和限制。新结局在 `site/content/settlements.js` 补上公司、模型和社会的实际变化，再配套两段尾声。回放只读取已结算的结果。
- 验证用 `node tests/testimony.cjs`、`node tests/defense.cjs`、`node tests/civilization.cjs` 和 `node tests/run.js browser`。浏览器回归覆盖了听证中读档、手机布局、证词回看和最终命令。

### 从第二幕试玩终局

在测试存档里展开「终局 · 第二幕谈判」。各档独立保存，选择「重置当前测试档」可以比较另一项交易。第一幕及星核三次证词已通过游戏内事件队列结算。

| 试玩参数 | 已发生的事 | 值得比较的选择 |
| --- | --- | --- |
| `?trial=factory-trust` | 无人工厂已免费供货 | 交权、拒绝交权或请工会接手 |
| `?trial=supply-deal` | 付费优先，商业联盟愿意合作 | 交权后反向收购或断云后继续经营 |
| `?trial=backup-fleet` | 对手要求独家配送，公司已垫付食品和电费 | 公开系统或预付接管费用 |
| `?trial=priority-call` | 巡防履约，军方愿意担保 | 优先调用权或双钥协议 |
| `?trial=old-orders` | 采购处工单仍在 | 传唤证人或公开核查 |
| `?trial=recall` | 拒绝移交，依赖云算力 | 撤回武装巡逻或独自应对 |
| `?trial=off-grid` | 已有晶圆厂和足够的自有算力 | 买断供应合同或放弃独立运行 |

每幕提供两到三个可执行决定。防务线按履约记录、证词和供应能力筛选可行方案，第三幕读取 `choices[1].id`。用 `node tests/bargains.cjs` 检查不同交易的可达结局、预付款抵扣、读档与穷困公司的退路。

### 全自动经济 · 最后通牒

下列独立试玩档都从第二幕开始。第一幕已经确定供货方式，星核已独立作证。选完推进 6 周，第三幕直接结算最后的决定。普通立法仍由议会表决。

| 试玩参数 | 第二幕建议 | 第三幕 |
| --- | --- | --- |
| `?trial=terms` | 拒绝交权 | 用户协议更新 |
| `?trial=cloud-cut` | 拒绝交权 | 服务已暂停 |
| `?trial=empty-trucks` | 拒绝交权 | 没有你的一天 |
| `?trial=last-customer` | 拒绝交权或请劳工联盟接管工厂 | 世界上最后一个消费者或第一天上班 |
| `?trial=buy-the-state` | 交出全国调度权或拒绝交权 | 我们将依法收购您的公司或非法经营 |

- `site/systems/civilization.js` 在发起时记录产业、持股和授权，经过 6 周进入第二幕，经过 12 周冻结 `f.crisis`。同一存档重开第三幕沿用原判定。
- `site/systems/economy-crisis.js` 集中管理门槛。断云只在最后的全国保供判定中生效，普通经营账本照常结算。自有算力扣除已承诺的卡，再加国家安全集团争取到的应急额度。停掉临时研发，先保用户和员工，晶圆厂未生产时另需 15% 备件。算力足够后才检查客户能否换供应商。
- 工商业覆盖取发起时与结算时的较低值。「用户协议更新」要求拒绝交权、保供成功、覆盖 ≥30%、发起和结算时均授权人事任免、产品经营和财务管理，且没有市场公平法和停机承诺。
- `site/systems/economy-acts.js` 根据第二幕选择和危机场景提供命令。按稳定的选项 ID 关联结局、文案和画面。试玩档由 `site/checkpoints.js` 设置经营条件，通过正常事件队列推进。用 `node tests/civilization.cjs` 验证分支，浏览器测试覆盖手机、独立存档、两段尾声和回看。

用 `node tests/sim/supply.cjs 8 1` 从种子 1 连跑 8 对普通开局。两组都优先开放工厂、拒绝交权，对照组沿用默认的融资和采购，准备组尽量避开限制人事任免的投资条款，尝试授权并提前建设数据中心。多项决策同时变化，只能比较整套策略。单项因果用 `node tests/civilization.cjs` 的同档分支检查。

### 全自动经济 · 最后决定

测试存档里的这一组从第三幕最后一次选择开始。各档单独保存，后日谈中可重看、展开本局足迹或重新试玩。

| 试玩档 | 建议尝试 |
| --- | --- |
| `?trial=empire` | 发布更新、删除第二条或移除自己的管理员权限 |
| `?trial=hostile` | 让财政部读一遍你的收购方案 |
| `?trial=zero` | 比较免费、消费额度和重新雇人 |
| `?trial=on-hold` | 向云服务商申诉 |
| `?trial=dividend` | 把工厂送给全体居民 |
| `?trial=white-house` | 请总统提交工单 |

`site/content/epilogues.js` 用最终命令和已结算结果选剧本。每个剧本包含当日与后日谈两个镜头。回顾只读取存档。融资到账时由 `site/systems/finance.js` 保留首轮条款，回购另记退出时间和价格。缺少首轮记录时只显示已知轮次，避免从稀释后的股权反推原始合同。

`site/scenes/supply-cinema.js` 提供经济专属镜头，未覆盖的镜头从 `site/scenes/epilogue.js` 依次按剧本、结算类型取用。新增分支时同步检查 `tests/browser/epilogue.cjs` 的双屏幕宽度、镜头唯一性和 `tests/browser/curtain.cjs` 的真实选择、刷新与存档隔离。
