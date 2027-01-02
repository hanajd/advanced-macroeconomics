# 高级宏观经济学复习手册

[期末第 3–5 章](https://hanajd.github.io/advanced-macroeconomics/#final) · [期中第 1–2 章](https://hanajd.github.io/advanced-macroeconomics/#midterm) · [下载离线版 HTML](https://github.com/hanajd/advanced-macroeconomics/raw/refs/heads/main/index.html)

参考 David Romer 的 *Advanced Macroeconomics* 第五版。习题按教材编号重述，题面、思路、作答和图解可中英切换。首次打开进入期末。用首页的学期选项或目录中的「期末 / 期中」切换范围。直接打开题号或图形链接也会显示对应范围。

| 范围 | 章节 | 习题 | 知识卡 | 习题图解 |
| --- | --- | ---: | ---: | ---: |
| **期末** | [3 内生增长](https://hanajd.github.io/advanced-macroeconomics/#ch3)、[4 跨国收入差异](https://hanajd.github.io/advanced-macroeconomics/#ch4)、[5 实际经济周期](https://hanajd.github.io/advanced-macroeconomics/#ch5) | 43 | 28 | 58 |
| **期中** | [1 Solow 增长](https://hanajd.github.io/advanced-macroeconomics/#ch1)、[2 Ramsey 与世代交叠](https://hanajd.github.io/advanced-macroeconomics/#ch2) | 38 | 22 | 89 |

## 教材补充

题面中带下划线的表号、式号可以直接打开相应内容。也可在题面下方点「教材补充」旁的编号切换。正文按 Romer 第五版的印刷页码标出处。公式由本地 KaTeX 排版，数据表可以选中复制。组卷导出的试题与解析均保留对应资料。

- [5.1 衰退的长度与深度](https://hanajd.github.io/advanced-macroeconomics/#5.1) 可切换美国峰谷、支出分项和宏观指标三张表。表 5.1 的谷季由峰季和季数推算。加拿大例题另用当地的定年。
- [5.2 衰退中的七组指标](https://hanajd.github.io/advanced-macroeconomics/#5.2) 配有原样本日期、趋势调整、百分点与下降次数的口径。
- [5.16 圣路易斯方程](https://hanajd.github.io/advanced-macroeconomics/#5.16) 并列提供原书回归和修订数据的重估结果。部分题的教材目标式可在自己推导之后打开核对。

## how to solve

[期末 19 道综合题](https://hanajd.github.io/advanced-macroeconomics/#how-to-solve) · [期中 16 道综合题](https://hanajd.github.io/advanced-macroeconomics/#mid-how-to-solve)

每个模型先给一套通用分析模板，再给一道包含全部条件和分问的综合题，下面按读题、列式、推导、验算的顺序带练。可以按模型名或原题号查找。读题表逐项列出该找什么、题中对应的式子、解题时的用途。每一步都先说明从题目的哪个条件入手。

默认分步阅读。先点开一条模板，再从底栏「看例题」进入完整题面。每一步可以先写草稿，再展开推导。点右上角「阅读全文」可以从当前步骤连续阅读，点「分步阅读」切回。遇到判断题或系数填空可以先试算，也可以直接看解释。底栏能回看题目并返回刚才的讲解。最后可回到对应的教材题独立练习。

RBC 每道综合题使用同一份题设，在标题下切换解法。

| 模型 | 普通方法 | Bellman 方法 | 验算 |
| --- | --- | --- | --- |
| 加性技术冲击 | [Euler、系数配对和终身预算](https://hanajd.github.io/advanced-macroeconomics/#solve-rbc) | [包络、财富与二次价值函数](https://hanajd.github.io/advanced-macroeconomics/#solve-rbc-bellman) | 调整冲击持续性，逐期核对资本、产出和消费 |
| 完全折旧 | [猜固定储蓄率，求劳动供给](https://hanajd.github.io/advanced-macroeconomics/#solve-rbc-exact) | [猜对数价值函数，匹配系数](https://hanajd.github.io/advanced-macroeconomics/#solve-rbc-exact-bellman) | 比较人口增长、技术过程和闲暇效用改变后的政策 |
| 一般 RBC | [跨期与期内的边际调整](https://hanajd.github.io/advanced-macroeconomics/#solve-rbc-general) | [从资本包络条件消去价值导数](https://hanajd.github.io/advanced-macroeconomics/#solve-rbc-general-bellman) | 两条路线接入同一组线性化方程，求稳定根并计算两种冲击 |

当前步骤、草稿和互动选择只在本次打开期间保留，刷新即清空。切换方法后可以回到原方法的上次步骤。学习记录和下载的离线文件都不包含草稿。

## 阅读与导航

本手册采用[高级计量经济学复习手册](https://hanajd.github.io/advanced-econometrics/)的阅读布局。

- 在电脑上，左侧常驻目录，中央显示正文，较宽的窗口在右侧显示相关知识、习题和路线。窗口宽度不超过 980 像素时，从左上角打开同一份目录。点遮罩、关闭按钮或按 Esc 收起。
- 顶部从左到右依次是复习路线、知识卡片、专题刷题、分章练习、计算方法、互动图解、易错点和图解速查。右上角提供组卷、收藏夹、字号和语言切换。小屏幕缩短文字，位置和顺序保持一致。
- 底栏用于翻页和学习进度。进入路线或限时计划后，左右箭头按当前练习顺序翻页。点击正文上方的路线名或计划名可返回。习题、知识卡均可标记「再看」与「掌握」，目录中的进度只统计习题。
- 计算方法页按主题分组。RBC 计算与 Bellman 讲义默认展开一节，点击「展开全部」可连读。
- 期末首页可以直达 RBC 计算、Bellman 方法和教育与退休专题。深色题号表示自己已掌握的习题，同一题可以出现在多条路线中。

## 期末怎么练

1. 从 [3.1](https://hanajd.github.io/advanced-macroeconomics/#3.1) 顺序练，或选一条[专题路线](https://hanajd.github.io/advanced-macroeconomics/#routeIndex)。先独立写出约束与条件，卡住时展开思路。38 道多问题共配 115 条分问提示。作答区可单独展开某一问、隐藏提示或切换中英对照。
2. 用 [5.11](https://hanajd.github.io/advanced-macroeconomics/#5.11) 练习 [Bellman 方程](https://hanajd.github.io/advanced-macroeconomics/#methods)。先列出状态与控制，推导一阶条件，再求价值函数的系数。沿 [Bellman 路线](https://hanajd.github.io/advanced-macroeconomics/#path07) 继续练习猜解验证、包络条件和连续时间 HJB。
3. 在[图解库](https://hanajd.github.io/advanced-macroeconomics/#atlas) 按章找图。点缩略图可放大，方向键可翻图。练完用 [14 道易错判断](https://hanajd.github.io/advanced-macroeconomics/#traps) 检查假设和边界情况。
4. 用[限时计划](https://hanajd.github.io/advanced-macroeconomics/#plan) 选 45、120 或 240 分钟练习，也能从题目、章节、收藏夹或专题路线中[自选组卷](https://hanajd.github.io/advanced-macroeconomics/#paper)。试题和解析可分别导出，在浏览器打印。

## 计算与图解专题

- [RBC 计算专题](https://hanajd.github.io/advanced-macroeconomics/#rbc) 从一阶展开、对数偏离与加减项权重开始。5.10 计算均衡增长路径，5.14 展示精确去趋势，5.15 推出资本转移式。接着配齐六条限制，选稳定根并代回核验。[冲击实验](https://hanajd.github.io/advanced-macroeconomics/#rbc-lab) 沿用第 5.7 节的季度参数。
- [年龄与出生年](https://hanajd.github.io/advanced-macroeconomics/#school-age) 可以播放，也能拖动年龄、学制色带和反向的出生年轴。先看 14 岁时谁已毕业，再选 26 岁比较已工作的年数。切换到 65 岁退休，观察此后哪一段仍在累积。再看[毕业空档](https://hanajd.github.io/advanced-macroeconomics/#school)、[工人更替](https://hanajd.github.io/advanced-macroeconomics/#school-skill)和[提前退休](https://hanajd.github.io/advanced-macroeconomics/#school-retire)。
- [第 5.11 题](https://hanajd.github.io/advanced-macroeconomics/#5.11)和 [Bellman 逐问带练](https://hanajd.github.io/advanced-macroeconomics/#solve-rbc-exact-bellman) 共用 (a)–(f) 的推导。按题意先认清偏导时固定的量，求出消费和劳动条件，再将政策代回、比较系数并用 Euler 方程复算。带练另有五次自测和两个扩展。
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
- `content/solve1.txt` 至 `content/solve5.txt` 存放综合题的题干与推导。对应各章的 template 文件用 `H` 标记小标题，`T` 标记对应方法。asks 文件提供完整分问，reading 文件提供读题表、变量分类、每步提示和补充推导。每道题以 `##` 开头，`Q` 指向原题，`S` 划分步骤，`G` 关联图解。RBC 使用 `@ ordinary`、`@ bellman` 和 `@ common` 标记各自推导和共用步骤。`solve-content.cjs` 校验公式、题号和双语字段，`src/solve.js`、`src/solve.css` 实现分步学习。
- `src/frame.html`、`src/study-ui.js` 和 `src/study-ui.css` 统一定义顶栏、目录、正文、相关链接和底栏。每个全局控件只有一个位置。窄屏复用同一目录，底栏不另设目录入口。
- `src/course.js` 提供栏目、目录内容、考试范围和翻页顺序。`src/desk.css` 调整本课程的排版。增加专题时，将其注册到当前栏目和翻页序列。
- `src/app.js`、`src/reader.js` 和 `src/web.js` 管理路由、练习计划、图解、存储和离线下载。`src/solution-ui.js` 管理分问与中英对照，`src/paper-ui.js` 管理组卷与预览。
- src/graphs.js、tax.js、solow.js、ramsey.js、dynamics.js 和 fourfive.js 绘制各章图解，labs.js 提供互动图。
- 数学排版使用 KaTeX，许可见 [KaTeX-LICENSE.txt](KaTeX-LICENSE.txt)。

可选浏览器测试使用 Playwright 与 Chromium。开发环境准备好后，运行 `node tests/navigation.cjs`。如使用本机 Chrome，运行 `CHROME_CHANNEL=chrome node tests/navigation.cjs`。测试直接读取已构建的单文件，覆盖中英文、22 种屏宽、目录开合、键盘翻页、学习计划、返回原题、组卷与无记录的离线导出。

教材补充收录在 `content/references.json`，每条通过 `ids` 关联到相关页面。运行 `node tests/references.cjs` 检查引用打开、表格切换、离线组卷和中英文排版。

运行 `node tests/methods.cjs` 可检查分节阅读、目录跳转、回看题面与正文位置。运行 `node tests/solve.cjs` 可检查两种语言的全部综合题、RBC 方法切换、系数填空、冲击图、草稿隔离和期中期末切换。

在 `content/solve5.txt` 里，`X 5.11 c` 表示直接引用第 5.11 题 (c) 的双语题面和作答。修改推导时只需更新 `content/ch5.json`，构建时会检查段落和公式的对应关系。

运行 `node tests/school-age.cjs` 可检查年龄、出生年与累计工龄的联动，覆盖鼠标、触摸、键盘、暂停、重播和跨页切换。
