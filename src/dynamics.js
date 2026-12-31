// Common phase-plane coordinates. A square uses one scale for both axes.
const inkPurple='#7747a4', rose='#b33b64', sea='#00796b', cobalt='#3054c8', orange='#bf5022'
const bound=(x,l,h)=>Math.max(l,Math.min(h,x))
const num=(x,n=2)=>Number.isFinite(x)?String(+x.toFixed(n)):'—'
function plane(X,Y,nx,ny,opts={}){
 const {w=412,h=250,square=false,xt=4,yt=4}=opts
 const a=opts.left||46,b=w-41,d=h-42,c=square?d-(b-a):27
 const x=v=>a+(v-X[0])*(b-a)/(X[1]-X[0]),y=v=>d-(v-Y[0])*(d-c)/(Y[1]-Y[0])
 let g=''
 const ticks=(l,r,n)=>Array.isArray(n)?n:curve(t=>l+(r-l)*t,0,1,n)
 for(const t of ticks(...X,xt))g+=lin(x(t),c,x(t),d,'#e0e6f0','',.85)+label(x(t),d+18,num(t,opts.digits||2),gray,'middle',12)
 for(const t of ticks(...Y,yt))g+=lin(a,y(t),b,y(t),'#e0e6f0','',.85)+label(a-6,y(t)+4,num(t,opts.digits||2),gray,'end',12)
 g+=lin(a,c,a,d,gray)+lin(a,d,b,d,gray)+label(a,15,ny,gray,'start',13)+label(w-6,h-4,nx,gray,'end',13)
 if(Y[0]<0&&Y[1]>0)g+=lin(a,y(0),b,y(0),gray,'4 3')
 // Clip at the mathematical window, including the last fractional step.
 function trace(points,color=blue,width=2.5,dash=''){
  let segments=[],seg=[]
  const flush=()=>{if(seg.length>1)segments.push(path(seg,color,width,dash));seg=[]}
  for(let i=1;i<points.length;i++){
   const u=points[i-1],v=points[i]
   if(!u||!v||!Number.isFinite(u[0]+u[1]+v[0]+v[1])){flush();continue}
   let l=0,r=1
   for(let j=0;j<2;j++){
    const span=j?Y:X,t=v[j]-u[j]
    if(t===0){if(u[j]<span[0]||u[j]>span[1])l=2;continue}
    const s=(span[0]-u[j])/t,p=(span[1]-u[j])/t
    l=Math.max(l,Math.min(s,p));r=Math.min(r,Math.max(s,p))
   }
   if(l>r){flush();continue}
   const at=t=>[x(u[0]+t*(v[0]-u[0])),y(u[1]+t*(v[1]-u[1]))]
   if(!seg.length)seg.push(at(l))
   seg.push(at(r));if(r<1)flush()
  }
  flush();return segments.join('')
 }
 const fn=(f,col=blue,lo=X[0],hi=X[1],dash='',lw=2.5)=>trace(curve(z=>[z,f(z)],lo,hi,140),col,lw,dash)
 const pin=(i,j,col=orange,r=4)=>i<X[0]||i>X[1]||j<Y[0]||j>Y[1]?'':dot(x(i),y(j),'white',r+1.5)+dot(x(i),y(j),col,r)
 return {a,b,c,d,w,h,x,y,g,trace,fn,pin,fig:(body,cap)=>plot(g+body,cap,w,h)}
}
const regimes=[
 [.5,.4,.6,.4,2,10,.15,.8], [.5,.5,.8,.4,2,10,.15,.8],
 [.5,.25,.45,.4,1,6,5,.3], [.5,.4,.6,.4,0,5,1,4],
 [.5,.25,.9,.1,1,6,.1,.001], [.5,.5,.5,.25,1,6,.1,.001],
 [.3,.4,.6,.4,.5,5,.1,.001], [.3,.4,.6,.7,.5,5,.4,.4], [.3,.4,.6,1,.5,5,.001,.1],
 [.3,.4,.6,0,.5,5,.4,.4]
]
function rdField([alpha,beta,theta,gamma,n,M]){
 const upper=a=>a+n,lower=a=>((1-theta)*a-gamma*n)/beta
 const flow=(a,k)=>[a*(beta*k-(1-theta)*a+gamma*n),(1-alpha)*k*(a+n-k)]
 const slope=(2-alpha-theta)/(1-alpha+beta)
 const offset=(2-alpha-theta)*(1-alpha-gamma)*n/((1-alpha)**2+(1-theta)*(2*(1-alpha)+beta))
 const cap=beta+theta<1-1e-9?(beta+gamma)*n/(1-theta-beta):null
 const spec='α = '+alpha+', β = '+beta+', θ = '+theta+', γ = '+gamma+', n = '+n
 return {alpha,beta,theta,gamma,n,M,upper,lower,flow,slope,offset,cap,spec}
}
function rdSolve(spec,seed,limit=spec.M){
 const {flow,slope,offset,alpha,beta,theta,n,gamma}=spec
 const pts=[],events=[]
 // Use the same fourth-order step for the plotted path and for event times.
 function advance(a,k,h){
  const [u,v]=flow(a,k),[u2,v2]=flow(a+h*u/2,k+h*v/2),[u3,v3]=flow(a+h*u2/2,k+h*v2/2),[u4,v4]=flow(a+h*u3,k+h*v3)
  return [a+h*(u+2*u2+2*u3+u4)/6,k+h*(v+2*v2+2*v3+v4)/6]
 }
 function sample(a,k,t,axis){
  let [u,v]=flow(a,k)
  if(axis==='a')u=0
  if(axis==='k')v=0
  const prev=pts[pts.length-1],len=prev?prev.len+Math.hypot(a-prev.a,k-prev.k):0
  const m=Math.abs(u)<1e-11?null:v/u
  // Numerator of d(v/u)/dt, evaluated with the analytic Jacobian.
  const turn=((1-alpha)*(k*u+(a+n-2*k)*v))*u-((beta*k-2*(1-theta)*a+gamma*n)*u+beta*a*v)*v
  return {a,k,t,u,v,m,len,z:k-slope*a,err:k-slope*a-offset,turn}
 }
 pts.push(sample(...seed,0))
 for(let i=0;i<11000;i++){
  const p=pts[pts.length-1],{a,k,t,u,v}=p
  if(Math.abs(u)+Math.abs(v)<1e-9||Math.max(a,k)>=limit-1e-9)break
  const h=.032/(1+a+k),at=dt=>sample(...advance(a,k,dt),t+dt)
  const root=(fn,hi)=>{
   let lo=0,positive=fn(p)>0
   for(let j=0;j<36;j++){
    const mid=(lo+hi)/2
    if((fn(at(mid))>0)===positive)lo=mid
    else hi=mid
   }
   return at((lo+hi)/2)
  }
  let q=at(h)
  if(Math.max(q.a,q.k)>limit)q=root(r=>Math.max(r.a,r.k)-limit,h)
  const mark=(name,fn)=>{
   const r=root(fn,q.t-p.t)
   events.push([name,pts.length])
   pts.push(sample(r.a,r.k,r.t,name))
  }
  if(u*q.u<0&&Math.abs(q.u-u)>1e-9)mark('a',r=>r.u)
  else if(v*q.v<0&&Math.abs(q.v-v)>1e-9)mark('k',r=>r.v)
  else if(p.turn*q.turn<0&&Math.min(u,v,q.u,q.v)>1e-6&&Math.abs(p.m-q.m)>1e-11)mark(p.turn>0?'max':'min',r=>r.turn)
  pts.push(sample(q.a,q.k,q.t))
 }
 return {pts,events}
}
function rdPaper(spec,seeds,kind='paths'){
 const {M,upper,lower,flow,slope,offset,n,cap,spec:note}=spec
 const sols=seeds.map(s=>rdSolve(spec,s)),palette=[orange,inkPurple,teal]
 if(kind==='paths'||kind==='near'){
  const R=kind==='near'?3:M,A=plane([0,R],[0,R],'g_A','g_K',{square:true,h:392,xt:5,yt:5})
  let g=''
  for(let j=1;j<=10;j++)for(let i=1;i<=10;i++){
   const a=i*R/11,k=j*R/11,[u,v]=flow(a,k),r=Math.hypot(u,v)
   if(r>.00001)g+=arrow(A.x(a)-6*u/r,A.y(k)+6*v/r,12*u/r,-12*v/r,'#a6b4ca')
  }
  g+=A.fn(upper,blue)+A.fn(lower,sea,0,R,'6 3')
  if(n&&cap==null)g+=A.fn(x=>slope*x+offset,gray,0,R,'2 4',1.5)
  sols.forEach(({pts},i)=>{
   const ps=pts.filter(p=>p.a<=R&&p.k<=R),p=ps[Math.floor(ps.length*.35)],col=palette[i]
   g+=A.trace(pts.map(v=>[v.a,v.k]),col,2.6)+A.pin(...seeds[i],col)
   if(p&&Math.hypot(p.u,p.v)>1e-5){const q=12/Math.hypot(p.u,p.v);g+=arrow(A.x(p.a),A.y(p.k),p.u*q,-p.v*q,col)}
  })
  if(cap!=null)g+=A.pin(cap,upper(cap),rose)
  const msg=kind==='near'?Z('原点附近放大。起点的纵坐标依次为 0.02、0.8、1.8。三条曲线先分开，再逐渐贴近。','Zoom at the origin. Initial ordinates are 0.02, 0.8 and 1.8. Follow the three paths as their gaps shrink.'):cap!=null?Z('两线交于正稳态。从不同方向靠近时，两个增长率未必同时上升。','The two loci cross at the positive steady state. Growth rates need not rise together.'):!n?Z('两条零线重合。橙、紫两条轨迹各自趋向对角线上由初值决定的点。','Coincident nullclines. Each initial condition selects its own point on the diagonal.'):Z('橙线从上方进入，先向右下再向右上。紫线从下方进入，先向左上再向右上。细点线为渐近线。','Orange enters from above after moving southeast. Purple enters from below after moving northwest. The fine dotted line is the asymptote.')
  return A.fig(g,msg+Z(' 蓝实线固定 g_K，绿虚线固定 g_A。',' Solid blue holds g_K fixed, dashed green holds g_A fixed. ')+note+'.')
 }
 const isSlope=kind==='slope'
 const A=plane([0,M],isSlope?[0,4]:[-.5,2],'g_A',isSlope?'d g_K / d g_A':'g_K − '+num(slope)+' g_A',{yt:isSlope?4:5,xt:5})
 let g=A.fn(()=>isSlope?slope:offset,gray,0,M,'5 4',1.5)
 sols.forEach(({pts,events},i)=>{
  g+=A.trace(pts.map(p=>[p.a,isSlope?p.m:p.z]),palette[i],2.4)
  if(isSlope)for(const [op,j] of events)if(op==='min'||op==='max')g+=A.pin(pts[j].a,pts[j].m,rose)
 })
 return A.fig(g,(isSlope?Z('带内的反例。两坐标都增加，切线斜率却先升、再降、再回升。红点标出两处转折，虚线为极限。初值 (0.1, 0.001)。','Both coordinates rise but the slope rises, falls and rises again. Red dots mark local extrema, the dashed line is the limit. Start at (0.1, 0.001). ')+note:Z('用实际轨迹减去斜率项。沿途余量变化，尾部趋于虚线所示的截距 ','Subtract the slope term from each path. The residual approaches the dashed intercept ')+num(offset,5))+'.')
}
function rdSeries(i,kind){
 const f=rdField(regimes[i]),seeds=kind==='slope'?[[.1,.001]]:kind==='near'||kind==='offset'?[[.15,.02],[.15,.8],[.15,1.8]]:i===3?[[1,4],[3,.5]]:i===2?[[.4,4],[5,.3],[1,1.5]]:[[.15,4],[5,.1],[.15,.8]]
 return rdPaper(f,seeds,kind)
}
function rdPlot(i){return rdSeries(i,'paths')}

function extraThree(id){
 const single=(xs,ys,xlab,ylab,f,t,caption,options={})=>{
  const A=plane(xs,ys,xlab,ylab,options)
  return A.fig(A.fn(f)+(t===null?'':lin(A.x(t),A.d,A.x(t),A.y(f(t)),orange,'4 3')+A.pin(t,f(t))),caption)
 }
 if(id==='3.1')return single([0,1],[0,.3],'a_L','Y / const.',a=>a*(1-a),.5,Z('取 γ = 1 − θ = 0.4。多派一单位劳动去研发提高知识水平，却减少生产用工。两种边际效应在 1/2 处抵消。','Let γ = 1 − θ = 0.4. Higher knowledge and less production labor offset at a research share of 1/2.'),{yt:3})
 if(id==='3.2'){
  const A=plane([0,9],[0,5],'t','ln Y',{xt:3,yt:5})
  return A.fig(A.fn(t=>-2*Math.log(1-.1*t))+A.fn(t=>-2*Math.log(1-.06*t),sea),Z('θ = 2，初始资本均为 1。蓝线 s₁ = 0.10，绿线 s₂ = 0.06。竖直距离即对数产出比。只在第一个爆发时点 10 之前比较。','With θ = 2 and initial capital 1, blue uses s₁ = 0.10 and green s₂ = 0.06. The vertical gap is the log output ratio. Compare only before the first explosion at 10.'))
 }
 if(id==='3.3'||id==='3.4'){
  const old=rdField(regimes[2]),u=old.cap,v=u+1
  function panel(i,params,initial,caption){
   const f=rdField(params),A=plane([0,6],[0,6],'g_A','g_K',{h:393,square:true,xt:6,yt:6})
   let g=A.fn(old.upper,gray,0,6,'4 4',1.5)+A.fn(old.lower,gray,0,6,'4 4',1.5)+A.fn(f.upper,blue)+A.fn(f.lower,sea)
   const pts=rdSolve(f,initial).pts
   g+=A.trace(pts.map(q=>[q.a,q.k]),inkPurple,2.8)
   if(i)g+=arrow(A.x(u),A.y(v),A.x(initial[0])-A.x(u),A.y(initial[1])-A.y(v),orange)
   const mid=pts.find(p=>p.t>1.05)
   if(mid&&Math.hypot(mid.u,mid.v)>1e-6){const r=10/Math.hypot(mid.u,mid.v);g+=arrow(A.x(mid.a),A.y(mid.k),r*mid.u,-r*mid.v,inkPurple)}
   g+=A.pin(f.cap,f.upper(f.cap),blue,5)+A.pin(u,v,orange,3.5)
   return A.fig(g,caption+Z(' 初始 α = 0.5，β = 0.25，θ = 0.45，γ = 0.4，n = 1。蓝、绿分别固定 g_K 和 g_A，紫线为过渡路径。',' Initially α = 0.5, β = 0.25, θ = 0.45, γ = 0.4, n = 1. Blue holds g_K fixed, green holds g_A fixed. Purple is the transition.'))
  }
  if(id==='3.4')return panel(3,regimes[2],[u,v*1.55],Z('储蓄率乘 1.55。橙箭头从旧稳态竖直向上，随后 g_K 下降，g_A 先升后降。两条零线都没移动。','Multiply saving by 1.55. The orange jump is vertical. Then g_K declines while g_A rises and falls. Neither nullcline moves.'))
  return panel(0,[.5,.25,.45,.4,1.4,6],[u,v],Z('(a) n 从 1 升至 1.4。灰虚线为原位置，橙点没有跳。两条零线反向移动，新交点在右上方。','(a) n rises from 1 to 1.4. Dashed lines are old loci. The orange point does not jump. The intersection moves northeast.'))+
  panel(1,regimes[2],[u*3**.25,v*Math.sqrt(.4/.8)],Z('(b) 研发资本份额由 0.2 升至 0.6。点向右下跳，线不动，绕回同一交点。','(b) The R&D capital share rises from 0.2 to 0.6. The point jumps southeast, the loci stay put and the path returns.'))+
  panel(2,[.5,.25,.55,.4,1,6],[u*8**.1,v],Z('(c) θ 从 0.45 升至 0.55，A = 8。绿色零线转平，点水平向右跳。A 小于 1 时跳向相反方向。','(c) θ rises from 0.45 to 0.55 with A = 8. The green locus flattens and the point jumps right. For A below 1 the jump reverses.'))
 }
 if(id==='3.5')return rdSeries(3,'paths')+single([0,1],[0,.8],'a_K','g* / const.',a=>((1-a)**.35*a**.65)**(.4/1.05),.65,Z('α = 0.35，β = 0.4。研发资本份额最优值为 0.65。改变 β 会改变曲线的弯曲程度，峰值横坐标不变。','With α = 0.35 and β = 0.4, the peak is at 0.65. Varying β changes curvature but leaves its location unchanged.'))
 if(id==='3.6')return [1,0].map(i=>rdSeries(i,'paths')+rdSeries(i,'near')+rdSeries(i,'offset')+rdSeries(i?4:5,'slope')).join('')
 if(id==='3.7'){
  const A=plane([0,2],[0,2],'g_A','g_K',{h:392,square:true})
  return A.fig(A.fn(x=>x,blue)+A.fn(x=>.64/x,sea,.32,2)+A.pin(.8,.8)+arrow(A.x(.48),A.y(.64/.48),12,26,sea)+arrow(A.x(1.42),A.y(.64/1.42),-30,-10,sea),Z('α = 1/2，s = B = 0.8。两条零线重合为蓝色对角线，但只有绿线 g_A g_K = 0.64 允许的点可达。交点唯一。','With α = 1/2 and s = B = 0.8, both nullclines coincide. The feasible locus g_A g_K = 0.64 selects just one intersection.'))
 }
 if(id==='3.8')return single([1,5],[0,.5],'θ','L_A',t=>.8/(1+t),1,Z('取 L = B = 1，φ = 0.5，ρ = 0.2。在 θ ≥ 1 的这一段，较高的跨期替代阻力压低均衡研发用工。','For L = B = 1, φ = 0.5 and ρ = 0.2, higher curvature reduces equilibrium research labor on this θ ≥ 1 range.'),{yt:5})
 if(id==='3.9')return single([.5,1],[0,.5],'δ','g_C',v=>Math.max(0,1-.6/v),.6,Z('L = B = 1，φ = 0.5，ρ = 0.2。δ 降至 0.6 后私人研发已为零，再降价也不能让用工变负。','For L = B = 1, φ = 0.5 and ρ = 0.2, private R&D reaches the corner at δ = 0.6 and stays there.'),{xt:5,yt:5})
 if(id==='3.10')return single([0,1],[-1,2.5],'L_A','ρ [U − U(0)]',v=>Math.log(Math.max(1e-6,1-v))+5*v,.8,Z('L = B = 1，φ = 0.5，ρ = 0.2。增长收益为 5L_A，当期消费损失为 −ln(1−L_A)。规划者选 0.8，私人在相同参数下只选 0.4。','L = B = 1, φ = 0.5, ρ = 0.2. Growth adds 5L_A and current consumption costs −ln(1−L_A). The planner chooses 0.8, versus 0.4 privately.'),{yt:[-1,0,1,2]})
 if(id==='3.11'){
  const A=plane([.01,.09],[0,.5],'n','L_A / L',{yt:5})
  return A.fig(A.fn(n=>.5*n/(n+.25*(.1-n)))+A.fn(n=>.5*n/(n+.1*(.1-n)),sea),Z('ρ = 0.1，φ = 0.5。蓝线 θ = 0.5，绿线 θ = 0.8。固定 n 比较两线，研发的知识外溢更强时，劳动份额更高。','ρ = 0.1, φ = 0.5. Blue uses θ = 0.5, green θ = 0.8. Hold n fixed to compare knowledge spillovers and labor shares.'))
 }
 if(id==='3.12'){
  const A=plane([0,20],[0,1],'t','ln [C(t) / C(0)]')
  return A.fig(A.fn(t=>.04*t)+A.fn(t=>.01*t,sea),Z('令 (BL)^(1−α) = 0.12，α = 1/2，ρ = 0.04，θ = 2。各自以初始消费归一化。规划者斜率 0.04，私人斜率 0.01，图中距离不代表福利差。','Set (BL)^(1−α) = 0.12, α = 1/2, ρ = 0.04, θ = 2. Normalize by each initial consumption. Planner slope 0.04, private slope 0.01. The gap is not a welfare measure.'))
 }
 if(id==='3.13')return single([0,1],[0,.03],'τ','g_C',t=>t<=.8?.5*((1-t)*.1-.02)/(1+.5*(1-t)):NaN,.8,Z('α = 0.5，B = 0.1，ρ = 0.02，θ = 2。税率趋近 0.8 时增长趋零。超过它后，图示正增长内点解不再适用。','For α = 0.5, B = 0.1, ρ = 0.02 and θ = 2, the positive growth solution ends at τ = 0.8.'),{yt:3})
 if(id==='3.14')return single([0,100],[0,24],'τ','(Y_N/L_N) / (Y_S/L_S)',t=>Math.exp(.03*t),Math.log(10)/.03,Z('两地有效劳动资本相同。竖线在 76.75 年处，此时技术差距带来十倍的收入比。','With equal capital per effective worker, a 76.75 year lag produces a tenfold income ratio.'))
 if(id==='3.15'){
  const A=plane([-12,12],[0,5],Z('弹性','Elasticity'),Z('估计组','Estimate'),{yt:[1,2,3,4]})
  let g=lin(A.x(0),A.c,A.x(0),A.d,gray,'4 3')
  ;[[5,2],[.1,.01],[.001,5],[-2,5]].forEach(([m,s],i)=>{g+=lin(A.x(m-1.96*s),A.y(i+1),A.x(m+1.96*s),A.y(i+1),blue,'',3)+A.pin(m,i+1,i===1?orange:blue)})
  return A.fig(g,Z('横线为估计值 ± 1.96 个标准误。第 2 组的区间 [0.0804, 0.1196] 在此比例下几乎缩成一点。','Intervals use ±1.96 standard errors. Interval 2, [0.0804, 0.1196], is nearly a dot at this scale.'))
 }
 return ''
}
