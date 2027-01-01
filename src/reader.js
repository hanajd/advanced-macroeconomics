// Routes use the printed exercise numbers. Each final-exam exercise appears at least once.
const finalTracks=[
 ['研发与增长率相图','R&D and growth dynamics','3-nocapital 3.1 3-ode 3.2 3-twosector 3.3 3.4 3-growthphase 3.5 lab 3.6 3.7','先画两条零线，分清参数变化时移动的是零线还是经济的位置。再用斜率检验长期方向。','Draw both nullclines. Distinguish shifts of the loci from jumps of the economy, then check the long-run slope.','3.6'],
 ['专利、创新与外部性','Patents, innovation and spillovers','3-ces 3.8 3.9 3-planner 3.10 3.11 3-learning 3.12 3-capprice 3.13','比较自由进入条件和规划者的一阶条件。谁取得专利租金，谁享受新增知识的收益？','Compare free entry with the planner’s condition. Who earns patent rents and who benefits from new knowledge?','3.10'],
 ['教育与人力资本','Education and skills','4-school 4.1 4-schoolopt 4.2 4-decomp 4.3 4-mobility 4.4 4-exp-growth 4.7','先区分教育年数和人力资本水平。写出教育的边际收益，再算工资、产出和跨国差异。','Distinguish years of education from skills. Derive the marginal return before calculating wages and output differences.','4.3'],
 ['双资本与收敛','Two capitals and convergence','4-positive 4.5 skillsLab 4.6 4.8 4.9 4-convergence 4.12','由资本积累方程推两条零线。比较同一生产部门和独立教育部门，最后解释条件收敛。','Derive both loci. Compare joint production with a separate education sector, then explain conditional convergence.','4.5'],
 ['冲击响应与线性化','Impulse responses and linearization','5-ar 5.3 5.8 5.9 rbcLab 5-rbc 5.10 5-log 5.14 5.15','固定其他创新，先写当期预定资本，再推消费和未来资本。线性化前先剥离趋势。','Fix other innovations. Date predetermined capital before solving for consumption and future capital. Detrend before linearizing.','5.15'],
 ['跨期选择与闲暇','Intertemporal choice and leisure','5-foc 5.4 5.5 5-risk 5.6 5.7 5.11','写清工资、利率和选择的时点。用两种扰动路径推闲暇 Euler 方程，再对照动态规划。','Date wages, rates and choices. Derive the leisure Euler equation by two perturbations and compare it with dynamic programming.','5.7'],
 ['Bellman 方程','Bellman equations','5-bellman bellman 5-full 5.11 bellmanLab verify 5.12 5.13 3-euler hjb 3.10','分清状态与控制。由一阶条件推出策略，用包络和系数匹配复算，再把方法迁移到知识生产。','Separate states from controls. Derive the policy, verify it by the envelope and coefficient matching, then apply it to knowledge production.','5.11'],
 ['数据、收入差异与识别','Data, income gaps and identification','3-lag 3.14 3-ci 3.15 4-ols 4.10 4.11 4.12 5-data 5.1 5.2 5-ols 5.16','区分经济量级和统计精度，写清遗漏变量、因果解释与样本选择所需的条件。','Distinguish magnitudes from precision. State assumptions for omitted variables, causal claims and sample selection.','4.11']
]
const midTracks=[
 ['索洛模型与黄金律','Solow and the golden rule','1-growth 1.1 1.2 1-solow 1.3 1.4 1-golden 1.5 1.6 1.7 solowLab 1.8 1.9','先画投资与持平投资，再用消费的时间路径区分当期损失与长期增益。','Compare investment with break-even investment, then separate the immediate drop in consumption from its long-run gain.','1.8'],
 ['收敛与增长核算','Convergence and growth accounting','1-factor 1.10 1-sigma 1.11 1-conv 1.12 1.13 1.14 1-account 1.15 1-regression 1.16 1.17','从局部线性化走到增长核算。先确认分母，再解释估计系数的量纲。','Go from local linearization to growth accounting. Check units before interpreting any coefficient.','1.13'],
 ['Ramsey 最优路径','Ramsey dynamics','2-firm 2.1 2-budget 2.2 2.3 2-pref 2.4 2.5 2-rck 2.6 2.7 rckDiscount 2-saddle rckPhase 2.8 2.9','从家庭约束推出消费增长率，用横截条件筛选鞍路径。','Derive consumption growth from the household problem and select the saddle path with transversality.','2.8'],
 ['税收与政府购买','Taxes and public spending','2-jump 2.10 2.11 2.12 ramseyLab govNow govTemp govNews govLab govHigh 2.13','区分公告、实施和退出。先确定可跳变量，再找每一段适用的零线。','Mark news, implementation and repeal. Find jump variables and the loci applying to each interval.','2.12'],
 ['世代交叠与效率','Generations and efficiency','2-diamond 2.14 olgLab 2.15 2.16 2.17 olgFiscal 2-efficiency 2.18 2-money 2.19 2.20 2.21','从年轻人的储蓄推出下一期资本。核对不同世代负担，判断是否存在动态无效率。','Derive next capital from saving by the young. Compare cohorts and test for dynamic inefficiency.','2.17']
]
const finalRoutes=finalTracks.map((_,i)=>'path'+String(i+1).padStart(2,'0'))
const midRoutes=midTracks.map((_,i)=>'midpath'+String(i+1).padStart(2,'0'))
let tracks=finalTracks,routeIds=finalRoutes
const supplements=[
 ['rckPhase','Ramsey 鞍路径','Ramsey saddle path','2.8'],['rckDiscount','贴现率变化','Changing impatience','2.7'],
 ['govNow','意外的永久政府购买','Surprise permanent purchases','2.10'],['govTemp','意外的临时政府购买','Temporary purchases','2.12'],
 ['govNews','预告购买与实施时点','Anticipated purchases','2.11'],['govHigh','购买过高与可行边界','High purchases and feasibility','2.13'],['olgFiscal','财政负担如何跨代','Fiscal incidence across cohorts','2.17']
]
const studioIds=studios.map(x=>x[0]),extraIds=supplements.map(x=>x[0])
let via=-1,atlasPart=0,quizPart=0,answerMode=0,dual=false,diagramSet=[],diagramAt=0
const quiz=()=>book.traps||[]
const supplement=id=>supplements.find(s=>s[0]===id)
const studyName=id=>P[id]?title(P[id]):modelName([...supplements,...studios].find(s=>s[0]===id))
const studyCode=id=>P[id]?code(P[id]):studioIds.includes(id)?Z('互动图','Lab'):Z('图解','Figures')
const trackIds=i=>tracks[i][2].split(' ')
const tracksOf=id=>tracks.map((x,i)=>i).filter(i=>trackIds(i).includes(id))
const routeLink=i=>jump(routeIds[i],nn(i+1)+'　'+txt(tracks[i]),'minor')
function studies(i){
 const r=tracks[i],ids=trackIds(i),done=ids.filter(k=>S.status[k]==='ok').length
 return jump(routeIds[i],'<b>'+nn(i+1)+'</b><span><strong>'+txt(r)+'</strong><small>'+r[3+S.lang]+'</small></span><em>'+done+' / '+ids.filter(k=>P[k]?.q).length+'</em>'+icon('next'),'routeRow')
}
function examGuide(){
 return head(termName()+Z('专题路线',' study routes'),rangeName()+' · '+Z('选一个专题，按顺序读知识卡、做题、验证图形。右侧记录已掌握的习题数。','Choose a topic, work through its cards and problems, and test predictions in the lab. Counts show exercises mastered.'))+tracks.map((_,i)=>studies(i)).join('')
}
function trackPage(i){
 const r=tracks[i],ids=trackIds(i)
 return jump('routeIndex',icon('back')+Z('复习路线','Routes'),'minor')+head(nn(i+1)+'　'+txt(r),r[3+S.lang])+'<div class="line">'+act('begin',Z('按顺序学','Study in order'),'primary',i)+act('joinRoute',Z('练习加入组卷','Add exercises to paper'),'btn',i)+'</div>'+
 (!midterm&&i===2?topicRow('school'):!midterm&&i===4?topicRow('rbc'):'')+noteBox(Z('闭卷检查　','Closed-book check　')+r[5])+ids.map((id,n)=>act('step','<b>'+nn(n+1)+'</b><span><small>'+studyCode(id)+'</small><strong>'+studyName(id)+'</strong></span><em>'+status(id)+'</em>'+icon('next'),'routeRow',i+'|'+id)).join('')+
 '<h2>'+Z('核对与迁移','Check and transfer')+'</h2>'+jump('traps',Z('易错点自测','Self-test'),'btn')
}
function stepBanner(){
 const ids=via<0?[]:trackIds(via),n=ids.indexOf(cur)
 if(n<0)return ''
 const prev=ids[n-1],next=ids[n+1]
 return '<div class="trail">'+act('step',icon('back'),'icon',via+'|'+(prev||routeIds[via]),Z('上一步','Previous'))+jump(routeIds[via],txt(tracks[via])+'　'+(n+1)+' / '+ids.length,'minor')+act('step',next?Z('下一步','Next')+icon('next'):Z('完成','Finish'),'btn',via+'|'+(next||routeIds[via]))+'</div>'
}
const strongLinks={'2.10':'2.11 2.12 2.13','2.11':'2.10 2.12 2.13','2.12':'2.10 2.11 2.13','3.6':'3.3 3.4 3.5 3.7','5.11':'5.12 5.13 5.15','5.12':'5.11 5.13','1.8':'1.5 1.6 1.12 1.13','4.5':'4.6 4.8 4.9'}
function related(x){
 const links=book.links[x.id]
 const near=strongLinks[x.id]?.split(' ')||[]
 for(const i of tracksOf(x.id)){
  const ids=trackIds(i),j=ids.indexOf(x.id)
  near.push(...ids.slice(Math.max(0,j-2),j+3))
 }
 const rank=q=>book.links[q.id].filter(k=>links.includes(k)).length
 return Array.from(new Set([...near,...Q.filter(rank).sort((a,b)=>rank(b)-rank(a)||Math.abs(Q.indexOf(a)-Q.indexOf(x))-Math.abs(Q.indexOf(b)-Q.indexOf(x))).map(q=>q.id)])).filter(id=>id!==x.id&&P[id]?.q).slice(0,5).map(id=>P[id])
}
const indexOfGraph=(t)=>t.match(/<figure\b/g)?.length||0
const counts={}
function graphCount(id){return counts[id]||(counts[id]=indexOfGraph(graphs(id)))}
function atlas(){
 const ids=midterm&&atlasPart===2?extraIds:bucket(nums[atlasPart]).map(p=>p.id)
 return head(Z('图解库','Figure library'),termName()+' · '+rangeName()+' · '+Z('点缩略图放大，按左右方向键切换同一题的图。','Open a thumbnail and use the arrows to browse the figures for that exercise.'))+
 tabs('atlasSelect',nums.map(n=>Z('第 '+n+' 章','Ch. '+n)).concat(midterm?[Z('政策专题','Policy')]:[]),atlasPart)+
 '<div class="figureGrid">'+ids.map(id=>'<div class="figureEntry">'+act('diagrams','<span class="thumb">'+graphs(id).match(/<svg\b[\s\S]*?<\/svg>/)[0]+'</span><span class="around"><b>'+studyCode(id)+'</b><small>'+graphCount(id)+Z(' 幅图',' figures')+'</small></span><strong>'+studyName(id)+'</strong>','previewFigure',id)+jump(id,(P[id]?.q?Z('查看原题','See problem'):Z('查看专题','Read topic'))+icon('next'),'minor')+'</div>').join('')+'</div>'
}
function openDiagram(id,j){
 diagramSet=graphs(id).match(/<figure\b[\s\S]*?<\/figure>/g)||[]
 if(!diagramSet.length)return
 diagramAt=bound(j,0,diagramSet.length-1)
 const t=studyName(id)
 pop(t,'<div class="around">'+act('figMove',icon('back')+Z('上一幅','Back'),'btn',-1)+'<b>'+nn(diagramAt+1)+' / '+nn(diagramSet.length)+'</b>'+act('figMove',Z('下一幅','Next')+icon('next'),'btn',1)+'</div><div class="bigPlot" data-item="'+id+'">'+diagramSet[diagramAt]+'</div><div class="line">'+act('zoomFig',Z('放大 / 还原','Zoom / reset'),'btn')+expLink(id)+(cur===id?'':jump(id,(P[id]?.q?Z('查看原题','See problem'):Z('查看专题','Read topic')),'btn'))+'</div>')
 dlg.className='gallery'
 dlg.querySelectorAll('[data-op=figMove]').forEach(b=>b.disabled=diagramAt+Number(b.dataset.id)<0||diagramAt+Number(b.dataset.id)>=diagramSet.length)
}
function extraPage(id){
 const s=supplement(id)
 return '<section class="sheet">'+jump('atlas',Z('政策专题','Policy studies'),'crumb')+'<h1>'+modelName(s)+'</h1>'+(id.startsWith('gov')?jump('govLab',icon('lab')+Z('政府购买互动图','Spending lab'),'chip'):'')+graphs(id)+group(s[3]+(id==='olgFiscal'?' 2-diamond':' 2-saddle'))+'<div class="line">'+extraIds.map(k=>jump(k,modelName(supplement(k)),'minor')).join('')+'</div></section>'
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
 Object.assign(vocab,{'专利':'3-ces','研发部门':'3-twosector','知识生产':'3-ode','人力资本':'4-school','教育年限':'4-schoolopt','双资本':'4-positive','条件收敛':'4-convergence','工具变量':'4-ols','完全折旧':'5-full','储蓄率':midterm?'1-solow':'5-full','冲击响应':'5-ar','价值函数':'5-bellman','human capital':'4-school','full depreciation':'5-full','value function':'5-bellman','conditional convergence':'4-convergence'})
 if(cur?.startsWith('3'))vocab.Euler='3-euler'
 if(cur&&cur[0]==='2')vocab.Euler='2-rck'
 const seen=new Set()
 const map=Object.fromEntries(Object.entries(vocab).map(([w,v])=>[w.toLowerCase(),v]))
 return s.replace(new RegExp(Object.keys(vocab).sort((a,b)=>b.length-a.length).join('|'),'gi'),w=>{
  const id=map[w.toLowerCase()]
  if(!id||!P[id]||id===cur||seen.has(id))return w
  seen.add(id)
  return act('peek',w,'inlineTerm',id)
 })
}
function renderHints(x){
 const steps=book.coaching[x.id]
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
  const hints=Array.from(tag.matchAll(/\(([a-h])\)/g),m=>book.coaching[x.id]?.[m[1]]).filter(Boolean)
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
  if(op==='joinRoute'){add(trackIds(+id).filter(k=>P[k]?.q));render(localId(cur),true)}
  if(op==='atlasSelect'){atlasPart=+id;render(localId(cur),true)}
  if(op==='quiz'){quizPart=+id;render(localId(cur))}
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

  const b=main.querySelector('.actionbar')
  if(b){
   const marks=b.querySelector('.level')?.outerHTML||''
   b.outerHTML=marks+'<div class="actionbar seq">'+stepBanner()+'</div>'
  }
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
