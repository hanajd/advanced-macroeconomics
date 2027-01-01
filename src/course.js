// Shared navigation delegates to the original Romer routes and progress model.
const examKey=()=>midterm?'midterm':'final'
let focusOnScope=false
function goExam(mid){
 if(mid===midterm)return
 focusOnScope=true
 moveTo(mid?'midterm':'final')
}
const scopeOptions=()=>[false,true].map(mid=>({
 label:mid?Z('期中 · 第 1–2 章','Midterm · Ch. 1–2'):Z('期末 · 第 3–5 章','Final · Ch. 3–5'),
 selected:mid===midterm,
 run:()=>goExam(mid)
}))
function changeScope(){
 pop(Z('考试范围','Exam scope'),'<div class="scopeChoice">'+scopeOptions().map((o,i)=>act('scope',o.label,o.selected?'btn active':'btn',i)).join('')+'</div>')
}
function courseMenu(){
 const unit=(id,label,hint)=>({id,label,hint,run:()=>port.go(id)})
 return [
  unit('saved',Z('收藏与复习','Saved and review'),S.stars.length+Z(' 项收藏',' saved')),
  unit('routeIndex',Z('专题路线','Study routes'),Z('按主题串联知识、练习与图解','Study a topic in sequence')),
  unit('plan',Z('限时计划','Timed practice'),Z('45 分钟、2 小时或 4 小时','45 min, 2 h or 4 h')),
  unit('traps',Z('易错点自测','Self-test'),Z('先判断，再看反例','Predict before reading the explanation')),
  unit('labs',Z('互动图','Interactive graphs'),midterm?Z('Solow、资本税、代际与政府购买','Growth, taxes, OLG and public spending'):Z('研发、双资本、冲击响应与 Bellman 方程','R&D, two capitals, shocks and Bellman')),
  unit('atlas',Z('图解库','Figure library'),Z('按题号找图','Browse by exercise number')),
  ...(!midterm?[unit('methods',Z('Bellman 方法','Bellman method'),Z('递推、验证与连续时间 HJB','Recursion, verification and HJB')),unit('rbc',rbcName(),Z('线性化、待定系数和冲击响应','Linearization, coefficients and shocks')),unit('school',schoolName(),Z('学制改革的逐年图解','Follow a school reform over time'))]:[])
 ]
}
function contents(){
 const x=P[cur],currentChapter=x?chap(x):cur.startsWith('ch')?Number(cur.slice(2)):Number(cardFilter&&cur==='cards'?cardFilter:0)||nums[0]
 const groups=nums.map((n,i)=>{
  const list=(x?.kind||cur==='cards')?C.filter(c=>chap(c)===n):bucket(n)
  return '<details class="contentsGroup"'+(currentChapter===n?' open':'')+'><summary>'+Z('第 '+n+' 章','Chapter '+n)+'　'+txt(chapters[i])+'</summary>'+list.map(v=>jump(v.id,'<b>'+code(v)+'</b> '+title(v),'nav slim'+(v.id===cur?' active':''))).join('')+'</details>'
 })
 pop(termName()+' · '+Z('目录','Contents'),groups.join(''))
 const here=dlg.querySelector('.nav.slim.active')
 if(here)here.scrollIntoView({block:'nearest'})
}
function mountCourse(){
 const x=P[cur],homePage=cur==='focus'||cur==='home',lab=studioIds.includes(cur)
 const active=homePage?'home':x?.q||cur.startsWith('ch')||cur==='bank'?'practice':x||cur==='cards'||cur==='methods'||rbcIds.includes(cur)||schoolIds.includes(cur)?'notes':cur==='paper'?'paper':'more'
 document.body.classList.toggle('wideLesson',lab||cur==='atlas')
 const context=homePage?null:termName()+' '+(midterm?'1–2':'3–5')+Z(' 章','')
 StudyUI.mount({
  subject:'macro',scope:examKey(),shortName:Z('高宏','Macro'),en:!!S.lang,active,paperCount:S.paper.length,context,
  current:x?.q?{id:cur,title:txt(x.title)}:null,
  resolveRecent:id=>Object.hasOwn(P,id)&&P[id].q?{title:txt(P[id].title),code:id}:null,
  onResume:id=>{if(P[id]?.q)port.go(id)},
  more:courseMenu(),
  actions:{
   home:()=>port.go('home'),practice:()=>port.go('bank'),
   notes:()=>{cardFilter='0';port.go('cards')},paper:()=>port.go('paper'),
   lang:()=>{S.lang=1-S.lang;render(localId(cur),true)},settings,search,
   outline:rbcIds.includes(cur)?rbcOutline:schoolIds.includes(cur)?schoolOutline:x?.q||x?.kind||cur.startsWith('ch')||cur==='cards'||cur==='bank'?contents:null,
   context:changeScope
  }
 })
}
function home(){
 const descriptions=midterm?[['增长核算、黄金律与收敛','Growth accounting, the golden rule and convergence'],['最优路径、政策与代际效率','Optimal paths, policy and intergenerational efficiency']]:[['研发相图、专利与外部性','R&D dynamics, patents and spillovers'],['人力资本、双资本与收敛','Skills, two-capital dynamics and convergence'],['随机冲击、Bellman 方程与线性化','Shocks, Bellman equations and linearization']]
 const last=StudyUI.recent('macro',examKey(),id=>Object.hasOwn(P,id)&&P[id].q)
 const prev=P[last||state.recent[+midterm]],next=prev?.q?prev:Q.find(q=>S.status[q.id]!=='ok')||Q[0]
 const menu=Object.fromEntries(courseMenu().map(v=>[v.id,v]))
 const shortcuts=midterm?[menu.labs,menu.routeIndex,menu.plan]:[menu.labs,menu.methods,menu.rbc,menu.school,menu.routeIndex]
 return StudyUI.home({
  subject:'macro',en:!!S.lang,scopes:scopeOptions(),heading:Z('按章练习','Practice by chapter'),
  meta:'Romer '+Z('第五版','5th edition')+' · '+Q.length+Z(' 道习题',' exercises')+' · '+C.length+Z(' 张知识卡',' concepts'),
  start:{id:next.id,code:'Romer '+next.id,title:txt(next.title),run:()=>port.go(next.id),resume:!!prev?.q},
  sections:nums.map((n,i)=>({
    code:nn(n),title:txt(chapters[i]),hint:txt(descriptions[i]),
    count:bucket(n).length,done:bucket(n).filter(q=>S.status[q.id]==='ok').length,run:()=>port.go('ch'+n)
  })),shortcuts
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

