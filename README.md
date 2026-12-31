# 高级宏观经济学期末复习手册

[在线阅读](https://hanajd.github.io/advanced-macroeconomics/) · [Bellman 方程](https://hanajd.github.io/advanced-macroeconomics/#bellman) · [Romer 5.11](https://hanajd.github.io/advanced-macroeconomics/#5.11) · [相图实验](https://hanajd.github.io/advanced-macroeconomics/#lab) · [自选组卷](https://hanajd.github.io/advanced-macroeconomics/#paper)

[下载离线单文件](https://github.com/hanajd/advanced-macroeconomics/raw/refs/heads/main/index.html) 后直接用浏览器打开。公式、图形、字体和题库均随文件提供，断网可读。网页上的 Aa 菜单也可下载离线版。

## 从一道题开始

1. 在 [十条复习路线](https://hanajd.github.io/advanced-macroeconomics/#focus) 选一个专题。可按顺序学习，也可以一次把这条路线的练习加入组卷。
2. 先独立写出方程，卡住再打开思路。71 道多问题有 220 条分问提示。作答区可以单独展开某一问，隐藏提示或切换中英对照。
3. 在 [图解目录](https://hanajd.github.io/advanced-macroeconomics/#atlas) 按章查找。85 道题配有 152 幅解析图，另有 17 幅政策专题图。点图放大，按方向键翻图。练完可用 [22 道易错判断](https://hanajd.github.io/advanced-macroeconomics/#traps) 检查假设与边界条件。

## 八组互动图

| 模型 | 建议操作 |
| --- | --- |
| [研发增长率](https://hanajd.github.io/advanced-macroeconomics/#lab) | 选“斜率两次转向”，依次点极大与极小，比较两条增长率、切线和偏移量。可直接点相图指定初值。 |
| [索洛与黄金律](https://hanajd.github.io/advanced-macroeconomics/#solowLab) | 将储蓄率从 15% 调到 18%，找回原消费趋势的交点，再将储蓄率调过黄金律。 |
| [资本税](https://hanajd.github.io/advanced-macroeconomics/#ramseyLab) | 选预告临时税，比较公告、开征、资本触底和撤税。 |
| [政府购买](https://hanajd.github.io/advanced-macroeconomics/#govLab) | 对比即期与预告实施。用两条资本不变线解释资本运动方向的改变。 |
| [世代交叠](https://hanajd.github.io/advanced-macroeconomics/#olgLab) | 先找映射交点，再将初始资本移到交点两侧，逐代推进。 |
| [双资本](https://hanajd.github.io/advanced-macroeconomics/#skillsLab) | 只提高物质投资率，观察人力资本怎样偏离旧稳态。 |
| [冲击响应](https://hanajd.github.io/advanced-macroeconomics/#rbcLab) | 改变持久性和冲击来源，比较资本、消费与储蓄的时点。 |
| [Bellman 最优选择](https://hanajd.github.io/advanced-macroeconomics/#bellmanLab) | 点两条曲线试选储蓄率与工时，再用最优策略检查两个一阶条件。 |

相图和时间路径共享同一组数值。研发图按弧长播放，模型时间另列。方向场箭头长度经过标准化。政策图的开征、实施和退出是给定日期，其他时点为数值轨迹上的样本。参数用于说明各题机制，跨题比较时请先检查图注。

## 教材与使用说明

- **按章练习** 以 David Romer 的 *Advanced Macroeconomics* 第五版为参考，按教材编号重述第 1–5 章 81 道习题。题面、思路、作答与图解均可切换中英文。展开思路前可以点题目下的知识卡查条件，50 张卡片都能跳回对应练习。
- **动态规划** 按 [Bellman 路线](https://hanajd.github.io/advanced-macroeconomics/#path07) 学习，从 [B1](https://hanajd.github.io/advanced-macroeconomics/#B1) 同一道题对照序列法与 Bellman 方程。然后练借贷约束、知识外部性和人力资本。三节方法专题依次推导最优条件、验证猜解、转入连续时间 HJB。
- **考点对照** A–G 表示七组期末练习，格内为大题位置。各组统计一次同一主题，题目可跨主题。只记录可直接核实的相关设问。对应练习按方法匹配，频次仅描述这批样本。
- **复习计划** 可选 45、120 或 240 分钟方案，按练习用时估计。休息时间另计。用 / 搜索题号和术语，方向键翻页，Esc 关闭弹窗。窄屏可横向滑动长公式。
- **自选组卷** 可按章添加、随机抽题、从收藏或计划选题，支持排序以及分开导出试题和解析。导出的 HTML 可在浏览器打印。
- **进度** 收藏、题目状态、上次阅读位置与选题只保存在本浏览器。切换设备前，在 Aa 中导出记录，再在新设备导入。导入合并收藏和选题，状态冲突时保留当前设备记录。离线手册本身不含个人记录。

本手册为独立编写的学习材料。B1–B4 是额外练习。数据题按各题注明的样本、序列和计算口径作答，数据修订可能改变估计结果。手册不附教材或其他资料的扫描件。

## 本地构建

使用 Node.js 22。首次运行 npm ci，编辑后执行 npm test 重建 index.html，并检查公式、双语字段、题号、引用、图形和数值例子。

| 文件 | 内容 |
| --- | --- |
| content/ch1.json 至 ch5.json | 五章习题与双语解答 |
| content/cards.json 与 links.json | 知识卡和题目关联 |
| content/lessons.json 与 practice.json | 动态规划专题与练习 |
| src/app.js、web.js | 阅读、复习、组卷、存储与导出 |
| content/coaching.json 与 traps.json | 分问提示、判断和追问 |
| src/graphs.js、tax.js、solow.js、ramsey.js、dynamics.js、fourfive.js | 各章图解与数值路径 |
| src/labs.js 与 reader.js | 互动图、读图、路线和自测 |
| src/frame.html、style.css、edition.css | 页面结构与布局 |

数学排版使用 KaTeX，许可见 [KaTeX-LICENSE.txt](KaTeX-LICENSE.txt)。
