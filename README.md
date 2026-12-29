# Singularity Simulator

当前游戏从 `site/index.html` 启动，无构建步骤。仅发布 `site/`。浏览器按域名和试玩槽分开保存进度。

## 开发入口

| 任务 | 从哪里开始 |
| --- | --- |
| 新产品、阶段、解锁条件、预算、获客加成 | `site/content/catalog.js` |
| 结算顺序、存档保护、迁移 | `site/core/week.js`、`saves.js`、`migrate.js` |
| 招募、满意度、声望、融资 | `site/systems/partners.js`、`reputation.js`、`finance.js` |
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

`node tests/sim/capacity.cjs 100` 用相同的 100 个开局比较三种算力策略、开关云租用和提前扩建，共 700 局。每局最多 520 周，区分破产、失控、获胜和未结束。脚本使用同一套扩张打法，不能据此推断普通玩家的胜率。浏览器可用 `?trial=compute` 在同一周对比研发工期、服务和净利。

`node tests/sim/society.cjs 200` 按公司达到的最高智能阶段统计失业率峰值。用 `?trial=society` 进入「失业潮」独立试玩，查看六个市场的需求变化、调价和再就业基金。

桌面端检查需要 Playwright 和 Chromium。在仓库根目录运行 `python3 -m http.server 3000 --directory site`，再运行 `node tests/browser/cleanup.cjs`。可用环境变量 `CHROMIUM` 指定浏览器路径。测试使用隔离的浏览器上下文。
