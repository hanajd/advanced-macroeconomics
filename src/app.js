'use strict'
const $=s=>document.querySelector(s),dlg=$('#dialog'),main=$('#main')
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const Q=DB.questions,C=DB.cards,L=DB.lessons,all=[...Q,...C,...L],P=Object.create(null)
all.forEach(x=>P[x.id]=x)
const nn=x=>String(x).padStart(2,'0')
const code=x=>x.q?(/^\d/.test(x.id)?'Romer '+x.id:x.id):x.kind?'K'+nn(C.indexOf(x)+1):'M'+(L.indexOf(x)+1)
const chapters=[['索洛增长','Solow growth'],['Ramsey 与世代交叠','Ramsey and OLG'],['内生增长','Endogenous growth'],['跨国收入差异','Income differences'],['实际经济周期','Real business cycles'],['动态规划加练','Dynamic programming']]
const sections=['home','focus','methods','lab','cards','saved','paper','plan','bank']
const valid=id=>!!P[id]||sections.includes(id)||/^ch[1-6]$/.test(id)
function normal(a){
 const ids=k=>Array.from(new Set((Array.isArray(a[k])?a[k]:[]).filter(x=>typeof x==='string'&&P[x]&&(k!=='paper'||P[x].q))))
 const status={}
 Q.forEach(q=>{if(a.status&&['again','ok'].includes(a.status[q.id]))status[q.id]=a.status[q.id]})
 return {lang:+(a.lang===1),size:[16,18,20,22].includes(a.size)?a.size:18,last:valid(a.last)?a.last:'home',stars:ids('stars'),paper:ids('paper'),status}
}
let S=normal(port.load()),stored=true,cur,toastTimer,cardFilter='0',savedFilter='stars',pickedPlan=0,rdMode=0,rdInitial=1,params=.18
const Z=(cn,en)=>S.lang?en:cn,txt=x=>x[S.lang],title=x=>esc(txt(x.title))
const chap=x=>x.id.startsWith('B')?6:Number(x.id[0])
const bucket=i=>Q.filter(q=>chap(q)===i)
function persist(){stored=port.save(S)}
function toast(t){const n=$('#toast');n.textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.textContent='',2450)}
function icon(name){
 const d={home:'M3 11L12 3L21 11M5 10V21H10V15H14V21H19V10',search:'M17 17L22 22 M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10',star:'M12 3L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',paper:'M5 3H15L19 7V21H5ZM14 3V8H19M8 12H16M8 16H14',next:'M9 5L16 12L9 19',back:'M15 5L8 12L15 19',close:'M5 5L19 19M5 19L19 5',cards:'M3 7H18V21H3ZM6 3H22V17M7 12H14M7 16H11',book:'M2 5Q7 3 12 6Q17 3 22 5V20Q17 18 12 21Q7 18 2 20ZM12 6V21',method:'M4 5H20M4 19H20M7 12H17M12 9V15',lab:'M3 3V21H21M4 18Q7 5 20 5M4 18L20 3',focus:'M4 5H8V9H4ZM4 15H8V19H4ZM12 7H21M12 17H21',up:'M5 15L12 8L19 15',down:'M5 9L12 16L19 9',check:'M4 13L10 19L21 5',plan:'M4 5H20V21H4ZM4 10H20M8 3V7M16 3V7M9 15L11 17L15 13',menu:'M3 6H21M3 12H21M3 18H21'}
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d[name]+'"/></svg>'
}
const logo='<svg viewBox="0 0 42 42" aria-hidden="true"><rect x="1" y="1" width="40" height="40" rx="11" fill="#244ebc"/><path d="M8 33Q11 11 34 11" fill="none" stroke="white" stroke-width="2.5"/><path d="M8 33L34 6" stroke="#73e3c5" stroke-width="2.5"/><circle cx="28" cy="12" r="3" fill="#fff"/></svg>'
function act(op,body,cl='btn',id='',aria=''){return '<button type="button" class="'+cl+'" data-op="'+op+'" data-id="'+esc(id)+'"'+(aria?' aria-label="'+esc(aria)+'" title="'+esc(aria)+'"':'')+'>'+body+'</button>'}
const jump=(id,body,cl='chip')=>act('go',body,cl,id)
const ib=(op,ic,name,id='')=>act(op,icon(ic),'icon',id,name)
const link=id=>jump(id,(P[id].q?id+'　':'')+title(P[id]))
const group=(ids,cl='line')=>'<div class="'+cl+'">'+ids.split(' ').map(link).join('')+'</div>'
const eq=(m,d,v)=>{const block=d.length===2;return '<span class="'+(block?'eq':'im')+'">'+katex.renderToString(v.trim(),{displayMode:block,throwOnError:true,trust:false,strict:'ignore'})+'</span>'}
function inline(s){
 let out='',end=0
 s.replace(/(\$\$|\$)([^$]+?)\1/g,(m,d,f,i)=>{out+=esc(s.slice(end,i))+eq(m,d,f);end=i+m.length})
 return out+esc(s.slice(end))
}
function rich(s,lesson=false){
 const paras=s.replace(/(\$\$[^$]*?\$\$)/g,'\n\n$1\n\n').split(/\n\s*\n/)
 return paras.map(p=>p.trim()).filter(Boolean).map(p=>{
  if(p.startsWith('$$')&&p.endsWith('$$'))return inline(p)
  const tag=lesson&&p.length<65&&!p.includes('$')&&!/[.。]$/.test(p)?'h3':'p'
  return '<'+tag+'>'+inline(p).replace(/^\(([a-h])\) /,'<b>($1)</b> ')+'</'+tag+'>'}).join('')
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
function fold(name,inside,extra=''){return '<details class="fold '+extra+'"><summary>'+name+'</summary><div class="inside">'+inside+'</div></details>'}
const status=id=>S.status[id]==='ok'?Z('已掌握','Done'):S.status[id]==='again'?Z('再看','Review'):''
const star=x=>act('star',icon('star')+Z(S.stars.includes(x.id)?'已收藏':'收藏',S.stars.includes(x.id)?'Saved':'Save'),S.stars.includes(x.id)?'btn active':'btn',x.id)
const pick=x=>act('pick',S.paper.includes(x.id)?Z('移出试卷','Remove'):Z('加入组卷','Add to paper'),S.paper.includes(x.id)?'btn active':'btn',x.id)
function row(x){
 const c=x.q?x.id:code(x)
 return jump(x.id,'<span>'+c+'</span><strong>'+title(x)+'</strong><span class="note">'+(S.stars.includes(x.id)?'★ ':'')+status(x.id)+'</span>'+icon('next'),'row')
}
const rows=arr=>'<div class="rows">'+arr.map(row).join('')+'</div>'
const navNames=()=>[['home','home',Z('复习首页','Overview')],['bank','book',Z('习题','Practice')],['cards','cards',Z('知识卡','Cards')],['saved','star',Z('收藏','Saved')],['paper','paper',Z('组卷','Paper')+(S.paper.length?' '+S.paper.length:'')]]
function logoBar(){
 $('#mast').innerHTML='<div class="top">'+jump('home',logo+'<b>'+Z('高级宏观经济学','Macro Study')+'</b><small>'+Z('期末复习手册','Final review')+'</small>','brand')+act('search',icon('search')+'<span class="desktop">'+Z('搜索题号或考点','Find a topic')+'</span><span class="desktop">/</span>','tool wideSearch','',Z('搜索','Search'))+act('language',Z('EN','中文'),'tool')+act('settings','Aa','tool','',Z('阅读设置','Settings'))+ib('outline','menu',Z('目录','Contents'))+'</div>'
 const x=P[cur],tab=x?.q||cur.startsWith('ch')?'bank':x?.kind?'cards':cur
 $('#dock').innerHTML=navNames().map(([i,k,t])=>jump(i,icon(k)+t,tab===i?'active':'')).join('')
 $('#side').innerHTML=sidebar()
 const hit=$('#side .slim.active')
 if(hit)$('#side').scrollTop=Math.max(0,hit.offsetTop-290)
}
function sidebar(){
 const linkRow=([i,k,t])=>jump(i,icon(k)+t,'nav'+(cur===i?' active':''))
 let a=linkRow(navNames()[0])+[['focus','focus',Z('考点对照','Topic guide')],['plan','plan',Z('复习计划','Study plan')],['methods','method',Z('Bellman 方法','Bellman method')],['lab','lab',Z('相图实验','Phase lab')]].map(linkRow).join('')
 a+='<div class="group">'+Z('按章练习','Chapters')+'</div>'
 chapters.forEach((name,j)=>{
  const i=j+1,items=bucket(i),here=cur==='ch'+i||P[cur]?.q&&chap(P[cur])===i
  a+=jump('ch'+i,'<span class="num">'+(i===6?'B':nn(i))+'</span>'+txt(name)+'<small>'+items.length+'</small>','nav'+(here?' active':''))
  if(here)a+=items.map(x=>jump(x.id,'<b>'+x.id+'</b>'+title(x),'nav slim'+(cur===x.id?' active':''))).join('')
 })
 const n=Q.filter(x=>S.status[x.id]==='ok').length
 return a+'<div class="divider"></div>'+navNames().slice(2).map(linkRow).join('')+'<div class="progress">'+Z('已掌握 ','Mastered ')+n+' / '+Q.length+'<div class="track"><i style="width:'+n/Q.length*100+'%"></i></div></div>'
}
function head(t,d){return '<h1>'+t+'</h1><p class="lead">'+d+'</p>'}
function chapterPage(i){
 const items=bucket(i)
 return '<div class="headbar">'+jump('bank',Z('全部习题','Problem bank'),'crumb')+'　/　'+(i===6?Z('原创题','Original'):Z('第 '+i+' 章','Chapter '+i))+'</div>'+head(txt(chapters[i-1]),i===6?Z('四道原创题，从递推、借贷约束练到知识外部性和人力资本。','Four original drills on recursion, constraints, spillovers and skills.'):Z('Romer 第五版，按教材题号排列。先独立完成，再展开思路和作答。','Romer, fifth edition, in book order. Try each problem before opening the solution.'))+'<div class="line">'+act('filterCards',Z('本章知识卡','Concept cards'),'btn',i===6?5:i)+act('sample',Z('随机练一题','Random question'),'btn',i)+act('whole',Z('整章加入组卷','Add chapter'),'btn',i)+'</div>'+rows(items)
}
const routes=[
 ['稳态与黄金律','Steady states and the golden rule','1.5 1.9 1.12 1.13','先统一分母，再比较净边际产出与稀释率。','Normalize first. Compare the net marginal product with dilution.'],
 ['Ramsey 冲击与 OLG','Ramsey shocks and OLG','2.8 2.10 2.12 2.17','标出公告和实施时点，再决定哪些变量可以跳。','Mark announcement and implementation dates before allowing jumps.'],
 ['研发与外部性','R&D and spillovers','3.5 3.6 3.10 3.12','区分增长率与增长率的变化，最后比较私人回报和社会回报。','Separate growth rates from their derivatives and compare private and social returns.'],
 ['人力资本与收入差异','Skills and income differences','4.1 4.5 4.6 4.11','先解两条资本积累方程，再讨论回归能识别什么。','Solve the accumulation laws before interpreting regressions.'],
 ['实际经济周期','Real business cycles','5.4 5.8 5.11 5.15','先核对收入和回报的时点，再取条件期望。','Date income and returns before taking conditional expectations.']
]
function routePanel(i){const r=routes[i];return '<div class="box"><h3 style="margin:0 0 4px">'+txt(r)+'</h3><div class="muted">'+r[3+S.lang]+'</div>'+group(r[2])+'</div>'}
function home(){
 return '<div class="hero"><div><div class="edition">Romer · Advanced Macroeconomics</div><h1>'+Z('储蓄增加后，消费何时恢复？','When does consumption recover?')+'</h1><p class="lead">'+Z('把储蓄率从 15% 调到另一个水平，比较消费与原路径。取 α = 1/3，n + g + δ = 6%。','Change saving from 15% and compare consumption to its old path. Use α = 1/3 and n + g + δ = 6%.')+'</p><div class="line">'+jump('1.8',Z('推导这条路径','Derive the path'),'primary')+jump('lab',Z('相图实验','Phase lab'),'btn')+'</div></div><div class="plotbox"><div id="solow">'+solow(params)+'</div><label><b>'+Z('储蓄率','Saving')+' <output id="sv">'+Math.round(params*100)+'%</output></b><input type="range" id="saving" min="10" max="40" value="'+Math.round(params*100)+'"></label></div></div>'+
 '<div class="line">'+jump('bank',Z('81 道教材题','81 exercises'),'btn')+jump('cards',Z('50 张知识卡','50 cards'),'btn')+jump('focus',Z('考点对照','Exam topics'),'btn')+jump('plan',Z('复习计划','Study plan'),'btn')+'</div>'+
 '<h2>'+Z('动态规划怎么入手','Learn dynamic programming')+'</h2>'+rows([...L,P['5.11']])+'<h2>'+Z('五章主线','Five study routes')+'</h2>'+routes.map((r,i)=>routePanel(i)).join('')+'<p class="muted foot">'+Z('参考 David Romer《高级宏观经济学》第五版第 1–5 章。题意重述，按教材编号排列。B1–B4 是补充练习。','Based on David Romer, Advanced Macroeconomics, 5th ed., chapters 1–5. Prompts are restated in book order. B1–B4 are additional exercises.')+'</p>'
}
function bank(){
 return head(Z('按章练习','Practice by chapter'),Z('Romer 第五版前五章共 81 题，另有 4 道动态规划练习。','All 81 exercises in Romer’s first five chapters plus four original drills.'))+'<div class="rows">'+chapters.map((t,i)=>jump('ch'+(i+1),'<span>'+(i===5?'B':nn(i+1))+'</span><strong>'+txt(t)+'</strong><small>'+bucket(i+1).length+'</small>'+icon('next'),'row')).join('')+'</div><h2>'+Z('选一种练法','Study tools')+'</h2><div class="line">'+jump('methods',Z('Bellman 方法','Bellman method'))+jump('focus',Z('考点对照','Topic guide'))+jump('lab',Z('相图实验','Phase lab'))+jump('plan',Z('复习计划','Plan'))+'</div>'
}
function tabs(op,names,current){return '<div class="tabs">'+names.map((s,i)=>act(op,s,Number(current)===i?'active':'',i)).join('')+'</div>'}
function cardPage(){return head(Z('知识卡','Concept cards'),Z('按章查条件和公式。每张卡下方都有相关题目。','Look up conditions and formulas. Each card links to exercises.'))+tabs('filterCards',[Z('全部','All'),...chapters.slice(0,5).map((t,i)=>Z('第 '+(i+1)+' 章','Ch. '+(i+1)))],cardFilter)+rows(C.filter(x=>cardFilter==='0'||x.id[0]===cardFilter))}
function knowledge(x){
 const isCard=!!x.kind,list=isCard?C:L,refs=isCard?Q.filter(q=>DB.links[q.id].includes(x.id)):x.related.map(k=>P[k])
 return '<div class="sheet"><div class="around">'+jump(isCard?'cards':'methods',code(x)+'　'+(isCard?txt(x.kind):Z('方法专题','Method')),'crumb')+star(x)+'</div><h1>'+title(x)+'</h1><div class="rich">'+rich(txt(x.text),true)+'</div><div class="context"><h3>'+Z('对应练习与延伸','Related reading and practice')+'</h3>'+rows(refs)+'</div></div>'+pager(list,x)
}
function methods(){
 return head(Z('用 Bellman 方程解题','Solving with Bellman equations'),Z('先做 B1，用两种方法求同一个政策函数。再回到第 5.11 题，加入劳动选择和随机技术。','Start with B1 and recover one policy two ways. Then add labor choice and technology shocks in 5.11.'))+rows(L)+'<h2>'+Z('递推与约束','Recursion and constraints')+'</h2>'+rows(bucket(6))+'<h2>'+Z('回到教材','Back to Romer')+'</h2>'+rows('2.2 2.5 2.9 2.16 2.17 3.10 5.8 5.9 5.11 5.12'.split(' ').map(k=>P[k]))
}
function pager(list,x){
 const i=list.indexOf(x),a=list[i-1],b=list[i+1]
 return '<div class="actionbar">'+(a?jump(a.id,icon('back')+Z('上一项 ','Previous ')+code(a),'btn'):'<span></span>')+(b?jump(b.id,Z('下一项 ','Next ')+code(b)+icon('next'),'btn'):'')+'</div>'
}
function solutionBody(x){
 return '<h3 class="stage">'+Z('思路','Approach')+'</h3>'+rich(txt(x.hint))+'<h3 class="stage">'+Z('作答','Solution')+'</h3>'+rich(txt(x.a))+graphs(x.id)
}
function splitAnswer(x){
 const parts=txt(x.a).split(/\n+(?=\([a-h]\)\s*)/).filter(Boolean)
 if(parts.filter(p=>/^\([a-h]\)/.test(p)).length<2)return '<div class="rich">'+rich(txt(x.a))+'</div>'
 const v=parts.map(p=>/^\([a-h]\)/.test(p)?fold(Z('第 '+p.slice(0,3)+' 问','Part '+p.slice(0,3)),'<div class="rich">'+rich(p.slice(3))+'</div>','part'):'<div class="rich">'+rich(p)+'</div>').join('')
 return '<div class="line">'+act('unfold',Z('展开所有小问','Expand all parts'),'chip')+act('fold',Z('收起小问','Collapse parts'),'chip')+'</div>'+v
}
function problem(x){
 const id=x.id,n=chap(x),cs=DB.links[id]
 const cards=cs.map(k=>act('peek',title(P[k]),'minor',k)).join('')
 return '<section class="sheet"><div class="around">'+jump('ch'+n,txt(chapters[n-1])+'　/　'+code(x),'crumb')+'<div class="line" style="margin:0">'+star(x)+pick(x)+'</div></div><h1>'+title(x)+'</h1><div class="rich question">'+rich(txt(x.q))+'</div><div class="context"><div class="muted">'+Z('查条件与公式','Review a definition')+'</div><div class="line">'+cards+'</div></div>'+
 fold(Z('先看思路','Show approach'),'<div class="rich">'+rich(txt(x.hint))+'</div>','idea')+
 fold(Z('作答与推导','Worked solution'),splitAnswer(x)+graphs(id),'answer')+
 '<div class="mark line">'+act('again',Z('还要再看','Review later'),S.status[id]==='again'?'btn wrong':'btn',id)+act('ok',icon('check')+Z('已掌握','Mastered'),S.status[id]==='ok'?'btn grade':'btn',id)+jump('paper',Z('组卷','Paper')+' ('+S.paper.length+')','minor')+'</div></section>'+
 pager(Q,x)+'<h2>'+Z('同一方法还可以用在哪','Use the same method')+'</h2>'+rows(Q.filter(y=>y!==x&&DB.links[y.id].some(k=>cs.includes(k))).slice(0,5).concat(/Bellman|HJB/.test(txt(x.a))||chap(x)===6?[P.bellman]:[]))
}
const topics=[
 ['跨期最优','Intertemporal choice','1234 2 4 2 1 13 4','bellman B1 B4 5.8 5.11','定状态与控制，写约束、Euler 方程和终值条件。','Identify states and controls, then derive Euler and check the terminal condition.'],
 ['知识生产与外部性','R&D and spillovers','- 1 3 3 4 1 -','3.2 3.5 3.6 3.12 B3','比较私人和社会边际产出，区分水平、增长率与斜率。','Distinguish private and social products, levels, growth rates and slopes.'],
 ['人力资本','Human capital','3 2 - - 2 - 3','4.1 4.5 4.6 4.9 B4','先确定技能如何生产，再决定用哪个量去趋势。','Identify the skill technology before choosing a trend.'],
 ['政策与税收','Fiscal policy','2 1 - - 5 - 2','2.10 2.11 2.12 5.15','税收返还看私人回报，政府购买还会改变资源约束。','Rebated taxes affect private returns. Purchases also absorb resources.'],
 ['稳态与收敛','Steady states','1 2 12 1 2 1 13','1.5 1.9 1.12 1.13 2.8 4.5','先令标准化变量不再变化，再做局部线性化。','Set normalized changes to zero, then linearize locally.'],
 ['随机冲击','Shocks','- 3 4 - 5 3 4','5.3 5.8 5.9 5.14 5.15','固定其他创新，用条件期望求响应，核对资本的时点。','Hold other innovations fixed. Use conditional expectations and date capital correctly.'],
 ['指定递推法','Bellman prompt','34 - - - - - -','bellman B4 5.11','区分试卷明确指定递推法的题，以及可以选用递推法的题。','Distinguish a required recursion from an optional way to solve a problem.']
]
function focusPage(){
 const names='ABCDEFG'.split('')
 const gridline=topics.map((r,i)=>{
  const v=r[2].split(' ')
  return act('topic',txt(r),'',i)+v.map(t=>'<span class="'+(t==='-'?'blank':'hit')+'">'+(t==='-'?'·':t==='1234'?'1–4':t.split('').join(','))+'</span>').join('')
 })
 return head(Z('七组考点对照','Topic coverage'),Z('将六份练习资料中的七组期末题记为 A–G，仅统计能直接核对且与前五章有关的设问。','Six documents contain seven papers, labeled A–G. Only directly identifiable prompts relevant to chapters 1–5 are marked.'))+
 '<div class="box"><p class="muted">'+Z('格内是卷内大题号。点左侧考点看对应练习。圆点表示未标记。','Numbers are question positions. Select a topic for practice. A dot means unmarked.')+'</p><div class="matrix"><span></span>'+names.map(n=>'<span>'+n+'</span>').join('')+gridline.join('')+'</div></div>'+
 '<p class="lead">'+Z('同一题可以有多个考点。每组对同一考点只计一次，覆盖数不代表考试概率。','A prompt can cover several topics. Each paper counts once per topic. Coverage is descriptive only.')+'</p>'+
 topics.map((r,i)=>'<div class="box" id="topic'+i+'"><div class="around"><h3>'+txt(r)+'</h3><span class="pill">'+r[2].split(' ').filter(v=>v!=='-').length+' / 7</span></div><p class="muted">'+r[4+S.lang]+'</p>'+group(r[3])+'</div>').join('')
}
const plans=[
 ['45 分钟','45 min',[['8','1.5'],['9','2.10'],['8','3.5'],['8','4.6'],['12','5.11']]],
 ['2 小时','2 hours',[['12','1.12'],['16','2.12'],['14','2.17'],['20','3.6'],['15','4.5'],['12','B1'],['16','5.8'],['15','5.15']]],
 ['4 小时','4 hours',[['15','1.8'],['15','1.11'],['20','2.9'],['18','2.12'],['17','2.17'],['25','3.6'],['20','3.12'],['20','4.5'],['15','4.11'],['15','B4'],['20','5.8'],['25','5.11'],['15','5.15']]]
]
function plan(){
 const a=plans[pickedPlan][2]
 return head(Z('按时间复习','Timed practice'),Z('建议用纸笔作答。每题先写约束与条件，再核对推导。计时只含练习，不含休息。','Work on paper. Write the constraints and assumptions before checking the derivation. Times exclude breaks.'))+tabs('plan',plans.map(txt),pickedPlan)+
 '<div class="rows">'+a.map(([t,id])=>jump(id,'<span>'+id+'</span><strong>'+title(P[id])+'</strong><span class="note">'+status(id)+'</span><small>'+t+Z(' 分',' min')+'</small>'+icon('next'),'row')).join('')+'</div><div class="line">'+act('addplan',Z('加入这组题','Add this set'),'primary')+jump('paper',Z('打开组卷','Open paper'),'btn')+'</div>'+
 '<h2>'+Z('合上答案自测','Quick recall')+'</h2>'+[
 ['稳态资本越多，消费一定越高吗？','Does more steady capital always raise consumption?','若边际产出低于持平投资线的斜率，继续积累会降低稳态消费。','When the marginal product falls short of break-even investment per unit, steady consumption falls.','1.5'],
 ['为什么税率在实施日改变，消费却可以连续？','Why can consumption be continuous at a tax change?','已知的流量税改变瞬时回报。若无资产没收，跨过这一瞬间没有离散财富损失，左右边际效用衔接。','A known flow tax changes the return. Without confiscation, wealth has no discrete loss across that instant, so marginal utilities match.','2.11'],
 ['零线之间都向右上走，斜率是否固定？','Does northeast motion imply constant slope?','它只确定两个导数的符号。斜率取决于两者的比值，还要用运动方程求极限。','It fixes both signs. The slope is their ratio and its limit requires the laws of motion.','3.6'],
 ['为什么包络条件里没有最优储蓄的导数？','Why is the derivative of optimal saving absent from the envelope?','在可微内点最优解处，这个导数乘以对储蓄的一阶导，后者为零。边界要另查约束。','At a differentiable interior optimum it multiplies the zero saving FOC. Check constraints at a boundary.','B1']
 ].map(a=>fold(txt(a),'<p class="lead">'+a[2+S.lang]+'</p>'+link(a[4]))).join('')
}
function lab(){
 return head(Z('研发增长率相图','R&D phase portrait'),Z('保持坐标尺度一致，改变规模报酬和起点。横轴是知识增速，纵轴是资本增速。','Keep equal axis scales and change returns and starting conditions. Knowledge growth is horizontal and capital growth vertical.'))+
 '<div class="mod"><div class="muted">'+Z('规模报酬','Returns')+'</div>'+tabs('rd',['β + θ = 1','β + θ > 1'],rdMode)+'<div class="muted">'+Z('初始 (gₐ, gₖ)','Initial (gₐ, gₖ)')+'</div>'+tabs('seed',['(0.15, 0.02)','(0.15, 0.8)','(0.15, 1.8)'],rdInitial)+rdPlot(rdMode,rdInitial)+'<div class="rich">'+rich(rdMode?Z('带内轨迹在有限时间内发散。图中参数下，渐近线为 $g_K=0.7g_A+14/55$。','The trajectory diverges in finite time. The asymptote here is $g_K=0.7g_A+14/55$.'):Z('两条零线平行。带内差值有界，$g_K-g_A$ 逐渐趋于 $2/9$。两者在无限时间中增长。','The nullclines are parallel. Inside the band the gap stays bounded and $g_K-g_A$ tends to $2/9$. Both grow over infinite time.'))+'</div>'+group('3.5 3.6 3-growthphase')+'</div><h2>'+Z('其他图解','More diagrams')+'</h2>'+rows('1.2 1.6 1.8 2.11 2.12 2.13 2.15 3.4 3.7 4.5 4.8 5.8 5.9'.split(' ').map(i=>P[i]))
}
function saved(){
 const arr=savedFilter==='stars'?S.stars.map(i=>P[i]):Q.filter(q=>S.status[q.id]===savedFilter)
 return head(Z('收藏与复习','Saved and review'),Z('收藏、掌握情况与选题在两种语言间同步。','Both languages share the same saved items, progress and paper.'))+
 tabs('saved',[Z('收藏','Saved'),Z('再看','Review'),Z('已掌握','Mastered')],['stars','again','ok'].indexOf(savedFilter))+(arr.length?rows(arr)+(arr.some(r=>r.q)?'<div class="line">'+act('addsaved',Z('把这些题加入组卷','Add these questions'),'primary')+'</div>':''):'<div class="box">'+Z('这里还没有记录。','Nothing here yet.')+' '+jump('bank',Z('选题练习','Find an exercise'))+'</div>')
}
function sheetBody(solved){return S.paper.map((id,i)=>'<article class="sheetPage"><h2>Q'+nn(i+1)+'　'+code(P[id])+'</h2>'+(solved?solutionBody(P[id]):rich(txt(P[id].q)))+'</article>').join('')}
function paper(){
 return head(Z('自选练习卷','Build a paper'),Z('逐题加入或按章随机补题。抽取时自动跳过已选题。','Add individual exercises or sample by chapter. Selected items are skipped.'))+
 '<div class="box"><div class="line"><select id="pool" aria-label="'+Z('选择题库','Question pool')+'"><option value="0">'+Z('全题库','All questions')+'</option>'+chapters.map((t,i)=>'<option value="'+(i+1)+'">'+txt(t)+'</option>').join('')+'</select><select id="count" aria-label="'+Z('抽题数量','Count')+'">'+[1,3,5,8,10].map(n=>'<option '+(n===3?'selected':'')+' value="'+n+'">'+n+Z(' 题','')+'</option>').join('')+'</select>'+act('random',Z('随机加入','Draw'),'primary')+'</div><div class="line">'+jump('bank',Z('按章选题','Browse'))+jump('saved',Z('从收藏选','From saved'))+jump('plan',Z('按计划选','Use a plan'))+'</div></div>'+
 '<h2>'+Z('已选 ','Selected ')+S.paper.length+Z(' 题','')+'</h2>'+(S.paper.length?'<div class="box"><div class="line">'+act('exportQ',port.sheet(false),'primary')+act('exportA',port.sheet(true),'primary')+'</div><div class="line">'+act('previewQ',Z('预览试题','Preview questions'))+act('previewA',Z('预览解析','Preview answers'))+act('clear',Z('清空','Clear'),'minor')+'</div>'+
 S.paper.map((id,i)=>'<div class="order">'+jump(id,'<b>'+id+'</b>　'+title(P[id]),'item')+(i?ib('up','up',Z('上移','Move up'),id):'')+(i<S.paper.length-1?ib('down','down',Z('下移','Move down'),id):'')+ib('pick','close',Z('移除','Remove'),id)+'</div>').join('')+'</div>':'<p class="muted">'+Z('选题后可分别预览和导出试题与解析。','Select questions to preview and save problems and solutions separately.')+'</p>')
}
function search(){
 pop(Z('搜索题号、术语与公式','Search the guide'),'<input id="query" type="search" autocomplete="off" placeholder="'+Z('试试 5.11、黄金律、Euler','Try 5.11, Solow or Euler')+'"><div id="results"></div>')
 const q=$('#query')
 function list(){
  const term=q.value.trim().toLowerCase(),hit=(s)=>s.toLowerCase().includes(term)
  const rank=x=>[x.id,code(x)].some(v=>v.toLowerCase()===term)?0:hit(x.id+' '+code(x))?1:hit(x.title.join(' '))?2:hit(JSON.stringify(x))?3:4
  const arr=term?all.map(x=>[x,rank(x)]).filter(e=>e[1]!==4).sort((a,b)=>a[1]-b[1]).map(e=>e[0]):[...L,P['5.11'],P['3.6'],P['2.12'],P['1.5']]
  $('#results').innerHTML=arr.length?rows(arr):'<p class="muted">'+Z('没有匹配项，请缩短关键词。','No matches. Try a shorter term.')+'</p>'
 }
 q.oninput=list;q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();$('#results button')?.click()}};list();q.focus()
}
function settings(){
 pop(Z('阅读设置','Reading preferences'),'<div class="muted">'+Z('正文字号','Text size')+'</div>'+tabs('size',['16','18','20','22'],[16,18,20,22].indexOf(S.size))+
 '<p class="muted" id="cacheStatus">'+(stored?Z('学习记录仅保存在当前设备。','Progress is stored on this device only.'):Z('未能持久保存，本次记录仅在当前打开期间有效。','Storage unavailable. Progress lasts only for this session.'))+'</p>'+port.settings()+'<div class="divider"></div><p class="muted">'+Z('左右滑动查看长公式。按 / 搜索，方向键翻页。参考 David Romer《高级宏观经济学》第五版，题目均为重述或原创练习。','Swipe across long equations. Press / to search and use arrow keys to turn pages. Exercises are restatements or original drills based on David Romer, Advanced Macroeconomics, fifth edition.')+'</p>')
}
function render(id,keep=false){
 if(!valid(id))id='home'
 const sx=window.scrollY,open=keep?[...main.querySelectorAll('details')].map(d=>d.open):[]
 cur=id;S.last=id;persist()
 document.documentElement.lang=Z('zh-CN','en');document.documentElement.style.setProperty('--size',S.size+'px')
 document.title=(P[id]?txt(P[id].title)+' · ':'')+Z('高级宏观经济学 · 期末复习','Advanced Macroeconomics')
 logoBar()
 const fn={home,bank,focus:focusPage,plan,lab,cards:cardPage,saved,paper,methods}
 main.innerHTML=P[id]?(P[id].q?problem(P[id]):knowledge(P[id])):/^ch[1-6]$/.test(id)?chapterPage(Number(id[2])):fn[id]()
 if(keep)main.querySelectorAll('details').forEach((d,i)=>d.open=!!open[i])
 fit(main);window.scrollTo(0,keep?sx:0)
}
function toggle(key,id){const a=S[key],i=a.indexOf(id);if(i<0)a.push(id);else a.splice(i,1)}
function add(ids){const n=S.paper.length;S.paper=Array.from(new Set(S.paper.concat(ids)));toast(Z('加入 '+(S.paper.length-n)+' 题','Added '+(S.paper.length-n)))}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-op]');if(!b)return
 const {op,id}=b.dataset,x=P[id]
 switch(op){
 case 'go':if(dlg.open)dlg.close();port.go(id);return
 case 'close':dlg.close();return
 case 'search':search();return
 case 'outline':pop(Z('目录','Contents'),sidebar());return
 case 'peek':pop(title(x),'<div class="rich">'+rich(txt(x.text))+'</div><div class="line">'+jump(id,Z('查看相关题目','See related exercises'))+'</div>');return
 case 'settings':settings();return
 case 'size':S.size=[16,18,20,22][+id];render(cur,true);settings();return
 case 'language':S.lang=1-S.lang;break
 case 'star':toggle('stars',id);break
 case 'pick':toggle('paper',id);toast(S.paper.includes(id)?Z('已加入组卷','Added to paper'):Z('已从试卷移除','Removed'));break
 case 'ok':case 'again':if(S.status[id]===op)delete S.status[id];else S.status[id]=op;break
 case 'fold':case 'unfold':main.querySelectorAll('.part').forEach(d=>d.open=op==='unfold');fit(main);return
 case 'filterCards':cardFilter=id;if(cur!=='cards'){port.go('cards');return}break
 case 'topic':$('#topic'+id).scrollIntoView({block:'center'});return
 case 'plan':pickedPlan=+id;break
 case 'rd':rdMode=+id;break
 case 'seed':rdInitial=+id;break
 case 'saved':savedFilter=['stars','again','ok'][+id];break
 case 'addsaved':add((savedFilter==='stars'?S.stars:Q.filter(q=>S.status[q.id]===savedFilter).map(q=>q.id)).filter(k=>P[k].q));break
 case 'addplan':add(plans[pickedPlan][2].map(a=>a[1]));break
 case 'whole':add(bucket(+id).map(x=>x.id));break
 case 'sample':{const a=bucket(+id);port.go(a[Math.floor(Math.random()*a.length)].id);return}
 case 'random':{
  const pool=$('#pool').value,n=$('#count').value
  const arr=(+pool?bucket(+pool):Q).filter(q=>!S.paper.includes(q.id))
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
  add(arr.slice(0,+n).map(q=>q.id));render(cur,true);$('#pool').value=pool;$('#count').value=n;return
 }
 case 'up':case 'down':{const i=S.paper.indexOf(id),j=op==='up'?i-1:i+1;if(j>=0&&j<S.paper.length)[S.paper[i],S.paper[j]]=[S.paper[j],S.paper[i]];break}
 case 'clear':pop(Z('清空这张卷？','Clear this paper?'),'<p class="muted">'+Z('保留收藏和学习进度。','Saved items and progress are preserved.')+'</p><div class="line">'+act('clearYES',Z('清空试卷','Clear paper'),'primary')+act('close',Z('取消','Cancel'))+'</div>');return
 case 'clearYES':dlg.close();S.paper=[];break
 case 'previewQ':case 'previewA':pop(op==='previewQ'?Z('试题','Paper'):Z('思路与作答','Solutions'),'<div class="rich">'+sheetBody(op==='previewA')+'</div>');return
 case 'exportQ':case 'exportA':port.export(op==='exportA');return
 case 'paper':dlg.close();port.go('paper');return
 default:port.extra(op);return
 }
 render(cur,true)
})
document.addEventListener('input',e=>{if(e.target.id==='saving'){params=e.target.value/100;$('#sv').textContent=e.target.value+'%';$('#solow').innerHTML=solow(params)}})
document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&e.target.open)fit(e.target)},true)
document.addEventListener('keydown',e=>{
 if(dlg.open||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,select,textarea'))return
 if(e.key==='/'){e.preventDefault();search();return}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  const a=document.querySelectorAll('.actionbar button');if(!a.length)return
  const dir=e.key==='ArrowRight'?'last':'first'
  document.querySelector('.actionbar button:'+dir+'-child')?.click()
 }
})
let resizeTimer
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{fit(main);if(dlg.open)fit(dlg)},100)})
port.listen();render(port.start(S.last));if(document.fonts)document.fonts.ready.then(()=>fit(main))
