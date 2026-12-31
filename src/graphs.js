const blue='#244ebc',teal='#007969',copper='#b35323',gray='#536781',grid='#c2cfe0'
const round=x=>Math.round(x*100)/100
const dot=(x,y,c=blue,r=3.8)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+r+'" fill="'+c+'"/>'
const label=(x,y,s,c=gray,anchor='middle',size=14)=>'<text x="'+round(x)+'" y="'+round(y)+'" font-size="'+size+'" text-anchor="'+anchor+'" fill="'+c+'">'+s+'</text>'
const path=(a,c=blue,w=2.4,dash='')=>'<path fill="none" d="M'+a.map(p=>p.map(round).join(' ')).join(' L')+'" stroke="'+c+'" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
const lin=(x,y,a,b,c=grid,dash='',w=1.3)=>path([[x,y],[a,b]],c,w,dash)
const curve=(f,lo=0,hi=1,n=100)=>Array.from({length:n+1},(_,i)=>f(lo+i*(hi-lo)/n))
const arrow=(x,y,dx,dy,c=gray)=>{
 const r=Math.hypot(dx,dy),u=dx/r,v=dy/r,a=x+dx,b=y+dy
 return lin(x,y,a,b,c,'',1.7)+path([[a-6*u-3*v,b-6*v+3*u],[a,b],[a-6*u+3*v,b-6*v-3*u]],c,1.7)
}
const svg=(inside,title,w=412,h=246)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(title)+'">'+inside+'</svg>'
const plot=(inside,cap,w,h)=>'<figure class="solutionPlot">'+svg(inside,cap,w,h)+'<figcaption>'+cap+'</figcaption></figure>'
const ax=(x,y)=>arrow(35,214,354,0)+arrow(35,214,0,-190)+label(397,232,x)+label(28,17,y,gray,'start')
function solow(s){
 const r=(1-s)/.85,steady=r*Math.sqrt(s/.15),v=t=>100*r*Math.sqrt((s-(s-.15)*Math.exp(-.04*t))/.15)
 const x=t=>53+t*3.7,y=a=>174-(a-70)*2.88
 let g=''
 for(const n of [70,80,90,100,110,120])g+=lin(46,y(n),383,y(n),n===100?gray:grid,n===100?'5 4':'',1)+label(39,y(n)+5,n,gray,'end')
 for(const n of [0,20,40,60,80])g+=label(x(n),194,n)
 g+=label(400,194,Z('年','yr'))+label(46,18,Z('消费指数','Consumption index'),gray,'start')+label(382,18,Z('原路径 = 100','Baseline = 100'),gray,'end',13)
 g+=lin(x(0),y(100),x(0),y(v(0)),copper,'',2.4)+path(curve(t=>[x(t),y(v(t))],0,88),blue,3)+dot(x(0),y(v(0)),copper)+dot(x(88),y(v(88)),blue)
 let d=Z('长期','Long run ')+' '+(100*steady).toFixed(1),ratio=(s-.15/(r*r))/(s-.15)
 if(s!==.15&&ratio>0&&ratio<1){
  const t=-Math.log(ratio)/.04
  if(t<87)g+=dot(x(t),y(100),teal,4)+lin(x(t),y(100)+5,x(t),y(100)+22,teal)+label(x(t),y(100)+38,t.toFixed(1)+Z(' 年',' yr'),teal)
  if(s>.15)d+=Z('，约 '+t.toFixed(1)+' 年恢复',' · recovery in '+t.toFixed(1)+' yr')
 }else if(s>.15)d+=Z('，无法恢复到 100',' · no recovery')
 return svg(g,Z('储蓄率调整后的消费','Consumption following a change in saving'),412,204)+'<div class="muted">'+Z('当期 ','Impact ')+v(0).toFixed(1)+'　'+d+'</div>'
}
function rdPlot(mode=0,start=1){
 const b=mode===0?.4:.5,theta=mode===0?.6:.8,n=2,gamma=.4,alpha=.5
 const x=t=>37+27*t,y=t=>292-27*t
 let g=arrow(37,292,298,0)+arrow(37,292,0,-270)+label(348,298,'gₐ')+label(57,18,'gₖ')
 for(let j=2;j<=10;j+=2)g+=label(x(j),311,j)+label(25,y(j)+4,j,gray,'end')+lin(x(j),y(0),x(j),y(10),grid,'2 5',.7)+lin(x(0),y(j),x(10),y(j),grid,'2 5',.7)
 const low=t=>((1-theta)*t-gamma*n)/b
 g+=lin(x(0),y(2),x(8),y(10),blue,'',2)+lin(x(gamma*n/(1-theta)),y(0),x(10),y(low(10)),teal,'',2)
 g+=label(x(3.1),y(8.55),'ġₖ = 0',blue)+label(x(9.6),y(mode?1:5.15),'ġₐ = 0',teal,'end')
 for(const [a,k] of [[.85,5.8],[3.6,3.7],[7.4,mode?.42:2.7],[6.7,7.5],[8.3,mode?4:7.2]]){
  const dy=k>a+n?13:-13,dx=k>low(a)?13:-13
  g+=arrow(x(a),y(k),dx,dy)
 }
 function diff(a,k){return [a*(b*k+(theta-1)*a+gamma*n),(1-alpha)*k*(a+n-k)]}
 function run(k){
  let a=.15,points=[]
  for(let i=0;i<4700&&a<=10&&k<=10;i++){
   if(i%3===0)points.push([x(a),y(k)])
   const dt=.012/(1+a+k),[da,dk]=diff(a,k),[u,v]=diff(a+dt*da/2,k+dt*dk/2)
   a+=dt*u;k+=dt*v
  }
  return points
 }
 const points=run([.02,.8,1.8][start])
 const j=Math.floor(points.length*.7),a=points[j],b1=points[j+4],scale=14/Math.hypot(b1[0]-a[0],b1[1]-a[1])
 g+=path(points,copper,2.65)+dot(...points[0],copper)+arrow(...a,(b1[0]-a[0])*scale,(b1[1]-a[1])*scale,copper)
 return plot(g,(mode?'β + θ > 1. ':'β + θ = 1. ')+Z('蓝线为资本增速零变动线，绿线为知识增速零变动线。橙线按原方程数值积分。','Blue holds capital growth constant, green holds knowledge growth constant. Orange is a numerical trajectory.')+ ' α = 0.5, γ = 0.4, n = 2, β = '+b+', θ = '+theta+'.',360,322)
}
function graphs(id){
 let g=''
 const square=id==='2.15'||id==='3.7'
 const x=t=>35+(square?173:340)*t,y=t=>214-173*t
 const same=(a,b)=>arrow(35,214,183,0)+arrow(35,214,0,-190)+label(218,232,a)+label(28,17,b,gray,'start')
 const f=(fn,c=blue,lo=0,hi=1,d='')=>path(curve(t=>[x(t),y(fn(t))],lo,hi),c,2.4,d)
 if(id==='1.2'){
  g=ax('t','gₓ')+path([[35,65],[137,65],[137,214],[256,65],[375,65]])+label(24,69,'a')
  const ticks=label(137,234,'t₁')+label(256,234,'t₂')+lin(137,214,137,36,grid,'4 4')+lin(256,214,256,36,grid,'4 4')
  return plot(ticks+g,Z('增长率跳降后线性恢复。','Growth recovers linearly after the break.'))+plot(ticks+ax('t','ln X')+f(t=>t,gray,0,1,'5 5')+f(t=>t<.3?t:t<.65?.3+(t-.3)**2/.7:t-.175),Z('实线累积增长率，虚线维持原增长率。','The solid path integrates growth. The dashed path retains the initial rate.'))
 }
 if(id==='1.6')return plot(ax('t',Z('相对进度','Transition'))+f(t=>1-Math.exp(-5*Math.max(0,t-.13)))+f(t=>((1-.5*Math.exp(-5*Math.max(0,t-.13)))**2-.25)/.75,teal)+label(147,55,'y, c',blue)+label(172,113,'k',teal)+label(79,234,'t₀')+lin(35,41,374,41,gray,'5 5'),Z('分别将旧、新稳态标为 0、1。取 α = 1/2，初始资本为新稳态的四分之一。产出与消费轨迹重合。','Normalize each old level to 0 and new level to 1. With α = 1/2 and initial capital one quarter of the new level, output and consumption coincide.'))
 if(id==='1.8')return '<figure class="solutionPlot">'+solow(.18)+'<figcaption>'+Z('储蓄率从 15% 升至 18%，α = 1/3，n + g + δ = 0.06。','Saving rises from 15% to 18%, α = 1/3, n + g + δ = 0.06.')+'</figcaption></figure>'
 if(['2.11','2.12','2.13'].includes(id))return taxCharts(id,!!S.lang)
 if(id==='2.15'){
  const m=t=>.4*t+.45*Math.sqrt(t)
  g=same('kₜ','kₜ₊₁')+f(t=>t,gray,0,1,'4 4')+f(m)+dot(x(.5625),y(.5625),teal)+label(121,100,'k*',teal)+label(183,46,'45°')
  let t=.045;for(let i=0;i<6;i++){g+=path([[x(t),y(i?t:0)],[x(t),y(m(t))],[x(m(t)),y(m(t))]],copper,1.5);t=m(t)}
  return plot(g,Z('横纵轴以同一单位计量。沿蓝色映射竖直读下一期，再水平回到 45° 线。','Move vertically to the blue transition map, then horizontally to the identity line.'),240,245)
 }
 if(id==='3.4')return plot(ax('t','ln (Y/L)')+f(t=>.08+.59*t,gray,0,1,'5 5')+f(t=>.08+.59*t+.26*(1-Math.exp(-6*Math.max(0,t-.22))))+label(x(.22),234,'t₀')+lin(x(.22),y(0),x(.22),y(.21),grid,'3 3'),Z('示意图。储蓄率上升时产出连续，长期趋势线平行上移。','Schematic. A rise in saving leaves output continuous and shifts the eventual trend up in parallel.'))
 if(id==='3.6')return rdPlot(1)+rdPlot(0)
 if(id==='3.7')return plot(same('gₐ','gₖ')+f(t=>t,teal)+arrow(65,85,26,23)+arrow(174,154,-27,-24)+label(111,96,'gₖ = gₐ',teal),Z('两条零线重合。给定参数后，实际增长率还要满足资本与知识的技术关系。','Both nullclines coincide. Feasible growth rates must also satisfy the technology restriction.'),240,245)
 if(id==='4.5'||id==='4.8'){
  const first=id==='4.5'
  g=ax(first?'k':'h',first?'h':'k')+f(t=>t*t/.57,first?blue:teal,0,Math.sqrt(.57))+f(t=>first?Math.sqrt(.57*t):t,first?teal:blue)+dot(x(.57),y(.57),copper)+label(295,38,first?'k̇ = 0':'ḣ = 0',first?blue:teal,'start')+label(366,first?105:76,first?'ḣ = 0':'k̇ = 0',first?teal:blue,'end')
  g+=arrow(105,73,20,15)+arrow(285,167,-20,-15)+arrow(115,175,14,-12)+arrow(316,62,-11,12)
  return plot(g,Z('蓝线为物质资本零线，绿线为人力资本零线。各自按正稳态缩放，两线在正象限仅交一次。','Blue is the physical-capital nullcline and green the human-capital nullcline. Axes are rescaled by steady levels. There is one positive intersection.'))
 }
 if(id==='5.8'||id==='5.9'){
  const tech=id==='5.8',A=.25,phi=.6,gamma=A/(1+A-phi)
  const C=tech?gamma:A/(1+A)-1
  const fy=t=>y((t+(tech?0:.83))/(tech?1.75:1.78))
  const seq=(fn,c)=>{let p=curve(j=>[x(j/10),fy(fn(j))],0,10,10);return path(p,c,2)+p.map(v=>dot(...v,c,2.8)).join('')}
  const K=j=>tech?(1-gamma)*(1-phi**j)/(1-phi):-C*(j>0?1:0)
  return plot(ax('j','Δ')+lin(x(0),fy(0),x(1),fy(0),grid,'3 4')+seq(K,blue)+seq(j=>K(j)*A+(tech?phi**j:0),teal)+seq(j=>tech||j===0?C:C+1,copper)+label(193,19,'K',blue)+label(235,19,'Y',teal)+label(279,19,'C',copper)+label(34,232,'0')+label(373,232,'10'),Z('一次单位创新的偏离量，A = ρ = 0.25。','Deviations after a unit innovation, A = ρ = 0.25. ')+(tech?'φ = 0.6.':''))
 }
 return ''
}
