# 高级宏观经济学复习手册

[期末第 3–5 章](https://hanajd.github.io/advanced-macroeconomics/#final) · [期中第 1–2 章](https://hanajd.github.io/advanced-macroeconomics/#midterm) · [下载离线版 HTML](https://github.com/hanajd/advanced-macroeconomics/raw/refs/heads/main/index.html)

参考 David Romer 的 *Advanced Macroeconomics* 第五版。习题按教材编号重述，题面、思路、作答和图解可中英切换。首次打开进入期末。用首页的「期末 / 期中」或内页顶栏切换范围。直接打开题号或图形链接也会显示对应范围。

| 范围 | 章节 | 习题 | 知识卡 | 习题图解 |
| --- | --- | ---: | ---: | ---: |
| **期末** | [3 内生增长](https://hanajd.github.io/advanced-macroeconomics/#ch3)、[4 跨国收入差异](https://hanajd.github.io/advanced-macroeconomics/#ch4)、[5 实际经济周期](https://hanajd.github.io/advanced-macroeconomics/#ch5) | 43 | 28 | 58 |
| **期中** | [1 Solow 增长](https://hanajd.github.io/advanced-macroeconomics/#ch1)、[2 Ramsey 与世代交叠](https://hanajd.github.io/advanced-macroeconomics/#ch2) | 38 | 22 | 89 |

## 期末怎么练

1. 从 [3.1](https://hanajd.github.io/advanced-macroeconomics/#3.1) 顺序练，或选一条[专题路线](https://hanajd.github.io/advanced-macroeconomics/#routeIndex)。先独立写出约束与条件，卡住时展开思路。38 道多问题共配 115 条分问提示。作答区可单独展开某一问、隐藏提示或切换中英对照。
2. 用 [5.11](https://hanajd.github.io/advanced-macroeconomics/#5.11) 练习 [Bellman 方程](https://hanajd.github.io/advanced-macroeconomics/#methods)。先列出状态与控制，推导一阶条件，再求价值函数的系数。沿 [Bellman 路线](https://hanajd.github.io/advanced-macroeconomics/#path07) 继续练习猜解验证、包络条件和连续时间 HJB。
3. 在[图解库](https://hanajd.github.io/advanced-macroeconomics/#atlas) 按章找图。点缩略图可放大，方向键可翻图。练完用 [14 道易错判断](https://hanajd.github.io/advanced-macroeconomics/#traps) 检查假设和边界情况。
4. 用[限时计划](https://hanajd.github.io/advanced-macroeconomics/#plan) 选 45、120 或 240 分钟练习，也能从题目、章节、收藏夹或专题路线中[自选组卷](https://hanajd.github.io/advanced-macroeconomics/#paper)。试题和解析可分别导出，在浏览器打印。

## 计算与图解专题

- [RBC 计算专题](https://hanajd.github.io/advanced-macroeconomics/#rbc) 从一阶展开、对数偏离与加减项权重开始。5.10 计算均衡增长路径，5.14 展示精确去趋势，5.15 推出资本转移式。接着配齐六条限制，选稳定根并代回核验。[冲击实验](https://hanajd.github.io/advanced-macroeconomics/#rbc-lab) 沿用第 5.7 节的季度参数。
- [受教育、工作与退休](https://hanajd.github.io/advanced-macroeconomics/#school) 以 12 年变 16 年学制为例。分别读[年龄与出生年](https://hanajd.github.io/advanced-macroeconomics/#school-age)、[工人更替](https://hanajd.github.io/advanced-macroeconomics/#school-skill)和[提前退休](https://hanajd.github.io/advanced-macroeconomics/#school-retire)，后者将原题的工作终点与寿命分开。
- 双语正文位于 `content/rbc.txt`，由 `rbc-content.cjs` 校验。`src/rbc-solve.js` 计算政策系数和响应，`src/rbc-lab.js` 与 `src/school.js` 实现互动图。

## 互动图

从习题进入互动图后，点「返回原题」可回到刚才展开的推导。「调整参数」内有预设和模型参数。图上的标记、数值与曲线取自同一条计算路径。方向场箭头长度经过标准化，研发图沿弧长播放，模型时间另列。参数用于说明机制，跨题比较时请核对图注。

| 期末 | 读图练习 |
| --- | --- |
| [研发增长率](https://hanajd.github.io/advanced-macroeconomics/#lab) | 点主图选初值。选择「斜率两次转向」预设，依次看斜率极大与极小处的切线。 |
| [双资本积累](https://hanajd.github.io/advanced-macroeconomics/#skillsLab) | 对照 4.5、4.6、4.8，分别改变物质投资率与教育投入。 |
| [简化模型冲击响应](https://hanajd.github.io/advanced-macroeconomics/#rbcLab) | 改变持久性和冲击来源，比较资本、消费与储蓄的反应时点。 |
| [Bellman 最优选择](https://hanajd.github.io/advanced-macroeconomics/#bellmanLab) | 点两条曲线试选储蓄率与工时，再代入最优策略核对两个一阶条件。 |

| 期中 | 读图练习 |
| --- | --- |
| [Solow 与黄金律](https://hanajd.github.io/advanced-macroeconomics/#solowLab) | 将储蓄率从 15% 调到 18%，找回到原消费趋势的时点，再将储蓄率调过黄金律。 |
| [Ramsey 资本税](https://hanajd.github.io/advanced-macroeconomics/#ramseyLab) | 选择预告临时税，比较公告、开征、资本触底和撤税。 |
| [政府购买](https://hanajd.github.io/advanced-macroeconomics/#govLab) | 对比即期与预告实施，用两条资本不变线解释运动方向的变化。 |
| [世代交叠](https://hanajd.github.io/advanced-macroeconomics/#olgLab) | 先找映射交点，再将初始资本移到交点两侧，逐代推进。 |

期中另有 17 幅[政策专题图](https://hanajd.github.io/advanced-macroeconomics/#mid-atlas)。期末第 3.4、3.14 等题中保留题设所需的 Solow 对照。独立的 Solow 单元只在期中区。

## 离线阅读和进度

题库、公式、图形、字体均内嵌在 index.html 中。按 / 搜索当前范围，方向键翻页，Esc 关闭弹窗。长公式可横向滑动。两区分别显示掌握进度、上次练习、收藏和组卷。记录只保存在当前浏览器，切换设备时可在「Aa」中导出和导入。导入合并两区的收藏与组卷，状态冲突时保留本机记录。下载的离线手册不含个人记录。

数据题按题中注明的样本、序列和计算口径作答，数据修订可能改变估计结果。手册不附教材扫描件。

## 本地构建

使用 Node.js 22。首次运行 npm ci，修改后执行 npm test 重建 index.html，并检查公式、双语字段、题号、分区、图形和数值例子。

- content/ch1.json 至 ch5.json 存放各章题面与双语解答。期中辅助资料在 content/midterm.json，期末知识卡、关联、提示、自测和方法分别在 cards、links、coaching、traps 和 lessons 中。
- src/app.js、reader.js 和 web.js 管理阅读、复习路线、存储与组卷。
- src/graphs.js、tax.js、solow.js、ramsey.js、dynamics.js 和 fourfive.js 绘制各章图解，labs.js 提供互动图。
- src/frame.html 和样式表定义桌面、移动与打印布局。数学排版使用 KaTeX，许可见 [KaTeX-LICENSE.txt](KaTeX-LICENSE.txt)。

## 页面和构建

页面顶部的「习题、知识、组卷」在窄屏会移至底栏。阅读时用左上角的目录选题。「更多」收录收藏、专题路线、限时计划、自测、互动图、图解库和最近练习。期末首页还设有 Bellman 方法、RBC 计算和受教育、工作与退休三个入口。

共用首页、导航和最近练习在 `src/study-ui.js` 与 `src/study-ui.css` 中。高宏的考试范围与目录由 `src/course.js` 提供，习题和路由在 `src/app.js`，双语分问与图解在 `src/reader.js`。题库在 `content/`。用 Node.js 22 运行 `npm test` 会重建并检查单文件。首次从独立仓库构建时使用 `npm ci` 安装锁定的 KaTeX 版本。
