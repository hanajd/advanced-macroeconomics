'use strict'
const $=s=>document.querySelector(s),dlg=$('#dialog'),main=$('#main')
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const chapterNames=[['索洛增长','Solow growth'],['Ramsey 与世代交叠','Ramsey and OLG'],['内生增长','Endogenous growth'],['跨国收入差异','Income differences'],['实际经济周期','Real business cycles']]
const nn=x=>String(x).padStart(2,'0')
const code=x=>x.q?'Romer '+x.id:x.kind?'K'+nn(C.indexOf(x)+1):'M'+nn(L.indexOf(x)+1)
const shared=[Solve.directory,'home','labs','routeIndex','bank','plan','cards','atlas','saved','traps','paper','focus']
const sections=[...Solve.routes,...rbcIds,...schoolIds,...studioIds,...extraIds,...finalRoutes,...midRoutes,...shared,...shared.map(id=>'mid-'+id),'matrix','midpaths','methods','midterm','final']
const known=Object.assign(Object.create(null),Object.fromEntries([DB,DB.midterm].flatMap(b=>[...b.questions,...b.cards,...b.lessons]).map(v=>[v.id,v])))
const valid=id=>typeof id==='string'&&(!!known[id]||sections.includes(id)||/^ch[1-5]$/.test(id))
const belongsMid=id=>/^(?:mid-|midterm$|midpath|ch[12]$|[12][.-])/.test(id)||extraIds.includes(id)||studioIds.slice(4).includes(id)
let Q,C,L,P,all,book,chapters,nums,midterm=false,S,cur,stored=true,toastTimer,cardFilter='0',savedFilter='stars',pickedPlan=0
function normal(a){
 const ids=k=>Array.from(new Set((Array.isArray(a[k])?a[k]:[]).filter(x=>typeof x==='string'&&known[x]&&(k!=='paper'||known[x].q))))
 const status={}
 for(const q of [...DB.questions,...DB.cards,...DB.midterm.questions,...DB.midterm.cards])if(a.status&&['again','ok'].includes(a.status[q.id]))status[q.id]=a.status[q.id]
 return {history:ids('history').filter(k=>known[k].q).slice(0,12),recent:[false,true].map((mid,i)=>{const q=a.recent?.[i];return typeof q==='string'&&known[q]?.q&&belongsMid(q)===mid?q:''}),lang:+(a.lang===1),size:[16,18,20,22].includes(a.size)?a.size:18,last:valid(a.last)?a.last:'focus',stars:ids('stars'),paper:ids('paper'),status}
}
const state=normal(port.load())
const partition=(data,mid)=>Object.fromEntries(['stars','paper'].map(k=>[k,data[k].filter(id=>belongsMid(id)===mid)]))
const scoped=[partition(state,false),partition(state,true)]
const packed=()=>({...state,paper:[...scoped[0].paper,...scoped[1].paper],stars:[...scoped[0].stars,...scoped[1].stars]})
function remember(){
 if(!S)return
 scoped[+midterm]={stars:S.stars,paper:S.paper}
 Object.assign(state,{history:S.history,lang:S.lang,size:S.size,last:S.last,status:S.status})
}
function selectTerm(mid){
 if(S&&mid===midterm)return
 remember()
 midterm=mid
 book=mid?DB.midterm:DB
 Q=book.questions;C=book.cards;L=book.lessons;all=[...Q,...C,...L];P=Object.fromEntries(all.map(x=>[x.id,x]))
 nums=mid?[1,2]:[3,4,5]
 chapters=nums.map(i=>chapterNames[i-1])
 tracks=mid?midTracks:finalTracks;routeIds=mid?midRoutes:finalRoutes
 plans=mid?midPlans:finalPlans
 S={...state,...scoped[+mid]}
 cardFilter='0';pickedPlan=atlasPart=quizPart=0;via=-1;inPlan=false;savedFilter='stars'
 document.body.classList.toggle('midterm',mid)
}
const Z=(cn,en)=>S.lang?en:cn,txt=x=>x[S.lang],title=x=>esc(txt(x.title))
const chap=x=>Number(x.id[0])
const bucket=i=>Q.filter(q=>chap(q)===i)
const termName=()=>midterm?Z('期中','Midterm'):Z('期末','Final')
const rangeName=()=>midterm?Z('第 1–2 章','Ch. 1–2'):Z('第 3–5 章','Ch. 3–5')
const localId=id=>midterm&&(shared.includes(id)||id.startsWith('solve-'))?'mid-'+id:id
const firstLab=()=>activeStudios()[0][0]
const moveTo=port.go.bind(port)
port.go=id=>moveTo(localId(id))
function persist(){remember();stored=port.save(packed())}
function toast(t){const n=$('#toast');n.textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.textContent='',2450)}
function icon(name){
 const d={bookmark:'M5 3H19V21L12 16L5 21Z',plus:'M12 4V20M4 12H20',next:'M9 5L16 12L9 19',back:'M15 5L8 12L15 19',close:'M5 5L19 19M5 19L19 5',lab:'M3 3V21H21M4 18Q7 5 20 5M4 18L20 3',up:'M5 15L12 8L19 15',down:'M5 9L12 16L19 9',check:'M4 13L10 19L21 5',}
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d[name]+'"/></svg>'
}
function act(op,body,cl='btn',id='',aria=''){return '<button type="button" class="'+cl+'" data-op="'+op+'" data-id="'+esc(id)+'"'+(aria?' aria-label="'+esc(aria)+'" title="'+esc(aria)+'"':'')+'>'+body+'</button>'}
const jump=(id,body,cl='chip')=>act('go',body,cl,id)
const ib=(op,ic,name,id='')=>act(op,icon(ic),'icon',id,name)
const link=id=>jump(id,(P[id].q?id+'　':'')+title(P[id]))
const group=(ids,cl='line')=>'<div class="'+cl+'">'+ids.split(' ').map(link).join('')+'</div>'
const eq=(m,d,v)=>{const block=d.length===2;return '<span class="'+(block?'eq':'im')+'">'+katex.renderToString(v.trim(),{displayMode:block,throwOnError:true,trust:false,strict:'ignore'})+'</span>'}
function inline(s,terms=false){
 const display=t=>typeof terms==='function'?terms(esc(t)):terms?termMarkup(esc(t)):esc(t)
 let out='',end=0
 s.replace(/(\$\$|\$)([^$]+?)\1([。，；：、,.?!;:]?)/g,(m,d,f,t,i)=>{out+=display(s.slice(end,i))+eq(m,d,f+(t?'\\text{'+t+'}':''));end=i+m.length})
 return out+display(s.slice(end))
}
function rich(s,lesson=false,terms=false){
 const paras=s.replace(/(\$\$[^$]*?\$\$)\s*([。，；：、,.?!;:])/g,(_,m,t)=>m.slice(0,-2)+'\\text{'+t+'}$$').replace(/(\$\$[^$]*?\$\$)/g,'\n\n$1\n\n').split(/\n\s*\n/)
 return paras.map(p=>p.trim()).filter(Boolean).map(p=>{
  if(p.startsWith('$$')&&p.endsWith('$$'))return inline(p)
  const tag=lesson&&p.length<65&&!p.includes('$')&&!/[.。；;]/.test(p)?'h3':'p'
  return '<'+tag+'>'+inline(p,terms).replace(/^\(([a-h])\) /,'<b>($1)</b> ')+'</'+tag+'>'}).join('')
}
function fit(root){
 for(const el of root.querySelectorAll('.im.long'))el.classList.remove('long')
 const wide=[]
 for(const el of root.querySelectorAll('.im')){
  if(!el.offsetWidth)continue
  const parent=el.parentElement,k=el.firstElementChild
  let width=parent.clientWidth
  if(parent.closest('.solveBody,.methodText,.bookArticle')&&k&&k.getBoundingClientRect().width>width-62){
   const style=getComputedStyle(parent)
   width-=parseFloat(style.paddingLeft)+parseFloat(style.paddingRight)
  }
  if(k&&k.getBoundingClientRect().width>width-6)wide.push(el)
 }
 wide.forEach(el=>el.classList.add('long'))
 for(const el of root.querySelectorAll('.eq,.im.long')){
  const k=el.querySelector('.katex')
  if(!el.clientWidth||!k)continue
  el.style.fontSize=''
  const w=k.getBoundingClientRect().width
  if(w>el.clientWidth-5)el.style.fontSize=Math.max(14,parseFloat(getComputedStyle(el).fontSize)*(el.clientWidth-8)/w)+'px'
 }
}
function pop(t,body){
 dlg.className=''
 dlg.innerHTML='<div class="dlgHead"><h2 id="dlgTitle">'+t+'</h2>'+ib('close','close',Z('关闭','Close'))+'</div><div class="dlgBody">'+body+'</div>'
 if(!dlg.open)dlg.showModal()
 fit(dlg)
}
function fold(name,inside,extra=''){return '<details class="fold '+extra+'"><summary'+(extra==='idea'?' class="su-hint"':extra==='answer'?' class="su-solution"':'')+'>'+name+'</summary><div class="inside">'+inside+'</div></details>'}
const status=id=>S.status[id]==='ok'?Z('已掌握','Done'):S.status[id]==='again'?Z('再看','Review'):''
const star=x=>{
 const label=S.stars.includes(x.id)?Z('已收藏','Saved'):Z('收藏','Save')
 return `<button type="button" class="save su-save" data-op="star" data-id="${x.id}" aria-pressed="${S.stars.includes(x.id)}" aria-label="${label}" title="${label}">${sign('bookmark')}<span>${label}</span></button>`
}
const pick=x=>{
 const selected=S.paper.includes(x.id)
 return `<button type="button" class="toPaper su-add" data-op="pick" data-id="${x.id}" aria-pressed="${selected}">${sign(selected?'yes':'plus')}${selected?Z('已加入试卷','On paper'):Z('加入试卷','Add to paper')}</button>`
}
function row(x){
 const c=x.q?x.id:code(x)
 return jump(x.id,'<span>'+c+'</span><strong>'+title(x)+'</strong><span class="note">'+(S.stars.includes(x.id)?'★ ':'')+status(x.id)+'</span>'+icon('next'),'row')
}
const rows=arr=>'<div class="rows">'+arr.map(row).join('')+'</div>'
function head(t,d){return '<h1>'+t+'</h1><p class="lead">'+d+'</p>'}
function chapterPage(i){
 const items=bucket(i)
 return '<div class="headbar">'+jump('bank',Z('全部习题','Problem bank'),'crumb')+'　/　'+Z('第 '+i+' 章','Chapter '+i)+'</div>'+head(txt(chapterNames[i-1]),Z('Romer 第五版，按教材题号排列。先独立完成，再展开思路和作答。','Romer, fifth edition, in book order. Try each problem before opening the solution.'))+'<div class="line">'+act('filterCards',Z('本章知识卡','Concept cards'),'btn',i)+act('sample',Z('随机练一题','Random question'),'btn',i)+act('whole',Z('整章加入组卷','Add chapter'),'btn',i)+'</div>'+(i===4?topicRow('school'):i===5?topicRow('rbc'):'')+rows(items)
}
function tabs(op,names,current){
 return '<div class="tabs seg">'+names.map((s,i)=>'<button data-op="'+op+'" data-id="'+i+'" aria-pressed="'+(Number(current)===i)+'">'+s+'</button>').join('')+'</div>'
}
function cardPage(){return head(Z('知识卡','Concept cards'),Z('按章查条件和公式。每张卡下方都有相关题目。','Look up conditions and formulas. Each card links to exercises.'))+tabs('cardTab',[Z('全部','All'),...nums.map(i=>Z('第 '+i+' 章','Ch. '+i))],cardFilter==='0'?0:nums.indexOf(+cardFilter)+1)+rows(C.filter(x=>cardFilter==='0'||x.id[0]===cardFilter))}
function knowledge(x){
 const isCard=!!x.kind
 return '<div class="sheet"><div class="topline"><div class="meta">'+hrefFor(isCard?'cards':'methods','<b class="cardKind">'+(isCard?Z('知识卡','Card'):Z('方法专题','Method'))+'</b>'+(isCard?txt(x.kind):Z('动态规划','Dynamic programming')))+'</div>'+star(x)+'</div><h1><span class="cardNumber">'+code(x)+'</span> '+title(x)+'</h1><div class="rich">'+(isCard?rich(txt(x.text),true,true):MethodSections.lesson(x))+'</div>'+Textbook.shelf(x.id)+(['bellman','verify'].includes(x.id)?Solve.crossLink('5.11'):'')+expLink(x.id)+topicBar(x.id)+'</div>'
}
function methods(){
 return MethodSections.switcher()+head(Z('用 Bellman 方程解题','Solving with Bellman equations'),Z('先找状态和控制，再验证政策是否最优。','Start with states and controls, then verify the candidate policy.'))+
  rows(L)+hrefFor('solve-rbc-exact-bellman',sign('compare')+Z('5.11 带练 · 普通方法与 Bellman 方法','5.11 walkthrough · Direct and Bellman methods')+sign('right'),'solveRelated')
}
function solutionBody(x){
 return '<h3 class="stage">'+Z('思路','Approach')+'</h3>'+rich(txt(x.hint))+'<h3 class="stage">'+Z('作答','Solution')+'</h3>'+rich(txt(x.a))+graphs(x.id)
}
let origin=null
function labReturn(target){
 const id=origin?.id||target
 return jump(id,icon('back')+(origin?Z('返回原题 ','Back to '):Z('查看习题 ','Exercise '))+id,'minor labBack')
}
function problem(x){
 const id=x.id,n=chap(x)
 const cards=book.links[id].map(k=>act('peek',title(P[k]),'chip',k)).join('')
 const label=Z('分章练习','Chapters')+'　'+code(x)+'　·　'+txt(chapterNames[n-1])
 const topic=expLink(id)+topicBar(id)+(id==='5.11'?jump('methods',Z('Bellman 方法','Bellman method'),'minor'):'')
 return '<section class="sheet problemBody"><div class="topline questionHead"><div class="meta">'+hrefFor('ch'+n,label)+'</div>'+star(x)+'</div><h1>'+title(x)+'</h1>'+
  '<div class="rich question">'+rich(txt(x.q),false,Textbook.cite)+'</div>'+Textbook.shelf(id)+
  Solve.crossLink(id)+SolutionUI.html(x)+'<div class="tags">'+sign('book')+cards+'</div>'+
  (topic?'<div class="readingLinks">'+topic+'</div>':'')+'</section>'
}

let plans,inPlan=false
const finalPlans=[
 ['45 分钟','45 min',[[12,'3.5'],[13,'4.6'],[20,'5.11']]],
 ['2 小时','2 hours',[[20,'3.6'],[15,'3.12'],[18,'4.5'],[12,'4.11'],[15,'5.8'],[25,'5.11'],[15,'5.15']]],
 ['4 小时','4 hours',[[15,'3.3'],[25,'3.6'],[20,'3.10'],[20,'3.12'],[20,'4.5'],[20,'4.6'],[15,'4.11'],[15,'4.12'],[20,'5.8'],[30,'5.11'],[20,'5.12'],[20,'5.15']]]
]
const midPlans=[
 ['45 分钟','45 min',[[10,'1.5'],[10,'1.12'],[15,'2.10'],[10,'2.17']]],
 ['2 小时','2 hours',[[15,'1.5'],[15,'1.8'],[15,'1.12'],[15,'2.8'],[20,'2.10'],[20,'2.12'],[20,'2.17']]],
 ['4 小时','4 hours',[[15,'1.3'],[15,'1.5'],[20,'1.8'],[15,'1.11'],[20,'1.12'],[15,'1.15'],[20,'2.8'],[20,'2.9'],[20,'2.10'],[20,'2.11'],[20,'2.12'],[20,'2.17'],[20,'2.19']]]
]
const planItems=()=>plans[pickedPlan][2]
const planIds=()=>planItems().map(([,id])=>id)
const planLength=()=>planItems().reduce((n,[t])=>n+t,0)+' min'
function plan(){
 const items=planItems()
 let elapsed=0
 const tasks=items.map(([t,id])=>{
  const start=elapsed
  elapsed+=t
  const meta='Romer '+id+(status(id)?' · '+status(id):'')
  return act('planStep','<small>'+start+'–'+elapsed+'</small><span><b>'+title(P[id])+'</b><small>'+meta+'</small></span><small>'+t+' min</small>'+sign('right'),'planRow',id)
 }).join('')
 return '<div class="meta">'+Z('闭卷练习','Closed-book practice')+'　·　'+planLength()+'</div><h1>'+termName()+Z('复习计划',' study plan')+'</h1>'+
  hrefFor('focus',sign('chart')+Z('查看复习路线与章节练习','See the study routes and chapters')+sign('right'),'planLink')+
  '<div class="planTools">'+tabs('plan',plans.map(txt),pickedPlan)+act('addplan',sign('paper')+Z('加入组卷','Add set'),'primary')+'</div>'+
  '<p class="roadIntro">'+Z('先写约束与条件，再核对推导。从第 0 分钟起算，按下方顺序练习。','Write the constraints and conditions before checking the solution. Times start at minute zero. The arrows follow this set in order.')+'</p>'+
  '<h2 class="rrPhase">'+Z('按顺序练习','Practice in order')+'</h2>'+tasks+
  '<div class="line">'+jump('paper',Z('打开组卷','Open paper'),'btn')+jump('traps',Z('练完后做易错点自测','Review common pitfalls'),'minor')+'</div>'
}
function saved(){
 const arr=savedFilter==='stars'?S.stars.map(i=>P[i]):[...Q,...C].filter(q=>S.status[q.id]===savedFilter)
 return head(Z('收藏与复习','Saved and review'),Z('收藏、掌握情况与选题在两种语言间同步。','Both languages share the same saved items, progress and paper.'))+
 tabs('saved',[Z('收藏','Saved'),Z('再看','Review'),Z('已掌握','Mastered')],['stars','again','ok'].indexOf(savedFilter))+(arr.length?rows(arr)+(arr.some(r=>r.q)?'<div class="line">'+act('addsaved',Z('把这些题加入组卷','Add these questions'),'primary')+'</div>':''):'<div class="box">'+Z('这里还没有记录。','Nothing here yet.')+' '+jump('bank',Z('选题练习','Find an exercise'))+'</div>')
}
function sheetBody(solved){return S.paper.map((id,i)=>'<article class="sheetPage"><h2>Q'+nn(i+1)+'　'+code(P[id])+'</h2>'+(solved?solutionBody(P[id]):rich(txt(P[id].q)))+Textbook.print(id)+'</article>').join('')}
function search(){
 pop(termName()+Z(' · 搜索',' · Search'),'<input id="query" type="search" autocomplete="off" placeholder="'+(midterm?Z('试试 1.8、黄金律、Euler','Try 1.8, Solow or Euler'):Z('试试 3.6、5.11、Bellman','Try 3.6, 5.11 or Bellman'))+'"><div id="results"></div>')
 const q=$('#query')
 function list(){
  const term=q.value.trim().toLowerCase(),hit=(s)=>s.toLowerCase().includes(term)
  const rank=x=>[x.id,code(x)].some(v=>v.toLowerCase()===term)?0:hit(x.id+' '+code(x))?1:hit(x.title.join(' '))?2:hit(JSON.stringify(x))?3:4
  const arr=term?all.map(x=>[x,rank(x)]).filter(e=>e[1]!==4).sort((a,b)=>a[1]-b[1]).map(e=>e[0]):[...L,P['5.11'],P['3.6'],P['2.12'],P['1.5']].filter(Boolean)
  const topics=topicHits(term,hit)+Solve.search(term)
  $('#results').innerHTML=topics||arr.length?topics+rows(arr):'<p class="muted">'+Z('没有匹配项，请缩短关键词。','No matches. Try a shorter term.')+'</p>'
 }
 q.oninput=list;q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();$('#results button')?.click()}};list();q.focus()
}
function settings(){
 pop(Z('阅读设置','Reading preferences'),'<div class="muted">'+Z('正文字号','Text size')+'</div>'+tabs('size',['16','18','20','22'],[16,18,20,22].indexOf(S.size))+
 '<p class="muted" id="cacheStatus">'+(stored?Z('学习记录仅保存在当前设备。','Progress is stored on this device only.'):Z('未能持久保存，本次记录仅在当前打开期间有效。','Storage unavailable. Progress lasts only for this session.'))+'</p>'+port.settings()+'<div class="divider"></div><p class="muted">'+Z('左右滑动查看长公式。按 / 搜索，方向键翻页。参考 David Romer《高级宏观经济学》第五版，题目均为重述。','Swipe across long equations. Press / to search and use arrow keys to turn pages. Exercises are restatements based on David Romer, Advanced Macroeconomics, fifth edition.')+'</p>')
}
function render(id,keep=false){
 stopLab();stopSchool()
 if(!keep){clearTimeout(toastTimer);$('#toast').textContent=''}
 if(!valid(id))id='home'
 if(dlg.open&&!keep)dlg.close()
 const directPaper=id==='paper'||id==='mid-paper'
 if(directPaper){
  id=id==='mid-paper'?'mid-focus':'focus'
  history.replaceState(null,'','#'+id)
 }
 const raw=id
 selectTerm(belongsMid(id))
 id=/^(midterm|final)$/.test(raw)?'home':raw.replace(/^mid-/,'')
 const returning=origin?.id===id?origin:null
 if(studioIds.includes(id)){
  if(P[cur]?.q)origin={id:cur,y:window.scrollY,opens:[...main.querySelectorAll('details')].map(d=>d.open),via,inPlan,solution:SolutionUI.capture()}
  else if(!studioIds.includes(cur)||belongsMid(origin?.id)!==midterm)origin=null
 }else origin=null
 if(returning){via=returning.via;inPlan=returning.inPlan}
 if(inPlan&&!planIds().includes(id))inPlan=false
 if(P[id]?.q){
  state.recent[+midterm]=id
  S.history=[id,...S.history.filter(k=>k!==id&&P[k]?.q).slice(0,5),...S.history.filter(k=>!P[k]?.q).slice(0,6)]
 }
 const prior=keep?document.activeElement?.closest('#main button[data-op]'):null
 const lastAction=prior?[prior.dataset.op,prior.dataset.id]:null
 const solution=returning?.solution||(keep?SolutionUI.capture():null)
 const sx=window.scrollY,open=keep?[...main.querySelectorAll('details')].map(d=>d.open):[]
 cur=id;S.last=raw;persist()
 document.documentElement.lang=Z('zh-CN','en');document.documentElement.style.setProperty('--size',S.size+'px')
 document.title=(Solve.handles()?(Solve.current()?txt(Solve.current().g.title)+' · ':'')+'how to solve · ':rbcIds.includes(id)?(id==='rbc'?rbcName():txt(DB.rbc.find(p=>p.id===id).title))+' · ':schoolIds.includes(id)?schoolName()+' · ':P[id]?txt(P[id].title)+' · ':'')+Z('高级宏观经济学','Advanced Macroeconomics')+' · '+termName()+' '+rangeName()
 const fn={home,bank,labs:labsIndex,focus:home,routeIndex:home,matrix:home,midpaths:methodIndex,plan,atlas,traps:quizPage,cards:cardPage,saved,methods}
 main.innerHTML=Solve.handles()?Solve.page():rbcIds.includes(id)?rbcPage(id):schoolIds.includes(id)?schoolPage(id):studioIds.includes(id)?studio():extraIds.includes(id)?extraPage(id):routeIds.includes(id)?trackPage(routeIds.indexOf(id)):P[id]?(P[id].q?problem(P[id]):knowledge(P[id])):/^ch[1-5]$/.test(id)?chapterPage(Number(id[2])):fn[id]()
 mountCourse()
 enhanceReading()
 if(rbcIds.includes(id))bindRbc(id)
 if(schoolIds.includes(id))bindSchool(id)
 if(keep)main.querySelectorAll('details').forEach((d,i)=>d.open=!!open[i])
 if(returning)main.querySelectorAll('details').forEach((d,i)=>d.open=!!returning.opens[i])
 SolutionUI.restore(solution)
 fit(main)
 if(focusOnScope){focusOnScope=false;main.querySelector('.examChoice [aria-pressed=true]')?.focus({preventScroll:true})}
 else if(lastAction)Array.from(main.querySelectorAll('button[data-op]')).find(el=>el.dataset.op===lastAction[0]&&el.dataset.id===lastAction[1])?.focus({preventScroll:true})
 else if(!keep&&document.activeElement===document.body)main.focus({preventScroll:true})
 window.scrollTo(0,returning?returning.y:keep?sx:0)
 Solve.mounted(keep)
 if(directPaper)PaperUI.open()
}
function toggle(key,id){const a=S[key],i=a.indexOf(id);if(i<0)a.push(id);else a.splice(i,1)}
function add(ids){const n=S.paper.length;S.paper=Array.from(new Set(S.paper.concat(ids)));toast(Z('加入 '+(S.paper.length-n)+' 题','Added '+(S.paper.length-n)))}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-op]');if(!b)return
 const {op,id}=b.dataset,x=P[id]
 switch(op){
 case 'scope':StudyUI.drawer(false);if(dlg.open)dlg.close();goExam(Boolean(+id));return
 case 'cardTab':cardFilter=+id?String(nums[+id-1]):'0';break
 case 'openTrap':quizPart=+id;port.go('traps');return
 case 'go':{
  if(id==='paper'){PaperUI.open();return}
  if(dlg.open)dlg.close()
  port.go(id);return
 }
 case 'close':dlg.close();return
 case 'search':search();return
 case 'peek':pop(title(x),'<div class="rich">'+rich(txt(x.text).replace(/^## /gm,''))+'</div><div class="line">'+jump(id,Z('查看相关题目','See related exercises'))+'</div>');return
 case 'size':S.size=[16,18,20,22][+id];render(localId(cur),true);settings();return
 case 'star':toggle('stars',id);toast(S.stars.includes(id)?Z('已收藏','Saved'):Z('已取消收藏','Removed from saved'));break
 case 'pick':toggle('paper',id);if(!P[cur]?.q)toast(S.paper.includes(id)?Z('已加入组卷，当前 ','Added to paper · ')+S.paper.length+Z(' 题',' selected'):Z('已从试卷移除','Removed'));break
 case 'ok':case 'again':if(S.status[id]===op)delete S.status[id];else S.status[id]=op;break
 case 'filterCards':cardFilter=id;if(cur!=='cards'){port.go('cards');return}break
 case 'topic':port.go(routeIds[+id]);return
 case 'planStep':via=-1;inPlan=true;port.go(id);return
 case 'plan':pickedPlan=+id;break
 case 'saved':savedFilter=['stars','again','ok'][+id];break
 case 'addsaved':add((savedFilter==='stars'?S.stars:Q.filter(q=>S.status[q.id]===savedFilter).map(q=>q.id)).filter(k=>P[k].q));break
 case 'addplan':add(plans[pickedPlan][2].map(a=>a[1]));break
 case 'whole':add(bucket(+id).map(x=>x.id));break
 case 'sample':{const a=bucket(+id);port.go(a[Math.floor(Math.random()*a.length)].id);return}
 case 'paper':PaperUI.open();return
 default:port.extra(op);return
 }
 render(localId(cur),true)
})
document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&e.target.open)fit(e.target)},true)
document.addEventListener('keydown',e=>{
 if(dlg.open||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,select,textarea'))return
 if(document.body.classList.contains('open'))return
 if(e.key==='/'){e.preventDefault();search();return}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  const turn=$('#pager '+(e.key==='ArrowRight'?'.move.next':'.move:not(.next)'))
  if(turn){e.preventDefault();turn.click()}
 }
})
let resizeTimer
window.addEventListener('scroll',Solve.onScroll,{passive:true})
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{fit(main);if(dlg.open)fit(dlg)},100)})
selectTerm(false);bindReading();connectLabs();port.listen();render(port.start('focus'))
if(document.fonts){
 document.fonts.ready.then(()=>fit(main))
 document.fonts.addEventListener('loadingdone',()=>{if(main.querySelector('.methodGroup,.bookArticle'))fit(main)})
}
