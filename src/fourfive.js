// Diagrams for human capital, business cycles and recursive choice.
// Coordinates are in model units until mapped into an SVG viewport.
function extraFourFive(id){
 if(!/^(?:4\.(?:[1-9]|1[0-2])|5\.(?:[1-7]|1[0-6])|B[1-4])$/.test(id))return ''
 const ink='#22364f',pale='#dce6f2'
 const fmt=t=>String(+t.toFixed(3)).replace('-','−')
 const rect=(x,y,w,h,c)=>'<rect x="'+round(x)+'" y="'+round(y)+'" width="'+round(w)+'" height="'+round(h)+'" fill="'+c+'"/>'
 const legend=keys=>keys.map(([name,c,d],i)=>{
  const x=36+366*(i+.5)/keys.length
  return lin(x-16,15,x+16,15,c,d||'',2.8)+label(x,35,name,c,'middle',13)
 }).join('')
 function chart(X,Y,xt,yt,xname,yname,keys=[],height=284){
  const top=keys.length?69:38,bot=height-49,left=51,right=388
  const x=t=>left+(right-left)*(t-X[0])/(X[1]-X[0])
  const y=t=>bot-(bot-top)*(t-Y[0])/(Y[1]-Y[0])
  const point=([a,b])=>[x(a),y(b)]
  let s=legend(keys)+label(left,top-13,yname,gray,'start',13)+label(407,bot+41,xname,gray,'end',13)
  for(const t of yt)s+=lin(left,y(t),right,y(t),t===0?gray:grid,t===0?'':'3 4',1)+label(left-8,y(t)+4,fmt(t),gray,'end',13)
  for(const t of xt)s+=lin(x(t),bot,x(t),bot+4,gray)+label(x(t),bot+21,fmt(t),gray,'middle',13)
  s+=path([[left,top-4],[left,bot],[right+4,bot]],gray,1.35)
  return {x,y,point,
   add(...pieces){s+=pieces.join('')},
   trace(a,c=blue,w=2.5,d=''){s+=path(a.map(point),c,w,d)},
   fn(f,c=blue,lo=X[0],hi=X[1],d='',w=2.5){s+=path(curve(t=>[x(t),y(f(t))],lo,hi,120),c,w,d)},
   mark(a,b,c=copper,r=4){s+=dot(x(a),y(b),c,r)},
   guide(a,b,c=gray){s+=lin(x(a),bot,x(a),y(b),c,'4 4',1.2)},
   seq(values,c=blue,start=0){values.forEach((v,j)=>{if(j)s+=lin(x(start+j-1),y(values[j-1]),x(start+j),y(v),c,'',1.9)
    s+=dot(x(start+j),y(v),c,3.2)})},
   pointer(a,b,da,db,c=gray,len=17){
    const dx=x(a+da)-x(a),dy=y(b+db)-y(b),m=len/Math.hypot(dx,dy)
    if(Number.isFinite(m))s+=arrow(x(a),y(b),dx*m,dy*m,c)
   },
   html(zh,en){return plot(s,Z(zh,en),420,height)}
  }
 }
 // Fourth-order integration in dilution-adjusted time τ. Keep [τ, x, y].
 function integrate(f,a,b,T=30){
  const data=[[0,a,b]],step=.02
  for(let i=1;i<=Math.round(T/step);i++){
   const next=(d,h)=>f(a+h*d[0],b+h*d[1])
   const p=f(a,b),q=next(p,step/2),r=next(q,step/2),s=next(r,step)
   const inc=j=>step*(p[j]+2*q[j]+2*r[j]+s[j])/6
   a+=inc(0);b+=inc(1)
   if(i%5===0)data.push([step*i,a,b])
  }
  return data
 }
 const level=(f,l=0,r=1)=>{for(let j=0;j<60;j++){const v=(l+r)/2;if(f(v)>0)r=v;else l=v}return (l+r)/2}
 if(id==='4.5'||id==='4.8'){
  const dual=id==='4.5'
  // x and z are k,h for 4.5 but h,k for 4.8, divided by pre-shock stocks.
  const names=dual?['k / k₀*','h / h₀*']:['h / h₀*','k / k₀*']
  const ratio=dual?1.3:Math.pow(1.5,2/3)
  const end=dual?[ratio**2,ratio]:[1.5,2.25]
  const dynamics=(u,v)=>dual?[ratio*Math.cbrt(u*v)-u,Math.cbrt(u*v)-v]:[Math.cbrt(u*v)-u,ratio*Math.cbrt(u*u*v)-v]
  const curveOf=(ch,f,a,b,t,marks=[5])=>{
   ch.trace(t.map(([s,u,v])=>[u,v]),copper,3)
   ch.mark(a,b,copper,3.6)
   for(const i of marks){
    const [,u,v]=t[i]
    ch.pointer(u,v,...f(u,v),copper,13)
   }
  }
  let output=''
  if(dual){
   const c=chart([0,2],[0,2],[0,.5,1,1.5,2],[0,.5,1,1.5,2],...names,[['k̇ = 0',blue],['ḣ = 0',teal],[Z('过渡路径','Trajectories'),copper]],404)
   const f=(u,v)=>[Math.cbrt(u*v)-u,Math.cbrt(u*v)-v]
   c.fn(u=>u*u,blue,0,Math.sqrt(2));c.trace(curve(t=>[t*t,t],0,Math.sqrt(2)),teal)
   for(const [u,v] of [[.22,1.84],[1.84,.22],[.15,.15],[1.87,1.87]])curveOf(c,f,u,v,integrate(f,u,v,30))
   for(const [u,v] of [[.42,1.17],[1.25,.38],[.38,.46],[1.53,1.68],[1.78,1.1],[.66,1.7]])c.pointer(u,v,...f(u,v))
   c.mark(1,1,ink,4.5)
   output+=c.html('双资本的全局收敛。取 α = β = 1/3，以正稳态为单位。蓝线上方 k 增加，绿线下方 h 增加。灰箭头给出局部运动方向，四条橙线从不同初值按原系统积分，最终都趋向 (1, 1)。','Global convergence with two stocks. Set α = β = 1/3 and scale each stock by its positive steady state. Physical capital rises above the blue locus and human capital rises below the green one. Gray arrows show local motion. Four integrated orange paths converge to (1, 1).')
  }
  const q=integrate(dynamics,1,1,dual?30:60)
  const c=chart([0,2.15],[0,dual?2.15:2.75],[0,.5,1,1.5,2],dual?[0,.5,1,1.5,2]:[0,.5,1,1.5,2,2.5],...names,[[Z('原 k̇ = 0','Old k̇ = 0'),gray,'5 4'],[Z('新 k̇ = 0','New k̇ = 0'),blue],['ḣ = 0',teal]],395)
  if(dual){
   c.fn(u=>u*u,gray,0,Math.sqrt(2.15),'5 4',1.8)
   c.fn(u=>u*u/ratio**3,blue);c.trace(curve(t=>[t*t,t],0,Math.sqrt(2.15)),teal)
   c.add(arrow(c.x(.8),c.y(.64)+4,0,c.y(.64/ratio**3)-c.y(.64)-8,blue))
  }else{
   c.fn(u=>u,gray,0,2.15,'5 4',1.8)
   c.fn(u=>1.5*u,blue,0,2.75/1.5);c.fn(u=>u*u,teal,0,Math.sqrt(2.75))
   c.add(arrow(c.x(.72),c.y(.72)-4,0,c.y(1.08)-c.y(.72)+8,blue))
  }
  for(const [u,v] of (dual?[[.4,1.33],[1.46,.42],[.45,.35],[1.94,1.57]]:[[.45,1.45],[1.44,.87],[.4,.35],[2.02,2.34]]))c.pointer(u,v,...dynamics(u,v))
  curveOf(c,dynamics,1,1,q,[5,27])
  c.mark(1,1,ink);c.mark(...end,ink)
  c.add(label(c.x(1)-(dual?6:14),c.y(1)+(dual?-18:-7),'O',ink),label(c.x(end[0])+(dual?4:16),c.y(end[1])+(dual?23:5),'N',ink))
  if(dual)return output+c.html('延伸比较。仍取 α = β = 1/3，单独将物质资本投资率提高 30%。两轴保留原稳态单位。蓝色零线下移，绿色零线不动。橙线从 O 水平向右出发，因为此刻只有 k 的净投资为正。随后 h 也增加，趋于 N = (1.69, 1.30)。','Extension with α = β = 1/3. Raise physical investment’s share alone by 30%, keeping the old units. The blue locus moves down and the green one stays fixed. Only k has positive net investment at O, so the orange path starts horizontally. Both stocks then rise toward N = (1.69, 1.30).')
  output+=c.html('教育部门与储蓄冲击。取 α = γ = φ = 1/3，两种折旧率相同。横轴是 h，纵轴是 k，各除以原稳态。s 乘以 1.5 的 2/3 次方后，直线斜率由 1 变为 1.5。O 处先竖直向上，橙色数值路径随后向右上方趋于 N = (1.5, 2.25)。','Separate education sector. Set α = γ = φ = 1/3 and equal depreciation rates. The axes show h horizontally and k vertically in old steady-state units. Multiplying s by 1.5 raised to 2/3 increases the line’s slope from 1 to 1.5. The integrated orange path starts vertically at O, then rises to the right toward N = (1.5, 2.25).')
  const y1=Math.cbrt(1.5**2*2.25)
  const p=chart([-3,21],[.9,1.9],[-3,0,5,10,15,20],[1,1.2,1.4,1.6,1.8],'τ',Z('人均产出 / 原路径','Output per worker / baseline'),[[Z('旧趋势','Old trend'),gray,'5 4'],[Z('相对水平','Relative level'),copper],[Z('新趋势','New trend'),teal,'5 4']])
  p.fn(()=>1,gray,-3,21,'5 4',1.6);p.fn(()=>y1,teal,0,21,'5 4',1.6)
  p.trace([[-3,1],...q.filter(([t])=>t<=21).map(([t,u,v])=>[t,Math.cbrt(u*u*v)])],copper,3)
  p.mark(0,1);p.add(label(p.x(20),p.y(y1)-8,y1.toFixed(3),teal,'end'))
  return output+p.html('同一条路径上的人均产出。τ = (n + g + δ)t，冲击发生在 0。存量不跳，故比值从 1 连续上升至约 1.717。曲线变平表示原增长率 g 得以恢复，水平差仍在。','Output per worker on the same trajectory, with τ = (n + g + δ)t. Neither stock jumps at time zero. Relative output rises continuously from 1 toward 1.717. As the ratio flattens, growth returns to g and the level gain persists.')
 }
 if(id==='4.1'){
  const c=chart([0,45],[0,1.3],[0,10,20,30,40,45],[0,.25,.5,.75,1,1.25],Z('教育年数 E','Schooling E'),Z('相对人均产出','Relative output per person'),[['n = 1%',blue],['n = 2.5%',teal]])
  for(const [n,color] of [[.01,blue],[.025,teal]]){
   const f=e=>Math.exp(.04*e)*(Math.exp(-n*e)-Math.exp(-45*n))/(1-Math.exp(-45*n))
   const peak=45+Math.log(1-n/.04)/n
   c.fn(f,color);c.guide(peak,f(peak),color);c.mark(peak,f(peak),color)
   c.add(label(c.x(peak)+(n===.01?0:9),c.y(f(peak))+(n===.01?-9:25),peak.toFixed(2),color,n===.01?'middle':'start'))
  }
  return c.html('教育黄金律。T = 45，φ = 0.04。各条曲线都以本国 E = 0 时的人均产出为 1。增加教育提高在职生产率，却会减少工作人口。人口增长放慢时，年轻人占比下降，最优教育年数由 5.77 增至 16.23。','Golden-rule schooling with T = 45 and φ = 0.04. Normalize each economy’s output per person at E = 0 to one. Education raises productivity but reduces the working share. Slower population growth lowers the weight of young cohorts and raises optimal schooling from 5.77 to 16.23 years.')
 }
 if(id==='4.2'){
  const c=chart([-2,5],[0,37],[-2,-1,0,1,2,3,4,5],[0,10,20,30],Z('r − g（百分点）','r − g (percentage points)'),Z('最优教育年数 E*','Optimal schooling E*'),[['T = 40',blue],['T = 50',teal]])
  for(const [T,col] of [[40,blue],[50,teal]]){
   const f=x=>x>=4?0:Math.max(0,T+(Math.abs(x)<1e-8?-25:100*Math.log1p(-x/4)/x))
   c.fn(f,col);c.mark(0,f(0),col)
   c.mark(level(x=>-Math.log1p(-x/4)-T*x/100,.01,3.9999),0,col)
  }
  c.add(lin(c.x(0),c.y(0),c.x(0),c.y(35),gray,'3 4'))
  return c.html('折现与教育选择。φ = 0.04。r 与 g 相等时，最优年数是 T − 25。向右移动代表利率上升或工资增长放缓，远期工资现值减少，最优教育缩短。曲线触底后选择零教育。','Discounting and schooling with φ = 0.04. At r = g, optimal schooling lasts T − 25 years. Moving right raises interest or slows wage growth, reducing the value of future earnings. The flat segment is the zero-schooling corner.')
 }
 if(id==='4.3'||id==='4.4'){
  const quality=id==='4.3'
  const c=chart([0,6],[0,quality?1.3:.68],[0,1,2,3,4,5,6],quality?[0,.4,.8,1.2]:[0,.2,.4,.6],Z('新增教育年数','Extra years of schooling'),Z('对数劳动生产率增量','Change in log output per worker'),
   quality?[[Z('直接效应','Direct effect'),teal],[Z('含质量反馈','With feedback'),blue]]:[[Z('资本不变','Fixed capital'),teal],[Z('资本流动','Mobile capital'),blue]])
  const a=quality?.1:.1*2/3,b=quality?.2:.1
  c.fn(t=>a*t,teal);c.fn(t=>b*t,blue)
  c.add(arrow(c.x(4),c.y(4*a)-4,0,c.y(4*b)-c.y(4*a)+8,copper))
  for(const [s,col] of [[a,teal],[b,blue]]){
   c.mark(4,s*4,col)
   c.add(label(c.x(4)+(s===b?-10:10),c.y(s*4)+(s===b?-4:17),(s*4).toFixed(3),col,s===b?'end':'start'))
  }
  return quality?c.html('教育质量的反馈。令 φ = 0.1，γ = 0.5，固定 A 和 B。教育多四年，直接项为 0.4。收入增加会改善教育质量，后续各轮的贡献相加又得 0.4，共增加 0.8 个对数单位。','Education quality feeds back into income. With φ = 0.1 and γ = 0.5, hold A and B fixed. Four additional years contribute 0.4 directly. Higher income improves quality, adding a further 0.4 over successive rounds for a total log gain of 0.8.'):
   c.html('资本调整放大教育回报。令 α = 1/3，φ = 0.1，劳动人数固定。四年教育使固定资本下的对数产出增加约 0.267。按世界收益率引进资本后，资本也随有效劳动增加，斜率从 (1 − α)φ 提至 φ。','Capital adjustment amplifies the return to education. With α = 1/3, φ = 0.1 and fixed employment, four extra years raise log output by about 0.267 at fixed capital. At the world rental rate capital expands with effective labor, raising the slope from (1 − α)φ to φ.')
 }
 if(id==='4.6'){
  const c=chart([1,2],[0,68],[1,1.25,1.5,1.75,2],[0,16,32,48,64],Z('两种投资率的共同倍数 m','Common investment multiplier m'),Z('稳态倍数','Steady-state ratio'),[['Y/L',blue],['H/L, K/L',teal]])
  c.fn(m=>m**5,blue);c.fn(m=>m**6,teal)
  for(const [n,col] of [[32,blue],[64,teal]]){c.mark(2,n,col);c.add(label(c.x(2)-16,c.y(n)-3,'×'+n,col,'end'))}
  return c.html('双重积累的放大效应。α = 1/3，β = 1/2，两项投资率同比乘 m，且提高后各自仍小于 1。收入倍数为 m⁵，技能与物质资本还要多乘一次 m。横轴比较不同经济体的长期结果。','Amplification with α = 1/3 and β = 1/2. Multiply both investment shares by m while keeping each below one. Output per worker scales by m⁵. Each stock per worker has one extra factor of m. The horizontal axis compares long-run equilibria across economies.')
 }
 if(id==='4.7'){
  let s=''
  for(const [i,name,num,col] of [[0,Z('教育年数','Schooling'),'0.67',teal],[1,Z('其他来源','Other sources'),'1.33',blue]]){
   const x=24+i*124,w=124*(i+1)
   s+=label(x+w/2,28,name,col)+rect(x,45,w,37,col)+label(x+w/2,69,num,'#ffffff')+label(x+w/2,105,i?'2/3':'1/3',col)
  }
  return plot(s,Z('每年约 2% 的增长如何分解。按题给近似，φm = 0.1/15，教育年数增加贡献约 0.67 个百分点。剩余约 1.33 个百分点。这个比例依赖题设中的长期增长公式，受教育年数也有寿命上限。','Decomposing annual growth of about 2%. Under the stated approximation, φm = 0.1/15 contributes about 0.67 percentage points. Other sources account for about 1.33 points. This is a model-based decomposition, and schooling cannot rise beyond a lifetime.'),420,119)
 }
 if(id==='4.9'){
  const c=chart([0,300],[0,8],[0,60,120,180,240,300],[0,2,4,6,8],'t',Z('增长率（%）','Growth rate (%)'),[['gₖ(0) = 1%',blue],['gₖ(0) = 7%',teal],['gₕ',gray,'4 4']])
  c.fn(()=>2,gray,0,300,'4 4',1.8);c.fn(()=>3,copper,0,300,'5 4',1.6)
  for(const [initial,col] of [[1,blue],[7,teal]])c.fn(t=>3/(1+(3/initial-1)*Math.exp(-.015*t)),col)
  c.add(label(c.x(290),c.y(3)-16,'gₖ* = 3%',copper,'end'))
  return c.html('增长率的收敛。α = 0.5，β = 0.75，Baₕ = 0.02。人力资本增速恒为 2%，两条物质资本增速路径分别由下方和上方趋向 3%。纵轴画的是增速，两个存量仍在增长。','Convergence of growth rates. With α = 0.5, β = 0.75 and B times the human-capital share equal to 0.02, H grows at 2%. The two capital growth rates approach 3% from opposite sides. Both stocks keep growing.')
 }
 if(id==='4.10'){
  const c=chart([-.5,1],[0,2.2],[-.5,0,.5,1],[0,.5,1,1.5,2],Z('遗漏部分对观测部分的回归斜率','Slope of omitted on observed component'),Z('总体回归斜率','Population slope'))
  c.fn(x=>1+x);c.fn(()=>1,gray,-.5,1,'4 4',1.5)
  c.mark(0,1);c.mark(.5,1.5);c.guide(.5,1.5)
  c.add(label(c.x(0)-12,c.y(1)-9,'b = 1',gray,'end'),label(c.x(.5)-9,c.y(1.5)-9,'1.5',copper,'end'))
  return c.html('遗漏部分带来的斜率变化。设真实效应 b = 1。横轴为两部分的协方差除以观测部分方差。横坐标为零时斜率等于 b，为 0.5 时斜率为 1.5。图中比较总体投影，有限样本无偏还需额外条件。','How omission changes the slope. Set b = 1. The horizontal axis is the covariance of the two components divided by the variance of the observed component. Zero gives slope b and 0.5 gives 1.5. These are population projections. Finite-sample unbiasedness needs additional assumptions.')
 }
 if(id==='4.11'){
  const box=(x,y,w,text,col)=>rect(x,y,w,38,col)+label(x+w/2,y+24,text,'#ffffff')
  const s=box(130,15,160,Z('地理因素 U','Geography U'),gray)+box(22,126,148,Z('社会基础设施 SI','Institutions SI'),blue)+box(254,126,144,Z('人均收入 y','Income y'),teal)+
   arrow(179,56,-72,65)+arrow(241,56,72,65)+arrow(174,145,76,0,copper)+label(212,135,'b',copper)+
   label(210,90,Z('共同原因','Common cause'),gray)
  return plot(s,Z('一种可能的混杂关系。橙箭头代表待识别的效应。即使 b = 0，地理因素也能同时影响制度和收入，产生强相关。用 U 作为工具会保留它直接指向收入的路径，违反排除限制。','One possible confounder. The orange arrow is the effect of interest. Even at b = 0, geography could create a strong association by influencing both institutions and income. Using U as an instrument would leave its direct path to income, violating exclusion.'),420,182)
 }
 if(id==='4.12'){
  const c=chart([0,1.5],[0,1.9],[0,.25,.5,.75,1,1.25,1.5],[0,.5,1,1.5],Z('终期扰动方差','Variance of terminal disturbance'),Z('终期截面方差','Terminal cross-sectional variance'))
  c.fn(v=>.25+v);c.fn(()=>1,gray,0,1.5,'5 3',1.5)
  c.guide(.75,1);c.mark(.75,1)
  c.add(label(c.x(.24),c.y(1)-10,Z('初始方差','Initial variance'),gray),label(c.x(1.11),c.y(.48),Z('方差扩大','Wider spread'),copper))
  return c.html('负回归斜率与截面离散度。设初始方差为 1，增长回归斜率 β = −0.5。原有差异只留下 0.25 的方差，再加上与初值不相关的终期扰动方差。扰动方差超过 0.75 时，截面差距仍扩大。','A negative growth slope and cross-sectional dispersion. With initial variance one and β = −0.5, the initial differences contribute 0.25 to terminal variance. Add the variance of a disturbance uncorrelated with initial income. Above 0.75, dispersion grows despite the negative slope.')
 }
 if(id==='5.1'){
  const c=chart([0,10],[-14,0],[0,2,4,6,8,10],[-12,-9,-6,-3,0],Z('峰谷间隔（季）','Peak to trough (quarters)'),Z('实际 GDP 变化（%）','Real GDP change (%)'))
  // Peak and trough observations, Statistics Canada 36-10-0104-01.
  for(const [date,t,p,v] of [['1974Q3',2,733798,725998],['1981Q2',6,932933,883087],['1990Q1',9,1169937,1141127],['2008Q3',3,1862358,1779803],['2019Q4',2,2255354,1968126]]){
   const d=100*(v/p-1),col=t===9?teal:t===2&&d< -10?copper:blue
   c.mark(t,d,col,4.5)
   c.add(label(c.x(t)+(t>=8?-10:10),c.y(d)+(t===6?15:t===3?-7:4),date+'  '+fmt(round(d))+'%',col,t>=8?'end':'start',13))
  }
  return c.html('加拿大五次衰退。标注为峰季及实际 GDP 峰谷变化，数据取自加拿大统计局表 36-10-0104-01。最右点持续 9 季，最低点仅持续 2 季。比较底部和上部两个横坐标同为 2 的点，可以直接看出持续期与深度的区别。','Five Canadian recessions. Labels give peak quarters and real GDP changes from Statistics Canada table 36-10-0104-01. The rightmost observation lasted nine quarters. The deepest lasted two. The two observations at two quarters illustrate how widely depth can differ.')
 }
 if(id==='5.2'){
  const rows=[['COE / NI',1,11,1,12],['CIVPART',5,11,6,12],[Z('赤字率','Deficit'),0,4,0,5],['SP500',0,0,1,1],['Baa − Aaa',1,11,1,12],['10Y − 3M',0,10,0,11],['TWEXMMTH',4,6,4,6]]
  let s=label(115,19,Z('原样本','Original'),blue,'start')+label(268,19,Z('扩展样本','Extended'),teal,'start')
  rows.forEach(([name,k,n,r,m],i)=>{
   const y=43+32*i
   s+=label(100,y+4,name,ink,'end',13)
   for(const [a,b,x,col] of [[k,n,115,blue],[r,m,268,teal]]){
    if(b)s+=rect(x,y-5,80,10,pale)+(a?rect(x,y-5,80*a/b,10,col):'')
    s+=label(x+88,y+4,b?a+'/'+b:'—',col,'start',13)
   }
  })
  return plot(s,Z('衰退期间各指标下降的频率。色条占比为下降次数除以可用次数，右列加入 2019Q4 至 2020Q2。空缺表示没有完整观测。SP500 只有一次可用，TWEXMMTH 在新增谷季前已结束。均值的符号还取决于每次变动的幅度。','Frequency of declines during recessions. Each bar gives declines divided by available episodes. The right column adds 2019Q4–2020Q2. A dash means no complete observations. SP500 has one usable episode, and TWEXMMTH ends before the new trough. The mean also depends on magnitudes.'),420,256)
 }
 if(id==='5.3'){
  const c=chart([0,3],[-.04,.10],[0,1,2,3],[-.04,0,.04,.08],'t',Z('对数技术的趋势偏离','Log technology gap'),[[Z('第 0 期预测','Forecast at 0'),blue],[Z('假设的一次实现','One scenario'),copper]])
  c.seq([.08,.048,.0288,.01728]);c.seq([.08,.008,-.0252,.00488],copper)
  return c.html('条件预测与一次实现。初始偏离 0.08，ρₐ = 0.6。蓝线把未来创新的条件均值设为零。橙线采用示例创新 −0.04、−0.03、0.02。第 1 期的预测误差会有 60% 传到下一期。两条线加回相同趋势就得到对数水平。','Conditional forecast and one realization. The initial gap is 0.08 and persistence is 0.6. Blue sets future innovations to their conditional means of zero. Orange uses illustrative innovations −0.04, −0.03 and 0.02. Each forecast error carries over with weight 0.6. Add back the same trend to recover log levels.')
 }
 if(id==='5.4'){
  const c=chart([.7,1.5],[.3,2.2],[.7,.9,1.1,1.3,1.5],[.5,1,1.5,2],'w₁ / w₂','(1 − ℓ₁) / (1 − ℓ₂)',[['γ = 0.5',blue],['γ = 1',teal],['γ = 2',copper]])
  c.guide(1,1)
  for(const [g,col] of [[.5,blue],[1,teal],[2,copper]])c.fn(u=>u**(-1/g),col)
  c.mark(1,1,ink)
  return c.html('跨期闲暇替代。令 1 + r = exp(ρ)，使两者恰好抵消。相对工资提高时，第一期闲暇相对减少。γ 越大，弹性绝对值 1/γ 越小，曲线越平缓。','Intertemporal leisure substitution. Set the gross return equal to exp(ρ) so that interest and discounting cancel. A higher relative wage reduces first-period leisure relative to second-period leisure. A larger γ lowers the absolute elasticity 1/γ and flattens the response.')
 }
 if(id==='5.5'){
  const c=chart([1,4],[.2,.56],[1,1.5,2,2.5,3,3.5,4],[.2,.3,.4,.5],Z('工资倍数 m','Wage multiplier m'),'ℓ₁ = ℓ₂',[['Z = 0',blue],['Z = 1',teal]])
  c.fn(()=>.5,blue);c.fn(m=>.5-1/(3.8*m),teal)
  c.mark(1,.5-1/3.8,teal);c.mark(4,.5-1/15.2,teal)
  return c.html('工资与初始财富。令两期工资均为 m，b = 1，贴现因子为 0.9，总回报为 1/0.9。两期工时相同。零财富时工时恒为 0.5。有一单位财富时，它相对工资的价值随 m 上升而下降，两期工时同时提高。','Wages and initial wealth. Set both wages to m, b = 1, the discount factor to 0.9 and the gross return to 1/0.9. Hours coincide across periods. With zero wealth they stay at 0.5. With one unit of wealth its value relative to wages declines as m rises, increasing hours in both periods.')
 }
 if(id==='5.6'){
  const c=chart([.55,1.24],[.4,2.15],[.6,.8,1,1.2],[.5,1,1.5,2],'C₁',Z('边际效用与边际成本','Marginal benefit and cost'),[['1 / C₁',blue],[Z('固定回报','Certain cost'),teal],[Z('随机回报','Expected cost'),copper]])
  const cost=x=>.5*(.6/(2-.6*x)+1.4/(2-1.4*x)),root=level(x=>cost(x)-1/x,.55,1)
  c.fn(x=>1/x,blue);c.fn(x=>1/(2-x),teal);c.fn(cost,copper,.55,1.16)
  for(const [t,col] of [[1,teal],[root,copper]]){
   c.guide(t,1/t,col);c.mark(t,1/t,col)
  }
  c.add(label(c.x(root),c.y(1/root)-22,root.toFixed(3),copper))
  return c.html('仅第二期有收入时的借款选择。Y₂ = 2，总回报固定为 1，或等概率为 0.6 和 1.4。借款的预期边际成本高于确定情形，最优 C₁ 从 1 左移。橙线只画至 1.16，再往右会迅速上升。','Borrowing with income only in period two. Set Y₂ = 2. The gross return is either certain at 1 or equally likely to be 0.6 and 1.4. Risk raises expected marginal cost, shifting optimal C₁ left from 1. The orange curve is shown to 1.16 and rises rapidly beyond it.')
 }
 if(id==='5.7'){
  const s=label(104,22,Z('本期每人','Per member now'),blue)+label(315,22,Z('下期每人','Per member next period'),teal)+
   rect(18,37,171,40,blue)+rect(231,37,171,40,teal)+label(104,62,Z('多劳动 dℓ','Work dℓ more'),'#fff')+label(316,62,Z('少劳动 Δℓ','Work Δℓ less'),'#fff')+
   arrow(104,82,0,37,blue)+arrow(316,120,0,-37,teal)+label(94,106,'× wₜ',blue,'end')+label(326,106,'÷ wₜ₊₁',teal,'start')+
   label(78,141,'wₜ dℓ',blue)+label(326,141,'wₜ₊₁ Δℓ',teal)+arrow(108,136,169,0,copper)+label(192,162,Z('乘总回报，再除以人口倍数','Gross return ÷ population factor'),copper)
  return plot(s,Z('保持两期消费不变。把本期多劳动的收入全部储蓄，下期总回报先按新增人口摊薄，再按下期工资换成闲暇。每个状态可减少的工时为 wₜ(1 + rₜ₊₁)dℓ 除以人口增长倍数与 wₜ₊₁ 的乘积。','Keep consumption fixed in both periods. Save the extra earnings, divide the proceeds among next period’s members, then convert each share into leisure at the realized wage. The resulting reduction in hours is state dependent.'),420,179)
 }
 if(id==='5.10'){
  const K=(1/3)/.04,replace=.025*K,net=Math.expm1(.0075)*K,investment=replace+net
  const row=(y,items)=>{
   let x=15
   return items.map(([name,s,col])=>{
    const w=390*s
    const g=rect(x,y,w,43,col)+label(x+w/2,y+26,name,'#fff','middle',13)
    x+=w;return g
   }).join('')
  }
  const s=label(15,20,Z('季度产出 Y = 100%','Quarterly output Y = 100%'),gray,'start')+
   row(32,[['C  '+(100*(.8-investment)).toFixed(2)+'%',.8-investment,blue],['I  '+(100*investment).toFixed(2)+'%',investment,teal],['G  20%',.2,copper]])+
   label(15,104,Z('总投资 I 的用途（占 Y 的比重）','Investment uses (shares of Y)'),gray,'start')+
   row(116,[[Z('折旧补偿','Replacement')+'  '+(100*replace).toFixed(2)+'%',replace/investment,teal],[Z('净额','Net')+'  '+(100*net).toFixed(2)+'%',net/investment,ink]])
  return plot(s,Z('季度校准。上条将产出分为消费、总投资和政府购买。下条放大总投资，百分数仍以产出为分母。由 K/Y = 8.3333，补偿折旧需要 20.83%，维持资本增长还需约 6.27%。各项独立四舍五入。','Quarterly calibration. The top bar divides output among consumption, investment and purchases. The lower bar enlarges investment alone, with labels still relative to output. At K/Y = 8.3333, replacement takes 20.83% and net accumulation about 6.27%. Shares are rounded independently.'),420,179)
 }
 if(id==='5.11'||id==='B1'){
  const planner=id==='5.11',discount=.9,alpha=1/3,s=alpha*discount,coef=alpha/(1-s)
  const c=chart([0,1],[0,5.5],[0,.2,.4,.6,.7,.8,1],[0,1,2,3,4,5],'Cₜ / Yₜ',Z('边际价值 × Yₜ','Marginal value × Yₜ'),[[Z('当期消费','Consume today'),blue],[Z('留给下期','Carry forward'),teal]])
  c.fn(u=>1/u,blue,1/5.5,1);c.fn(u=>discount*coef/(1-u),teal,0,1-discount*coef/5.5)
  c.guide(1-s,1/(1-s));c.mark(1-s,1/(1-s))
  c.add(label(c.x(.7)-8,c.y(1/.7)-19,'0.70',copper,'end'))
  let out=c.html('消费一阶条件。取 α = 1/3，贴现因子为 0.9。横轴上每多消费一点，蓝色边际收益下降，绿色延续价值损失上升。代入价值函数的资本系数 10/21 后，两条曲线在消费份额 0.70 处相交。产出水平已约去。','Consumption first-order condition. Set α = 1/3 and discount factor 0.9. As the consumption share rises, the blue benefit falls and the green cost in continuation value rises. With log-capital coefficient 10/21, the two curves meet at a consumption share of 0.70. The output level cancels.')
  if(!planner){
   const x=t=>44+t*230,y=t=>359-t*230
   let g=label(44,21,'Kₜ₊₁ / K*',gray,'start')+label(388,394,'Kₜ / K*',gray,'end')
   g+=path([[44,34],[44,359],[365,359]],gray,1.3)+lin(x(0),y(0),x(1.37),y(1.37),gray,'5 4',1.5)
   for(const t of [0,.5,1])g+=label(x(t),378,t)+label(32,y(t)+5,t,gray,'end')
   g+=path(curve(u=>[x(u**3),y(u)],0,Math.cbrt(1.37)),blue,2.6)
   let k=.125
   for(let i=0;i<5;i++){
    const next=Math.cbrt(k)
    g+=path([[x(k),y(i?k:0)],[x(k),y(next)],[x(next),y(next)]],copper,1.9)
    if(i<2)g+=arrow(x(k),y(next)+25,0,-16,copper)+arrow(x(next)-25,y(next),16,0,copper)
    k=next
   }
   g+=dot(x(1),y(1),ink)+label(x(1)-10,y(1)-12,'(1, 1)',ink,'end')+label(x(1.2),y(1.32),'45°',gray)
   return out+plot(g,Z('从策略回到资本路径。将 K 除以稳态 K*，此时投资占产出 30%，下一期资本比值等于本期比值的立方根。以 1/8 为起点，竖直读蓝线，再水平回到 45° 线，依次得到 1/2、约 0.794 和接近 1 的数列。','From policy to capital. Divide K by K*. With investment equal to 30% of output, the next normalized stock is the cube root of the current one. Starting at 1/8, read up to the blue curve and across to the identity line to obtain 1/2, about 0.794 and eventually 1.'),410,406)
  }
  const l=chart([0,1],[0,5.5],[0,.2,.4,.6,.8,1],[0,1,2,3,4,5],'ℓₜ',Z('每多工作一单位','Per extra unit of work'),[[Z('产出的效用价值','Value of output'),blue],[Z('闲暇损失','Lost leisure'),teal]])
  const p=(1-alpha)/(1-s),hours=p/(p+1)
  l.fn(u=>p/u,blue,p/5.5,1);l.fn(u=>1/(1-u),teal,0,1-1/5.5)
  l.guide(hours,1+p);l.mark(hours,1+p)
  l.add(label(l.x(hours),l.y(1+p)-21,hours.toFixed(3),copper))
  out+=l.html('劳动一阶条件。取 b = 1，把上一图的消费份额 0.70 代回。多工作一单位的收益为 (1 − α)/(0.70 ℓ)，代价为 1/(1 − ℓ)。交点给出工时 20/41。给定份额后，技术和资本都没有出现在这两条曲线中。','Labor first-order condition. Set b = 1 and insert the consumption share 0.70 from the previous graph. An extra hour yields (1 − α)/(0.70 ℓ) and costs 1/(1 − ℓ). Hours are 20/41 at the crossing. Neither technology nor capital remains in these expressions.')
  const b=chart([0,.8],[0,.8],[0,.2,.4,.6,.8],[0,.2,.4,.6,.8],'βₖ','βₖ′',[[Z('系数更新','Updated coefficient'),blue],[Z('系数不变','Fixed coefficient'),gray,'4 4']],396)
  b.fn(x=>x,gray,0,.8,'4 4',1.6);b.fn(x=>alpha*(1+discount*x),blue)
  let v=0
  for(let j=0;j<5;j++){
   const next=alpha*(1+discount*v)
   b.trace([[v,v],[v,next],[next,next]],copper,1.9);v=next
  }
  b.mark(coef,coef,ink);b.add(label(b.x(coef),b.y(coef)-16,'10/21',ink))
  return out+b.html('资本系数从哪里来。代回政策后，ln Y 的系数是 1 + 0.9βₖ。由于 ln Y 中 ln K 的系数为 1/3，更新式为 βₖ′ = 1/3 + 0.3βₖ。橙色折线从零开始反复更新，收敛到灰色等值线与蓝线交点 10/21。','Where the capital coefficient comes from. After substitution the coefficient on log output is 1 + 0.9βₖ. Log capital carries weight 1/3 in log output, so βₖ′ = 1/3 + 0.3βₖ. The orange steps iterate from zero toward the intersection at 10/21.')
 }
 if(id==='5.12'){
  const c=chart([0,4],[0,14],[0,1,2,3,4],[0,3,6,9,12],'Yₜ₊₁',Z('逐状态取值','Value in each state'),[['1 + rₜ₊₁',blue],['cₜ₊₁',teal],['(1 + rₜ₊₁) / cₜ₊₁',copper]])
  // N = 1, K' = 0.1. Only positive output states are admissible.
  c.fn(u=>u/.3,blue,.15,4);c.fn(u=>.7*u,teal,.15,4);c.fn(()=>1/.21,copper,.15,4)
  for(const u of [1,3]){c.mark(u,u/.3,blue);c.mark(u,.7*u,teal);c.mark(u,1/.21,copper)}
  return c.html('技术过程更换后为何可以约去产出。令人口为 1，α = 1/3，贴现因子为 0.9，Kₜ₊₁ = 0.1。下一期产出变化时，总回报和消费同比移动，二者的比值始终为 100/21。这个抵消在每个正产出状态都成立，先于取期望。','Why output cancels for other technology processes. Set population to one, α = 1/3, the discount factor to 0.9 and next capital to 0.1. Gross return and consumption vary proportionally with future output, so their ratio stays at 100/21. Cancellation holds in every positive-output state before taking expectations.')
 }
 if(id==='5.13'||id==='B4'){
  const skills=id==='B4'
  const c=chart([0,.8],[0,2.5],[0,.2,.4,.6,.8],[0,.5,1,1.5,2,2.5],'ℓ',Z('乘以工时后的边际条件','Marginal terms times hours'),skills?[[Z('闲暇成本','Leisure cost'),blue],[Z('只看当期','Current only'),gray,'4 4'],[Z('计入技能','With skill'),teal]]:[['γ = 1',blue],['γ = 2',teal],[Z('劳动收益','Work benefit'),gray,'5 3']])
  const cost=(l,g)=>l/(1-l)**g
  if(skills){
   const benefit=1+.9*.5*.2/(1-.9*.8)
   c.fn(l=>cost(l,1),blue,0,2.5/3.5);c.fn(()=>1,gray,0,.8,'4 4',1.6);c.fn(()=>benefit,teal)
   for(const [v,col] of [[1,gray],[benefit,teal]]){
    const t=v/(v+1);c.guide(t,v,col);c.mark(t,v,col)
    c.add(label(c.x(t)-10,c.y(v)+(v===1?42:-14),t.toFixed(3),col,'end',13))
   }
   return c.html('技能带来的额外回报。取 β = 0.9，α = 0.5，δ = 0.2，b = 1。用稳态包络条件消去技能的影子价值，劳动收益从 1 提高到约 1.321。蓝线与绿线的交点给出稳态工时约 0.569，高于只看当期时的 0.5。','Extra returns from learning. Set β = 0.9, α = 0.5, δ = 0.2 and b = 1. Using the steady-state envelope condition to eliminate the shadow value of skills raises the work benefit from 1 to about 1.321. Steady hours rise from the static 0.5 to about 0.569.')
  }
  const v=(2/3)/.7
  c.fn(()=>v,gray,0,.8,'5 3',1.8)
  for(const [g,col] of [[1,blue],[2,teal]]){
   const t=level(u=>cost(u,g)-v)
   c.fn(u=>cost(u,g),col,0,level(u=>cost(u,g)-2.5));c.guide(t,v,col);c.mark(t,v,col)
   c.add(label(c.x(t)+(g===1?10:-10),c.y(v)+(g===1?21:-11),t.toFixed(3),col,g===1?'start':'end'))
  }
  return c.html('闲暇曲率与工时。α = 1/3，b = 1，人口恒定，贴现因子为 0.9。储蓄率不变，劳动收益线固定在 (1 − α)/0.7。γ 从 1 提高到 2，给定工时的闲暇成本上升，最优工时左移。','Leisure curvature and hours. Set α = 1/3 and b = 1, with constant population and a discount factor of 0.9. Saving is unchanged, so the benefit line remains at (1 − α)/0.7. Raising γ from 1 to 2 increases the cost of forgone leisure and moves the optimal hours left.')
 }
 if(id==='5.14'){
  const c=chart([-1,9],[-.08,1.1],[-1,0,1,2,3,4,5,6,7,8,9],[0,.25,.5,.75,1],'t',Z('对数偏离（百分点）','Log deviation (percentage points)'),[[Z('技术','Technology'),blue],[Z('产出','Output'),teal]])
  const a=[0],y=[0]
  for(let i=0;i<10;i++){
   a.push(.8**i);y.push(y.at(-1)/3+2/3*a.at(-1))
  }
  c.seq(a,blue,-1);c.seq(y,teal,-1)
  return c.html('剥离趋势后的一次技术创新。α = 1/3，ρₐ = 0.8。第 0 期技术比趋势高 1 个对数百分点，此后创新为零。产出当期只响应 2/3 个百分点，上期产出偏离经资本继续传递，产出响应在下一期达到峰值。','Response to one technology innovation after detrending. Set α = 1/3 and persistence to 0.8. Technology is one log percentage point above trend at time zero, with no further innovations. Output responds by 2/3 of a point on impact. Lagged output feeds into capital and the response peaks one period later.')
 }
 if(id==='5.15'){
  // Hold A, L, G, C fixed as in (a). K* is one current unit.
  const d=Math.exp(.0075),slope=1.015/d
  const exact=u=>100*Math.log((.975*Math.exp(u/100)+.12*Math.exp(u/300)-(.975+.12-d))/d)
  const c=chart([-40,40],[-.4,.04],[-40,-20,0,20,40],[-.4,-.3,-.2,-.1,0],Z('本期资本对数偏离（百分点）','Log capital gap today (pp)'),Z('下期资本的近似误差（对数百分点）','Next capital error (log pp)'))
  const gap=u=>exact(u)-slope*u
  c.fn(gap,blue);c.mark(0,0)
  for(const t of [-20,20]){c.mark(t,gap(t),teal);c.add(label(c.x(t)+(t<0?7:-7),c.y(gap(t))+24,fmt(gap(t)),teal,t<0?'start':'end'))}
  return c.html('固定其余变量时，一阶近似有多准。使用 5.10 的季度校准，将精确的下期资本对数偏离减去 λ₁ 倍的本期偏离。原点附近误差一阶为零，偏离加大后误差更明显。这里只检验资本的偏导数，没有代入劳动和消费政策。','Accuracy of the partial linearization using the quarterly calibration of 5.10. Subtract λ₁ times the current log capital gap from the exact next-period gap while holding other inputs fixed. The error vanishes to first order at zero. Labor and consumption policies have yet to be substituted.')
 }
 if(id==='5.16'){
  const results=[[-.553,.0582],[.5886,.0645],[-.0519,.0639],[.0897,.0644],[-.0066,.058],[.06687,.06585]]
  const c=chart([-.55,5.55],[-.72,.72],[0,1,2,3,4],[-.6,-.3,0,.3,.6],Z('滞后季数','Quarterly lag'),Z('估计系数 ± 1 个标准误','Coefficient ± one standard error'))
  results.forEach(([v,se],j)=>{
   const col=j===5?copper:blue,u=c.x(j)
   c.add(lin(u,c.y(0),u,c.y(v),grid,'',4),lin(u,c.y(v+se),u,c.y(v-se),col,'',2))
   for(const t of [v-se,v+se])c.add(lin(u-6,c.y(t),u+6,c.y(t),col,'',1.8))
   c.mark(j,v,col)
  })
  c.add(label(c.x(5),c.y(-.72)+18,'B',copper),lin(c.x(4.5),c.y(-.72),c.x(4.5),c.y(.72),gray,'4 4'),label(c.x(5),c.y(.06687+.06585)-10,'0.067',copper))
  return c.html('M2 四阶式，1960Q2 至 2026Q3。蓝点从当期排到滞后四季，橙点 B 为累计系数，误差棒各取一个常规标准误。当前与滞后一期方向相反，相加后接近零。累计标准误使用系数协方差矩阵，不能把各棒长度相加。','M2 regression with four lags, 1960Q2–2026Q3. Blue points show the current and lagged coefficients. Orange B is their sum. Bars span one conventional standard error on each side. The first two effects largely offset. The standard error of the sum uses the covariance matrix of the estimates.')
 }
 if(id==='B2'){
  const c=chart([-.75,1.25],[.1,1.45],[-.5,0,.5,1],[.25,.5,.75,1,1.25],'a',Z('储蓄的边际收益与成本','Marginal benefit and cost of saving'),[[Z('未来消费收益','Future benefit'),teal],[Z('当期消费损失','Current cost'),blue]])
  const root=(.9*1.1*2-3)/(1.1*1.9)
  const cost=a=>1/(2-a),income=a=>.99/(3+1.1*a)
  c.add(rect(c.x(-.75),c.y(1.45),c.x(0)-c.x(-.75),c.y(.1)-c.y(1.45),'#f4ebe3'),label(c.x(-.375),c.y(1.24),Z('不可行','Infeasible'),copper))
  c.add(lin(c.x(0),c.y(.1),c.x(0),c.y(1.45),gray,'4 4'))
  for(const [f,col] of [[cost,blue],[income,teal]]){
   c.fn(f,col,-.75,0,'4 3',1.8);c.fn(f,col,0,1.25);c.mark(0,f(0),col)
  }
  c.mark(root,cost(root))
  c.add(label(c.x(root),c.y(cost(root))-19,fmt(root),copper),label(c.x(0)+9,c.y(.5)-17,'0.50',blue,'start'),label(c.x(0)+10,c.y(.33)+19,'0.33',teal,'start'))
  return c.html('借贷约束生效。按题给的 y₀ = 2，y₁ = 3，R = 1.1，β = 0.9，无约束交点需要借款约 0.488。可行域从 a = 0 开始，此处储蓄的边际成本 0.50 已大于边际收益 0.33。因此最优储蓄为零，Euler 条件取严格不等号。','A binding borrowing constraint. With y₀ = 2, y₁ = 3, R = 1.1 and β = 0.9, the unrestricted crossing requires borrowing about 0.488. Feasibility starts at a = 0. There the marginal cost of 0.50 already exceeds the benefit of 0.33. Saving is zero and the Euler inequality is strict.')
 }
 if(id==='B3'){
  const c=chart([0,5],[-1.55,2.55],[0,1,2,3,4,5],[-1,0,1,2],'t','ln c(t)',[[Z('竞争均衡','Competitive'),blue],[Z('规划者','Planner'),teal]])
  const t0=Math.log(.6/.25)/.35
  c.fn(t=>Math.log(.6)+.4*t,blue);c.fn(t=>Math.log(.25)+.75*t,teal)
  c.guide(t0,Math.log(.6)+.4*t0);c.mark(t0,Math.log(.6)+.4*t0)
  c.add(label(c.x(t0)+13,c.y(-.74),'t ≈ '+t0.toFixed(2),copper,'start'))
  return c.html('私人回报和社会回报。令初始资本为 1，α = 0.65，ρ = 0.25。规划者初始只消费 0.25，低于竞争均衡的 0.60。内部化知识外部性后，消费增速从 0.4 升至 0.75，规划者消费在约 2.50 个时间单位后反超。','Private and social returns. Set initial capital to 1, α = 0.65 and ρ = 0.25. The planner initially consumes 0.25 versus 0.60 under competition. Internalizing knowledge spillovers raises consumption growth from 0.4 to 0.75. The planner’s level overtakes competitive consumption after about 2.50 time units.')
 }
 return ''
}
