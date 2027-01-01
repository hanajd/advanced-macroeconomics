'use strict'
const $=s=>document.querySelector(s),dlg=$('#dialog'),main=$('#main')
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const chapterNames=[['索洛增长','Solow growth'],['Ramsey 与世代交叠','Ramsey and OLG'],['内生增长','Endogenous growth'],['跨国收入差异','Income differences'],['实际经济周期','Real business cycles']]
const nn=x=>String(x).padStart(2,'0')
const code=x=>x.q?'Romer '+x.id:x.kind?'K'+nn(C.indexOf(x)+1):'M'+nn(L.indexOf(x)+1)
const shared=['home','labs','routeIndex','bank','plan','cards','atlas','saved','traps','paper','focus']
const sections=[...rbcIds,...schoolIds,...studioIds,...extraIds,...finalRoutes,...midRoutes,...shared,...shared.map(id=>'mid-'+id),'matrix','methods','midterm','final']
const known=Object.assign(Object.create(null),Object.fromEntries([DB,DB.midterm].flatMap(b=>[...b.questions,...b.cards,...b.lessons]).map(v=>[v.id,v])))
const valid=id=>typeof id==='string'&&(!!known[id]||sections.includes(id)||/^ch[1-5]$/.test(id))
const belongsMid=id=>/^(?:mid-|midterm$|midpath|ch[12]$|[12][.-])/.test(id)||extraIds.includes(id)||studioIds.slice(4).includes(id)
let Q,C,L,P,all,book,chapters,nums,midterm=false,S,cur,stored=true,toastTimer,cardFilter='0',savedFilter='stars',pickedPlan=0
function normal(a){
 const ids=k=>Array.from(new Set((Array.isArray(a[k])?a[k]:[]).filter(x=>typeof x==='string'&&known[x]&&(k!=='paper'||known[x].q))))
 const status={}
 for(const q of [...DB.questions,...DB.midterm.questions])if(a.status&&['again','ok'].includes(a.status[q.id]))status[q.id]=a.status[q.id]
 return {recent:[false,true].map((mid,i)=>{const q=a.recent?.[i];return typeof q==='string'&&known[q]?.q&&belongsMid(q)===mid?q:''}),lang:+(a.lang===1),size:[16,18,20,22].includes(a.size)?a.size:18,last:valid(a.last)?a.last:'focus',stars:ids('stars'),paper:ids('paper'),status}
}
const state=normal(port.load())
const partition=(data,mid)=>Object.fromEntries(['stars','paper'].map(k=>[k,data[k].filter(id=>belongsMid(id)===mid)]))
const scoped=[partition(state,false),partition(state,true)]
const packed=()=>({...state,paper:[...scoped[0].paper,...scoped[1].paper],stars:[...scoped[0].stars,...scoped[1].stars]})
function remember(){
 if(!S)return
 scoped[+midterm]={stars:S.stars,paper:S.paper}
 Object.assign(state,{lang:S.lang,size:S.size,last:S.last,status:S.status})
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
 cardFilter='0';pickedPlan=atlasPart=quizPart=0;via=-1;savedFilter='stars'
 document.body.classList.toggle('midterm',mid)
}
const Z=(cn,en)=>S.lang?en:cn,txt=x=>x[S.lang],title=x=>esc(txt(x.title))
const chap=x=>Number(x.id[0])
const bucket=i=>Q.filter(q=>chap(q)===i)
const termName=()=>midterm?Z('期中','Midterm'):Z('期末','Final')
const rangeName=()=>midterm?Z('第 1–2 章','Ch. 1–2'):Z('第 3–5 章','Ch. 3–5')
const localId=id=>midterm&&shared.includes(id)?'mid-'+id:id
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
 const display=t=>terms?termMarkup(esc(t)):esc(t)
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
  if(k&&k.getBoundingClientRect().width>parent.clientWidth-6)wide.push(el)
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
 dlg.innerHTML='<div class="dlgHead"><h2>'+t+'</h2>'+ib('close','close',Z('关闭','Close'))+'</div><div class="dlgBody">'+body+'</div>'
 if(!dlg.open)dlg.showModal()
 fit(dlg)
}
function fold(name,inside,extra=''){return '<details class="fold '+extra+'"><summary'+(extra==='idea'?' class="su-hint"':extra==='answer'?' class="su-solution"':'')+'>'+name+'</summary><div class="inside">'+inside+'</div></details>'}
const status=id=>S.status[id]==='ok'?Z('已掌握','Done'):S.status[id]==='again'?Z('再看','Review'):''
const star=x=>act('star',icon('bookmark')+Z(S.stars.includes(x.id)?'已收藏':'收藏',S.stars.includes(x.id)?'Saved':'Save'),'btn su-save'+(S.stars.includes(x.id)?' active':''),x.id)
const pick=x=>act('pick',S.paper.includes(x.id)?Z('移出组卷','Remove'):icon('plus')+Z('加入组卷','Add to paper'),'btn su-add'+(S.paper.includes(x.id)?' active':''),x.id)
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
function tabs(op,names,current){return '<div class="tabs">'+names.map((s,i)=>act(op,s,Number(current)===i?'active':'',i)).join('')+'</div>'}
function cardPage(){return head(Z('知识卡','Concept cards'),Z('按章查条件和公式。每张卡下方都有相关题目。','Look up conditions and formulas. Each card links to exercises.'))+tabs('cardTab',[Z('全部','All'),...nums.map(i=>Z('第 '+i+' 章','Ch. '+i))],cardFilter==='0'?0:nums.indexOf(+cardFilter)+1)+rows(C.filter(x=>cardFilter==='0'||x.id[0]===cardFilter))}
function knowledge(x){
 const isCard=!!x.kind,list=isCard?C:L,refs=isCard?Q.filter(q=>book.links[q.id].includes(x.id)):x.related.map(k=>P[k])
 return '<div class="sheet"><div class="around">'+jump(isCard?'cards':'methods',code(x)+'　'+(isCard?txt(x.kind):Z('方法专题','Method')),'crumb')+star(x)+'</div><h1>'+title(x)+'</h1><div class="rich">'+rich(txt(x.text),true,true)+'</div>'+expLink(x.id)+topicBar(x.id)+'<div class="context"><h3>'+Z('对应练习与延伸','Related reading and practice')+'</h3>'+rows(refs)+'</div></div>'+pager(list,x)
}
function methods(){
 return head(Z('用 Bellman 方程解题','Solving with Bellman equations'),Z('先列状态和控制，写出递推式，再用包络条件验证最优政策。第 5.11 题把这三步用于随机技术与劳动选择。','List states and controls, write the recursion and use the envelope condition to verify the policy. Apply these steps in 5.11.'))+rows(L)+'<div class="line">'+jump('5.11',Z('从 5.11 开始','Start at 5.11'),'primary')+expLink('5.11')+'</div><h2>'+Z('相关习题','Related problems')+'</h2>'+rows(['5.12','5.13','3.10'].map(k=>P[k]))
}
function pager(list,x){
 const i=list.indexOf(x),a=list[i-1],b=list[i+1]
 return '<div class="actionbar">'+(a?jump(a.id,icon('back')+Z('上一项 ','Previous ')+code(a),'btn'):'<span></span>')+(b?jump(b.id,Z('下一项 ','Next ')+code(b)+icon('next'),'btn'):'')+'</div>'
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
 const id=x.id,n=chap(x),cs=book.links[id]
 const cards=cs.map(k=>act('peek',title(P[k]),'minor',k)).join('')
 const relatedBody='<div class="line">'+(id==='5.11'?jump('methods',Z('Bellman 方法','Bellman method'),'minor'):'')+cards+'</div>'+
  (tracksOf(id).length?'<h3>'+Z('专题路线','Study routes')+'</h3>'+tracksOf(id).map(routeLink).join(''):'')+
  quiz().map((q,i)=>q.ref===id?act('openTrap',Z('自测 · ','Quiz · ')+txt(q.topic),'minor',i):'').join('')+
  '<h3>'+Z('相似习题','Related problems')+'</h3>'+rows(related(x))
 return '<section class="sheet problemBody"><div class="around questionHead">'+jump('ch'+n,icon('back')+'<span class="breadcrumbChapter">'+Z('第 '+n+' 章','Chapter '+n)+'　/ </span>'+code(x),'crumb')+
  '<div class="line">'+star(x)+pick(x)+'</div></div><h1>'+title(x)+'</h1>'+
  '<div class="rich question">'+rich(txt(x.q),false,true)+'</div>'+
  (interactiveFor(id)||topicBar(id)?'<div class="readingLinks">'+expLink(id)+topicBar(id)+'</div>':'')+
  '<div class="solveActions">'+fold(Z('思路','Approach'),renderHints(x),'idea')+
  fold(Z('作答与推导','Solution'),splitAnswer(x)+'<div class="figureNav"><b>'+Z('图解','Figures')+' · '+graphCount(id)+'</b>'+act('diagrams',Z('逐图放大','View gallery'),'chip',id)+'</div>'+graphs(id),'answer')+
  '</div>'+
  exerciseFooter(x)+fold(Z('相关知识与练习','Related concepts and practice'),relatedBody,'supplement')+'</section>'
}
function exerciseFooter(x){
 const i=Q.indexOf(x),id=x.id
 const turn=(delta)=>{
  const target=Q[i+delta]
  if(!target)return '<span class="ghost" aria-hidden="true"></span>'
  const back=delta<0,label=(back?Z('上一题','Previous'):Z('下一题','Next'))+' '+target.id
  return act('go',(back?icon('back'):'')+'<span>'+label+'</span>'+(back?'':icon('next')),'turn',target.id,label)
 }
 const review=S.status[id]==='again',done=S.status[id]==='ok'
 const marks='<div class="level">'+act('again',StudyUI.icon('recent')+Z('再看','Review'),review?'btn wrong':'btn',id)+act('ok',icon('check')+Z(done?'已掌握':'掌握',done?'Mastered':'Master'),done?'btn grade':'btn',id)+'</div>'
 return '<div class="actionbar exerciseTurns">'+turn(-1)+marks+turn(1)+'</div>'
}

let plans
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
function plan(){
 const a=plans[pickedPlan][2]
 return head(termName()+Z('限时计划',' timed practice'),rangeName()+' · '+Z('建议用纸笔作答。每题先写约束与条件，再核对推导。计时只含练习，不含休息。','Work on paper. Write the constraints and assumptions before checking the derivation. Times exclude breaks.'))+tabs('plan',plans.map(txt),pickedPlan)+
 '<div class="rows">'+a.map(([t,id])=>jump(id,'<span>'+id+'</span><strong>'+title(P[id])+'</strong><span class="note">'+status(id)+'</span><small>'+t+Z(' 分',' min')+'</small>'+icon('next'),'row')).join('')+'</div><div class="line">'+act('addplan',Z('加入这组题','Add this set'),'primary')+jump('paper',Z('打开组卷','Open paper'),'btn')+'</div>'+
 jump('traps',Z('练完后做易错点自测','Follow up with a self-test'),'minor')
}
function saved(){
 const arr=savedFilter==='stars'?S.stars.map(i=>P[i]):Q.filter(q=>S.status[q.id]===savedFilter)
 return head(Z('收藏与复习','Saved and review'),Z('收藏、掌握情况与选题在两种语言间同步。','Both languages share the same saved items, progress and paper.'))+
 tabs('saved',[Z('收藏','Saved'),Z('再看','Review'),Z('已掌握','Mastered')],['stars','again','ok'].indexOf(savedFilter))+(arr.length?rows(arr)+(arr.some(r=>r.q)?'<div class="line">'+act('addsaved',Z('把这些题加入组卷','Add these questions'),'primary')+'</div>':''):'<div class="box">'+Z('这里还没有记录。','Nothing here yet.')+' '+jump('bank',Z('选题练习','Find an exercise'))+'</div>')
}
function sheetBody(solved){return S.paper.map((id,i)=>'<article class="sheetPage"><h2>Q'+nn(i+1)+'　'+code(P[id])+'</h2>'+(solved?solutionBody(P[id]):rich(txt(P[id].q)))+'</article>').join('')}
function paper(){
 return head(termName()+Z('自选练习卷',' practice paper'),rangeName()+' · '+Z('逐题加入或按章随机补题。抽取时自动跳过已选题。','Add individual exercises or sample by chapter. Selected items are skipped.'))+
 '<div class="box"><div class="line"><select id="pool" aria-label="'+Z('选择题库','Question pool')+'"><option value="0">'+termName()+' · '+rangeName()+'</option>'+chapters.map((t,i)=>'<option value="'+nums[i]+'">'+txt(t)+'</option>').join('')+'</select><select id="count" aria-label="'+Z('抽题数量','Count')+'">'+[1,3,5,8,10].map(n=>'<option '+(n===3?'selected':'')+' value="'+n+'">'+n+Z(' 题','')+'</option>').join('')+'</select>'+act('random',Z('随机加入','Draw'),'primary')+'</div><div class="line">'+jump('bank',Z('按章选题','Browse'))+jump('saved',Z('从收藏选','From saved'))+jump('plan',Z('按计划选','Use a plan'))+'</div></div>'+
 '<h2>'+Z('已选 ','Selected ')+S.paper.length+Z(' 题','')+'</h2>'+(S.paper.length?'<div class="box"><div class="line">'+act('exportQ',port.sheet(false),'primary')+act('exportA',port.sheet(true),'primary')+'</div><div class="line">'+act('previewQ',Z('预览试题','Preview questions'))+act('previewA',Z('预览解析','Preview answers'))+act('clear',Z('清空','Clear'),'minor')+'</div>'+
 S.paper.map((id,i)=>'<div class="order">'+jump(id,'<b>'+id+'</b>　'+title(P[id]),'item')+(i?ib('up','up',Z('上移','Move up'),id):'')+(i<S.paper.length-1?ib('down','down',Z('下移','Move down'),id):'')+ib('pick','close',Z('移除','Remove'),id)+'</div>').join('')+'</div>':'<p class="muted">'+Z('选题后可分别预览和导出试题与解析。','Select questions to preview and save problems and solutions separately.')+'</p>')
}
function search(){
 pop(termName()+Z(' · 搜索',' · Search'),'<input id="query" type="search" autocomplete="off" placeholder="'+(midterm?Z('试试 1.8、黄金律、Euler','Try 1.8, Solow or Euler'):Z('试试 3.6、5.11、Bellman','Try 3.6, 5.11 or Bellman'))+'"><div id="results"></div>')
 const q=$('#query')
 function list(){
  const term=q.value.trim().toLowerCase(),hit=(s)=>s.toLowerCase().includes(term)
  const rank=x=>[x.id,code(x)].some(v=>v.toLowerCase()===term)?0:hit(x.id+' '+code(x))?1:hit(x.title.join(' '))?2:hit(JSON.stringify(x))?3:4
  const arr=term?all.map(x=>[x,rank(x)]).filter(e=>e[1]!==4).sort((a,b)=>a[1]-b[1]).map(e=>e[0]):[...L,P['5.11'],P['3.6'],P['2.12'],P['1.5']].filter(Boolean)
  const topics=topicHits(term,hit)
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
 const raw=id
 selectTerm(belongsMid(id))
 id=/^(midterm|final)$/.test(raw)?'home':raw.replace(/^mid-/,'')
 const returning=origin?.id===id?origin:null
 if(studioIds.includes(id)){
  if(P[cur]?.q)origin={id:cur,y:window.scrollY,opens:[...main.querySelectorAll('details')].map(d=>d.open),via}
  else if(!studioIds.includes(cur)||belongsMid(origin?.id)!==midterm)origin=null
 }else origin=null
 if(returning)via=returning.via
 if(P[id]?.q)state.recent[+midterm]=id
 const prior=keep?document.activeElement?.closest('#main button[data-op]'):null
 const lastAction=prior?[prior.dataset.op,prior.dataset.id]:null
 const modes=keep?['parallel','workOnly'].filter(k=>$('.answer')?.classList.contains(k)):[]
 const sx=window.scrollY,open=keep?[...main.querySelectorAll('details')].map(d=>d.open):[]
 cur=id;S.last=raw;persist()
 document.documentElement.lang=Z('zh-CN','en');document.documentElement.style.setProperty('--size',S.size+'px')
 document.title=(rbcIds.includes(id)?(id==='rbc'?rbcName():txt(DB.rbc.find(p=>p.id===id).title))+' · ':schoolIds.includes(id)?schoolName()+' · ':P[id]?txt(P[id].title)+' · ':'')+Z('高级宏观经济学','Advanced Macroeconomics')+' · '+termName()+' '+rangeName()
 mountCourse()
 const fn={home,bank,labs:labsIndex,focus:home,routeIndex:examGuide,matrix:examGuide,plan,atlas,traps:quizPage,cards:cardPage,saved,paper,methods}
 main.innerHTML=rbcIds.includes(id)?rbcPage(id):schoolIds.includes(id)?schoolPage(id):studioIds.includes(id)?studio():extraIds.includes(id)?extraPage(id):routeIds.includes(id)?trackPage(routeIds.indexOf(id)):P[id]?(P[id].q?problem(P[id]):knowledge(P[id])):/^ch[1-5]$/.test(id)?chapterPage(Number(id[2])):fn[id]()
 enhanceReading()
 if(rbcIds.includes(id))bindRbc(id)
 if(schoolIds.includes(id))bindSchool(id)
 if(keep)main.querySelectorAll('details').forEach((d,i)=>d.open=!!open[i])
 if(returning)main.querySelectorAll('details').forEach((d,i)=>d.open=!!returning.opens[i])
 for(const k of modes){$('.answer')?.classList.add(k);main.querySelector('[data-op="'+k+'"]')?.setAttribute('aria-pressed','true')}
 fit(main)
 if(focusOnScope){focusOnScope=false;main.querySelector('.su-scope[aria-pressed=true]')?.focus({preventScroll:true})}
 else if(lastAction)Array.from(main.querySelectorAll('button[data-op]')).find(el=>el.dataset.op===lastAction[0]&&el.dataset.id===lastAction[1])?.focus({preventScroll:true})
 else if(!keep&&document.activeElement===document.body)main.focus({preventScroll:true})
 window.scrollTo(0,returning?returning.y:keep?sx:0)
}
function toggle(key,id){const a=S[key],i=a.indexOf(id);if(i<0)a.push(id);else a.splice(i,1)}
function add(ids){const n=S.paper.length;S.paper=Array.from(new Set(S.paper.concat(ids)));toast(Z('加入 '+(S.paper.length-n)+' 题','Added '+(S.paper.length-n)))}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-op]');if(!b)return
 const {op,id}=b.dataset,x=P[id]
 switch(op){
 case 'scope':if(dlg.open)dlg.close();goExam(Boolean(+id));return
 case 'cardTab':cardFilter=+id?String(nums[+id-1]):'0';break
 case 'openTrap':quizPart=+id;port.go('traps');return
 case 'go':{
  if(dlg.open)dlg.close()
  port.go(id);return
 }
 case 'close':dlg.close();return
 case 'search':search();return
 case 'peek':pop(title(x),'<div class="rich">'+rich(txt(x.text))+'</div><div class="line">'+jump(id,Z('查看相关题目','See related exercises'))+'</div>');return
 case 'size':S.size=[16,18,20,22][+id];render(localId(cur),true);settings();return
 case 'star':toggle('stars',id);toast(S.stars.includes(id)?Z('已收藏','Saved'):Z('已取消收藏','Removed from saved'));break
 case 'pick':toggle('paper',id);if(!P[cur]?.q)toast(S.paper.includes(id)?Z('已加入组卷，当前 ','Added to paper · ')+S.paper.length+Z(' 题',' selected'):Z('已从试卷移除','Removed'));break
 case 'ok':case 'again':if(S.status[id]===op)delete S.status[id];else S.status[id]=op;break
 case 'fold':case 'unfold':main.querySelectorAll('.part').forEach(d=>d.open=op==='unfold');fit(main);return
 case 'filterCards':cardFilter=id;if(cur!=='cards'){port.go('cards');return}break
 case 'topic':port.go(routeIds[+id]);return
 case 'plan':pickedPlan=+id;break
 case 'saved':savedFilter=['stars','again','ok'][+id];break
 case 'addsaved':add((savedFilter==='stars'?S.stars:Q.filter(q=>S.status[q.id]===savedFilter).map(q=>q.id)).filter(k=>P[k].q));break
 case 'addplan':add(plans[pickedPlan][2].map(a=>a[1]));break
 case 'whole':add(bucket(+id).map(x=>x.id));break
 case 'sample':{const a=bucket(+id);port.go(a[Math.floor(Math.random()*a.length)].id);return}
 case 'random':{
  const pool=$('#pool').value,n=$('#count').value
  const arr=(+pool?bucket(+pool):Q).filter(q=>!S.paper.includes(q.id))
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
  add(arr.slice(0,+n).map(q=>q.id));render(localId(cur),true);$('#pool').value=pool;$('#count').value=n;return
 }
 case 'up':case 'down':{const i=S.paper.indexOf(id),j=op==='up'?i-1:i+1;if(j>=0&&j<S.paper.length)[S.paper[i],S.paper[j]]=[S.paper[j],S.paper[i]];break}
 case 'clear':pop(Z('清空这张卷？','Clear this paper?'),'<p class="muted">'+Z('保留收藏和学习进度。','Saved items and progress are preserved.')+'</p><div class="line">'+act('clearYES',Z('清空试卷','Clear paper'),'primary')+act('close',Z('取消','Cancel'))+'</div>');return
 case 'clearYES':dlg.close();S.paper=[];break
 case 'previewQ':case 'previewA':pop(op==='previewQ'?Z('试题','Paper'):Z('思路与作答','Solutions'),'<div class="rich">'+sheetBody(op==='previewA')+'</div>');return
 case 'exportQ':case 'exportA':port.export(op==='exportA');return
 case 'paper':dlg.close();port.go('paper');return
 default:port.extra(op);return
 }
 render(localId(cur),true)
})
document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&e.target.open)fit(e.target)},true)
document.addEventListener('keydown',e=>{
 if(dlg.open||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,select,textarea'))return
 if(e.key==='/'){e.preventDefault();search();return}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  const a=document.querySelectorAll('.actionbar button');if(!a.length)return
  if(via>=0){const buttons=main.querySelectorAll('.trail [data-op=step]');buttons[e.key==='ArrowRight'?1:0]?.click();return}
  const dir=e.key==='ArrowRight'?'last':'first'
  document.querySelector('.actionbar > button:'+dir+'-child')?.click()
 }
})
let resizeTimer
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{fit(main);if(dlg.open)fit(dlg)},100)})
selectTerm(false);bindReading();connectLabs();port.listen();render(port.start('focus'));if(document.fonts)document.fonts.ready.then(()=>fit(main))
