// Each sequence mixes definitions, a model experiment, worked problems and a closing check.
const tracks=[
 ['跨期最优','Intertemporal choice','2-budget 2-pref 2.2 2.5 5-foc B1 5.11','预算约束跨几期？把当期消费换成下一期资产后，终点还要排除哪类路径？','How many dates does the budget span? What terminal behavior must optimal saving rule out?','5.11(d)'],
 ['知识生产与外部性','R&D and spillovers','3-ode 3.3 3.4 3.5 lab 3.6 3.7 3.12 B3','先写增长率的运动方程，再判断改变的是零线、初始位置，还是二者。','Derive the rate dynamics. Does a shock move a locus, the point, or both?','3.6(b)'],
 ['人力资本','Human capital','4-school 4.1 4.3 4-positive 4.5 skillsLab 4.6 4.8 4.9 B4','画出两种投资对两种资本的反馈。换成独立教育部门后再核对横纵轴。','Trace both investments into both stocks. Check the axis convention when education becomes a separate sector.','4.8(d)'],
 ['政策与税收','Taxes and public spending','2-jump 2-saddle rckPhase 2.10 2.11 2.12 ramseyLab govNow govTemp govNews govLab govHigh 2.13','依次标意外、公告、实施和退出。每到一个日期，先确定当时的资源约束和税后回报。','Mark news, implementation and repeal. At each date identify the resource constraint and after-tax return.','2.12(b)'],
 ['稳态与收敛','Steady states and convergence','1-solow 1.3 1-golden 1.5 solowLab 1.8 1.12 1-conv 1.13 2.8 4.5','先用有效劳动做分母。比较资本回报与持平投资，再从运动方程找局部收敛速度。','Scale by effective labor. Compare returns to dilution, then obtain the local convergence rate.','1.13'],
 ['随机冲击','Stochastic shocks','5-ar 5.3 5-risk 5.6 5.8 5.9 rbcLab 5.14 5-log 5.15','给同一条基准路径加一次创新。先写当期预定的资本，再依次推出消费、产出和下期资本。','Introduce one innovation along a baseline. Date capital before solving for consumption, output and tomorrow’s stock.','5.8(d)'],
 ['Bellman 方法','Bellman method','5-bellman bellman B1 B2 5.11 bellmanLab verify 5.12 hjb 2.9 3.10 B4','把状态和选择变量分列。先固定状态求一阶条件，再固定最优选择用包络，最后检查可行性和横截项。','Separate states from controls. Take the FOC, apply the envelope at fixed optimal choices and verify feasibility and terminal behavior.','5.11(d)–(f)'],
 ['世代交叠与效率','OLG and efficiency','2-diamond 2.14 olgLab 2.15 2.16 2.17 olgFiscal 2-efficiency 2.18 2-money 2.19 2.20 2.21','将年轻人的储蓄加总为下一期资本。写清谁缴税、谁在退休期得到转移，再检查动态效率。','Aggregate saving into next capital. Track taxes and transfers by cohort before studying efficiency.','2.17(a)'],
 ['收入差异与识别','Income differences and identification','1-account 1.15 1-regression 1.16 3-ci 3.15 4-decomp 4.2 4-ols 4.10 4.11 4.12','先分解收入，再问回归系数是给定什么条件得到的。最后比较经济量级和抽样不确定性。','Decompose income. What does the regression hold fixed? Compare economic magnitude with sampling uncertainty.','4.11'],
 ['品种扩张与专利','Varieties and patents','3-ces 3.8 3.9 3-planner 3.10 3.11 3-capprice 3.13','先算专利利润和发明成本。再把私人研发用工与规划者选择放到同一个单位比较。','Compute patent profits and invention costs. Compare private and optimal research labor in the same units.','3.10(b)']
]
const supplements=[
 ['rckPhase','Ramsey 鞍路径','Ramsey saddle path','2.8'],['rckDiscount','贴现率变化','Changing impatience','2.7'],
 ['govNow','意外的永久政府购买','Surprise permanent purchases','2.10'],['govTemp','意外的临时政府购买','Temporary purchases','2.12'],
 ['govNews','预告购买与实施时点','Anticipated purchases','2.11'],['govHigh','购买过高与可行边界','High purchases and feasibility','2.13'],['olgFiscal','财政负担如何跨代','Fiscal incidence across cohorts','2.17']
]
const studioIds=studios.map(x=>x[0]),extraIds=supplements.map(x=>x[0])
let via=-1,atlasPart=0,quizPart=0,answerMode=0,dual=false,diagramSet=[],diagramAt=0
const routeIds=tracks.map((v,i)=>'path'+String(i+1).padStart(2,'0'))
const quiz=()=>DB.traps||[]
const supplement=id=>supplements.find(s=>s[0]===id)
const studyName=id=>P[id]?title(P[id]):modelName([...supplements,...studios].find(s=>s[0]===id))
const studyCode=id=>P[id]?code(P[id]):studioIds.includes(id)?Z('实验','Lab'):Z('图解','Figures')
const trackIds=i=>tracks[i][2].split(' ')
const tracksOf=id=>tracks.map((x,i)=>i).filter(i=>trackIds(i).includes(id))
const routeLink=i=>jump(routeIds[i],nn(i+1)+'　'+txt(tracks[i]),'minor')
function studies(i){
 const r=tracks[i],ids=trackIds(i),done=ids.filter(k=>S.status[k]==='ok').length
 return jump(routeIds[i],'<b>'+nn(i+1)+'</b><span><strong>'+txt(r)+'</strong><small>'+r[3+S.lang]+'</small></span><em>'+done+' / '+ids.filter(k=>P[k]?.q).length+'</em>'+icon('next'),'routeRow')
}
const coverage=i=>topics[i][2].split(' ').filter(s=>s!=='-').length
function examGuide(){
 return '<div class="colLayout"><div><div class="eyebrow">'+Z('期末复习　/　七组试题','FINAL REVIEW　/　7 PAPERS')+'</div>'+
 head(Z('高频考点与复习路线','Exam topics and study routes'),Z('先找考点，再沿知识卡、题目和互动图逐步复习。数字表示已掌握的练习数。','Choose a topic to work through definitions, exercises and interactive figures. Counts track mastered exercises.'))+
 '<div class="line">'+act('begin',Z('开始第一条路线','Start route 1'),'primary',0)+jump('plan',Z('按时间练习','Timed practice'),'btn')+jump('matrix',Z('核对考点频次','Check coverage'),'btn')+jump('lab',icon('lab')+Z('八组互动图','8 experiments'),'chip')+jump('atlas',Z('按题号查图','Figure index'),'chip')+'</div>'+
 '<h2>'+Z('第一轮 · 跨章节推导','First pass · core derivations')+'</h2>'+[0,4,3,1,2,5].map(studies).join('')+
 '<h2>'+Z('第二轮 · 专题与延伸','Second pass · special topics')+'</h2>'+[6,7,8,9].map(studies).join('')+'</div><div class="rail"><section><strong>'+Z('一道题分两次做','One problem, two passes')+'</strong><p>'+Z('5.11 先写 (a)–(c)，不要猜出储蓄率就停笔。再做 (d)–(f)，逐个核对三个系数，最后用 Euler 方程复算。','Start with 5.11 (a)–(c). Return for (d)–(f) to match all coefficients and check the Euler equation.')+'</p>'+link('5.11')+expLink('5.11')+'</section>'+jump('traps',Z('易错点自测','Check misconceptions'),'nav')+jump('atlas',Z('图解目录','Figure index'),'nav')+'<h3>'+Z('出现组数','Paper coverage')+'</h3>'+topics.map((r,i)=>act('go',txt(r)+'<b>'+coverage(i)+' / 7</b>','frequency',routeIds[i])).join('')+'<p class="muted">'+Z('频次只描述这批试题。路线中的 Romer 练习按方法匹配。','These counts refer to this sample. Romer problems are matched by method.')+'</p></div></div>'
}
function trackPage(i){
 const r=tracks[i],ids=trackIds(i)
 return jump('focus',icon('back')+Z('复习路线','Routes'),'minor')+head(nn(i+1)+'　'+txt(r),r[3+S.lang])+'<div class="line">'+act('begin',Z('按顺序学','Study in order'),'primary',i)+act('joinRoute',Z('练习加入组卷','Add exercises to paper'),'btn',i)+'</div>'+
 noteBox(Z('闭卷检查　','Closed-book check　')+r[5])+ids.map((id,n)=>act('step','<b>'+nn(n+1)+'</b><span><small>'+studyCode(id)+'</small><strong>'+studyName(id)+'</strong></span><em>'+status(id)+'</em>'+icon('next'),'routeRow',i+'|'+id)).join('')+
 '<h2>'+Z('核对与迁移','Check and transfer')+'</h2>'+jump('traps',Z('易错点自测','Self-test'),'btn')+' '+jump('matrix',Z('题型覆盖','Topic coverage'),'btn')
}
function stepBanner(){
 const ids=via<0?[]:trackIds(via),n=ids.indexOf(cur)
 if(n<0)return ''
 const prev=ids[n-1],next=ids[n+1]
 return '<div class="trail">'+act('step',icon('back'),'icon',via+'|'+(prev||routeIds[via]),Z('上一步','Previous'))+jump(routeIds[via],txt(tracks[via])+'　'+(n+1)+' / '+ids.length,'minor')+act('step',next?Z('下一步','Next')+icon('next'):Z('完成','Finish'),'btn',via+'|'+(next||routeIds[via]))+'</div>'
}
const strongLinks={'2.10':'2.11 2.12 2.13','2.11':'2.10 2.12 2.13','2.12':'2.10 2.11 2.13','3.6':'3.3 3.4 3.5 3.7','5.11':'B1 5.12 5.13 5.15','5.12':'5.11 5.13 B1','1.8':'1.5 1.6 1.12 1.13','4.5':'4.6 4.8 4.9'}
function related(x){
 const links=DB.links[x.id]
 const near=strongLinks[x.id]?.split(' ')||[]
 for(const i of tracksOf(x.id)){
  const ids=trackIds(i),j=ids.indexOf(x.id)
  near.push(...ids.slice(Math.max(0,j-2),j+3))
 }
 const rank=q=>DB.links[q.id].filter(k=>links.includes(k)).length
 return Array.from(new Set([...near,...Q.filter(rank).sort((a,b)=>rank(b)-rank(a)||Math.abs(Q.indexOf(a)-Q.indexOf(x))-Math.abs(Q.indexOf(b)-Q.indexOf(x))).map(q=>q.id)])).filter(id=>id!==x.id&&P[id]?.q).slice(0,5).map(id=>P[id])
}
const indexOfGraph=(t)=>t.match(/<figure\b/g)?.length||0
const counts={}
function graphCount(id){return counts[id]||(counts[id]=indexOfGraph(graphs(id)))}
function atlas(){
 const ids=atlasPart===6?extraIds:bucket(atlasPart+1).map(p=>p.id)
 return '<div class="eyebrow">ATLAS　 /　 '+Z('模型图解','Diagrams')+'</div>'+head(Z('图解目录','Figure index'),Z('先选模型做实验，或按题号查看解析图。点图可放大，也可按左右方向键翻图。','Choose an experiment or open the figures for a problem. Enlarge a figure and use the arrows to browse.'))+panels()+
 '<h2>'+Z('按章查图','Find figures by chapter')+'</h2>'+tabs('atlasSelect',[...chapters.map((c,i)=>i===5?'B':Z('第 '+(i+1)+' 章','Ch. '+(i+1))),Z('政策专题','Policy')],atlasPart)+
 '<div class="figureGrid">'+ids.map(id=>'<div class="figureEntry">'+act('diagrams','<span class="thumb">'+graphs(id).split('</svg>')[0].split('<svg').map((s,i)=>i?'<svg'+s:'').join('')+'</svg></span><span class="around"><b>'+studyCode(id)+'</b><small>'+graphCount(id)+Z(' 幅图',' figures')+'</small></span><strong>'+studyName(id)+'</strong>','previewFigure',id)+jump(id,Z('回到正文','Read')+icon('next'),'minor')+'</div>').join('')+'</div>'
}
function openDiagram(id,j){
 diagramSet=graphs(id).match(/<figure\b[\s\S]*?<\/figure>/g)||[]
 if(!diagramSet.length)return
 diagramAt=bound(j,0,diagramSet.length-1)
 const t=studyName(id)
 pop(t,'<div class="around">'+act('figMove',icon('back')+Z('上一幅','Back'),'btn',-1)+'<b>'+nn(diagramAt+1)+' / '+nn(diagramSet.length)+'</b>'+act('figMove',Z('下一幅','Next')+icon('next'),'btn',1)+'</div><div class="bigPlot" data-item="'+id+'">'+diagramSet[diagramAt]+'</div><div class="line">'+act('zoomFig',Z('放大 / 还原','Zoom / reset'),'btn')+expLink(id)+(cur===id?'':jump(id,Z('回到正文','Read'),'btn'))+'</div>')
 dlg.className='gallery'
 dlg.querySelectorAll('[data-op=figMove]').forEach(b=>b.disabled=diagramAt+Number(b.dataset.id)<0||diagramAt+Number(b.dataset.id)>=diagramSet.length)
}
function extraPage(id){
 const s=supplement(id)
 return '<section class="sheet">'+jump('atlas',Z('政策专题','Policy studies'),'crumb')+'<h1>'+modelName(s)+'</h1>'+(id.startsWith('gov')?jump('govLab',icon('lab')+Z('政府购买实验','Spending lab'),'chip'):'')+graphs(id)+group(s[3]+(id==='olgFiscal'?' 2-diamond':' 2-saddle'))+'<div class="line">'+extraIds.map(k=>jump(k,modelName(supplement(k)),'minor')).join('')+'</div></section>'
}
function quizPage(){
 const list=quiz(),x=list[quizPart]
 if(!x)return ''
 return head(Z('易错点 · 先判断再解释','Misconceptions · predict first'),Z('先写下判断成立所需的假设，再选对错。读完反例后试着回答追问。','State the assumptions, then choose true or false. Try the follow-up before revealing its answer.'))+
 '<div class="sheet"><div class="around"><span class="crumb">'+x.id+' / '+list.length+'</span><b>'+txt(x.topic)+'</b></div><div class="rich">'+rich(txt(x.ask))+'</div><div class="line">'+act('judge',Z('正确','True'),'btn',1)+act('judge',Z('错误','False'),'btn',0)+'</div><div id="reason"></div><div class="actionbar">'+act('quiz',icon('back')+Z('上一题','Previous'),'minor',(quizPart+list.length-1)%list.length)+act('quiz',Z('下一题','Next')+icon('next'),'minor',(quizPart+1)%list.length)+'</div></div><div class="line">'+list.map((q,j)=>act('quiz',q.id+'　'+txt(q.topic),j===quizPart?'btn active':'btn',j)).join('')+'</div>'
}
function answerQuiz(answer){
 const x=quiz()[quizPart]
 $('#reason').innerHTML=noteBox((answer===x.truth?Z('判断正确。','Correct. '):Z('再想一步。','Look again. '))+(x.truth?Z('该命题成立。','The statement holds.'):Z('该命题不成立。','The statement is false.')))+
 '<div class="rich">'+rich(txt(x.why))+'</div><h3>'+Z('再问一步','Follow-up')+'</h3><div class="rich">'+rich(txt(x.test))+'</div>'+fold(Z('核对推导','Check reasoning'),'<div class="rich">'+rich(txt(x.answer))+'</div>')+'<div class="line">'+link(x.ref)+link(x.card)+act('diagrams',Z('看对应图解','View figures'),'chip',x.ref)+'</div>'
 fit($('#reason'))
}
function termMarkup(s){
 const vocab={'黄金律':'1-golden','稳态':'1-bgp','持平投资':'1-solow','收敛速度':'1-conv','替代弹性':'1-sigma','资本收入份额':'1-factor','跨期预算':'2-budget','横截条件':'2-budget','鞍路径':'2-saddle','稳定臂':'2-saddle','动态无效率':'2-efficiency','消费跳跃':'2-jump','世代交叠':'2-diamond','增长率零线':'3-growthphase','平衡增长路径':'1-bgp','有效劳动':'1-solow','零线':'3-growthphase','全要素生产率':'1-account','人力资本外部性':'4-school','对数线性化':'5-log','条件预测':'5-ar','包络条件':'5-bellman','贝尔曼方程':'5-bellman','Bellman':'5-bellman','Euler':'5-foc','golden rule':'1-golden','steady state':'1-bgp','break-even investment':'1-solow','saddle path':'2-saddle','stable arm':'2-saddle','transversality':'2-budget','balanced growth path':'1-bgp','overlapping generations':'2-diamond','log-linearization':'5-log','envelope condition':'5-bellman','dynamic inefficiency':'2-efficiency'}
 if(cur&&cur[0]!=='3')delete vocab['零线']
 if(cur&&cur[0]==='2')vocab.Euler='2-rck'
 const seen=new Set()
 const map=Object.fromEntries(Object.entries(vocab).map(([w,v])=>[w.toLowerCase(),v]))
 return s.replace(new RegExp(Object.keys(vocab).sort((a,b)=>b.length-a.length).join('|'),'gi'),w=>{
  const id=map[w.toLowerCase()]
  if(!id||id===cur||seen.has(id))return w
  seen.add(id)
  return act('peek',w,'inlineTerm',id)
 })
}
function renderHints(x){
 const steps=DB.coaching[x.id]
 return '<div class="rich">'+rich(txt(x.hint))+'</div>'+(steps?Object.keys(steps).map(k=>fold(Z('第 ('+k+') 问思路','Hint ('+k+')'),'<div class="rich">'+rich(txt(steps[k]))+'</div>','guidance')).join(''):'')
}
function splitAnswer(x){
 const parse=s=>{
  const groups=[]
  for(const part of s.split(/\n+(?=\([a-h]\))/)){
   const tag=part.match(/^(\([a-h]\)(?:[、, ]*\([a-h]\))*)/)?.[1]||''
   const last=groups[groups.length-1]
   if(last&&last.tag===tag)last.body+='\n\n'+part
   else groups.push({tag,body:part})
  }
  return groups
 }
 const parts=parse(txt(x.a)),other=parse(x.a[1-S.lang])
 const match=parts.length===other.length&&parts.every((p,i)=>p.tag.replace(/[^a-h]/g,'')===other[i].tag.replace(/[^a-h]/g,''))
 const body=(s)=>'<div class="rich">'+rich(s)+'</div>'
 const pieces=parts.map(({tag,body:s},i)=>{
  const hints=Array.from(tag.matchAll(/\(([a-h])\)/g),m=>DB.coaching[x.id]?.[m[1]]).filter(Boolean)
  const aid=hints.length?'<div class="stepHint">'+hints.map(v=>body(txt(v))).join('')+'</div>':''
  const z=aid+body(s)+(match?'<div class="parallel">'+body(other[i].body)+'</div>':'')
  return tag&&parts.length>1?fold(Z('第 '+tag+' 问','Part '+tag),z,'part'):z
 })
 return '<div class="line answerTools">'+act('workOnly',Z('只看作答','Answers only'),'chip')+act('parallel',Z('中英对照','Compare EN / 中'),'chip')+(pieces.length>1?act('unfold',Z('展开所有小问','Open parts'),'chip')+act('fold',Z('收起小问','Close parts'),'chip'):'')+'</div>'+pieces.join('')+(!match?'<div class="parallel">'+body(x.a[1-S.lang])+'</div>':'')
}
function bindReading(){
 document.addEventListener('keydown',e=>{
  if(!dlg.open||!dlg.classList.contains('gallery'))return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();dlg.querySelector('[data-op="figMove"][data-id="'+(e.key==='ArrowLeft'?-1:1)+'"]').click()}
 })
 document.addEventListener('click',e=>{
  const el=e.target.closest('button[data-op]')
  if(!el)return
  const {op,id}=el.dataset
  if(op==='begin'||op==='step'){via=+id.split('|')[0];port.go(op==='begin'?trackIds(via)[0]:id.split('|')[1])}
  if(op==='joinRoute'){add(trackIds(+id).filter(k=>P[k]?.q));render(cur,true)}
  if(op==='atlasSelect'){atlasPart=+id;render(cur,true)}
  if(op==='quiz'){quizPart=+id;render(cur)}
  if(op==='judge')answerQuiz(!!+id)
  if(op==='diagrams')openDiagram(id,0)
  if(op==='figMove')openDiagram($('.bigPlot').dataset.item,diagramAt+Number(id))
  if(op==='zoomFig')$('.bigPlot').classList.toggle('large')
  if(op==='parallel'||op==='workOnly'){
   el.setAttribute('aria-pressed',String($('.answer').classList.toggle(op)))
   fit($('.answer'))
  }
 })
}
function enhanceReading(){
 if(studioIds.includes(cur)){
  paintLab(true)
  const sel=document.querySelector('.models .selected')
  if(sel)sel.parentElement.scrollLeft=Math.max(0,sel.offsetLeft-sel.parentElement.offsetLeft-30)
 }
 if(via>=0&&!trackIds(via).includes(cur))via=-1
 if(via>=0){
  main.insertAdjacentHTML('afterbegin',stepBanner())
  const b=main.querySelector('.actionbar')
  if(b)b.outerHTML='<div class="actionbar seq">'+stepBanner()+'</div>'
  else main.insertAdjacentHTML('beforeend','<div class="actionbar seq">'+stepBanner()+'</div>')
 }
 if(!P[cur]?.q&&!extraIds.includes(cur))return
 main.querySelectorAll('.solutionPlot').forEach((f,j)=>{
  const open=()=>openDiagram(cur,j)
  f.setAttribute('role','button');f.tabIndex=0;f.setAttribute('aria-label',Z('放大图 ','Enlarge figure ')+(j+1))
  f.addEventListener('click',open)
  f.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}})
 })
}
