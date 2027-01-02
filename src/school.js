// Ages and birth dates are two coordinates for the same cohort: a=t-tau.
// R=T is the textbook case. Fixed retirement R<T is a separate extension.
const schoolIds=['school-age','school','school-skill','school-retire']
const schoolName=()=>Z('受教育、工作与退休','School, work and retirement')
const schoolTabs=()=>[Z('年龄与出生年','Age and birth'),Z('毕业空档','Entry gap'),Z('人数与技能','Skills'),Z('退休与寿命','Retirement')]
const schoolState={year:14,R:80,age:14,choice:'E',n:1}
let schoolDispose=null
function stopSchool(){if(schoolDispose)schoolDispose();schoolDispose=null}
function schoolOutline(){pop(schoolName(),schoolIds.map((k,i)=>jump(k,nn(i+1)+'　'+schoolTabs()[i]+icon('next'),'topicJump')).join(''))}
// Years completed by age a. The worker interval is [E,R), even at its endpoints.
function schoolLife(a,E,R){
 const study=Math.min(a,E),work=Math.max(0,Math.min(a,R)-E),retired=Math.max(0,a-R)
 return {E,study,work,retired,phase:a<E?'school':a<R?'work':'retired'}
}
function schoolStats(u,R){
 const old=100*Math.max(0,R-Math.max(12,u)),young=100*Math.max(0,Math.min(R,u)-16)
 const L=old+young,H=old+young*1.2,P=100*(80-R),S=8000-P-L
 return {u,R,old,young,L,H,G:H/L,P,S,N:8000,stage:u<0?0:u<12?1:u<16?2:u<R?3:4}
}
const schoolUI=(()=>{
 const state=schoolState,num=x=>Math.round(x).toLocaleString('en-US'),D=String.raw
 const colors={old:'#f1b768',young:'#72cda9',S:'#71cbe6',P:'#c4a7e8',ink:'#193149',muted:'#465f74',grid:'#cfdae5'}
 const label=k=>({old:Z('旧制工人','Old rule'),young:Z('新制工人','New rule'),S:Z('学生','Students'),P:Z('退休者','Retired')})[k]
 const seg=(group,choices,now)=>'<div class="scSeg">'+choices.map(([k,s])=>'<button type="button" data-sc="'+group+'" data-value="'+k+'" aria-pressed="'+(k===now)+'">'+s+'</button>').join('')+'</div>'
 const box=(w,h,description,inside)=>'<svg class="scSvg" role="img" aria-label="'+esc(description)+'" viewBox="0 0 '+w+' '+h+'">'+inside+'</svg>'
 const bar=(x,y,w,h,key)=>w>0?'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+colors[key]+'"/>':''
 const line=(x,y,a,b,color=colors.muted,dashed=false)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" fill="none" stroke="'+color+'" stroke-width="1.25"'+(dashed?' stroke-dasharray="4 3"':'')+'/>'
 const text=(x,y,s,anchor='middle',strong=false,fill=colors.ink)=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" text-anchor="'+anchor+'" font-weight="'+(strong?650:480)+'">'+esc(s)+'</text>'
 const dot=(x,y,c,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="#fff" stroke-width="1.5"/>'
 const tag=(x,y,s,w,strong=false)=>text(Math.max(4,Math.min(w-4,x)),y,s,x<41?'start':x>w-41?'end':'middle',strong)
 const key=(k,body)=>'<span><i style="background:'+colors[k]+'"></i>'+body+'</span>'
 const math=(...rows)=>rows.map(s=>inline('$$'+s+'$$')).join('')
 const para=(zh,en)=>'<p>'+inline(Z(zh,en))+'</p>'
 const fold=(zh,en,body)=>'<details class="rbCheck"><summary>'+Z(zh,en)+'</summary>'+body+'</details>'
 const heading=(zh,en)=>'<h2>'+Z(zh,en)+'</h2>'
 const stages=()=>[Z('改革前','Before'),Z('仍按旧制毕业','Old-rule entry'),Z('只有退出，没有新毕业生','No entrants'),Z('新旧工人交替','Replacement'),Z('工人全部受过新制教育','New workforce')]
 const scMode=()=>seg('R',[[80,Z('工作到 80 岁','Work until 80')],[65,Z('65 岁退休','Retire at 65')]],state.R)
 function slider(key,min,max,step,v,lab){
  return '<div class="scScrub"><label for="scSlider">'+lab+'</label><input id="scSlider" type="range" data-sc="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"><output id="scValue" for="scSlider"></output></div>'
 }
 function yearControls(){
  return '<div class="scTime"><button type="button" class="scPlay" data-sc="play"></button>'+slider('year',-4,88,.1,state.year,Z('距改革','Year'))+'</div><div id="scMarks"></div>'
 }
 function marks(){
  const R=state.R
  return [[-2,Z('改革前','Before')],[0,Z('改革日','Reform')],[12,'12'],[14,'14'],[16,'16'],[40,'40'],[R,R+''],R===65?[80,'80']:[84,Z('完成后','After')]].map(([t,s])=>'<button type="button" data-sc="to" data-value="'+t+'" aria-pressed="'+(t===state.year)+'" aria-label="'+s+'"><span>'+s+'</span><span aria-hidden="true">'+(t<0?'−2':t)+'</span></button>').join('')
 }
 function page(id){
  const index=schoolIds.indexOf(id),age=index===0,compare=index===3
  const lead=[
   Z('拖动年龄、色带或出生年，比较同龄人的工龄。固定今天 t，年龄越大，出生年越靠左。','Drag the slider, a bar or the birth year to compare years worked at the same age. With today t fixed, older ages correspond to earlier births on the left.'),
   Z('改革日起出生的孩子读 16 年，此前出生的仍读 12 年。每年出生 100 人，寿命 80 年。','Children born from the reform date study for 16 years instead of 12. There are 100 births a year and life lasts 80 years.'),
   Z('每年出生 100 人，旧制每人提供 1 单位劳动，新制为 1.2。拖到第 40 年，区分人数和劳动服务。','With 100 births per year, old and new workers supply 1 and 1.2 units of labor. Compare people with services at year 40.'),
   Z('同样多一年，分别加在学校、职场和寿命上。比较它挤掉了哪一年，又改变了哪个分母。','Add a year of school, work or life. Compare the displaced year and the denominator in each case.')
  ][index]
  return '<article class="sheet scTopic">'+jump('ch4',icon('back')+Z('第 4 章 · 跨国收入差异','Ch. 4 · Income differences'),'crumb')+'<h1>'+schoolName()+'</h1><nav class="scNav" aria-label="'+schoolName()+'">'+schoolIds.map((k,i)=>jump(k,schoolTabs()[i],'scTab'+(id===k?' current':''))).join('')+'</nav><p class="lead">'+lead+'</p>'+
  '<section class="scPanel" id="scPanel">'+(compare?seg('choice',[['E',Z('多读一年','School +1')],['R',Z('晚退一年','Work +1')],['T',Z('多活一年','Life +1')]],state.choice):scMode())+
  (age?ageControls():compare?'':yearControls())+
  '<div id="scViz"></div></section><div id="scRead" class="rich rbLesson"></div><div class="line rbLinks">'+jump('4.1',Z('4.1 · 教育黄金律','4.1 · Golden rule'),'minor')+jump('4.2',Z('4.2 · 工资现值','4.2 · Wage value'),'minor')+'</div></article>'
 }
 function ageControls(){
  const jumps=[12,14,16,26,65].map(a=>`<button type="button" data-sc="age" data-value="${a}">${a}${Z(' 岁','')}</button>`).join('')
  return `<div class="scTime scAgeTime"><button type="button" class="scPlay" data-sc="play"></button>${slider('age',0,79,1,state.age,Z('年龄 a','Age a'))}</div>
   <div class="scAgeTools"><div class="scJumps"><span>${Z('跳到','Go to')}</span>${jumps}</div>
   <div class="scShadeKey"><b>${Z('年龄 a →','Age a →')}</b><span>${Z('已过','Elapsed')}</span><span>${Z('未来','Future')}</span></div></div>`
 }
 // Build once per retirement rule. Moving the cursor changes the fill, not the
 // widths of the school, work and retirement intervals.
 function ageChart(){
  const R=state.R
  function row(E,kind,title){
   const segment=(key,years)=>`<i style="width:${years*100/80}%;background:${colors[key]}"></i>`
   const tick=(a,name)=>`<span style="left:${a*100/80}%">${a}${Z(' 岁','')}${name}</span>`
   return `<div class="scLife" data-school="${E}">
    <div class="scLifeTitle"><b>${title}</b><span class="scStage"></span><strong></strong></div>
    <div class="scLifeTrack" data-axis="age" aria-hidden="true">
     <div class="scLifeBar">${segment('S',E)}${segment(kind,R-E)}${R<80?segment('P',80-R):''}</div>
     <i class="scCursor"></i>
     <div class="scTicks">0${tick(E,Z('毕业',' · start'))}${R<80?tick(R,Z('退休',' · retire')):''}<span>80</span></div>
    </div>
   </div>`
  }
  return `<div class="scAgeChart">
   ${row(12,'old',Z('旧制 · 上学 12 年','Old · 12y of school'))}
   ${row(16,'young',Z('新制 · 上学 16 年','New · 16y of school'))}
   <div class="scBirthTrack" data-axis="birth">
    <div class="scBirthLine"><b></b><i></i></div>
    <div class="scBirthTicks"><span>t − 80</span><span>${Z('出生年 τ →','Birth year τ →')}</span><span>${Z('今天 t','Today t')}</span></div>
   </div>
   <div class="scAgeRead"><strong></strong><span></span></div>
  </div>`
 }
 function updateAge(viz){
  const {age:a,R}=state
  const old=schoolLife(a,12,R),young=schoolLife(a,16,R),gap=old.work-young.work
  viz.style.setProperty('--age',a*100/80+'%')
  viz.querySelector('.scBirthLine b').textContent=a?'t − '+a:'t'
  for(const life of [old,young]){
   const {E,phase,study,work,retired}=life
   const row=viz.querySelector('[data-school="'+E+'"]')
   let status,detail
   if(phase==='school'){
    status=Z(`已读 ${study} 年`,`${study}y in school`)
    detail=Z(`还差 ${E-a} 年毕业`,`${E-a}y to go`)
   }else if(phase==='work'){
    status=work?Z(`已工作 ${work} 年`,`${work}y worked`):Z('刚开始工作','Starting work')
    detail=Z(`共可工作 ${R-E} 年`,`${R-E}y total`)
   }else{
    status=retired?Z(`已退休 ${retired} 年`,`${retired}y retired`):Z('刚退休','Just retired')
    detail=Z(`共工作 ${work} 年`,`${work}y worked`)
   }
   row.dataset.phase=phase
   row.querySelector('.scStage').textContent=detail
   row.querySelector('strong').textContent=status
  }
  let headline,reason
  if(a<12){
   headline=Z('两种学制下都还没毕业','Both are still in school')
   reason=Z(`旧制再读 ${12-a} 年就能工作，新制还要读 ${16-a} 年。`,`Years until work starts are ${12-a} under the old rule and ${16-a} under the new one.`)
  }else if(a<16){
   headline=a===12?Z('旧制刚毕业，新制还要读 4 年','Work starts now under the old rule'):Z(`新制还在上学，旧制已工作 ${gap} 年`,`Still in school under the new rule`)
   reason=Z(`旧制已工作 ${a} − 12 = ${gap} 年。新制还要读 16 − ${a} = ${16-a} 年。`,`Years worked under the old rule equal ${a} − 12 = ${gap}. School years left under the new rule equal 16 − ${a} = ${16-a}.`)
  }else if(a<R){
   headline=a===16?Z('新制刚毕业，旧制已工作 4 年','Work begins four years later under the new rule'):Z(`新制多读 4 年，至今少工作 ${gap} 年`,`Four more years in school, ${gap} fewer at work`)
   reason=Z(`旧制 ${a} − 12 = ${old.work} 年，新制 ${a} − 16 = ${young.work} 年。${R<80?'离退休还有':'还能工作'} ${R-a} 年。`,`Old rule ${a} − 12 = ${old.work} years, new rule ${a} − 16 = ${young.work}. Working years left under either rule equal ${R-a}.`)
  }else{
   headline=Z('65 岁起，两人的工作年数都不再增加','Years worked stop increasing at 65')
   reason=Z(`旧制 ${R} − 12 = ${old.work} 年，新制 ${R} − 16 = ${young.work} 年。退休至今 ${a} − ${R} = ${old.retired} 年。`,`Old rule ${R} − 12 = ${old.work} years, new rule ${R} − 16 = ${young.work}. Time in retirement is ${a} − ${R} = ${old.retired} years.`)
  }
  viz.querySelector('.scAgeRead strong').textContent=headline
  // Keep each subtraction together when the explanation wraps on a phone.
  viz.querySelector('.scAgeRead span').innerHTML=esc(reason).replace(/\d+ − \d+ = \d+(?: 年)?/g,'<em>$&</em>')
 }
 // The native range is the keyboard control for all three draggable tracks.
 function bindAgeTracks(viz,seek){
  let drag=null
  function move(e){
   if(!drag||drag.id!==e.pointerId)return
   if(drag.touch){
    const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y)
    if(dy>dx&&dy>5){drag=null;return}
    if(dx<5&&e.type!=='pointerup')return
    drag.touch=false
   }
   const bounds=drag.track.getBoundingClientRect()
   const x=(e.clientX-bounds.left)/bounds.width
   const a=Math.round(80*(drag.track.dataset.axis==='birth'?1-x:x))
   seek(Math.min(79,Math.max(0,a)))
  }
  viz.onpointerdown=e=>{
   const track=e.target.closest('[data-axis]')
   if(!track||drag||!e.isPrimary||e.button!==0)return
   drag={track,id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType==='touch'}
   viz.setPointerCapture(e.pointerId)
   // Let a vertical swipe scroll the page without changing the chosen age.
   if(!drag.touch)move(e)
  }
  viz.onpointermove=move
  viz.onpointerup=e=>{move(e);if(drag?.id===e.pointerId)drag=null}
  viz.onpointercancel=viz.onlostpointercapture=e=>{
   if(drag?.id===e.pointerId)drag=null
  }
 }
 function ageNote(){
  return heading('怎样算出已经工作了几年？','How many years of work have elapsed?')+
   para('模型中的寿命为 80 年。横轴的 80 是寿命终点，所以能选择的整岁是 0 到 79。固定观察日时，每换一个年龄，就是在看另一个出生年份的人。','Life lasts 80 years. The endpoint is 80, so the selectable ages are 0 to 79. At a fixed date, a different age selects a different birth cohort.')+
   para('从出生开始算，读 $E$ 年书，工作到 $R$ 岁。问一个 $a$ 岁的人已经工作了几年，先把计时终点定在今天和退休时点中较早的那个，再减去上学时间。还没毕业时，工龄记作零。','School lasts $E$ years from birth and work ends at age $R$. Count only up to the earlier of age $a$ and retirement. Subtract schooling, with a floor of zero for anyone still in school.')+
   math(D`W(a)=\max\{0,\min(a,R)-E\}.`)+
   para('例如 26 岁的旧制工人已经工作 $26-12=14$ 年。若 65 岁退休，一生的工作年数才是 $65-12=53$ 年。恰好毕业的人已进入劳动力队伍，工龄仍为零。','At 26, a worker under the old rule has worked $26-12=14$ years. Retiring at 65 gives a lifetime total of $65-12=53$. New graduates count as workers even with zero completed years of work.')+
   heading('把年龄条件翻译成出生日期','Convert age limits to birth dates')+
   para('令出生时点为 $\\tau$，今天为 $t$，年龄为 $a=t-\\tau$。先按同一学制 $E$ 计算。工作者已经毕业，又未到退出年龄 $R$。','With birth date $\\tau$ and today $t$, age is $a=t-\\tau$. Under a common school length $E$, workers have graduated but have yet to reach exit age $R$.')+
   math(D`E\le t-\tau<R,`,D`\begin{gathered}t-\tau\ge E\iff\tau\le t-E,\\t-\tau<R\iff\tau>t-R,\end{gathered}`,D`t-R<\tau\le t-E.`)+
   para('除以负数时不等号反向。越早出生的人在左边，所以积分从较早的 $t-R$ 到较晚的 $t-E$。原题取 $R=T$，提前退休时改用 $R<T$。','Dividing by a negative reverses the inequality. Earlier births are on the left. Integrate from $t-R$ to $t-E$. The textbook assumes $R=T$, with $R<T$ in the retirement extension.')+
   math('L(t)=\\int_{t-R}^{t-E}B(\\tau)\\,d\\tau=\\int_E^R B(t-a)\\,da.')+
   para('换元时 $d\\tau=-da$。出生年从早到晚，年龄从 $R$ 降到 $E$。把上下限对调，负号恰好消掉。','Under the change of variable $d\\tau=-da$, age falls from $R$ to $E$ as birth dates advance. Reversing the bounds cancels the minus sign.')
 }
 function counts(s){
  return '<div class="scStats">'+['old','young','S',...(s.R<80?['P']:[])].map(k=>'<div>'+key(k,label(k))+'<b>'+num(s[k])+'</b></div>').join('')+'</div>'
 }
 function current(s){
  return '<div class="scNow"><strong>'+stages()[s.stage]+'</strong><span>L = '+num(s.L)+'　L/N = '+(s.L/80).toFixed(2)+'%　G = '+s.G.toFixed(3)+'</span></div>'
 }
 function gapChart(w,s){
  const {u,R,old,young,stage}=s,start=10,end=w-10,x=a=>start+(end-start)*(80-a)/80
  const edge=stage<2?12:stage===2?u:16,cut=x(edge),reform=x(u),exit=x(R)
  let h=text(start,16,Z('出生日期 τ　早 → 晚','Birth date τ   Early → late'),'start',true)+text(end,16,Z('观察日 t','Today t'),'end')
  // Graduation and exit endpoints have separate label lanes from the cohort split.
  h+=bar(start,64,exit-start,36,'P')+bar(exit,64,(end-start)*old/8000,36,'old')+bar(cut-(end-start)*young/8000,64,(end-start)*young/8000,36,'young')+bar(cut,64,end-cut,36,'S')
  for(const [p,t] of [[exit,'t − '+R],[cut,stage<2?'t − 12':stage===2?'t₀':'t − 16']]){
   h+=line(p,58,p,108,colors.ink)+(R<80&&w<380&&p===exit?text(p-4,125,t,'start',true):tag(p,125,t,w,true))
  }
  h+=line(end,58,end,108)+text(end,125,'t','end',true)
  if(R<80)h+=line(start,62,start,108)+text(start,125,'t−80','start',true)
  if(u>=0&&u<=80){
   h+=line(reform,47,reform,100,colors.ink,true)+dot(reform,62,colors.ink)+tag(reform,41,Z('改革 t₀','Reform t₀'),w,true)
  }else h+=text(w/2,43,u<0?Z('尚未改革','Before reform'):Z('旧制人口全部退出','All old cohorts have left'),'middle',true)
  if(old>1800)h+=text(exit+(end-start)*old/16000,87,num(old),'middle',true)
  if(young>1800)h+=text(cut-(end-start)*young/16000,87,num(young),'middle',true)
  const caption=[
   Z('改革以前，每年有 100 人毕业，也有 100 人退出。','Before reform, 100 graduate and 100 leave each year.'),
   Z('毕业的还是改革前出生的人。每年 100 人进，100 人出，工人数保持不变。','Graduates were born before the reform. With 100 entries and 100 exits each year, headcount is unchanged.'),
   Z('最晚的旧制学生已毕业，最早的新制学生还在校。右端锁在改革日，左端每年向右移一年。','The last old cohort has graduated. The first new cohort is still in school. The right edge stays at the reform date while the left edge moves.'),
   Z('新制学生开始毕业。每年进来 100 人，退出 100 人。橙色缩短，绿色等量增加。','Each year 100 new graduates replace 100 departing workers. Green grows as orange shrinks.'),
   Z(R===65&&u<80?'旧制工人都已退休，但仍有旧制退休者计入总人口。':'所有在岗者都接受过 16 年教育。人口和劳动人数的比例已经稳定。',R===65&&u<80?'All old-rule workers have retired. Surviving old-rule retirees still count in the population.':'Every worker has completed 16 years of schooling. The worker share is stable.')
  ][stage]
  const missed=Math.min(4,Math.max(0,u-12))
  let gap='<div class="scGap"><span>'+Z('四年毕业空档','Four missing intakes')+'</span><b>'+Z('比改革前少 ','Shortfall ')+num(100*missed)+Z(' 人','')+'</b></div><div class="scYears">'
  for(let j=0;j<4;j++)gap+='<div><i style="width:'+Math.max(0,Math.min(missed-j,1))*100+'%"></i><span>'+(j+12)+' – '+(j+13)+'</span></div>'
  return current(s)+box(w,135,Z('左侧为较早出生的队列，工作区间从退出边界到毕业边界','Birth cohorts with the workforce bounded by exit and graduation'),h)+counts(s)+gap+'</div><p class="scExplain">'+caption+'</p>'
 }
 function timingNote(s){
  const {stage,R}=s
  const bound=stage<2?'t-E_0':stage===2?'t_0':'t-E_1'
  const timing=['u<0','0\\le u<E_0','E_0\\le u<E_1','E_1\\le u<R','u\\ge R'][stage]
  const l=R===80?'T':'R',edge='t-'+l
  const first=stage===2?'0':'B('+bound+')'
  return heading('这一刻，谁在工作？','Who is working at this date?')+
   para(D`用 $u=t-t_0$ 计改革后的年数。$E_0=12$，$E_1=16$。`+(R===80?'原题一直工作到寿命终点 $T=80$。':'扩展情形在 $R=65$ 岁退休，寿命仍为 $T=80$。'),
   D`Let $u=t-t_0$ count years since reform, with $E_0=12$ and $E_1=16$. `+(R===80?'In the original case work ends at death, $T=80$.':'In the extension work ends at $R=65$ but life lasts to $T=80$.'))+
   math(timing+',\\qquad L(t)=\\int_{'+edge+'}^{'+bound+'} B(\\tau)\\,d\\tau.',
     '\\dot L='+first+'-B('+edge+')'+(stage===2?'<0': '=nL')+',\\qquad \\dot G'+(stage===3?'>0':'=0')+'.')+
   para('分段点显示刚进入的新阶段，导数取右侧。图中 $n=0$。公式也适用于 $B(\\tau)=B_0e^{n\\tau}$，其中 $B(\\tau)$ 是每年出生人数，$G$ 是在岗工人的平均技能。','At a breakpoint the new phase and right derivative are shown. The figure uses $n=0$. The formulas allow $B(\\tau)=B_0e^{n\\tau}$, where $B$ counts births per year and $G$ is average worker quality.')+
   fold('看懂第 12 到 16 年的两个边界','Why the graduation boundary stops for four years',
    para(D`旧制要同时满足 $\tau<t_0$ 和 $\tau\le t-E_0$。新制要同时满足 $\tau\ge t_0$ 和 $\tau\le t-E_1$。空档内有`,D`Old-rule workers need $\tau<t_0$ and $\tau\le t-E_0$. New-rule workers need $\tau\ge t_0$ and $\tau\le t-E_1$. Inside the gap,`)+
    math('t-E_1<t_0<t-E_0.')+
    para('新制两个条件无法同时满足。旧制的有效上限固定在 $t_0$。令 $D$ 表示退出年龄，原题为 $T$，退休扩展为 $R$。积分上下限求导得到','No new cohort can meet both conditions. The effective upper limit for old cohorts is fixed at $t_0$. Write $D$ for the exit age, $T$ in the original and $R$ in the extension. Differentiate both bounds.')+
    math(D`\frac{d}{dt}\int_{a(t)}^{b(t)}B(\tau)d\tau=B(b)b'-B(a)a',`,D`\dot L=B(t_0)\cdot0-B(t-D)\cdot1=-B(t-D).`)+
    para('第 14 年若没有提前退休，$L=100(80-14)=6600$。第 16 年降至 6400，之后新工人接上。即便人口增长，空档内工人仍在减少。','Without early retirement there are $100(80-14)=6600$ workers at year 14 and 6400 at year 16. Then graduates enter again. Even population growth cannot prevent workforce decline in the gap.'))+
   fold('两端一起移动时，为什么增长率等于 n？','Why does the workforce grow at n when both edges move?',
     para('在空档外，令 $E$ 是当前毕业边界对应的学制，$D$ 是退出年龄。上下限都以速度 1 移动。','Outside the gap, let $E$ denote schooling at the graduation margin and $D$ the exit age. Both bounds move at unit speed.')+
     math(D`\dot L=B(t-E)-B(t-D)=\int_{t-D}^{t-E}B'(\tau)d\tau,`,D`\begin{gathered}B'(\tau)=nB(\tau)\\\dot L=n\int_{t-D}^{t-E}B(\tau)d\tau=nL.\end{gathered}`))
 }
 function paths(w,s){
  const {u,R,L,G,H,old,young}=s,minL=100*(R-16),x=v=>47+(w-60)*(v+4)/92
  let b=''
  for(const [row,name,k,lo,hi,c] of [[0,Z('工人数 L','Workers L'),'L',minL,minL+400,'#ad5a21'],[1,Z('平均技能 G','Mean skills G'),'G',1,1.2,'#007458']]){
   const top=34+row*116,y=v=>top+64*(hi-v)/(hi-lo)
   b+=text(2,top-15,name,'start',true,c)+text(w-6,top-15,k==='L'?num(L):G.toFixed(3),'end',true,c)
   for(const n of [hi,lo]){
    b+=text(39,y(n)+4,k==='L'?num(n):n.toFixed(1),'end')+line(x(-4),y(n),x(88),y(n),colors.grid)
   }
   for(const v of [0,12,16,R])b+=line(x(v),top-4,x(v),top+68,colors.grid,true)
   const path=[-4,12,16,R,88].map(v=>x(v)+','+y(schoolStats(v,R)[k])).join(' ')
   b+='<polyline points="'+path+'" stroke="'+c+'" stroke-width="2.6" fill="none" stroke-linejoin="round"/>'
   b+=line(x(u),top-5,x(u),top+66,colors.ink)+dot(x(u),y(s[k]),c,5)
  }
  for(const t of [0,12,16,40,R,88])b+=text(x(t),t===16?252:235,t)
  b+=text(4,252,Z('年','Yr'),'start')
  const wage=young*1.2
  let bottom='<div class="scStack">'
  for(const [name,z,tot] of [['L',young,L],['H',wage,H]]){
   bottom+='<div><b>'+name+'</b><div><i style="width:'+old/80+'%;background:'+colors.old+'"></i><i style="width:'+z/80+'%;background:'+colors.young+'"></i></div><strong>'+num(tot)+'</strong></div>'
  }
  bottom+='</div>'
  return box(w,259,Z('工人数先降后平，平均技能在新制工人开始毕业后上升','Workforce falls first. Mean skills rise only after the new rule begins to produce graduates.'),b)+
    '<div class="scLegend">'+key('old',label('old')+' '+num(old))+key('young',label('young')+' '+num(young))+'</div>'+bottom+
    '<p class="scExplain">'+Z('劳动服务 H = ','Services H = ')+num(old)+' × 1 + '+num(young)+' × 1.2 = '+num(H)+'<br>'+Z('平均技能','Average quality')+' G = '+num(H)+' ÷ '+num(L)+' = '+G.toFixed(3)+'</p>'
 }
 function skillsNote(s){
  const {R}=s
  return heading('人数相同，为什么劳动服务更多？','Why can the same headcount supply more services?')+
   para('本例中每年出生 100 人。令 $D$ 为退出年龄，$u=t-t_0$。新旧交替时，旧制工人的出生区间长 $D-u$，新制工人的出生区间长 $u-16$。','There are 100 births each year. Let $D$ be the exit age and $u=t-t_0$. During replacement the birth intervals for old and new workers have lengths $D-u$ and $u-16$.')+
   math(D`L_{\rm old}=100(D-u),\quad L_{\rm new}=100(u-16),`,D`L=100(D-16),\quad p=\frac{L_{\rm new}}L=\frac{u-16}{D-16},`,D`G=\frac{H}{L}=\frac{L_{\rm old}+1.2L_{\rm new}}L=1+0.2p.`)+
   para(R===80?'第 40 年，4000 名旧制工人和 2400 名新制工人共提供 6880 单位服务。$G=6880/6400=1.075$。第 80 年达到 1.2。':'改为 65 岁退休，第 40 年只剩 2500 名旧制工人。新制仍有 2400 人，$G=5380/4900\\simeq1.098$，第 65 年就达到 1.2。',
   R===80?'In year 40, 4000 old and 2400 new workers supply 6880 units. $G=6880/6400=1.075$. It reaches 1.2 in year 80.':'With retirement at 65, year 40 has 2500 old and 2400 new workers. $G=5380/4900\\simeq1.098$ and reaches 1.2 by year 65.')+
   para('应当先按人加总技能，再除以工人数。若技能函数非线性，把平均教育年数代入技能函数通常得不到这个平均数。','Sum individual skills before dividing by headcount. With nonlinear skill production, skills at average schooling generally differ from average skills.')+
   fold('人口增长时，怎样证明平均技能仍然上升？','Prove that average skills rise even with population growth',
    para('交替期内，分界点 $t_0$ 固定。分别对两段积分求导。','During replacement the reform date is fixed. Differentiate each interval separately.')+
    math(D`L_o=\int_{t-D}^{t_0}B(\tau)d\tau,\quad L_y=\int_{t_0}^{t-E_1}B(\tau)d\tau,`,D`\dot L_o=-B(t-D)<0,\quad\dot L_y=B(t-E_1)>0,`,D`\begin{aligned}\dot p&=\frac{\dot L_y(L_o+L_y)-L_y(\dot L_o+\dot L_y)}{(L_o+L_y)^2}\\&=\frac{\dot L_y L_o-L_y\dot L_o}{L^2}>0,\end{aligned}`,D`\begin{gathered}G=G_0+p(G_1-G_0)\\\dot G=\dot p(G_1-G_0)>0.\end{gathered}`))+
   fold('工人更替完成后，资本还要调整吗？','Can capital keep adjusting after replacement?',
    para('令 $k=K/(ALG)$，资本按 $\\dot K=sY-\\delta K$ 积累。对定义取对数再求时间导数，代入 $Y/(ALG)=f(k)$。','Let $k=K/(ALG)$ and $\\dot K=sY-\\delta K$. Differentiate the log definition and use $Y/(ALG)=f(k)$.')+
    math(D`\frac{\dot k}{k}=\frac{\dot K}{K}-g-\frac{\dot L}L-\frac{\dot G}G,`,D`\dot k=sf(k)-\left(\delta+g+\frac{\dot L}L+\frac{\dot G}G\right)k.`)+
    para('工人全部换成新制后，$\\dot G=0$ 且 $\\dot L/L=n$。此时运动方程恢复常规形式，但继承下来的 $k$ 仍可能偏离稳态。','Once replacement ends, $\\dot G=0$ and $\\dot L/L=n$. The growth equation regains its usual form, but inherited capital intensity can still be away from its steady state.'))
 }
 function compare(w){
  const c=state.choice,configs=[[16,65,80],[16+(c==='E'),65+(c==='R'),80+(c==='T')]],x=a=>10+(w-22)*a/81
  const names=[Z('上学','Study'),Z('工作','Work'),Z('退休','Retired')]
  let b=''
  for(const [i,[E,R,T]] of configs.entries()){
   const y=43+109*i
   b+=text(10,y-24,i?Z('改变后','After'):Z('原设定','Before'),'start',true)+text(w-6,y-24,'L/N = '+(R-E)+'/'+T+' = '+(100*(R-E)/T).toFixed(2)+'%','end',true)
   for(const [j,[key,l,r]] of [['S',0,E],['young',E,R],['P',R,T]].entries()){
    b+=bar(x(l),y,x(r)-x(l),34,key)+text((x(l)+x(r))/2,y+22,(w>545?names[j]+' ':'')+(r-l)+Z('年','y'),'middle',true)
   }
   for(const a of [0,E,R,T])b+=line(x(a),y-5,x(a),y+37)+text(x(a),y+55,a)
  }
  const point={E:16,R:65,T:80}[c],color='#a83b24'
  b+=dot(x(point),80,color)+dot(x(point+1),147,color)
  const [E,R,T]=configs[1]
  const why={
   E:Z('多读一年，工作少一年，退休年数不变。','One more year of school displaces a year of work. Retirement length stays fixed.'),
   R:Z('晚退一年，工作多一年，退休少一年。','Later retirement adds a working year and removes a retired year.'),
   T:Z('寿命延长一年，退休时间多一年。工作人数不变，分母多了 100 人。','An extra year of life adds one year of retirement. Workers stay fixed and the population grows by 100.')
  }[c]
  return '<div class="scLegend">'+['S','young','P'].map((k,i)=>key(k,names[i])).join('')+'</div>'+
   box(w,218,Z('比较一个人的上学、工作和退休年数','Years spent in school, at work and retired'),b)+
   '<div class="scStats">'+[[Z('学生','Students'),'S',E],[Z('工人','Workers'),'young',R-E],[Z('退休者','Retirees'),'P',T-R]].map(([name,k,n])=>'<div>'+key(k,name)+'<b>'+num(n*100)+'</b></div>').join('')+'</div>'+
   '<p class="scExplain">'+why+'<br>'+Z('每年出生 100 人，总人口','100 births per year. Population')+' N = '+num(100*E)+' + '+num(100*(R-E))+' + '+num(100*(T-R))+' = '+num(100*T)+'</p>'
 }
 function density(w){
  // B(t) is normalized to 1, so the total area measures population in current cohorts.
  const n=state.n/100,x=a=>9+(w-20)*a/80,y=a=>128-86*Math.exp(-n*a)
  const size=(l,r)=>n===0?r-l:Math.exp(-n*l)*(-Math.expm1(-n*(r-l)))/n
  const total=size(0,80),share=(l,r)=>(100*size(l,r)/total).toFixed(2)+'%'
  let body=text(8,17,Z('同龄人数与当年出生人数之比','Cohort size / current births'),'start',true)
  const parts=[[0,16,'S',Z('学生','Students')],[16,65,'young',Z('工人','Workers')],[65,80,'P',Z('退休者','Retirees')]]
  for(const [l,r,k] of parts){
   const points=Array.from({length:r-l+1},(_,i)=>x(l+i)+','+y(l+i)).join(' ')
   body+='<polygon points="'+x(l)+',128 '+points+' '+x(r)+',128" fill="'+colors[k]+'"/><polyline points="'+points+'" stroke="'+colors.ink+'" stroke-width="1.5" fill="none"/>'
   body+=line(x(l),y(l),x(l),128,'#486278')
  }
  body+=line(x(80),y(80),x(80),128)+line(x(0),128,x(80),128)
  for(const a of [0,16,65,80])body+=text(x(a),146,a)
  body+=text(x(40),146,Z('年龄','Age'))
  const ratio=parts.map(([l,r,k,name])=>key(k,name+' '+share(l,r))).join('')
  return box(w,155,Z('三个年龄段的人口面积，蓝色学生、绿色工人、紫色退休者','Age density with shaded areas for students, workers and retirees'),body)+'<div class="scLegend">'+ratio+'</div>'+
   '<p>'+Z('这里固定 E = 16、R = 65、T = 80。绿色面积除以全部面积，得到工人占比 ','Here E = 16, R = 65 and T = 80. The green area divided by total area is the worker share ')+share(16,65)+Z('。把增长率拖到 0，各年龄人数相同，面积比就等于长度比。','. At zero growth each age has the same population and area ratios become length ratios.')+'</p>'
 }
 function retirementNote(){
  return heading('退休后仍然计入总人口','Retired people still count in total population')+
   para('上图比较统一学制下的三个假设情形，$n=0$。第 4.1、4.2 题工作到寿命终点。这里沿用视频的扩展，另设退休年龄 $R<T$。','The diagram compares stationary populations under a common schooling rule with $n=0$. Problems 4.1 and 4.2 assume work until death. Here, as in the video, retirement occurs at $R<T$.')+
   math(D`\begin{aligned}S(t)&=\int_{t-E}^{t} B(\tau)d\tau,\\L(t)&=\int_{t-R}^{t-E} B(\tau)d\tau,\\P(t)&=\int_{t-T}^{t-R}B(\tau)d\tau.\end{aligned}`,D`N=S+L+P,\quad\frac{Y}{N}=\frac{Y}{L}\frac{L}{N}.`)+
   para('每年出生 100 人、寿命 80 年时，原设定中 $N=8000$。65 岁退休后有 15 年仍在世，所以工人占比为 $49/80=61.25\\%$。若写成 $49/65$，就漏了 1500 名退休者。','With 100 births per year and life lasting 80 years, initial $N=8000$. The 15 retired cohorts still live, so workers account for $49/80=61.25\\%$. A ratio of $49/65$ would omit 1500 retirees.')+
   fold('若出生人数按 n 增长，为什么不能只比较年数？','What if births grow at rate n?',
    '<div class="scDensity"><label>'+Z('出生增长率 n','Birth growth n')+'<input id="scBirth" type="range" min="0" max="3" step="0.1" value="'+state.n+'"><output for="scBirth" id="scRate"></output></label><div id="scArea"></div></div>'+
    para('年龄为 $a$ 的队列有 $B(t-a)=B(t)e^{-na}$ 人。工作段与全部人口分别积分，约去 $B(t)$。','Births at age $a$ have density $B(t-a)=B(t)e^{-na}$. Integrate over working ages and all ages, then cancel $B(t)$.')+
    math(D`\frac{L}{N}=\frac{\int_E^R e^{-na}\,da}{\int_0^T e^{-na}\,da},`,D`\begin{aligned}n\ne0:\quad\frac{L}{N}&=\frac{(e^{-nE}-e^{-nR})/n}{(1-e^{-nT})/n}\\&=\frac{e^{-nE}-e^{-nR}}{1-e^{-nT}}.\end{aligned}`,D`n=0:\quad\frac{L}{N}=\frac{\int_E^R 1\,da}{\int_0^T1\,da}=\frac{R-E}{T}.`))+
   heading('哪一种变化会改变最优教育年数？','What changes optimal schooling?')+
   para('先看 4.1 的每人产出目标。固定 $R$、$T$，令 $G(E)=e^{\\phi E}$ 且 $n=0$。去掉与 $E$ 无关的正因子，取对数后求导。','Start with the output-per-person criterion in 4.1. Hold $R,T$ fixed, take $G(E)=e^{\\phi E}$ and $n=0$, drop positive constants and differentiate the log.')+
   math(D`\begin{gathered}F(E)=e^{\phi E}\frac{R-E}{T},\\\ln F=\phi E+\ln(R-E)-\ln T,\end{gathered}`,D`\begin{gathered}\frac{d\ln F}{dE}=\phi-\frac1{R-E},\\\frac{d^2\ln F}{dE^2}=-\frac1{(R-E)^2}<0,\end{gathered}`,D`R-E=1/\phi\implies E^*=\max\{0,R-1/\phi\}.`)+
   para('按视频取 $\\phi=1/49$，原最优学制为 $65-49=16$ 年。晚退一年使最优学制变成 17 年。只把寿命延长到 81 岁时，工作终点不动，最优学制仍是 16 年。图上的“多读一年”只改变实际学制。','With $\\phi=1/49$ the optimum is $65-49=16$. Retiring one year later raises it to 17. Living to 81 with an unchanged exit age leaves it at 16. “School +1” changes actual schooling alone.')+
   fold('连接 4.2　工资现值的积分上限如何改？','Problem 4.2 · Adjust the upper bound for wage income',
    para('若退休后没有工资，工资积分上限是 $R$。将工资增长和贴现合并成 $d=r-g$。由乘积法则和变下限求导，得','If wages stop at retirement, use $R$ as the upper bound. Define $d=r-g$. Differentiate the product and the moving lower bound.')+
    math(D`V(E)=b e^{\phi E}\int_E^R e^{-dt}\,dt,`,D`V'(E)=b e^{\phi E}\!\left(\phi\int_E^R e^{-dt}\,dt-e^{-dE}\right).`)+
    para('内点令导数为零，除以 $be^{\\phi E}e^{-dE}$，再令 $v=t-E$。第一项是以后工作期的增益，第二项是推迟工作损失的工资。','Set the derivative to zero for an interior choice, divide by $be^{\\phi E}e^{-dE}$ and set $v=t-E$. Higher later wages must cover the earnings lost by delaying entry.')+
    math(D`\phi\int_0^{R-E}e^{-dv}\,dv=1.`)+
    para('当 $r=g$ 时，积分等于 $R-E$。当 $R=T$ 时，上式恢复 4.2 的条件。','If $r=g$, the integral equals $R-E$. With $R=T$ the equation becomes the condition in 4.2.'))
 }
 function bind(id){
  const root=$('#scPanel'),viz=$('#scViz'),read=$('#scRead'),slider=$('#scSlider'),age=id==='school-age',compareOnly=id==='school-retire'
  const live=id==='school'||id==='school-skill',play=$('.scPlay')
  let frame=0,last=0,running=false,signature='',lastDraw=0,dwell=0
  function renderPlot(){
   const w=age?0:Math.max(255,Math.round(viz.getBoundingClientRect().width)),s=live?schoolStats(Math.round(state.year*10)/10,state.R):null
   if(slider){
    const value=age?state.age:s.u
    slider.value=value
    $('#scValue').textContent=age?value+Z(' 岁',' y'):(value<0?'−':'')+Math.abs(value).toFixed(1)+Z(' 年',' y')
    if(!age)slider.setAttribute('aria-valuetext',$('#scValue').textContent)
   }
   if(live){
    for(const el of root.querySelectorAll('[data-sc=to]'))el.setAttribute('aria-pressed',Number(el.dataset.value)===s.u)
    play.textContent=running?Z('暂停','Pause'):state.year>=88?Z('重播','Replay'):state.year===14&&root.dataset.touched!=='1'?Z('看全程','Replay'):Z('播放','Play')
   }
   const newSig=id+state.R+(id==='school'?'-'+s.stage:'')
   if(age){
    if(signature!==newSig)viz.innerHTML=ageChart()
    updateAge(viz)
    for(const el of root.querySelectorAll('button[data-sc=age]'))el.setAttribute('aria-pressed',Number(el.dataset.value)===state.age)
    play.textContent=running?Z('暂停','Pause'):state.age===79?Z('重播','Replay'):Z('播放','Play')
    play.dataset.running=String(running)
    viz.classList.toggle('scPlaying',running)
    slider.setAttribute('aria-valuetext',$('#scValue').textContent+' · '+viz.querySelector('.scAgeRead span').textContent)
   }else viz.innerHTML=compareOnly?compare(w):id==='school'?gapChart(w,s):paths(w,s)
   if(signature!==newSig){
    const open=[...read.querySelectorAll('details')].map(d=>d.open)
    read.innerHTML=age?ageNote():compareOnly?retirementNote():id==='school'?timingNote(s):skillsNote(s)
    read.querySelectorAll('details').forEach((d,i)=>d.open=!!open[i])
    if(compareOnly)$('#scBirth').oninput=()=>{state.n=Number($('#scBirth').value);drawDensity(Math.round(viz.clientWidth))}
    signature=newSig
    fit(read)
   }
   if(compareOnly)drawDensity(w)
  }
  function drawDensity(w){
   $('#scRate').textContent=state.n.toFixed(1)+'%'
   $('#scArea').innerHTML=density(w)
  }
  function pause(){cancelAnimationFrame(frame);running=false;last=0}
  function tick(stamp){
   if(!running)return
   if(!last)last=stamp
   if(age){
    if(stamp-last>=dwell){
     state.age++
     dwell=[12,14,16,26,state.R].includes(state.age)?1350:[13,15].includes(state.age)?700:240
     last=stamp
     if(state.age===79)pause()
     renderPlot()
    }
   }else if(stamp-lastDraw>37){
    const u=state.year,pace=u>=11&&u<17?1:u<11?3:5
    const next=u+Math.min(.12,(stamp-last)/1000)*pace
    const mark=[0,12,16,40,state.R,80,88].find(t=>u<t&&t<=next)
    state.year=mark??Math.min(next,88);last=lastDraw=stamp
    if(state.year>=88)pause()
    renderPlot()
   }
   if(running)frame=requestAnimationFrame(tick)
  }
  if(live)$('#scMarks').innerHTML=marks()
  function seek(value){
   root.dataset.touched='1'
   pause()
   state[slider.dataset.sc]=value
   renderPlot()
  }
  if(slider)slider.oninput=()=>seek(Number(slider.value))
  if(age){
   bindAgeTracks(viz,v=>{if(running||state.age!==v)seek(v)})
   slider.onpointerdown=()=>{if(running){pause();renderPlot()}}
  }
  root.addEventListener('click',e=>{
   const b=e.target.closest('button[data-sc]');if(!b)return
   const {sc,value}=b.dataset
   if(sc==='play'&&!running){
    if(age){
     dwell=220
     if(state.age===79)state.age=0
    }else if(state.year>=88||state.year===14&&last===0&&root.dataset.touched!=='1')state.year=-4
    running=true;last=0;frame=requestAnimationFrame(tick)
   }else{
    pause()
    if(sc==='R'||sc==='choice'){
     state[sc]=sc==='R'?Number(value):value
     root.querySelectorAll('[data-sc="'+sc+'"]').forEach(k=>k.setAttribute('aria-pressed',k===b))
     if(live)$('#scMarks').innerHTML=marks()
    }
    if(sc==='to')state.year=Number(value)
    if(sc==='age')state.age=Number(value)
   }
   root.dataset.touched='1'
   renderPlot()
  })
  function visibility(){if(document.hidden&&running){pause();renderPlot()}}
  const resize=()=>renderPlot()
  window.addEventListener('resize',resize)
  document.addEventListener('visibilitychange',visibility)
  schoolDispose=()=>{pause();if(live)state.year=Math.round(state.year*10)/10;window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility)}
  renderPlot()
 }
 return {page,bind}
})()
function schoolPage(id){return schoolUI.page(id)}
function bindSchool(id){schoolUI.bind(id)}
