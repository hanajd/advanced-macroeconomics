// Course cases use the existing reader, scope selector and fixed pager.
// Responses, draft lines and in-page position are held only in this tab.
const Solve=(()=>{
 const idFor=(g,method='ordinary')=>'solve-'+g.key+(method==='bellman'?'-bellman':'')
 const catalog=new Map(),sessions=new Map()
 for(const g of DB.guides){
  for(const mode of g.paths?['ordinary','bellman']:['ordinary']){
   const id=idFor(g,mode)
   catalog.set(id,{g,mode,id,steps:[...(g.paths?.[mode]||[]),...g.steps]})
  }
 }
 const directory='how-to-solve'
 const routes=[...catalog.values()].map(x=>(x.g.ch<3?'mid-':'')+x.id)
 const visible=()=>DB.guides.filter(g=>(g.ch<3)===midterm)
 const handles=(id=cur)=>id===directory||catalog.has(id)
 const current=()=>catalog.get(cur)
 const state=(key=cur)=>{
  if(!sessions.has(key))sessions.set(key,{step:0,all:false,choices:{},opened:{},notes:{},fields:['','',''],checked:false,phi:0.6,j:3})
  return sessions.get(key)
 }
 const text=a=>inline(txt(a))
 const math=s=>eq('','$$',s)
 const name=g=>esc(txt(g.title))
 const btn=(key,body,cls='',value='',attrs='')=>`<button type="button" data-guide="${key}" class="${cls}" data-v="${esc(value)}" ${attrs}>${body}</button>`
 const go=(g,body,css,method)=>hrefFor(idFor(g,method),body,css)
 const count=(q)=>Z(q+' 问',q+' parts')
 const sub=()=>Z('读题与第一行','Reading and setup')
 const find=id=>visible().find(g=>g.examples.includes(id))
 function homeLink(){
  return hrefFor(directory,sign('bulb')+'<strong>how to solve</strong><span>'+Z('通用分析模板与例题带练','Work through a model')+'</span>'+sign('right'),'solveEntry')
 }
 function crossLink(id){
  const g=find(id)
  if(id==='5.11'&&g)return go(g,sign('bulb')+'<b>how to solve</b><span>'+Z('Bellman 逐问带练','Bellman walkthrough')+'</span>'+sign('right'),'solveRelated','bellman')
  return g?go(g,sign('bulb')+'<b>how to solve</b><span>'+Z('同模型综合题','Model walkthrough')+'</span>'+sign('right'),'solveRelated'):''
 }
 const feature=()=>visible().find(g=>g.key===(midterm?'solow-golden':'rbc'))||visible()[0]
 const aliases=g=>[g.title.join(' '),g.name.join(' '),g.key,...g.examples.flatMap(id=>[id,...P[id].title]),...(g.paths?['普通方法 Bellman']:[])]
 function matches(g,query){
  const term=query.toLowerCase().trim().normalize('NFKC')
  if(/^\d+\.\d+$/.test(term))return g.examples.includes(term)
  return !term||aliases(g).join(' ').toLowerCase().includes(term)
 }
 function search(term){
  if(!term)return ''
  if(['how','solve','how to solve','综合题'].includes(term))return jump(directory,sign('bulb')+'how to solve','topicJump')
  if(/^\d+\.\d+$/.test(term))return ''
  return visible().filter(g=>matches(g,term)).slice(0,2).map(g=>
   jump(idFor(g),'how to solve · '+name(g)+icon('next'),'topicJump')).join('')
 }
 function groupLabel(i){return Z('第 '+nums[i]+' 章 · ','Ch. '+nums[i]+' · ')+txt(chapters[i])}
 function list(){
  const all=visible()
  return hrefFor(directory,sign('list')+Z('全部综合题','All cases'),'indexRow',current()?'':'aria-current="page"')+nums.map((ch,i)=>{
   const members=all.filter(g=>g.ch===ch)
   return `<details class="navgroup" data-group="solve${ch}"${(current()?.g.ch??feature().ch)===ch?' open':''}>
    <summary>${sign('down')}${groupLabel(i)}<small>${members.length}</small></summary>`+
    members.map(g=>hrefFor(idFor(g),'<small class="num">'+nn(all.indexOf(g)+1)+'</small><span>'+name(g)+'</span>','item',current()?.g===g?'aria-current="page"':'')).join('')+'</details>'
  }).join('')
 }
 function indexRows(query){
  const all=visible()
  const groups=nums.map((ch,i)=>{
   const cases=all.filter(g=>g.ch===ch&&matches(g,query))
   if(!cases.length)return ''
   return [groupLabel(i)+' <small>('+cases.length+')</small>',cases.map(g=>{
    const n=g.asks.length
    const caption=g.paths?Z('普通方法 / Bellman 方法','Direct / Bellman'):count(n)
    return go(g,'<small>'+nn(all.indexOf(g)+1)+'</small><span><strong>'+name(g)+'</strong><small>Romer '+g.examples.join(' · ')+'</small></span><em>'+caption+'</em>'+sign('right'),'solveRow')
   }).join('')]
  }).filter(Boolean)
  if(groups.length){
   if(query.trim())return groups.map(([h,b])=>'<section><h2 class="rrPhase">'+h+'</h2>'+b+'</section>').join('')
   return MethodSections.group(groups,{key:localId(directory),bulk:false,numbered:false,initial:nums.indexOf(feature().ch)})
  }
  return '<p class="muted">'+Z('当前范围未匹配。试试模型名、英文关键词或题号。','No match in this scope. Try a model, keyword or exercise number.')+'</p>'
 }
 function index(){
  const g=feature(),intro=midterm?Z('从 Solow 开始，推稳态、黄金律与消费过渡。','Start with the Solow steady state, golden rule and transition.'):Z('从加性冲击出发，对照 Euler 与 Bellman 两种解法。','Compare Euler and Bellman on the same additive shock.')
  const prompt=midterm?Z('搜索模型或题号，如 Ramsey、1.5','Search by model or number, e.g. 1.5'):Z('搜索模型或题号，如 RBC、教育、5.8','Search by model or number, e.g. 5.8')
  return '<div class="solveIndex"><div class="meta">'+termName()+'　·　'+rangeName()+'</div><h1>how to solve</h1>'+
   '<p class="roadIntro">'+Z('先看模型的通用分析模板，再用一道完整例题练习读题、列式、推导和验算。','Start with the general method, then work through a complete problem from setup to verification.')+'</p>'+
   go(g,'<span><strong>'+Z('先练','Start with')+' '+(midterm?'Solow':'RBC')+'</strong><small>'+intro+'</small></span>'+sign('next'),'solveStart')+
   '<label class="solveSearch">'+sign('search')+'<input id="solveFilter" type="search" autocomplete="off" aria-label="'+prompt+'" placeholder="'+prompt+'"></label>'+
   '<div id="solveRows">'+indexRows('')+'</div></div>'
 }
 function source(g){
  return '<span class="solveSources">'+Z('综合改编自 Romer ','Adapted from Romer ')+g.examples.map(id=>hrefFor(id,id)).join(' · ')+'</span>'
 }
 const titles=m=>[Z('通用分析模板','General method'),Z('完整例题','Complete problem'),sub(),...m.steps.map(s=>txt(s.title)),Z('验算与迁移','Check and apply')]
 const questionName=a=>S.lang?text(a):txt(a).split(/(\$[^$]+\$)/).map((part,i)=>i%2?inline(part):esc(part).replace(/，/g,'，<wbr>')).join('')
 const stepTitle=(m,i)=>i>2&&i<m.steps.length+3?Z('第 '+(i-2)+' 步　','Step '+(i-2)+' · ')+questionName(m.steps[i-3].title):titles(m)[i]
 const plain=s=>s.replace(/\$([^$]+)\$/g,(_,f)=>f.replace(/\\(alpha|beta|theta|gamma|phi|eta|circ|ge|le|dot|rho|pi|tau)\b/g,
  (m,k)=>({alpha:'α',beta:'β',theta:'θ',gamma:'γ',phi:'φ',eta:'η',circ:'°',ge:'≥',le:'≤',dot:'d',rho:'ρ',pi:'π',tau:'τ'})[k]).replace(/[{}^\\]/g,''))
 const paragraphs=bs=>bs.map(b=>b.p?'<p>'+text(b.p)+'</p>':math(b.m)).join('')
 function tabs(m){
  return !m.g.paths?'':'<div class="solveMethods seg" role="group" aria-label="'+Z('解法','Solution method')+'">'+['ordinary','bellman'].map((mode,i)=>
   hrefFor(idFor(m.g,mode),i?Z('Bellman 方法','Bellman'):Z('普通方法','Direct method'),'',
   m.mode===mode?'aria-current="page"':'')).join('')+'</div>'
 }
 function outline(m){
  const last=m.steps.length+3,step=state().step
  const row=i=>btn('step',sign(i===0?'list':i===1?'book':i===2?'bulb':i===last?'check':'right')+'<span>'+stepTitle(m,i)+'</span>','',i,step===i?'aria-current="step"':'')
  const group=(title,start,end)=>{
   if(start>=end)return ''
   const here=step>=start&&step<end
   return `<details class="solveGroup"${here?' open':''}><summary>${sign('down')}<span>${title}</span><small>${end-start}</small></summary>${Array.from({length:end-start},(_,k)=>row(k+start)).join('')}</details>`
  }
  const split=m.g.paths?3+m.g.paths[m.mode].length:last
  const name=m.g.paths?(m.mode==='ordinary'?Z('普通方法','Direct method'):Z('Bellman 推导','Bellman steps')):Z('分步推导','Derivation')
  return '<div class="solveOutline">'+[0,1,2].map(row).join('')+group(name,3,split)+group(Z('共同推导','Shared steps'),split,last)+row(last)+'</div>'
 }
 function context(){
  const m=current()
  if(!m)return '<div class="routeTip"><b>'+Z('怎么练','Using the cases')+'</b><p>'+Z('先读完整题设，自己写出第一行。每次只推一问，卡住时再看提示。最后回原题独立重做。','Read the setup and write the first line. Try one part at a time and use hints when stuck. Then revisit the original problems.')+'</p></div>'+shortcut('bank',Z('回到教材习题','Textbook problems'),'book')
  return '<section class="links"><div class="cap">'+Z('本题步骤','In this case')+'</div>'+outline(m)+'</section>'
 }
 function diagrams(g){
  const related=new Map()
  for(const id of g.examples){
   const lab=interactiveFor(id)
   if(lab)related.set(lab[0],modelName(lab))
  }
  if(g.key==='school-life')related.set('school',schoolName())
  if(g.key==='rbc-general'){related.set('rbc',rbcName());related.set('rbc-lab',Z('冲击实验','Shock lab'))}
  if(g.key==='rbc-exact')related.set('methods',Z('Bellman 推导','Bellman derivation'))
  return '<div class="solveLinks">'+[...related].map(([id,label])=>hrefFor(id,sign('chart')+label,'chip')).join('')+
    g.examples.map(id=>act('diagrams',sign('chart')+id+Z(' 图解',' figures'),'chip',id)).join('')+'</div>'
 }
 function template(m){
  const g=m.g
  const recipe=state().all?'<ol class="solveRecipe">'+g.template.map(t=>'<li><div>'+text(t)+'</div></li>').join('')+'</ol>':
   MethodSections.group(g.template.map((t,i)=>[text(g.headings[i]),'<p>'+text(t)+'</p>']),{key:'recipe-'+g.key,bulk:false})
  return '<section class="solveTemplate"><h2>'+Z('通用分析模板','General method')+'</h2>'+recipe+'</section>'
 }
 function prompt(m){
  const detailed=m.mode==='bellman'&&m.g.bellmanAsks
  const asks=detailed||m.g.asks
  return '<div class="solveCase"><h2>'+Z('完整例题','Complete problem')+'</h2>'+paragraphs(m.g.setup)+
   (detailed?'<p>'+Z('先按 5.11 的 (a)–(f) 求解。最后两问再分别改变人口、技术过程与闲暇偏好。','Solve 5.11 (a)–(f) first. The last two questions extend the model to changes in population, technology and leisure preferences.')+'</p>':'')+
   '<ol class="solveAsks">'+asks.map((a,i)=>'<li><b>('+String.fromCharCode(i+97)+')</b><span>'+text(a)+'</span></li>').join('')+'</ol></div>'
 }
 function reading(g){
  const title=g.paths?Z('拿到一道 RBC 题，先找什么？','What should you identify in an RBC problem?'):
    Z('这道题里，先找什么？','What should you identify first?')
  const labels=[Z('要找的东西','Look for'),Z('本题对应的内容','In this problem'),Z('作用','Why it matters')]
  const table='<table class="solveMap"><thead><tr>'+labels.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+
   g.rows.map(([what,where,why])=>'<tr><th scope="row">'+text(what)+'</th><td>'+text(where)+'</td><td>'+text(why)+'</td></tr>').join('')+'</tbody></table>'
  return '<section class="solveReading"><h2>'+title+'</h2><p>'+Z('先在草稿纸上写下这'+['','','','三','四','五'][g.rows.length]+'项，再看每一项会在哪一步用到。','Put these '+g.rows.length+' items on your scratch paper. Identify where each will be used.')+'</p>'+table+
   '<h3>'+Z(g.paths?'哪些已经给定，哪些能由你选择？':'这些量各自扮演什么角色？',g.paths?'What is given and what can you choose?':'What role does each quantity play?')+'</h3>'+
   '<dl class="solveRoles">'+g.roles.map(([k,v])=>'<div><dt>'+text(k)+'</dt><dd>'+text(v)+'</dd></div>').join('')+'</dl>'+
   '<h3>'+Z('为什么？','Why?')+'</h3>'+g.reasons.map(x=>'<p>'+text(x)+'</p>').join('')+'</section>'
 }
 function pad(i){
  const value=state().notes[i]||'',label=Z('写下你的思路','Jot down your attempt')
  return '<details class="solvePad"'+(value?' open':'')+'><summary>'+label+'</summary><textarea rows="3" data-note="'+i+'" aria-label="'+label+'" placeholder="'+Z('随手写即可，只留在当前标签页','Draft only. Cleared on reload.')+'">'+esc(value)+'</textarea></details>'
 }
 function setup(m){
  const g=m.g
  return reading(g)+'<section class="solveFirst"><h3>'+Z('第一行写什么，为什么？','What comes first, and why?')+'</h3><p>'+text(g.why)+'</p></section>'+
   (state().all?'':pad(2))+work(2,math(g.first)+'<ol class="solveCue">'+g.cues.map(c=>'<li><div>'+text(c)+'</div></li>').join('')+'</ol>',Z('对照第一行','Check the first line'))
 }
 function work(i,body,label){
  return state().all?body:'<details class="solveWork" data-work="'+i+'"'+(state().opened[i]?' open':'')+'><summary>'+sign('bulb')+label+sign('down')+'</summary><div>'+body+'</div></details>'
 }

 const solved=b=>state().choices[b.i]!==undefined
 function quiz(b){
  const user=state().choices[b.i],show=solved(b),correct=user===b.correct
  const result=!show?'':user===undefined||user<0?Z('解答','Explanation'):correct?Z('答对了','Correct'):Z('再看这一步','Look again')
  const choices=b.choices.map((c,i)=>{
   const mark=show&&i===b.correct?'isRight':user===i?'isWrong':''
   return btn('choice','<b>'+String.fromCharCode(65+i)+'</b><span>'+text(c)+'</span>'+(mark?sign(mark==='isRight'?'yes':'close'):''),mark,b.i+'|'+i,'aria-pressed="'+(user===i)+'"')
  }).join('')
  return `<div class="solveQuiz"><h3>${text(b.ask)}</h3><div class="solveOptions">${choices}</div>
   ${show?'<p role="status"><b>'+result+' · '+String.fromCharCode(65+b.correct)+'</b>　'+text(b.feedback)+'</p>':''}
   ${btn('choice',show?Z('再试一次','Try again'):Z('直接看解释','Show explanation'),'solveQuiet',b.i+(show?'|-2':'|-1'))}</div>`
 }
 const fields=[['−α','α','0'],['1 + A','A − β','1 + A − β'],['γ − 1','1 − γ','1']]
 const correctFields=['0','2','1']
 function blanks(b){
  const s=state(),show=solved(b)
  const names=[Z('常数项','Constant'),'Kₜ '+Z('的系数','coefficient'),'eₜ '+Z('的系数','coefficient')]
  const controls=fields.map((opts,i)=>{
   const v=show?correctFields[i]:s.fields[i],right=correctFields[i]===v
   return `<label>${names[i]}<select data-field="${i}" ${show?'disabled':''} ${s.checked||show?'class="'+(right?'isRight':'isWrong')+'"':''}>
   <option value="">—</option>${opts.map((x,j)=>'<option value="'+j+'"'+(v===String(j)?' selected':'')+'>'+x+'</option>').join('')}</select></label>`
  }).join('')
  const error=correctFields.findIndex((f,i)=>s.fields[i]!==f)
  const hints=[Z('常数项前也要加上括号外面的负号。','Apply the minus sign to the constant, too.'),Z('资本有本金、回报两项，再减去消费中随资本变化的部分。','Include principal and return, then subtract consumption’s response to capital.'),Z('一个单位的冲击增加一单位资源，其中有一部分用于消费。','A unit shock adds one unit of resources, some of which is consumed.')]
  const hint=show?Z('合并同类项后再核对下面的资本式。','Compare the collected terms to the transition below.'):s.checked?(s.fields.includes('')?Z('先填完三个位置。','Complete all three fields.'):hints[error]):''
  const action=show?btn('retry',Z('再填一次','Try again'),'solveQuiet',b.i):btn('check',Z('检查系数','Check'),'solveCheck',b.i)+btn('choice',Z('查看答案','Reveal'),'solveQuiet',b.i+'|-1')
  return '<div class="solveQuiz"><h3>'+Z('把括号打开，填出三项。','Expand the brackets and fill in the terms.')+'</h3><div class="solveFields">'+controls+'</div>'+action+(hint?'<p role="status">'+hint+'</p>':'')+'</div>'
 }
 function impulse(phi,j){
  const a=.25,d=1+a-phi,k=(1-phi**j)/d
  return [a*k+phi**j,k,a/d]
 }
 function plotBody(){
  const {phi,j}=state(),rows=Array.from({length:13},(_,t)=>impulse(phi,t))
  const series=[['ΔY','#3453af',''],['ΔK','#08735e','7 3'],['ΔC','#af5016','2 4']]
  const lo=Math.floor(Math.min(0,...rows.flat())*2)/2,hi=Math.ceil(Math.max(...rows.flat())*2)/2
  const x=t=>46+t*36,y=v=>19+190*(hi-v)/(hi-lo)
  const h=[0,1,2,3,4].map(i=>lo+(hi-lo)*i/4)
  const label=Z('单位创新引起的产出、资本和消费变化','Responses of output, capital and consumption to a unit innovation')
  const fmt=v=>v.toFixed(3).replace(/^-0.000$/,'0.000')
  return `<svg viewBox="0 0 502 248" role="img" aria-label="${label}">
   ${h.map(v=>'<path d="M46 '+y(v)+'h432" stroke="#dce4ef"/><text text-anchor="end" x="39" y="'+(y(v)+5)+'">'+Number(v.toFixed(2))+'</text>').join('')}
   <path d="M46 ${y(0)}h432" stroke="#8696ac"/>
   ${rows.map((r,t)=>t%2?'':'<text text-anchor="middle" x="'+x(t)+'" y="233">'+t+'</text>').join('')}<text x="493" y="233">j</text>
   <path d="M${x(j)} 10V214" stroke="#687992" stroke-dasharray="3 3"/>
   ${series.map(([key,color,dash],i)=>`<polyline points="${rows.map((row,t)=>x(t)+','+y(row[i])).join(' ')}" fill="none" stroke="${color}" stroke-width="2.8" stroke-dasharray="${dash}" stroke-linecap="round"/><circle cx="${x(j)}" cy="${y(rows[j][i])}" r="4.4" stroke="white" stroke-width="1.5" fill="${color}"/>`).join('')}
   </svg><div class="solveLegend">${series.map(([key,color],i)=>'<span style="color:'+color+'"><b>'+key+'</b> '+fmt(rows[j][i])+'</span>').join('')}</div>
   <p>${Z('第 '+j+' 期，新增投资为 ','At horizon '+j+', extra investment is ')}ΔY − ΔC = ${fmt(rows[j][0]-rows[j][2])}${Z('。长期资本增加 ','. The long-run capital gain is ')}${fmt(1/(1.25-phi))}${Z('。','.')}</p>`
 }
 function plot(){
  const s=state()
  return `<section class="solvePlot"><h3>${Z('一次创新之后','After one innovation')} <small>A = ρ = 0.25　Δε = 1</small></h3>
  <div class="solveChart">${plotBody()}</div>
  ${[['phi',Z('持续性','Persistence')+' φ',-.9,.95,.05],['j',Z('期数','Horizon')+' j',0,12,1]].map(([key,label,min,max,step])=>
  `<label><span>${label}</span><input type="range" data-slider="${key}" min="${min}" max="${max}" step="${step}" value="${s[key]}"><output>${s[key]}</output></label>`).join('')}</section>`
 }
 function blocks(items){
  const at=items.findIndex(b=>b.ask||b.blanks),b=items[at]
  const lead=items.slice(0,at<0?items.length:at).map(item=>item.plot?plot():paragraphs([item])).join('')
  return !b?lead:lead+(b.blanks?blanks(b):quiz(b))+(state().all&&!solved(b)&&b.ask?'<p>'+text(b.feedback)+'</p>':'')+(state().all||solved(b)?blocks(items.slice(at+1)):'')
 }
 function compareMethods(g){
  if(!g.paths)return ''
  const [direct,bellman,same]={
   rbc:[Z('今天少消费一单位，明天连本带息多消费 $1+A$。先求 Euler 方程，再用终身预算筛选系数。','Give up one unit today for $1+A$ tomorrow. Use the Euler equation and the lifetime budget to select the coefficients.'),
    Z('先对消费求导，再对资本取包络。把收入现值并到财富 $W$ 里，猜二次价值函数。','Differentiate with respect to consumption, then take the capital envelope. Add discounted income to wealth $W$ and try a quadratic value function.'),
    'C_t=AW_t=AK_t+\\frac{A}{1+A-\\phi}e_t'],
   'rbc-exact':[Z('将常数储蓄率代入 Euler 方程，约去明天的产出。用期内条件确定工时。','Insert a constant saving rate into Euler and cancel tomorrow’s output. Use the intratemporal condition for hours.'),
    Z('猜价值是两个状态对数的线性函数。先由偏导求消费和劳动，再用资本对数项配平。','Guess a value affine in log states. Get consumption and hours from partial derivatives, then match the log capital term.'),
    's=\\alpha e^{-\\rho},\\qquad \\ell=\\frac{1-\\alpha}{1-\\alpha+b(1-s)}'],
   'rbc-general':[Z('固定明天的资本，先比较今天的消费与闲暇。固定劳动，再比较两期消费。','Hold next capital fixed to compare consumption and leisure. Fix hours to compare consumption across dates.'),
    Z('消费一阶条件给出储蓄的影子价格。对资本取包络，前移一期，得到同一条 Euler 方程。两条路从基准份额起用同一组线性方程。','The consumption condition prices saving. Move the capital envelope forward once to recover Euler. Both paths use the same linear system from the baseline shares onward.'),
    '\\begin{gathered}bc_t=w_t(1-\\ell_t),\\\\1/c_t=e^{-\\rho}E_t[(1+r_{t+1})/c_{t+1}].\\end{gathered}']
  }[g.key]
  return '<div class="solveCompare"><h3>'+Z('两种方法在哪里会合？','Where do the methods meet?')+'</h3><p><b>'+Z('普通方法','Direct method')+'</b>　'+inline(direct)+'</p><p><b>'+Z('Bellman 方法','Bellman')+'</b>　'+inline(bellman)+'</p>'+math(same)+'</div>'
 }
 function finish(m){
  const g=m.g
  const alt=m.mode==='ordinary'?'bellman':'ordinary'
  const compare=!g.paths?'':go(g,sign('compare')+'<span>'+Z('用'+(alt==='bellman'?' Bellman ':'普通')+'方法再解同一题',alt==='bellman'?'Solve again with Bellman':'Solve again by the direct method')+'</span>'+sign('right'),'solveRelated',alt)
  return '<section class="solveFinish"><h2>'+Z('验算与迁移','Check and apply')+'</h2><p>'+text(g.end)+'</p>'+compareMethods(g)+compare+
    referenceList(Z('回到原题，独立试一次','Practice with the original exercises'),g.examples)+diagrams(g)+'</section>'
 }
 function figureLink(m,s,i){
  if(!state().all&&s.blocks.some(b=>(b.ask||b.blanks)&&!solved(b)))return ''
  if(s.figure)return act('diagrams',sign('chart')+'Romer '+s.figure+' · '+title(P[s.figure]),'chip solveFigure',s.figure)
  if(m.g.key==='school-life'&&i===m.steps.length+2)return hrefFor('school-retire',sign('chart')+schoolName(),'chip solveFigure')
  if(m.g.key==='rbc-general'&&i===m.steps.length+2)return hrefFor('rbc-lab',sign('chart')+Z('用冲击实验复算','Check in the shock lab'),'chip solveFigure')
  return ''
 }
 function part(m,i){
  if(i===0)return template(m)
  if(i===1)return prompt(m)+Textbook.shelf('solve-'+m.g.key)+(m.g.paths&&!state().all?'<div class="solveCaseSource">'+source(m.g)+'</div>':'')
  if(i===2)return setup(m)
  if(i===m.steps.length+3)return finish(m)
  const s=m.steps[i-3],all=state().all
  const split=m.g.paths&&i===m.g.paths[m.mode].length+3
  const name=m.mode==='ordinary'?Z('普通方法','Direct method'):Z('Bellman 方法','Bellman')
  const caption=!all?'':i===3?(m.g.paths?name:Z('逐步带练','Worked solution')):split?Z('两种方法的共同推导','Shared derivation'):''
  return (caption?'<div class="solvePhase">'+caption+(i===3&&m.g.paths&&all?tabs(m):'')+'</div>':'')+
    '<section class="solvePart"><h2>'+stepTitle(m,i)+'</h2>'+
    '<p class="solveHint">'+text(s.hint)+'</p>'+(all?'':pad(i))+
    work(i,paragraphs(s.bridge)+blocks(s.blocks)+figureLink(m,s,i),Z('查看分步推导','Work through the solution'))+'</section>'
 }
 let jumpOnOpen=false
 function page(){
  const m=current()
  if(!m)return index()
  const {step,all}=state(),ts=titles(m)
  const mode=btn('view',sign(all?'list':'book')+Z(all?'分步阅读':'阅读全文',all?'One step':'Read all'),'solveToggle')
  const top='<div class="solveMeta">'+hrefFor(directory,sign('back')+'how to solve')+mode+'</div><h1>'+name(m.g).split(' · ').join('<span class="solveSep"> · </span><wbr>')+'</h1>'
  const select=`<label class="solveJump">${sign('list')}${Z('步骤目录','Steps')}${sign('down')}<select id="solveStep" aria-label="${Z('本题步骤','Steps')}">${ts.map((t,i)=>'<option value="'+i+'"'+(step===i?' selected':'')+'>'+(i+1)+' / '+ts.length+'　'+esc(plain(t))+'</option>').join('')}</select></label>`
  const segments=[Z('通用模板','Method'),Z('完整例题','Problem'),Z('逐步分析','Analysis')]
  const anchors='<div class="solveAnchors">'+segments.map((t,i)=>btn('step',t,'',i,Math.min(2,step)===i?'aria-current="location"':'')).join('')+'</div>'
  const bar='<div class="solveBar">'+tabs(m)+source(m.g)+(all?'':select)+'</div>'+(all?anchors:'')
  const body=all?ts.map((_,i)=>'<div class="solveChunk" data-chunk="'+i+'">'+part(m,i)+'</div>').join(''):part(m,step)
  return '<article class="solvePage'+(all?' solveFull':'')+'">'+top+bar+'<div class="solveBody rich">'+body+'</div></article>'
 }
 function pager(){
  const m=current(),next=sign('next')
  const back=(id,label)=>hrefFor(id,sign('back')+'<span>'+label+'</span>','move','aria-label="'+label+'"')
  if(!m)return back('focus',Z('复习路线','Routes'))+'<div>'+termName()+' · '+visible().length+Z(' 题',' cases')+'</div>'+go(feature(),'<span>'+Z('开始练习','Start')+'</span>'+next,'move next planStart')
  const {step,returnTo}=state(),last=m.steps.length+3
  const previous=!step?back(directory,Z('全部模型','Models')):btn('step',sign('back')+'<span>'+Z('上一步','Back')+'</span>','move',step-1,'aria-label="'+Z('上一步','Back')+'"')
  const label=step===last?Z('回到模板','Restart'):step===0?Z('看例题','Problem'):step===1?Z('开始读题','Analyze'):step===last-1?Z('验算','Verify'):Z('下一步','Next')
  const count=(step+1)+' / '+(last+1)
  const middle=step>1?btn('recall',Z('回看题目','Problem')+' · '+count,'solveBackToCase',1):step===1&&returnTo?btn('recall',Z('返回讲解','Resume'),'solveBackToCase',returnTo):count
  return previous+'<div>'+middle+'</div>'+
   btn('step','<span>'+label+'</span>'+next,'move next planStart',step===last?0:step+1,'aria-label="'+label+'"')
 }
 function mark(i){
  if(i===state().step)return
  state().step=i
  for(const b of document.querySelectorAll('.solveOutline [data-guide],.solveAnchors [data-guide]')){
   const menu=!!b.closest('.solveAnchors')
   if(+b.dataset.v===(menu?Math.min(2,i):i))b.setAttribute('aria-current',menu?'location':'step')
   else b.removeAttribute('aria-current')
  }
  for(const group of document.querySelectorAll('.solveGroup'))group.open=!!group.querySelector('[aria-current="step"]')
  $('#pager').innerHTML=pager()
 }
 function stepTo(i){
  if(!state().all){state().step=i;render(localId(cur));return}
  mark(i)
  if(!i)window.scrollTo(0,0)
  else main.querySelector('[data-chunk="'+i+'"]')?.scrollIntoView({block:'start'})
 }
 let ticking=false
 function onScroll(){
  if(!current()||!state().all||ticking)return
  ticking=true
  requestAnimationFrame(()=>{
   ticking=false
   if(!current()||!state().all)return
   const nodes=main.querySelectorAll('[data-chunk]')
   const cut=$('#mast').offsetHeight+Math.min(100,innerHeight/6)
   let hit=0
   for(const n of nodes){if(n.getBoundingClientRect().top>cut)break;hit=+n.dataset.chunk}
   if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-3)hit=nodes.length-1
   mark(hit)
  })
 }
 function mounted(keep){
  if(!current()||!state().all||keep)return
  const i=jumpOnOpen?3:state().step
  jumpOnOpen=false
  if(i)stepTo(i)
 }

 document.addEventListener('click',e=>{
  const method=e.target.closest('.solveMethods a')
  if(method&&current()&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
   const id=method.hash.slice(1)
   jumpOnOpen=!!method.closest('.solvePhase')
   if(id!==cur){
    const from=current(),into=catalog.get(id),s=state(),fresh=!sessions.has(id),target=state(id)
    target.all=s.all
    // The first three stages and the steps after the two derivations
    // coincide. The method-specific steps can have different lengths.
    const split=3+from.g.paths[from.mode].length
    if(jumpOnOpen)target.step=3
    else if(fresh){
     if(s.step<3)target.step=s.step
     else if(s.step<split)target.step=3
     else target.step=3+into.g.paths[into.mode].length+(s.step-split)
    }
   }
  }
  const el=e.target.closest('button[data-guide]')
  if(!el||!current())return
  const {guide,v}=el.dataset,s=state()
  if(guide==='recall'){
   s.returnTo=+v===1?s.step:0
   return stepTo(+v)
  }
  if(guide==='step'){s.returnTo=0;return stepTo(+v)}
  if(guide==='view'){s.all=!s.all;render(localId(cur));return}
  const [id,pick]=v.split('|').map(Number)
  if(guide==='choice'){
   if(pick===-2)delete s.choices[id]
   else s.choices[id]=pick
  }
  if(guide==='check'){
   s.checked=true
   if(correctFields.every((f,i)=>f===s.fields[i]))s.choices[id]=1
  }
  if(guide==='retry'){s.fields=['','',''];s.checked=false;delete s.choices[id]}
  const n=[...main.querySelectorAll('.solveQuiz')].indexOf(el.closest('.solveQuiz'))
  render(localId(cur),true)
  const box=main.querySelectorAll('.solveQuiz')[n]
  if(box){
   const target=box.querySelector('[aria-pressed=true],select:not(:disabled),button.solveQuiet')||box
   target.focus({preventScroll:true})
   const r=box.getBoundingClientRect()
   if(r.bottom>$('#pager').getBoundingClientRect().top||r.top<$('#mast').getBoundingClientRect().bottom)box.scrollIntoView({block:'start'})
  }
 })
 document.addEventListener('input',e=>{
  const el=e.target
  if(el.id==='solveFilter'){$('#solveRows').innerHTML=indexRows(el.value);return}
  if(!current())return
  if(el.hasAttribute('data-note'))state().notes[el.dataset.note]=el.value
  const key=el.dataset.slider
  if(key&&el.closest('.solvePlot')){
   state()[key]=+el.value
   el.nextElementSibling.value=el.value
   el.closest('.solvePlot').querySelector('.solveChart').innerHTML=plotBody()
  }
 })
 document.addEventListener('change',e=>{
  const el=e.target
  if(el.id==='solveStep'){state().returnTo=0;stepTo(+el.value)}
  if(el.hasAttribute('data-field')){
   state().fields[el.dataset.field]=el.value
   el.classList.remove('isWrong','isRight')
   const msg=el.closest('.solveQuiz').querySelector('[role=status]')
   if(msg)msg.hidden=true
  }
 })
 document.addEventListener('toggle',e=>{
  if(e.target.isConnected&&e.target.hasAttribute('data-work')&&current())state().opened[e.target.dataset.work]=e.target.open
 },true)
 return {mounted,onScroll,directory,routes,visible,handles,current,homeLink,crossLink,search,list,context,page,pager,state,impulse}
})()
