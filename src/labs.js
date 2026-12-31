// The diagrams use the same numerical paths for the marker, captions and readouts.
const studios=[
 ['lab','研发增长率','R&D dynamics','两个增长率同时上升，切线斜率会怎样变？','If both rates rise, what happens to the slope?','3.3 3.4 3.5 3.6 3.7'],
 ['solowLab','索洛与黄金律','Solow','储蓄上升，何时补回最初的消费损失？','When does saving pay back the initial consumption loss?','1.3 1.5 1.6 1.8 1.12 1.13'],
 ['ramseyLab','资本税与预告','Ramsey tax','资本和消费在哪一天触底？','When do capital and consumption bottom out?','2.8 2.10 2.11 2.12 2.13'],
 ['olgLab','世代交叠','Diamond OLG','为什么资本份额提高后，映射可能交叉？','Why can a higher capital share make the maps cross?','2.14 2.15 2.16 2.17 2.20'],
 ['skillsLab','双资本积累','Two capitals','只有物质投资率发生变化，人力资本如何响应？','How do skills respond to higher physical investment?','4.5 4.6 4.8 4.9'],
 ['rbcLab','冲击响应','RBC responses','创新的持久性如何影响消费反应？','How does persistence change the consumption response?','5.3 5.8 5.9 5.14 5.15'],
 ['bellmanLab','Bellman 方程','Bellman','固定储蓄、劳动中的一项，另一项如何选？','Fix saving or labor. How should the other be chosen?','bellman verify B1 5.11 5.12 5.13'],
 ['govLab','政府购买','Public spending','同一笔政府购买，为什么资本有时先升、有时先降？','Why can capital initially rise or fall under the same spending increase?','2.8 2.10 2.11 2.12 2.13']
]
const defaults=[
 {preset:0,seed:0,field:1,overlay:1,compare:1,zoom:0,speed:0,axis:0,a:.15,k:4},
 {saving:18,share:33.33333333333333,wear:6},
 {policy:2},{alpha:45,rho:10,pop:3,start:20},{invest:16,edu:10,sa:28,sb:32},
 {phi:60,shock:0,rate:25},{elastic:33,discount:95,leisure:2,save:50,labor:50},{fiscal:4,bench:1}
]
let sheets=defaults.map(x=>({...x})),model=0,D=sheets[0],record,playFrame=0,playing=false
const modelName=s=>s[1+S.lang]
const interactiveFor=id=>studios.find(k=>k[5].split(' ').includes(id))
const expLink=id=>{const v=interactiveFor(id);return v?jump(v[0],icon('lab')+Z('互动图 · ','Explore · ')+modelName(v),'chip'):''}
const rdNames=()=>[
 Z('常报酬 · 宽带','Constant · wide'),Z('递增 · 宽带','Increasing · wide'),Z('递减 · 收敛','Decreasing'),Z('人口不增长','Zero population growth'),
 Z('斜率两次转向 · 递增','Two turns · increasing'),Z('斜率两次转向 · 常报酬','Two turns · constant'),
 '0 < γ < 1 − α','γ = 1 − α','γ > 1 − α','γ = 0']
const seedsOf=i=>{
 const [,,,,,M,a,k]=regimes[i]
 return i<=1?[[.15,4],[5,.1],[.15,.02],[.15,.8],[.15,1.8]]:i===3?[[1,4],[4,1],[2,2]]:i===2?[[5,.3],[.4,4],[1,1.5]]:[[a,k],[.4,.4],[.2,.03],[.001,.1]]
}
function panels(){
 return '<nav class="models">'+studios.map(t=>jump(t[0],modelName(t),cur===t[0]?'selected':'')).join('')+'</nav>'
}
function studio(){
 model=studios.findIndex(s=>s[0]===cur)
 D=sheets[model]
 const s=studios[model]
 return '<div class="crumb">'+Z('互动图解','Interactive figures')+'　/　'+nn(model+1)+'</div>'+panels()+'<h1 class="labTitle">'+s[3+S.lang]+'</h1><section id="instrument">'+controlDesk()+'</section><div class="line">'+jump('atlas',Z('全部图解','All diagrams'),'btn')+group(s[5],'linkrack')+'</div>'
}
const swatch=(col,text,dash=false)=>'<span class="swatch"><i style="border-top:3px '+(dash?'dashed':'solid')+' '+col+'"></i><span>'+mathText(text)+'</span></span>'
const legend=(...parts)=>'<div class="legend">'+parts.join('')+'</div>'
const noteBox=(s)=>'<div class="explain">'+s+'</div>'
const labChart=(title,A,g,legendText='',attrs='')=>'<div class="chart"><h3>'+mathText(title)+'</h3><div '+attrs+'>'+svg(A.g+g,title,A.w,A.h)+'</div>'+legendText+'</div>'
const formatD=v=>num(v,3)
const facts=(items)=>'<div class="facts">'+items.map(([s,v])=>'<div><small>'+mathText(s)+'</small><b>'+v+'</b></div>').join('')+'</div>'
const ctl=(op,word,val='',on=false)=>'<button type="button" data-lab="'+op+'" data-v="'+val+'" class="'+(on?'chosen':'')+'">'+word+'</button>'
function buttons(key,items){
 return '<div class="sets">'+items.map((t,i)=>ctl(key,t,i,i===D[key])).join('')+'</div>'
}
const adjust=(key,word,min,max,step=1,unit='')=>'<label class="slider"><span><b>'+mathText(word)+'</b><output data-unit="'+unit+'" data-val="'+key+'">'+num(D[key],3)+unit+'</output></span><input type="range" data-tune="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+D[key]+'"></label>'
const ticks=(key,s)=>'<label class="choice"><input type="checkbox" data-tune="'+key+'" '+(D[key]?'checked':'')+'>'+s+'</label>'
function parameters(){
 switch(model){
 case 0:{
  const f=rdField(regimes[D.preset])
  return '<div class="labrow"><select aria-label="'+Z('参数情形','Parameter case')+'" data-tune="preset">'+rdNames().map((t,j)=>'<option value="'+j+'" '+(j===D.preset?'selected':'')+'>'+t+'</option>').join('')+'</select><span class="spec">'+f.spec+'</span></div>'+
  buttons('seed',D.preset<=1?[Z('上方','Above'),Z('下方','Below'),Z('带内 A','Inside A'),Z('带内 B','Inside B'),Z('带内 C','Inside C')]:seedsOf(D.preset).map(([a,k])=>'('+a+', '+k+')'))+
  '<div class="sliders">'+adjust('a','g_A(0)',.001,f.M-.001,.001)+adjust('k','g_K(0)',.001,f.M-.001,.001)+'</div>'+
  '<div class="checks">'+ticks('field',Z('方向场','Field'))+ticks('compare',Z('多轨迹','Compare'))+ticks('overlay',Z('切线与渐近线','Tangent & limit'))+ticks('speed',Z('等速线','Equal speeds'))+ticks('zoom',Z('局部放大','Zoom'))+'</div>'
 }
 case 1:return '<div class="sliders">'+adjust('saving',Z('新储蓄率 s','New saving s'),5,75,1,'%')+adjust('share',Z('资本份额 α','Share α'),20,50,.001,'%')+adjust('wear','n + g + δ',3,12,1,'%')+'</div>'
 case 2:return buttons('policy',[Z('预告永久税','Announced, permanent'),Z('即期临时税','Immediate, temporary'),Z('预告临时税','Announced, temporary')])
 case 3:return '<div class="sliders">'+adjust('alpha','α',18,65,1,'%')+adjust('rho','ρ',0,40,1,'%')+adjust('pop','n',0,20,1,'%')+adjust('start','k₀',1,780,1,' / 100')+'</div>'
 case 4:return '<div class="sliders">'+adjust('invest','sₖ',5,22,1,'%')+adjust('edu','sₕ',5,22,1,'%')+adjust('sa','α',14,37,1,'%')+adjust('sb','β',14,37,1,'%')+'</div>'
 case 5:return buttons('shock',[Z('技术创新','Technology'),Z('偏好创新','Preferences')])+'<div class="sliders">'+(D.shock?'':adjust('phi','φ',-85,95,1,' / 100'))+adjust('rate','A = ρ',5,45,1,'%')+'</div>'
 case 7:return buttons('fiscal',[Z('即期永久','Permanent now'),Z('即期 4 期','Four periods'),Z('即期 15 期','Fifteen periods'),Z('预告永久','Permanent at 6'),Z('预告临时','Temporary at 6'),Z('临时削减','Temporary cut')])+(D.fiscal===5?'':ticks('bench',Z('叠加对照方案','Show comparison')))
 case 6:return '<div class="sliders">'+adjust('elastic','α',15,60,1,'%')+adjust('discount','exp(−ρ)',75,99,1,'%')+adjust('leisure','b',.5,5,.1)+adjust('save',Z('试选储蓄率 s','Trial saving s'),1,99,.001,'%')+adjust('labor',Z('试选工时 ℓ','Trial labor ℓ'),1,99,.001,'%')+'</div><div class="sets">'+ctl('best',Z('代入最优策略','Use optimal policy'))+ctl('low',Z('低储蓄试算','Low saving'))+ctl('high',Z('高工时试算','High labor'))+'</div>'
 }
}
function controlDesk(){
 return '<div class="labHead"><b>'+modelName(studios[model])+'</b>'+ctl('reset',Z('重置','Reset'))+'</div><div class="controls">'+parameters()+'</div><div id="labLead"></div><div id="transport"></div><div id="livePlots"></div><div id="labFoot"></div>'
}
const rdCases=()=>[Z('常报酬','Constant returns'),Z('递增报酬','Increasing returns'),Z('递减报酬','Decreasing returns'),Z('固定人口','Fixed population')]
function prepareRD(){
 const f=rdField(regimes[D.preset]),q=rdSolve(f,[D.a,D.k])
 const {pts,events}=q
 const A=plane([0,f.M],[0,f.M],'g_A','g_K',{w:404,h:392,square:true,xt:f.M===6?6:5,yt:f.M===6?6:5})
 const {a,b,c,d,x,y}=A,M=f.M
 let layer=''
 if(f.n){
  const band=[]
  for(let i=0;i<=120;i++){
   const t=M*i/120
   if(f.upper(t)>f.lower(t)&&f.lower(t)<M)band.push([x(t),y(Math.min(M,f.upper(t))),y(Math.max(0,f.lower(t)))])
  }
  layer='<polygon fill="#e0f5ee" opacity=".8" points="'+band.map(r=>r[0]+','+r[1]).concat(band.slice().reverse().map(r=>r[0]+','+r[2])).join(' ')+'"/>'
 }
 if(D.field)for(let i=1;i<=13;i++)for(let j=1;j<=13;j++){
  const xx=i*M/14,yy=j*M/14,[u,v]=f.flow(xx,yy),r=Math.hypot(u,v)
  if(r>1e-8)layer+=arrow(x(xx)-u*6/r,y(yy)+v*6/r,u*12/r,-v*12/r,'#a2b2c9')
 }
 layer+=A.fn(f.upper,cobalt,0,M,'',2.3)+A.fn(f.lower,teal,0,M,'7 4',2.3)
 if(D.speed){
  for(const s of [-1,1])layer+=A.fn(t=>{
   const h=1-f.alpha,u=h*(t+f.n)-f.beta*t,v=u*u-4*h*t*(f.gamma*f.n-(1-f.theta)*t)
   return v>=0?(u+s*Math.sqrt(v))/(2*h):NaN
  },rose,0,M,'2 3',2)
 }
 if(f.cap)layer+=A.pin(f.cap,f.upper(f.cap),rose,5)
 if(D.overlay&&f.cap==null&&f.n>0)layer+=A.fn(t=>f.slope*t+f.offset,gray,0,M,'3 4',1.8)
 const compare=[]
 if(D.compare)for(const seed of seedsOf(D.preset)){
  if(seed[0]===D.a&&seed[1]===D.k)continue
  const tr=rdSolve(f,seed).pts.map(p=>[p.a,p.k])
  compare.push(tr)
  layer+=A.trace(tr,'#927ab7',1.55)+A.pin(...seed,inkPurple,2.5)
 }
 const thin=(rows,pick)=>{
  const stride=Math.max(1,Math.floor(rows.length/650))
  return rows.filter((r,i)=>!(i%stride)||i===rows.length-1||pick&&pick(i))
 }
 const eventSet=new Set(events.map(e=>e[1]))
 const compact=thin(pts,i=>eventSet.has(i)||eventSet.has(i-1)||eventSet.has(i+1))
 const coords=compact.map(p=>[p.a,p.k])
 layer+=A.trace(coords,'#e6a480',2.3)+A.pin(D.a,D.k,orange,3.8)
 const timeline=events.map(([k,j])=>[{a:Z('竖直切线','Vertical'),k:Z('水平切线','Horizontal'),max:Z('斜率极大','Max slope'),min:Z('斜率极小','Min slope')}[k],j])
 const last=pts[pts.length-1]
 const step=i=>i>=1000?pts.length-1:pts.findIndex(p=>p.len>=last.len*i/1000-1e-10)
 const gauge=events.map(([k,j])=>[k,pts[j].m])
 const turns=gauge.filter(v=>v[0]==='max'||v[0]==='min').map(([k,m])=>(k==='max'?Z('极大 ','max '):Z('极小 ','min '))+num(m,4))
 const interpretation=(!f.n?Z('人口固定，两线重合。初值选择的共同增长率为 ','At fixed population the loci coincide. The initial condition selects common growth ')+num((D.a**(1-f.alpha)*D.k**f.beta)**(1/(1-f.alpha+f.beta)),4):f.cap?Z('正稳态','Positive steady state')+' ('+num(f.cap,3)+', '+num(f.cap+f.n,3)+')':Z('渐近线','Asymptote')+'　g_K = '+num(f.slope,4)+' g_A '+(f.offset<0?'− ':'+ ')+num(Math.abs(f.offset),5))+
 (turns.length?'　·　'+turns.join(' → '):'')
 const regime=D.preset<4?rdCases()[D.preset]:rdNames()[D.preset]
 const intro=Z('点主图选初值。浅绿区内两者同升，灰箭头只表示方向。滑块按走过的弧长推进，t 是模型时间。','Tap the main plot to set a start. Both rates rise in green. Gray arrows give directions. Scrub by arc length and read model time t.')
 const desc=Z('蓝线满足 ġ_K = 0，穿过时切线水平。绿虚线满足 ġ_A = 0，穿过时切线竖直。沿等速线仅有瞬时的 ġ_K = ġ_A，差值未必一直不变。','Blue means zero change in g_K and a horizontal tangent at a crossing. Dashed green gives a vertical tangent. Equal velocities at one instant need not imply a constant gap.')+
  (f.cap||!f.n?Z('曲线接近静止点后结束。','The path ends near rest.'):Z('曲线止于视窗边界。','The path stops at the window edge.'))+
  (D.preset===1||D.preset===4?Z('本例在有限时刻发散。','This case blows up in finite time.'):f.n&&f.cap==null?Z('沿此路径无界增长需要无限时间。','Growth becomes unbounded only over infinite time.'):'')
 const panels=(p,j)=>{
  let g=layer+A.trace(compact.filter(r=>r.t<=p.t).map(r=>[r.a,r.k]).concat([[p.a,p.k]]),orange,3.4)
  for(const [k,i] of events)g+=A.pin(pts[i].a,pts[i].k,rose,3)
  const speed=Math.hypot(p.u,p.v)
  if(D.overlay&&speed>1e-8){
   const v=35*(M/(b-a))/speed
   g+=A.trace([[p.a-v*p.u,p.k-v*p.v],[p.a+v*p.u,p.k+v*p.v]],'#85371a',1.7,'5 3')
  }
  g+=A.pin(p.a,p.k,orange,5)
  const notes=legend(swatch(cobalt,'ġ_K = 0'),swatch(teal,'ġ_A = 0',true),swatch(orange,Z('选中路径','Selected')),D.compare?swatch(inkPurple,Z('对照','Others')):'',D.speed?swatch(rose,Z('等速','Equal speeds'),true):'',D.overlay&&f.cap==null&&f.n?swatch(gray,Z('渐近线','Asymptote'),true):'')
  let right=''
  if(D.zoom){
   const r=M*.24,l=bound(p.a-r/2,0,M-r),w=bound(p.k-r/2,0,M-r)
   const B=plane([l,l+r],[w,w+r],'g_A','g_K',{w:404,h:392,square:true,xt:3,yt:3})
   const temp=B.fn(f.upper,blue)+B.fn(f.lower,teal,l,l+r,'6 3')+compare.map(pts=>B.trace(pts,inkPurple,1.6)).join('')+B.trace(coords,orange,3)+B.pin(p.a,p.k,orange,5)
   right=labChart(Z('局部放大 · 等比例','Detail · equal scales'),B,temp)
   g+='<rect x="'+x(l)+'" y="'+y(w+r)+'" width="'+(x(l+r)-x(l))+'" height="'+(y(w)-y(w+r))+'" fill="none" stroke="'+inkPurple+'" stroke-dasharray="5 3"/>'
  }else{
   const chart=(fn,title,yl,range,ref,col)=>{
    const B=plane([0,1],range,Z('进度','Progress'),yl,{h:183,xt:[0,.5,1],yt:3})
    const xs=compact.map(q=>[q.len/(last.len||1),fn(q)])
    const guide=ref===null?'':B.fn(()=>ref,gray,0,1,'4 4',1.3)
    const v=fn(p),at=p.len/(last.len||1)
    const curve=B.trace(xs.map((r,i)=>r[1]==null||i&&compact[i].u*compact[i-1].u<0&&yl==='d g_K / d g_A'?null:r),col,2.3)
    const marks=events.map(([,i])=>{const q=pts[i],tx=q.len/(last.len||1);return lin(B.x(tx),B.c,B.x(tx),B.d,'#daa1ad','2 5',1)+(fn(q)==null?'':B.pin(tx,fn(q),rose,3.3))}).join('')
    return labChart(title,B,guide+curve+marks+lin(B.x(at),B.c,B.x(at),B.d,gray,'3 4')+(v==null?'':B.pin(at,v,col)))
   }
   const trans=f.cap!==null||!f.n
   const ref=trans?null:f.offset
   const range=pts.map(v=>trans?v.k-v.a:v.z)
   const lo=Math.min(...range,ref||0),hi=Math.max(...range,ref||0),pad=Math.max(.05,(hi-lo)*.1)
   right=chart(q=>q.m,Z('切线斜率 · 显示 −2 到 4','Slope · window −2 to 4'),'d g_K / d g_A',[-2,4],trans?null:f.slope,cobalt)+chart(q=>trans?q.k-q.a:q.z,Z('偏移量','Offset'),'g_K − '+(trans||f.slope===1?'':num(f.slope,3)+' ')+'g_A',[lo-pad,hi+pad],ref,sea)
  }
  const sign=v=>Math.abs(v)<1e-7?' →':v>0?' ↑':' ↓'
  return '<div class="twin">'+labChart(regime+' · (g_A, g_K)',A,g,notes,'id="rdPick"')+'<div>'+right+'</div></div>'+facts([['t',num(p.t,3)],['g_A',num(p.a,4)+sign(p.u)],['g_K',num(p.k,4)+sign(p.v)],['ġ_A',num(p.u,4)],['ġ_K',num(p.v,4)],[Z('斜率','Slope'),p.m===null?(Math.abs(p.v)<1e-8?'—':Z('竖直','Vertical')):num(p.m,4)]])
 }
 return {pts,timeline,step,progress:i=>Math.round(1000*pts[i].len/(last.len||1)),intro,desc:interpretation+'。'+desc,view:j=>panels(pts[j],j),A,M}
}

const twin=(l,r)=>'<div class="twin">'+l+r+'</div>'
const marker=(A,q)=>lin(A.x(q),A.c,A.x(q),A.d,gray,'3 4')
const extent=list=>{const lo=Math.min(...list),hi=Math.max(...list),d=(hi-lo)*.14||.1;return [lo-d,hi+d]}
function prepareSolow(){
 const s=D.saving/100,al=D.share/100,r=D.wear/100,pace=r*(1-al),ratio=(1-s)/.85
 const target=(s/.15)**(1/(1-al)),F=k=>k**al
 const points=curve(t=>{
  const k=(s/.15+(1-s/.15)*Math.exp(-pace*t))**(1/(1-al))
  return [t,k,F(k),ratio*F(k)]
 },0,100,400)
 const A=plane([0,Math.max(1,target)*1.28],[0,Math.max(1.2,target*1.25)],'k / k₀','I / I₀',{yt:4})
 const B=plane([0,100],extent([1,ratio,target,ratio*F(target)]),'t',Z('相对原路径','Ratio to baseline'))
 const recovery=(s-.15*ratio**(-(1-al)/al))/(s-.15)
 const t=recovery>0&&recovery<1?-Math.log(recovery)/pace:null
 if(t&&t<100){
  const k=ratio**(-1/al)
  points.splice(Math.ceil(4*t),0,[t,k,F(k),1])
 }
 const base=A.fn(x=>x,gray)+A.fn(F,inkPurple,0,Math.max(1,target)*1.28,'4 4')+A.fn(k=>s/.15*F(k),cobalt)+A.pin(1,1,inkPurple)+A.pin(target,target,teal)
 const tracks=[cobalt,sea,orange]
 const traces=B.fn(()=>1,gray,0,100,'5 4',1.3)+tracks.map((k,i)=>B.trace(points.map(r=>[r[0],r[1+i]]),k)).join('')+B.trace([[0,1],[0,ratio]],orange,2.5)
 return {pts:points,timeline:t&&t<100?[[Z('消费交点','Crossover'),Math.ceil(4*t)]]:[],
 intro:Z('起初位于 s = 15% 的稳态。资本是存量，冲击当日不能跳。把新储蓄率调过黄金律，再比较当期和长期。','Start at the 15% saving steady state. Capital cannot jump. Cross the golden rule and compare immediate and long-run effects.'),
 desc:Z('灰线为持平投资，I₀ 是原稳态投资。以初值标准化后，稀释率影响过渡速度。稳态消费随 s 先升后降，在 s = α 处最高。','Gray denotes break-even investment and I₀ initial investment. In normalized units dilution changes transition speed. Steady consumption peaks at s = α.'),
 view:j=>{
  const [time,k,y,c]=points[j]
  return twin(labChart(Z('投资与持平投资','Investment and break-even'),A,base+A.pin(k,s/.15*y,orange,5)+A.trace([[k,k],[k,s/.15*y]],orange,2),legend(swatch(inkPurple,Z('旧投资','Old'),true),swatch(cobalt,Z('新投资','New')),swatch(orange,Z('当前','Current')))),
   labChart(Z('资本、产出与消费','Capital, output, consumption'),B,traces+marker(B,time)+tracks.map((col,i)=>B.pin(time,points[j][1+i],col,3)).join(''),legend(swatch(cobalt,'k'),swatch(sea,'y'),swatch(orange,'c'))))+
   facts([['t',num(time,3)],['k / k₀',formatD(k)],['y / y₀',formatD(y)],['c / c₀',formatD(c)],['c* / c₀',formatD(ratio*F(target))],[Z('交点年份','Crossover'),s===.15?Z('重合','Identical'):t?num(t,2):Z('无','None')]])
 }}
}
function prepareTax(){
 const i=D.policy, data=ramseyExamples[i],start=i===1?0:8,end=i?30:Infinity
 const h=k=>k**(1/3)-.03*k,ko=6.085806,kn=3.564226,co=h(ko),rows=[[0,ko,co],...data]
 const A=plane([3.3,6.3],[1.36,1.84],'k','c',{h:343,xt:[3.56,4.5,5.2,6.09],yt:[1.42,1.55,1.7,1.8]})
 const B=plane([0,110],[3.3,6.4],'t','k',{h:180,xt:[0,30,60,90,110],yt:3}),C0=plane([0,110],[1.38,1.84],'t','c',{h:180,xt:[0,30,60,90,110],yt:3})
 const color=t=>t<start?cobalt:t<end?orange:sea
 function tracks(A,axis){
  let s=''
  const pt=r=>axis?[r[0],r[axis]]:[r[1],r[2]]
  for(let j=1;j<rows.length;j++)s+=A.trace([pt(rows[j-1]),pt(rows[j])],j===1?inkPurple:color(rows[j-1][0]),2.6)
  for(const time of [start,end]){if(!isFinite(time))continue
   const r=data.find(v=>v[0]===time)
   if(axis)s+=marker(A,time)
   s+=A.pin(...pt(r),color(time),3.5)
  }
  return s
 }
 const base=A.fn(h,gray)+[ko,kn].map((k,i)=>lin(A.x(k),A.c,A.x(k),A.d,i?orange:blue,'5 4')).join('')+tracks(A,0)+A.pin(ko,co,blue)+A.pin(kn,h(kn),teal)
 const trB=tracks(B,1),trC=tracks(C0,2)
 const minK=rows.reduce((j,r,k)=>r[1]<rows[j][1]?k:j,0)
 const timeline=[[Z('公告后','News'),1]]
 if(start)timeline.push([Z('开征','Tax starts'),rows.findIndex(v=>v[0]===start)])
 if(i)timeline.push([Z('资本谷底','Min k'),minK],[Z('撤税','Repeal'),rows.findIndex(v=>v[0]===end)])
 const mark=(s,A,v,t,c,z)=>labChart(s,A,z+marker(A,t)+A.pin(t,v,c,4))
 return {pts:rows,timeline,horizon:110,intro:Z('税收一次性返还。沿同一条路径读三个图。紫色竖段发生在公告日，已知的实施日和撤税日不引起新的消费跳跃。','Receipts are rebated. Read the three plots together. Purple is the news jump. Scheduled tax changes create no new jump.'),
 desc:Z('灰线为资本不变线。消费不变线在税期从 k = 6.09 左移至 3.56。α = 1/3，ρ = 0.04，θ = 3，n = 0.01，g = 0.02，税率 30%，无折旧。临时税下，资本在撤税之前触底。','Gray holds capital constant. The consumption locus shifts left from 6.09 to 3.56 while taxed. α = 1/3, ρ = 0.04, θ = 3, n = 0.01, g = 0.02, tax 30%, no depreciation. Under temporary taxes capital bottoms before repeal.'),
 view:j=>{
  const [t,k,c]=rows[j],col=!j?blue:color(t)
  return twin(labChart(Z('资本与消费','Capital and consumption'),A,base+A.pin(k,c,col,6),legend(swatch(blue,Z('等待期','Waiting')),swatch(orange,Z('征税期','Taxed')),swatch(sea,Z('撤税后','After')))), '<div>'+mark(Z('资本','Capital'),B,k,t,col,trB)+mark(Z('消费','Consumption'),C0,c,t,col,trC)+'</div>')+facts([['t',j?t:'0⁻'],['k',num(k,4)],['c',num(c,4)],['τ',j&&t>=start&&t<end?'30%':'0%'],['ḱ',num(h(k)-c,4)],['ċ',num(c*((j&&t>=start&&t<end?.7:1)/(3*k**(2/3))-.1)/3,4)]])
 }}
}
function prepareOLG(){
 const a=D.alpha/100,r=D.rho/100,n=D.pop/100
 const f=(k,p)=>4*(1-p)*k**p/((2+r)*(1+n))
 const kstar=(4*(1-a)/((2+r)*(1+n)))**(1/(1-a))
 const pts=[[0,D.start/100]]
 for(let i=0;i<18;i++)pts.push([i+1,f(pts[i][1],a)])
 const cross=a===.33?0:(.67/(1-a))**(1/(a-.33))
 const M=Math.max(2,D.start/100*1.13,kstar*1.2,cross*1.12),A=plane([0,M],[0,M],'kₜ','kₜ₊₁',{h:392,square:true})
 const B=plane([0,18],[0,M],'t','kₜ',{xt:6})
 let g=A.fn(t=>t,gray,0,M,'5 4',1.5)+A.fn(t=>f(t,.33),inkPurple,0,M,'4 3',2)+A.fn(t=>f(t,a),blue)+A.pin(kstar,kstar,sea)+(cross?A.pin(cross,f(cross,a),rose,4):'')
 const trail=[[pts[0][1],0]]
 pts.slice(1).forEach(([t,k],j)=>trail.push([pts[j][1],k],[k,k]))
 return {pts,timeline:[[Z('第 1 代','Generation 1'),1],[Z('第 4 代','Generation 4'),4]],intro:Z('沿映射竖直读出下一代资本，然后水平移回 45° 线。试把 k₀ 提到交叉点右侧。两图中的 ρ 和 n 同步变化。','Read next capital vertically and return horizontally to the diagonal. Try a starting value beyond the crossover. Both maps use the same ρ and n.'),
 desc:Z('对数效用，B = 4，g = 0。年轻人把工资的 1/(2+ρ) 存下。资本份额提高既降低工资系数，也改变 k 的指数。两条映射交点取决于这两种效应。','Log utility, B = 4, g = 0. The young save 1/(2+ρ) of wages. Changing the share changes both the wage coefficient and the exponent.'),
 view:j=>twin(labChart(Z('逐代迭代','Cobweb iteration'),A,g+A.trace(trail.slice(0,1+2*j),orange,2)+A.pin(pts[j][1],j?pts[j][1]:0,orange,5),legend(swatch(inkPurple,'α = 0.33',true),swatch(blue,'α = '+a),swatch(gray,'45°',true),cross?swatch(rose,Z('交叉点','Crossing')):'')),
 labChart(Z('代际时间路径','Capital by generation'),B,B.fn(()=>kstar,teal,0,18,'4 4')+B.trace(pts,blue)+B.pin(...pts[j]),legend(swatch(sea,'k*',true))))+
 facts([['t',j],['kₜ',formatD(pts[j][1])],['kₜ₊₁',formatD(f(pts[j][1],a))],['k*',formatD(kstar)],['kₜ₊₁ − kₜ',formatD(f(pts[j][1],a)-pts[j][1])],[Z('交叉点 k','Crossing k'),a===.33?Z('重合','Identical'):num(cross,2)]])}
}
function prepareSkills(){
 const a=D.sa/100,b=D.sb/100,s=D.invest/10,r=D.edu/10
 const y=(k,h)=>k**a*h**b,ystar=(s**a*r**b)**(1/(1-a-b)),ks=s*ystar,hs=r*ystar
 const pts=[[0,1,1,1]],M=Math.max(1,ks,hs)*1.16
 let k=1,h=1
 for(let i=1;i<=1200;i++){
  const out=y(k,h),km=k+.05*(s*out-k),hm=h+.05*(r*out-h),ym=y(km,hm)
  k+=.1*(s*ym-km);h+=.1*(r*ym-hm)
  if(i%5===0)pts.push([i,k,h,y(k,h)])
 }
 const A=plane([0,M],[0,M],'k','h',{h:392,square:true})
 const old=A.fn(x=>x**((1-a)/b),gray,0,M,'3 4',1.3)+A.fn(x=>x**(a/(1-b)),gray,0,M,'3 4',1.3)
 const g=old+A.fn(x=>(x**(1-a)/s)**(1/b),blue)+A.fn(x=>(r*x**a)**(1/(1-b)),teal)+A.trace(pts.map(p=>[p[1],p[2]]),orange)+A.pin(1,1,gray)+A.pin(ks,hs,teal,5)
 const B=plane([0,1200],extent([1,ks,hs,ystar]),'t',Z('相对旧稳态','Ratio to old steady state'))
 const tr=[blue,sea,orange].map((c,i)=>B.trace(pts.map(p=>[p[0],p[i+1]]),c)).join('')
 return {pts,timeline:[[Z('第 25 年','Year 25'),5],[Z('第 100 年','Year 100'),20]],intro:Z('初始两种投资率与 n + g + δ 均为 10%，故 k = h = y = 1。先只提高 sₖ。冲击当期 h 不跳，随 k 上升，人力投资才扩大。','Initially both shares and dilution equal 10%, so k = h = y = 1. Raise sₖ alone. Skills cannot jump. Higher k then raises investment in skills.'),
 desc:Z('灰虚线为原零线。生产函数为 y = k^α h^β。α + β 越接近 1，长期放大效应越大，靠近新稳态也越慢。','Gray dashed curves show the initial loci. Output is y = k^α h^β. As α + β approaches 1, amplification increases and convergence slows.'),
 view:j=>{
  const [t,k,h,y]=pts[j]
  return twin(labChart(Z('物质资本与人力资本','Physical and human capital'),A,g+A.pin(k,h,orange,5),legend(swatch(blue,'ḱ = 0'),swatch(teal,'ḣ = 0'),swatch(orange,Z('过渡','Transition')))),labChart(Z('沿路径读出产出','Output along the transition'),B,tr+marker(B,t)+B.pin(t,y),legend(swatch(blue,'k'),swatch(sea,'h'),swatch(orange,'y'))))+facts([['t',t],['k',num(k,3)],['h',num(h,3)],['y',num(y,3)],['k*',num(ks,3)],['h*',num(hs,3)]])
 }}
}
function prepareImpulse(){
 const rate=D.rate/100,p=D.phi/100,g=rate/(1+rate-p),tech=!D.shock
 const pts=curve(j=>{
  const K=tech?(1-g)*(1-p**j)/(1-p):j?1/(1+rate):0
  const Y=K*rate+(tech?p**j:0),C=tech?g:(j?rate:-1)/(1+rate)
  return [j,K,Y,C,Y-C,tech?p**j:j?0:1]
 },0,20,20)
 const range=extent(pts.flatMap(p=>p.slice(1)))
 const A=plane([0,20],range,'j','Δ'),B=plane([0,20],range,'j','Δ')
 const tracks=(plot,cols)=>cols.map(([index,c])=>plot.trace(pts.map(p=>[p[0],p[index]]),c,2)+pts.map(p=>dot(plot.x(p[0]),plot.y(p[index]),c,2.5)).join('')).join('')
 const g1=tracks(A,[[1,cobalt],[2,sea],[3,orange]]),g2=tracks(B,[[4,cobalt],[5,rose]])
 return {pts,timeline:[['j = 1',1],['j = 5',5]],intro:!tech?Z('把第 0 期的偏好创新设为 1，沿图对照当期储蓄和下一期资本。调节 A，比较新增消费。','Normalize the preference innovation to one at date zero. Compare saving today and capital tomorrow as A changes.'):Z('冲击仅在第 0 期意外出现一次。其他创新保持不变。调小 φ 直至负值，观察储蓄和产出如何交替变化。','One innovation at date zero. Hold all other news fixed. Under technology, make φ negative to see output and saving alternate.'),
 desc:tech?Z('消费反应等于 A/(1+A−φ)。资本在下一期才变化。负 φ 下技术偏离交替变号，永久收入仍为正。','Consumption responds by A/(1+A−φ). Capital first moves one period later. Negative persistence alternates the shock, while permanent income rises.'):Z('第 0 期消费减少，产出不变。第 1 期开始，新增资本产生的收入刚好支付新增消费。','Consumption falls on impact with unchanged output. From period one, extra capital income finances the consumption gain.'),
 view:j=>twin(labChart(Z('资本、产出、消费','Capital, output, consumption'),A,g1+marker(A,j)+A.pin(j,pts[j][3]),legend(swatch(blue,'K'),swatch(sea,'Y'),swatch(orange,'C'))),labChart(Z('储蓄和外生冲击','Saving and shock'),B,g2+marker(B,j)+B.pin(j,pts[j][4],blue),legend(swatch(blue,'Y − C'),swatch(rose,tech?'e':'ν'))))+facts(pts[j].map((v,i)=>[['j','ΔK','ΔY','ΔC','Δ(Y − C)',tech?'Δe':'Δν'][i],num(v,4)]))}
}
function policyDesk(){
 const a=D.elastic/100,u=D.discount/100,b=D.leisure,m=a/(1-a*u),s=a*u,l=(1-a)/(1-a+b*(1-s))
 const trial=D.save/100,work=D.labor/100
 const R=x=>Math.log(1-x)+u*m*Math.log(x)
 const L=y=>b*Math.log(1-y)+(1-a)*(1+u*m)*Math.log(y)
 const loss=(fn,z,v)=>fn(v)-fn(z)
 const profile=(fn,star,val,tag,col)=>{
  const lo=Math.min(-.5,loss(fn,star,.05),loss(fn,star,.95),loss(fn,star,val))
  const A=plane([0,1],[lo*1.04,.1],tag,'ΔV',{yt:3})
  return labChart(tag==='s'?Z('固定工时，改变储蓄','Vary saving at fixed labor'):Z('固定储蓄率，改变工时','Vary labor at fixed saving'),A,
   A.fn(x=>loss(fn,star,x),col,.001,.999)+lin(A.x(star),A.c,A.x(star),A.d,gray,'4 4')+A.pin(star,0,sea,4.5)+A.pin(val,loss(fn,star,val),orange,4.3),legend(swatch(sea,Z('最优','Optimum')+' '+num(star,4)),swatch(orange,Z('试选','Trial')+' '+num(val,4))))
 }
 return {s,l,intro:Z('Romer 5.11 · 完全折旧，把 K′ 写成 sY。横轴选策略，纵轴表示相对最优值的差。拖动试选值，把橙点移到两个峰顶。','Romer 5.11 · Full depreciation. Write K′ = sY. Heights are values relative to the optimum. Move the trial choices to the peaks.'),
 desc:Z('β_K = α/(1 − α exp(−ρ))。储蓄与工时项可以分开最大化。技术水平只改变当期资源，给定劳动时的最优储蓄比例不变。改成部分折旧后，K′ 含旧资本，不能照搬这个分解。','β_K = α/(1 − α exp(−ρ)). Saving and labor terms separate. Technology changes resources but not the optimal saving share. With partial depreciation inherited capital breaks this argument.'),
 view:()=>twin(profile(R,s,trial,'s',blue),profile(L,l,work,'ℓ',inkPurple))+facts([['β_K',num(m,4)],['s*',num(s,4)],['ℓ*',num(l,4)],['∂V / ∂s',num(u*m/trial-1/(1-trial),3)],['∂V / ∂ℓ',num((1-a)*(1+u*m)/work-b/(1-work),3)],['ΔV',num(loss(R,s,trial)+loss(L,l,work),5)]])+
 '<div class="rich">'+rich(Z('固定状态后，可删去与今天的控制无关的项。分别对两行求导，检查两个边际值是否同时为零。','At a fixed state, drop terms independent of the controls. Differentiate each row and check both margins.')+'\n$$\\ln(1-s)+e^{-\\rho}\\beta_K\\ln s$$\n$$b\\ln(1-\\ell)+(1-\\alpha)(1+e^{-\\rho}\\beta_K)\\ln\\ell$$')+'</div>'}
}

function stopLab(){
 playing=false
 if(playFrame)cancelAnimationFrame(playFrame)
 playFrame=0
 const b=document.querySelector('[data-lab="run"]')
 if(b)b.textContent=Z('播放','Play')
}
function showFrame(j){
 const one=record,display=$('#livePlots')
 if(!one||!display)return
 const len=one.pts?one.pts.length:1
 const i=bound(j,0,len-1)
 if(one.pts){
  D.frame=i;$('#scrub').value=one.progress?one.progress(i):i
  $('#which').textContent=(i+1)+' / '+len
  $('#transport').querySelectorAll('[data-lab=jump]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.v===i)))
 }
 display.innerHTML=one.view(i)
 if(one.pts){
  const vals=[...display.querySelectorAll('.facts div')].map(v=>v.querySelector('small').innerHTML+' = '+v.querySelector('b').innerHTML)
  $('#now').innerHTML=([ [0,1,2,5],[0,1,3],[0,1,2,3],[0,1,2],[0,1,2,3],[0,1,2,3],[],[0,1,2,3] ][model]).map(k=>'<span>'+vals[k]+'</span>').join('')
 }
 display.querySelectorAll('.chart svg').forEach((el,k)=>{
  const key=model===6?(k?'labor':'save'):model===0?(k&&!D.zoom?'arc':null):k||model===5?'time':null
  if(key)el.setAttribute('data-trace',key)
  if(!k&&model===0&&D.zoom)el.classList.add('zoomed')
 })
 if(!one.pts)fit(display)
}
function paintLab(keep=false){
 stopLab()
 if(!$('#instrument'))return
 record=[prepareRD,prepareSolow,prepareTax,prepareOLG,prepareSkills,prepareImpulse,policyDesk,preparePurchases][model]()
 const r=record
 $('#labLead').textContent=r.intro
 $('#labFoot').innerHTML=noteBox(mathText(r.desc))+
  (!model?fold(Z('核对运动方程与切线','Check the dynamics and tangent'),'<div class="rich">'+rich('$$\\dot g_A=g_A[\\beta g_K+(\\theta-1)g_A+\\gamma n]$$\n$$\\dot g_K=(1-\\alpha)g_K(g_A+n-g_K)$$\n'+Z('用第二式除以第一式求切线斜率。若分母为零而分子非零，切线竖直。两者都为零时，不能用比值判断方向。','Divide the second by the first to obtain the tangent slope. A zero denominator with nonzero numerator means a vertical tangent. At rest the ratio is undefined.'))+'</div>'):'')
 const n=r.pts?r.pts.length:0
 $('#labLead').textContent+=model===6?Z(' 可直接点图试选。',' Tap either chart to try a choice.'):model===0?(D.zoom?'':Z(' 点斜率图或偏移量图定位。',' Tap a profile to move.')):Z(' 点时间图定位。',' Tap a time plot to seek.')
 $('#transport').innerHTML=!n?'':'<div class="playstrip">'+ctl('run',Z('播放','Play'))+ctl('prev',Z('上一步','Back'))+'<input id="scrub" type="range" aria-label="'+Z('沿路径移动','Trace the path')+'" min="0" max="'+(r.step?1000:n-1)+'" step="1">'+ctl('next',Z('下一步','Step'))+'<output id="which"></output></div><div id="now"></div><div class="sets landmarks">'+ctl('jump',Z('起点','Start'),0)+r.timeline.map(([s,j])=>ctl('jump',s,j)).join('')+ctl('jump',Z('终点','End'),n-1)+'</div>'
 const j=keep&&Number.isFinite(D.frame)?D.frame:model===0?(r.timeline.length?r.timeline[0][1]:Math.floor(n*.5)):model===7?r.timeline[Math.min(1,r.timeline.length-1)][1]:model===2?Math.min(n-1,9):model===3?4:model===4?12:model===5?1:Math.min(n-1,48)
 showFrame(j)
}
function playLab(){
 if(playing){stopLab();return}
 const r=record,n=r.pts.length
 if(n<2)return
 if(D.frame===n-1)showFrame(0)
 const offset=r.progress?r.progress(D.frame)/1000:D.frame/(n-1)
 let start=performance.now(),prev=-100
 playing=true
 $('[data-lab="run"]').textContent=Z('暂停','Pause')
 function tick(time){
  if(!playing||!$('#instrument')||document.hidden||dlg.open){stopLab();return}
  if(time-prev>65){
   const t=bound(offset+(time-start)/11500,0,1)
   const j=t===1?n-1:r.step?r.step(t*1000):Math.floor(t*(n-1))
   if(D.frame!==j)showFrame(j)
   if(t===1){stopLab();return}
   prev=time
  }
  playFrame=requestAnimationFrame(tick)
 }
 playFrame=requestAnimationFrame(tick)
}
function resetControls(keep=false){
 $('#instrument').innerHTML=controlDesk()
 paintLab(keep)
}
function labEvents(e){
 const b=e.target.closest('[data-lab]'),picker=e.target.closest('#rdPick svg')
 if(picker&&record&&record.A){
  const {A,M}=record,pt=picker.createSVGPoint()
  pt.x=e.clientX;pt.y=e.clientY
  const v=pt.matrixTransform(picker.getScreenCTM().inverse())
  if(v.x<A.a||v.x>A.b||v.y<A.c||v.y>A.d)return
  D.a=bound(+((v.x-A.a)*M/(A.b-A.a)).toFixed(3),.001,M-.001)
  D.k=bound(+((A.d-v.y)*M/(A.d-A.c)).toFixed(3),.001,M-.001)
  D.seed=-1;resetControls();return
 }
 const profile=e.target.closest('#livePlots svg[data-trace]')
 if(profile){
  const u=profile.createSVGPoint()
  u.x=e.clientX;u.y=e.clientY
  const v=u.matrixTransform(profile.getScreenCTM().inverse())
  const z=bound((v.x-46)/(profile.viewBox.baseVal.width-41-46),0,1)
  stopLab()
  const what=profile.dataset.trace
  if(what==='arc')showFrame(record.step(1000*z))
  else if(what==='time'){
   const rows=record.pts,target=z*(record.horizon||[0,100,110,18,1200,20][model])
   showFrame(rows.reduce((i,row,j)=>Math.abs(row[0]-target)<=Math.abs(rows[i][0]-target)?j:i,0))
  }else{
   D[what]=bound(+(z*100).toFixed(2),1,99)
   resetControls()
  }
  return
 }
 if(!b)return
 const key=b.dataset.lab,v=Number(b.dataset.v)
 if(key==='run'){playLab();return}
 stopLab()
 if(['prev','next','jump'].includes(key)){showFrame(key==='jump'?v:D.frame+(key==='prev'?-1:1));return}
 if(key==='reset'){D=sheets[model]={...defaults[model]}}
 else if(key==='best'){D.save=100*record.s;D.labor=100*record.l}
 else if(key==='low'||key==='high'){D.save=key==='low'?6:100*record.s;D.labor=key==='low'?100*record.l:86}
 else if(key==='seed'){D.seed=v;[D.a,D.k]=seedsOf(D.preset)[v]}
 else D[key]=v
 resetControls()
}
function tuneLab(e){
 const el=e.target,key=el.dataset.tune
 if(el.id==='scrub'){stopLab();showFrame(record.step?record.step(+el.value):+el.value);return}
 if(!key)return
 D[key]=el.type==='checkbox'?+el.checked:+el.value
 if(key==='preset'){D.seed=0;[D.a,D.k]=seedsOf(D.preset)[0];resetControls();return}
 if(key==='a'||key==='k'){
  D.seed=-1
  $('#instrument').querySelectorAll('[data-lab=seed]').forEach(b=>b.classList.remove('chosen'))
 }
 const out=$('[data-val="'+key+'"]')
 if(out)out.textContent=num(D[key],3)+out.dataset.unit
 paintLab(el.type==='checkbox'||model!==0)
}
function connectLabs(){
 document.addEventListener('input',tuneLab)
 document.addEventListener('click',labEvents)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLab()})
}

function preparePurchases(){
 const m=D.fiscal
 const [key,on,off,ref]=[['permanent',0,Infinity,'news'],['short',0,4,'long'],['long',0,15,'short'],['news',6,Infinity,'permanent'],['later',6,15,'long'],['cut',0,4,'news']][m]
 const ko=6.0858062,h=k=>Math.cbrt(k)-.03*k,base=m===5?.55:0
 const start=[0,ko,h(ko)-base]
 const data=name=>[start,...chapterTwoCurves[name].p.filter(r=>r[0]<=60)]
 const rows=data(key),alt=data(ref),top=rows[rows.length-1][0]
 const phase=plane([3,9],[.8,1.92],'k','c',{h:366,xt:[3,4.5,6.09,7.5,9]})
 const K=plane([0,top],[3,9],'t','k',{h:194,yt:3})
 const C=plane([0,top],[1,1.8],'t','c',{h:194})
 const active=t=>on<=t&&t<off
 const G=t=>(active(t)!==(m===5))?.55:0
 const paint=t=>t<on?cobalt:t<off?orange:sea
 const ts=[on,off].filter(Number.isFinite)
 const linework=(A,axis)=>{
  const pair=r=>axis?[r[0],r[axis]]:[r[1],r[2]]
  let g=axis?ts.map(t=>marker(A,t)).join(''):A.fn(h,gray,3,9,'5 3',1.8)+A.fn(k=>h(k)-.55,gray,3,9,'2 3',1.8)+marker(A,ko)
  if(D.bench&&m!==5)g+=A.trace(alt.map(pair),inkPurple,1.9,'6 4')
  for(let j=1;j<rows.length;j++)g+=A.trace([pair(rows[j-1]),pair(rows[j])],j===1?rose:paint(rows[j-1][0]),2.7)
  for(const t of ts)g+=A.pin(...pair(rows.find((r,i)=>i&&r[0]===t)),paint(t),3.5)
  return g
 }
 const left=linework(phase,0),kt=linework(K,1),ct=linework(C,2)
 const when=[[Z('公告后','News'),1]]
 if(on)when.push([Z('实施','Start of spending'),rows.findIndex(r=>r[0]===on)])
 if(Number.isFinite(off))when.push([Z('退出','End of change'),rows.findIndex(r=>r[0]===off)])
 const reason=[
  Z('永久且即刻实施。公告一刻消费下降 0.55，恰好让出全部资源。资本没有过渡过程。','Permanent and immediate. Consumption falls by exactly 0.55 on impact. Capital stays put.'),
  Z('第 4 期退出。冲击短，家庭只削减一部分消费，余下的资源从投资中挤出。','Reversal at 4. Households absorb part of the short shock through lower consumption and cut investment for the remainder.'),
  Z('把退出推迟到 15。相对于只持续 4 期的政策，公告时消费降得更多，资本随后降得更深。','Reversal at 15. Relative to the four-period experiment, the initial drop in consumption is larger and the capital trough is deeper.'),
  Z('0 时公告，6 时起永久实施。家庭先降低消费，购买尚未增加，资本因而积累。开支上升时，储蓄方向反转。','News at 0, permanent increase at 6. Consumption falls before spending rises, so capital builds up. Implementation reverses saving.'),
  Z('0 时公告，6 时实施，15 时退出。与立即执行的方案比较，为什么等待期的资本反而更高？','News at 0, implementation at 6, reversal at 15. Why does capital rise during the wait compared with immediate implementation?'),
  Z('初始 G = 0.55。购买意外暂停 4 期，释放的资源一部分用于消费，其余转化为资本。','Initially G = 0.55. An unexpected four-period pause frees resources for both consumption and capital formation.')
 ]
 const labels=[Z('即期永久','Permanent now'),Z('即期 4 期','Four periods'),Z('即期 15 期','Fifteen periods'),Z('预告永久','Permanent at 6'),Z('预告临时','Temporary at 6')]
 return {pts:rows,timeline:when,horizon:top,intro:reason[m],
 desc:Z('总额税融资，G 为单位有效劳动购买。两条灰色曲线相差 0.55，粗线对应当前的资本不变线。消费不变线始终在 k = 6.09，计划内的政策切换只改变路径的切向。','Lump-sum finance. G is spending per unit of effective labor. The two curves differ by 0.55. The thick curve is the active capital locus. The consumption locus stays at k = 6.09. Scheduled changes alter the tangent, not consumption levels.'),
 view:j=>{
  const [t,k,c]=rows[j],g=j?G(t):base,col=j?paint(t):rose
  const right=(title,B,v,tr)=>labChart(title,B,tr+marker(B,t)+B.pin(t,v,col,4))
  const leg=legend(swatch(rose,Z('公告跳跃','News jump')),on?swatch(cobalt,Z('等待','Waiting')):'',swatch(orange,Z('执行','Active')),Number.isFinite(off)?swatch(sea,Z('退出后','After')):'',D.bench&&m!==5?swatch(inkPurple,labels[['permanent','short','long','news','later'].indexOf(ref)],true):'')
  const locus=phase.fn(k=>h(k)-g,'#617595',3,9,'',2.3)
  return twin(labChart(Z('相图与当期资源约束','Phase path and current constraint'),phase,locus+left+phase.pin(k,c,col,5.5),leg),'<div>'+right(Z('资本路径','Capital'),K,k,kt)+right(Z('消费路径','Consumption'),C,c,ct)+'</div>')+facts([['t',j?t:'0⁻'],['G',g],['k',num(k,4)],['c',num(c,4)],['ḱ',num(h(k)-c-g,4)],['ċ',num(c*(1/(3*k**(2/3))-.1)/3,4)]])
 }}
}
