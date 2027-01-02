// Course data and actions for the handbook frame.
let focusOnScope=false
const sign=StudyUI.icon
const goExam=mid=>{if(mid!==midterm){focusOnScope=true;moveTo(Solve.handles()?(mid?'mid-':'')+Solve.directory:mid?'midterm':'final')}}
const hrefFor=(id,body,cls='',attrs='')=>`<a class="${cls}" href="#${localId(id)}" ${attrs}>${body}</a>`
const shortcut=(id,label,ic)=>hrefFor(id,sign(ic)+label+sign('right'),'shortcut')
const courseHome=()=>['home','focus','routeIndex','matrix'].includes(cur)
function scopeSwitch(){
 return '<div class="seg examChoice" role="group" aria-label="'+Z('考试范围','Exam scope')+'">'+
 [Z('期末 · 第 3–5 章','Final · Ch. 3–5'),Z('期中 · 第 1–2 章','Midterm · Ch. 1–2')].map((label,i)=>
 `<button type="button" data-op="scope" data-id="${i}" aria-pressed="${midterm===!!i}">${label}</button>`).join('')+'</div>'
}
function recentQuestions(){
 const items=S.history?.filter(id=>P[id]?.q)||[],old=state.recent[+midterm]
 if(old&&P[old]?.q&&!items.includes(old))items.push(old)
 return items.slice(0,6)
}
function startQuestion(){
 const last=recentQuestions()[0]
 return {last,next:P[last]||Q.find(q=>S.status[q.id]!=='ok')||Q[0]}
}
function topicShortcuts(){
 const list=midterm?[['solowLab',Z('索洛模型','Solow')],['rckPhase',Z('鞍路径','Ramsey')],['olgLab',Z('世代交叠','OLG')]]:
  [['rbc',Z('RBC 计算','RBC')],['methods','Bellman'],['school',Z('教育与退休','School & retirement')]]
 return '<div class="quickTopics">'+list.map(([id,name])=>hrefFor(id,name+sign('right'))).join('')+'</div>'
}
function courseTabs(){
 const q=recentQuestions()[0]||Q[0].id
 const defs=[
  ['focus','focus','复习路线','路线','Routes','Map'],
  ['cards',P[cur]?.kind?cur:'cards','知识卡片','知识','Concepts','Cards'],
  ['plan','plan','专题刷题','刷题','Practice','Plan'],
  ['bank',P[cur]?.q?cur:q,'分章练习','练习','Chapters','Ex.'],
  ['methods',midterm?'midpaths':'rbc','计算方法','方法','Methods','Calc'],
  ['labs','labs','互动图解','图解','Figures','Fig.'],
  ['traps','traps','易错点','易错','Pitfalls','Quiz'],
  ['atlas','atlas','图解速查','速查','Index','Index']
 ]
 return defs.map(([key,id,cn,small,en,short])=>({key,id:localId(id),label:Z(cn,en),short:Z(small,short)}))
}
function currentTab(){
 if(Solve.handles())return 'methods'
 if(inPlan)return 'plan'
 if(cur==='plan'||cur==='traps'||cur==='atlas')return cur
 if(cur==='cards'||P[cur]?.kind)return 'cards'
 if(cur==='bank'||cur==='saved'||cur.startsWith('ch')||P[cur]?.q)return 'bank'
 if(cur==='methods'||cur==='midpaths'||rbcIds.includes(cur)||L.some(x=>x.id===cur))return 'methods'
 if(studioIds.includes(cur)||extraIds.includes(cur)||cur==='labs'||schoolIds.includes(cur))return 'labs'
 return 'focus'
}
function home(){
 const {last,next}=startQuestion()
 const intro=midterm?Z('从资本积累到跨期选择，按路线串联知识卡、习题推导和相图。','Link growth, intertemporal choice and efficiency with worked exercises and diagrams.'):
  Z('按专题串联知识卡、Romer 习题和互动图。也可以从「分章练习」按教材题号查找。','Each route links concepts, Romer problems and figures. Use Chapters to browse by exercise number.')
 const shortcuts='<div class="studyModes">'+scopeSwitch()+hrefFor(next.id,(last?Z('继续练习','Resume'):Z('开始练习','Practice'))+sign('next'),'primary','title="Romer '+next.id+'"')+'</div>'
 const groups=midterm?[[0,2,Z('第 1 章 · 索洛增长','Ch. 1 · Solow growth')],[2,5,Z('第 2 章 · 跨期选择','Ch. 2 · Intertemporal choice')]]:
 [[0,2,Z('第 3 章 · 内生增长','Ch. 3 · Endogenous growth')],[2,4,Z('第 4 章 · 跨国收入差异','Ch. 4 · Income differences')],[4,7,Z('第 5 章 · 实际经济周期','Ch. 5 · Real business cycles')],[7,8,Z('跨章 · 数据与识别','Data and identification')]]
 return '<div class="meta">'+termName()+Z('复习　·　',' review　·　')+'Romer '+Z('第五版','5e')+'　/　'+Q.length+Z(' 道习题',' exercises')+'</div>'+
 '<h1>'+Z('复习路线与章节练习','Study routes and exercises')+'</h1><p class="roadIntro">'+intro+'</p>'+shortcuts+topicShortcuts()+Solve.homeLink()+
 '<p class="sampleNote">'+Z('点整行进入路线，深色题号表示已掌握。','Select a row to study. Dark numbers mark mastered exercises.')+'</p>'+
 groups.map(([a,b,t])=>'<h2 class="rrPhase">'+t+'</h2>'+tracks.slice(a,b).map((r,j)=>{
  const n=a+j,ids=trackIds(n).filter(k=>P[k]?.q),done=ids.filter(k=>S.status[k]==='ok').length
  const tip=r[3+S.lang].replace(S.lang?/([.?!]) .*$/:/([。？]).*$/,'$1')
  const dots=ids.map(id=>'<span class="'+(S.status[id]==='ok'?'hit':'')+'" title="Romer '+id+'">'+id+'</span>').join('')
  return hrefFor(routeIds[n],'<span class="rank">'+nn(n+1)+'</span><span class="rrTitle"><b>'+txt(r)+'</b><small>'+tip+'</small></span>'+
   '<span class="rrStats"><span class="heat" aria-hidden="true">'+dots+'</span><span><b>'+done+' / '+ids.length+'</b> '+Z('已掌握','mastered')+'</span></span>'+sign('right'),'rrRow')
 }).join('')).join('')
}
function midMethods(){
 return [['1.5',Z('黄金律与稳态消费','Golden rule')],['1.13',Z('收敛速度','Convergence')],['2.8',Z('鞍路径与线性化','Saddle path')],['2.12',Z('税收与预期','Taxes and expectations')],['2.20',Z('代际效率','Efficiency')]]
}
function methodIndex(){
 return head(Z('增长模型解题方法','Growth model methods'),Z('从一道题进入每种方法，再对照相关知识卡与图解。','Start with one problem per method and compare the related concepts and figures.'))+
 Solve.homeLink()+midMethods().map(([id,name])=>hrefFor(id,'<span class="rank">'+id+'</span><span class="rrTitle"><b>'+name+'</b><small>'+title(P[id])+'</small></span>'+sign('right'),'rrRow')).join('')
}
function directoryFor(key){
 if(Solve.handles())return Solve.list()
 const mark=id=>S.status[id]==='ok'?sign('yes'):S.status[id]==='again'?'<i class="dot"></i>':S.stars.includes(id)?sign('bookmark'):''
 const titleBar=label=>'<div class="topicTitle">'+label+'</div>'
 const row=(id,label,n,idx=false,here=id===cur)=>hrefFor(id,(idx?sign('list'):'<small class="num">'+n+'</small>')+'<span>'+label+'</span>'+mark(id),idx?'indexRow':'item',here?'aria-current="page"':'')
 const group=(id,label,entries,show)=>`<details class="navgroup" data-group="${id}"${show?' open':''}><summary>${sign('down')}${label}<small>${entries.length}</small></summary>${entries.join('')}</details>`
 const entries=items=>items.map(p=>row(p.id,title(p),p.q?p.id:code(p))).join('')
 const chapterGroups=items=>nums.map((n,i)=>{
  const set=items.filter(x=>chap(x)===n),here=P[cur]?chap(P[cur])===n:cur==='ch'+n||(!cur.startsWith('ch')&&i===0)
  return group('ch'+n,Z('第 '+n+' 章　','Ch. '+n+'　')+txt(chapters[i]),set.map(x=>row(x.id,title(x),x.q?x.id:code(x))),here)
 }).join('')
 if(key==='focus')return row('focus',Z('全部复习路线','All routes'),'',true,courseHome())+
  tracks.map((r,i)=>(i===0?titleBar(Z('按专题学习','Study by topic')):'')+row(routeIds[i],txt(r),nn(i+1))).join('')+
  titleBar(Z('按教材练习','By chapter'))+nums.map((n,i)=>row('ch'+n,txt(chapters[i]),nn(n))).join('')
 if(key==='cards')return row('cards',Z('全部知识卡','All concepts'),'',true)+chapterGroups(C)
 if(key==='bank')return row('bank',Z('按章浏览全部习题','All exercises'),'',true)+chapterGroups(Q)
 if(key==='plan')return row('plan',Z('限时练习计划','Timed practice'),'',true)+titleBar(txt(plans[pickedPlan]))+planIds().map(id=>
  '<button class="item" data-op="planStep" data-id="'+id+'"'+(id===cur?' aria-current="page"':'')+'><small class="num">'+id+'</small><span>'+title(P[id])+'</span>'+mark(id)+'</button>').join('')
 if(key==='methods'){
  if(midterm)return row('midpaths',Z('增长模型解题方法','Growth models'),'',true)+midMethods().map(([id,name],i)=>row(id,name,nn(i+1))).join('')
  const hubs=row('rbc',rbcName(),'',true)+row('methods',Z('Bellman 方法','Bellman method'),'',true)
  if(!rbcIds.includes(cur))return hubs+titleBar(Z('动态规划','Dynamic programming'))+entries(L)
  const idx=rbcIds.indexOf(cur)-1
  return hubs+rbcGroups().map(([a,b,name])=>group('rb'+a,name,rbcTitles().slice(a,b).map((t,i)=>row(rbcIds[a+i+1],t,nn(a+i+1))),idx>=a&&idx<b)).join('')
 }
 if(key==='labs')return row('labs',Z('全部互动图','All interactive figures'),'',true)+
  activeStudios().map((s,i)=>row(s[0],modelName(s),nn(i+1))).join('')+
  (midterm?titleBar(Z('政策与相图','Policy and phase diagrams'))+supplements.map((s,i)=>row(s[0],modelName(s),nn(i+1))).join(''):
   titleBar(schoolName())+schoolTabs().map((v,i)=>row(schoolIds[i],v,nn(i+1))).join('')+titleBar('RBC')+row('rbc-lab',Z('完整模型 · 冲击实验','Full model · Shocks'),'11'))
 const items=key==='traps'?quiz().map(q=>[q.id,txt(q.topic)]):nums.map((n,i)=>[nn(n),txt(chapters[i])]).concat(midterm?[['+',Z('政策专题','Policy studies')]]:[])
 return items.map(([n,label],i)=>`<button class="item" data-act="${key==='traps'?'quiz':'atlas'}" data-value="${i}"${(key==='traps'?quizPart:atlasPart)===i?' aria-current="page"':''}><small class="num">${n}</small><span>${label}</span></button>`).join('')
}
function referenceList(name,ids,fold=false){
 if(!ids.length)return ''
 const links=ids.map(id=>{
  const it=P[id],label=it?title(it):txt(tracks[routeIds.indexOf(id)])
  return hrefFor(id,'<small>'+(it?it.q?id:code(it):nn(routeIds.indexOf(id)+1))+'</small><span>'+label+'</span>'+sign('right'),'rel')
 }).join('')
 if(fold)return '<details class="methodRefs links"'+(window.innerWidth<=1130?'':' open')+'><summary class="cap">'+name+' ('+ids.length+')'+sign('down')+'</summary>'+links+'</details>'
 return '<section class="links"><div class="cap">'+name+'</div>'+links+'</section>'
}
function contextFor(key){
 if(Solve.handles())return Solve.context()
 const {last,next}=startQuestion(),x=P[cur]
 const chaptersBox='<section class="links"><div class="cap">'+Z('按章练习','By chapter')+'</div>'+nums.map((n,i)=>hrefFor('ch'+n,'<small>'+nn(n)+'</small><span>'+txt(chapters[i])+'</span>'+sign('right'),'rel')).join('')+'</section>'
 const recent=referenceList(Z('最近练习','Recently viewed'),recentQuestions().filter(k=>k!==cur))
 const planLink=shortcut('plan',Z('按时间练习','Timed practice'),'clock')
 if(key==='focus'){
  const route=routeIds.indexOf(cur),target=route>=0?P[tracks[route][5]]:next
  const name=route>=0?Z('闭卷检查','Check yourself'):last?Z('上次读到','Continue reading'):Z('从这道题开始','Try this exercise')
  const card='<div class="routeTip"><b>'+name+'</b>'+hrefFor(target.id,'Romer '+target.id+sign('right'),'focusDemo')+'<p>'+title(target)+'</p>'+
    book.links[target.id].slice(0,2).map(k=>hrefFor(k,code(P[k])+sign('right'),'tipLink')).join('')+'</div>'
  return card+shortcut('bank',Z('全部 Romer 习题','Romer exercises'),'book')+planLink+chaptersBox+recent
 }
 if(x?.q)return pick(x)+shortcut('ch'+chap(x),Z('本章练习','Chapter exercises'),'book')+
  referenceList(Z('相关知识卡','Related concepts'),book.links[cur])+
  referenceList(Z('专题路线','Study routes'),tracksOf(cur).map(i=>routeIds[i]))+
  referenceList(Z('同类练习','Similar problems'),related(x).map(i=>i.id))+
  quiz().map((q,i)=>q.ref===cur?act('openTrap',sign('bulb')+txt(q.topic),'shortcut',i):'').join('')
 if(x)return referenceList(Z('对应练习与延伸','Related exercises'),x.kind?Q.filter(q=>book.links[q.id].includes(x.id)).map(q=>q.id):x.related)+referenceList(Z('专题路线','Study routes'),tracksOf(cur).map(i=>routeIds[i]))
 if(key==='methods'&&!midterm){
  const bellman=cur==='methods'
  return referenceList(Z('相关练习','Related exercises'),bellman?['5.11','5.12','5.13','3.10']:['5.10','5.14','5.15'],true)+
   (bellman?shortcut('bellmanLab',Z('Bellman 互动图','Bellman figure'),'chart'):shortcut('rbc-lab',Z('冲击实验','Shock experiment'),'chart'))
 }
 if(schoolIds.includes(cur))return referenceList(Z('课本与延伸','Textbook and extensions'),['4.1','4.2','4-school','4-schoolopt'])+shortcut('path03',Z('教育与人力资本','Education and skills'),'book')
 if(key==='traps')return referenceList(Z('对照练习','Check the exercise'),[quiz()[quizPart].ref])+recent
 return (cur!=='plan'?planLink:shortcut('bank',Z('分章练习','Chapters'),'book'))+shortcut('saved',Z('收藏与复习','Saved and review'),'saved')+chaptersBox+recent
}
function pageTurns(key){
 if(Solve.handles())return Solve.pager()
 const x=P[cur],trail=via>=0&&trackIds(via).includes(cur)
 let ids=Q.map(x=>x.id),here=cur,tag='',op='go'
 if(cur==='plan'){
  const text=planLength()+' · '+planItems().length+Z(' 题',' problems')
  return '<div>'+text+'</div>'+act('planStep','<span>'+Z('开始练习','Start')+'</span>'+sign('next'),'move next planStart',planIds()[0])
 }
 if(inPlan){ids=planIds();op='planStep'}
 else if(trail){ids=trackIds(via);tag=txt(tracks[via]);op='step'}
 else if(key==='focus'){ids=['focus',...routeIds];if(courseHome())here='focus'}
 else if(rbcIds.includes(cur))ids=rbcIds
 else if(key==='methods')ids=midterm?['midpaths',...midMethods().map(x=>x[0])]:['methods',...L.map(x=>x.id)]
 else if(key==='cards')ids=['cards',...C.map(x=>x.id)]
 else if(schoolIds.includes(cur))ids=schoolIds
 else if(key==='labs')ids=['labs',...activeStudios().map(s=>s[0]),...(midterm?extraIds:[])]
 else if(key==='traps'){ids=quiz().map((_,i)=>i);here=quizPart;op='quiz'}
 else if(key==='atlas'){ids=[0,1,2];here=atlasPart;op='atlasSelect'}
 else if(cur==='bank'||cur.startsWith('ch'))ids=['bank',...nums.map(n=>'ch'+n)]
 else if(cur==='saved')ids=['focus','saved','bank']
 const i=ids.indexOf(here)
 const turn=(d)=>{
  let id=ids[i+d]
  if(trail&&id===undefined)id=routeIds[via]
  if(inPlan&&id===undefined)id='plan'
  if(id===undefined)return '<span class="ghost"></span>'
  const label=d<0?Z('上一页','Previous'):Z('下一页','Next')
  const body=d<0?sign('back')+'<span>'+label+'</span>':'<span>'+label+'</span>'+sign('next')
  return act(op,body,d<0?'move':'move next',trail?via+'|'+id:String(id),label)
 }
 const marks=['again','ok'].map((k,n)=>{
  const label=n?S.status[here]==='ok'?Z('已掌握','Mastered'):Z('掌握','Master'):Z('再看','Review')
  return `<button type="button" data-op="${k}" data-id="${here}" class="mark ${n?'done':'retry'}" aria-pressed="${S.status[here]===k}">${sign(n?'check':'retry')}${label}</button>`
 }).join('')
 const counter=ids===rbcIds?(i?i+' / '+(ids.length-1):rbcName()):(i+1)+' / '+ids.length
 const center=x?.q||x?.kind?marks:trail?hrefFor(routeIds[via],counter,'','title="'+esc(tag)+'"'):counter
 return turn(-1)+'<div>'+center+'</div>'+turn(1)
}
function mountCourse(){
 const active=currentTab(),tabs=courseTabs()
 const count={focus:tracks.length,bank:Q.length,cards:C.length,methods:midterm?midMethods().length:DB.rbc.length+L.length,
  plan:plans[pickedPlan][2].length,labs:activeStudios().length+(midterm?extraIds.length:schoolIds.length+1),traps:quiz().length,atlas:3}
 const done=Q.filter(q=>S.status[q.id]==='ok').length
 const progress='<div class="score"><span>'+termName()+Z('习题已掌握',' exercises mastered')+'</span><b>'+done+' / '+Q.length+'</b></div><progress max="'+Q.length+'" value="'+done+'"></progress>'+scopeSwitch()
 const wide=studioIds.includes(cur)||cur==='atlas'||cur==='rbc-lab'
 const heading=tabs.find(t=>t.key===active).label
 StudyUI.mount({
  title:Z('高级宏观经济学','Macroeconomics'),shortTitle:Z('高宏','Macro'),subtitle:termName()+Z('复习手册',' review'),home:localId('focus'),tabs,active,
  en:S.lang===1,count:S.paper.length,group:termName()+'-'+(Solve.handles()?'solve':active),heading:Solve.handles()?'how to solve':heading,measure:Solve.handles()?Solve.visible().length:count[active],
  directory:directoryFor(active),progress,related:wide?'':contextFor(active),footer:pageTurns(active),
  pageClass:wide?'fullPage':P[cur]?'':'widePage',
  shortcut:shortcut('plan',termName()+Z('复习计划',' study plan'),'clock')+(Solve.handles()?'':shortcut(Solve.directory,'how to solve','bulb')),
  go:id=>{if(dlg.open)dlg.close();via=-1;inPlan=false;moveTo(id)},
  actions:{
   lang:value=>{if(+value===S.lang)return;S.lang=+value;render(localId(cur),true)},
   settings,search,paper:()=>PaperUI.open(),saved:()=>port.go('saved'),
   quiz:value=>{quizPart=+value;render(localId(cur))},
   atlas:value=>{atlasPart=+value;render(localId(cur))}
  }
 })
}

function labsIndex(){
 return head(Z('互动图','Interactive graphs'),termName()+' · '+rangeName())+
  (midterm?'':topicRow('school')+topicRow('rbc-lab'))+activeStudios().map(s=>jump(s[0],'<span><strong>'+modelName(s)+'</strong><small>'+s[3+S.lang]+'</small></span>'+icon('next'),'labIndexRow')).join('')+
  '<div class="line">'+jump('atlas',Z('按题号查图','Find a figure by exercise'),'minor')+'</div>'
}
function bank(){
 return head(Z('习题','Practice'),termName()+' · '+rangeName()+' · '+Q.length+Z(' 题',' exercises'))+
  nums.map((n,i)=>'<section class="bankBlock"><h2>'+jump('ch'+n,'<b>'+Z('第 '+n+' 章','Chapter '+n)+'</b>　'+txt(chapters[i])+icon('next'),'browseChapter')+'</h2>'+rows(bucket(n))+'</section>').join('')
}

