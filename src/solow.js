// Chapter 1. Every numeric example uses the units and reference path in its caption.
function extraOne(id){
 if(!/^1\.(?:[1-9]|1[0-7])$/.test(id)||id==='1.2')return ''
 const {exp,sqrt,log}=Math, yr=Z('冲击后年数','Years since the shock'),time=Z('年数','Years'),dashed='5 4'
 const investment=Z('投资','Investment'),rate=Z('年增长率 (%)','Annual growth (%)'),index=Z('相对原路径 (%)','Percent of original path')
 const m=Z('持平投资','Break-even'),real=Z('实际投资','Actual'),prior=Z('原路径','Baseline'),after=Z('新路径','New path')
 const t80=[0,20,40,60,80],t100=[0,20,40,60,80,100],ink='#18334d'
 const number=v=>String(+v.toFixed(4)).replace('-','−')
 // Keep the key above the data. Coordinates and scales remain explicit in each call.
 function chart(xName,yName,xt,yt,key,draw,cn,en){
  const x0=xt[0],x1=xt[xt.length-1],y0=yt[0],y1=yt[yt.length-1]
  const x=u=>48+340*(u-x0)/(x1-x0),y=v=>218-164*(v-y0)/(y1-y0)
  let g=label(48,17,yName,ink,'start',14)+label(218,262,xName,ink)
  key.forEach(([s,c,d],i)=>{
   const l=key.length===3?[34,146,272][i]:42+i*184
   g+=lin(l,37,l+19,37,c,d||'',2.6)+label(l+25,41,s,c,'start',13)
  })
  for(const t of yt)g+=lin(48,y(t),388,y(t),t===0?gray:grid,t===0?'':'2 4',1)+label(39,y(t)+4,number(t),gray,'end',12.5)
  for(const t of xt)g+=lin(x(t),218,x(t),223,gray)+label(x(t),238,number(t),gray,'middle',12.5)
  g+=lin(48,54,48,218,gray,'',1.2)+lin(48,218,388,218,gray,'',1.2)
  const seg=(a,b,u,v,c=gray,d='',w=1.4)=>{g+=lin(x(a),y(b),x(u),y(v),c,d,w)}
  const vline=(a,b,c=gray)=>seg(a,y0,a,b,c,'3 4',1.1)
  const mark=(a,b,c=copper,r=3.7)=>{g+=dot(x(a),y(b),c,r)}
  const text=(a,b,s,c=ink,align='middle')=>{g+=label(x(a),y(b),s,c,align,13)}
  const vec=(a,b,u,v,c=copper)=>{g+=arrow(x(a),y(b),x(u)-x(a),y(v)-y(b),c)}
  const line=(f,c=blue,d='',a=x0,b=x1,w=2.45)=>{
   // Sample more densely at the origin of concave production functions.
   g+=path(curve(p=>{const u=a+(b-a)*(a===0?p*p:p);return [x(u),y(f(u))]},0,1,100),c,w,d)
  }
  draw({line,seg,vline,mark,text,vec})
  return plot(g,Z(cn,en),412,269)
 }
 function shift(a,s0,s1,d0,d1,kmax,imax,cn,en){
  const moved=d0!==d1,pow=1/(1-a)
  const old=(s0/d0)**pow,next=(s1/d1)**pow
  const key=moved?[[real,blue],[Z('原持平线','Old break-even'),gray,dashed],[Z('新持平线','New break-even'),copper]]:
   [[m,teal],[Z('原实际线','Old sf(k)'),gray,dashed],[Z('新实际线','New sf(k)'),blue]]
  return chart('k',investment,[0,kmax/4,kmax/2,3*kmax/4,kmax],[0,imax/4,imax/2,3*imax/4,imax],key,({line,vline,mark,vec})=>{
   vline(old,old*d0)
   vline(next,next*d1,copper)
   if(moved){
    line(k=>s0*k**a)
    line(k=>d0*k,gray,dashed)
    line(k=>d1*k,copper)
   }else{
    line(k=>d0*k,teal)
    line(k=>s0*k**a,gray,dashed)
    line(k=>s1*k**a)
   }
   mark(old,old*d0,gray)
   mark(next,next*d1,copper)
   vec(old,.08*imax,next,.08*imax)
  },cn,en)
 }
 if(id==='1.1'){
  return chart(time,Z('对数相对初值的变化','Change in log level'),[0,2,4,6,8,10],[0,.2,.4,.6],[['XY',blue],['X/Y',teal],['aX²',copper]],({line})=>{
   line(t=>.05*t);line(t=>.01*t,teal);line(t=>.06*t,copper)
  },'对数图上的斜率。令 X 和 Y 每年分别以 3% 和 2% 连续增长。乘积年增速为 5%，比值为 1%，aX² 为 6%。各线都减去自身初值的对数，常数 a 因而消去。','Slopes on a log scale. With continuous growth of 3% for X and 2% for Y, the product grows at 5%, the ratio at 1% and aX² at 6%. Subtracting each initial log level removes the constant a.')
 }
 if(id==='1.3'){
  // A common transformed state z = k^(1−α) governs all three paths in (b).
  const z=t=>.25/.13+(.25/.11-.25/.13)*exp(-.6*.13*t)
  const ratio=t=>z(t)/z(0)
  return shift(.5,.2,.2,.12,.08,8,1,
   '(a) 折旧率下降。取 α = 0.5、s = 0.2，n + g + δ 从 0.12 降至 0.08。持平线绕原点下转。原交点处实际投资超过新持平投资，资本从 2.78 逐渐升至 6.25。',
   '(a) Lower depreciation. With α = 0.5 and s = 0.2, n + g + δ falls from 0.12 to 0.08. The break-even line pivots down. Investment now exceeds break-even at the old intersection, so k rises from 2.78 to 6.25.')+
   shift(.4,.25,.25,.11,.13,5,.8,
   '(b) 技术进步加快。取 α = 0.4、s = 0.25、n = 2%、δ = 8%，g 从 1% 升至 3%。每单位有效劳动需要配备更多新增资本才能维持原 k。持平线变陡，正交点左移。',
   '(b) Faster technical progress. Set α = 0.4, s = 0.25, n = 2% and δ = 8%. As g rises from 1% to 3%, investment must cover more new efficiency units just to maintain k. The break-even line steepens and the positive intersection moves left.')+
   chart(yr,index,t80,[70,80,90,100],[['k',blue],['y, c',teal]],({line})=>{
    line(t=>100*ratio(t)**(1/.6));line(t=>100*ratio(t)**(.4/.6),teal)
   },'(b) 单位有效劳动的数量。沿用上图参数，令冲击前处于稳态。A 的水平连续，k、y 和 c 当期均不跳。随 k 下降，y 与 c 按相同百分比减少，幅度小于 k。','(b) Quantities per effective worker. Start at the old steady state with the parameters above. Since the level of A is continuous, k, y and c do not jump. Output and consumption fall together in percentage terms, less than capital.')+
   chart(yr,Z('年率 (%)','Annual rate (%)'),[-10,0,20,40,60,80],[0,3,6,9,12,15],[['g(Y/L)',blue],['r',copper]],({line,seg,mark})=>{
    const growth=t=>100*(.03+.4*(.25/z(t)-.13)),r=t=>100*(.4/z(t)-.08)
    seg(-10,1,0,1,blue,'',2.4);seg(0,1,0,growth(0),blue,dashed)
    seg(-10,r(0),0,r(0),copper,'',2.4);line(growth,blue,'',0);line(r,copper,'',0)
    mark(0,growth(0),blue);mark(0,r(0))
   },'(b) 换成人均口径。冲击发生在第 0 年。人均产出增速先从 1% 跳到 2.2%，再趋近 3%。资本相对稀缺使净回报 r 从 9.6% 逐渐升到 12.8%。',
   '(b) Per worker. At year 0 output growth per worker jumps from 1% to 2.2%, then approaches 3%. As capital becomes relatively scarce, the net return r gradually rises from 9.6% to 12.8%.')+
   chart('k',investment,[0,.5,1,1.5,2,2.5],[0,.1,.2,.3,.4],[['α = 0.3',gray,dashed],['α = 0.6',blue],[m,teal]],({line,mark,vline,vec})=>{
    vline(1,.2);line(k=>.2*k**.3,gray,dashed);line(k=>.2*k**.6)
    for(const d of [.3,.15]){
     const u=(.2/d)**(1/.7),v=(.2/d)**(1/.4)
     line(k=>d*k,teal,'',0,Math.min(.4/d,2.5),1.65)
     mark(u,d*u,gray);mark(v,d*v,blue);vec(u,.03,v,.03)
    }
    mark(1,.2,copper)
   },'(c) 指数上升。s = 0.2，橙点 k = 1 固定。两条绿线代表两个独立例子。持平斜率为 0.3 时，稳态从 0.56 左移至 0.36。斜率为 0.15 时，它从 1.51 右移至 2.05。','(c) A larger exponent. With s = 0.2 both curves pass through the orange point at k = 1. The green lines are separate cases. With a break-even slope of 0.3, the steady state moves left from 0.56 to 0.36. With slope 0.15, it moves right from 1.51 to 2.05.')+
   shift(.5,.2,.25,.1,.1,8,.8,
    '(d) 努力增加。固定 s = 0.2 和原有效劳动单位。产出由 √k 变为 1.25√k，实际投资由 0.2√k 变为 0.25√k，持平投资仍为 0.1k。正稳态从 4 增至 6.25。',
    '(d) Greater effort. Keep s = 0.2 and the original efficiency units. Output rises from √k to 1.25√k and investment from 0.2√k to 0.25√k. Break-even investment stays at 0.1k. The steady state rises from 4 to 6.25.')
 }
 if(id==='1.4'){
  const z=t=>1-(1-2**(-2/3))*exp(-.04*t)
  return chart(yr,index,[-10,0,20,40,60,80,100],[40,60,80,100],[['k',blue],['y',teal],[prior,gray,dashed]],({line,seg,mark})=>{
   seg(-10,100,100,100,gray,dashed);seg(-10,100,0,100,blue,'',2.6)
   seg(0,100,0,50,blue,dashed,2)
   for(const [p,c] of [[1.5,blue],[.5,teal]]){line(t=>100*z(t)**p,c,'',0);mark(0,100*z(0)**p,c)}
  },'劳动人数在第 0 年翻倍。取 α = 1/3、n = 0、g + δ = 0.06。原稳态均为 100。资本密度立即减半，单位有效劳动产出降至 79.37。此后人口增速仍为零，两者都回到 100。','The workforce doubles in year 0. Set α = 1/3, n = 0 and g + δ = 0.06. With initial values of 100, capital per effective worker immediately halves and output per effective worker falls to 79.37. Both recover to 100 because population growth remains zero.')+
   chart(yr,index,[-10,0,20,40,60,80,100],[100,125,150,175,200],[['Y',blue],[Z('长期极限','Long-run limit'),teal,dashed]],({line,seg,mark})=>{
    const f=t=>200*sqrt(z(t))
    seg(-10,100,0,100,blue,'',2.5);seg(0,100,0,f(0),blue,dashed,2);mark(0,f(0),blue)
    seg(0,200,100,200,teal,dashed);line(f,blue,'',0)
   },'总产出为何反而增加？同一时点的总产出比等于上图的 y 比值乘以劳动人数比。劳动翻倍使 Y 当期达到原路径的 158.74%，长期趋近 200%。','Why does aggregate output rise? Multiply the relative y in the previous graph by the workforce ratio at the same date. Y jumps to 158.74% of its original path and approaches 200%.')
 }
 if(id==='1.5'){
  const k0=2.4**1.5,a=1/3,c=s=>(1-s)*sqrt(10*s)
  return chart('k',investment,[0,2,4,6,8],[0,.2,.4,.6,.8],[['sf(k)',blue],['(n + g + δ)k',teal]],({line,vline,vec,mark,text})=>{
   vline(k0,.1*k0);line(k=>.24*k**a);line(k=>.1*k,teal)
   mark(k0,.1*k0);text(k0,.49,'k* ≈ 3.72',copper)
   vec(1,.06,2.7,.06);vec(6.8,.06,4.7,.06)
  },'(a) 正稳态。设 α = 1/3、s = 0.24、n + g + δ = 0.10。左侧蓝线在上，资本增加。右侧绿线在上，资本减少。从任一正初值出发，k 都趋于 3.72。','(a) Positive steady state. Set α = 1/3, s = 0.24 and n + g + δ = 0.10. Investment exceeds break-even investment on the left, so k rises. On the right it falls. Every positive starting value leads to k ≈ 3.72.')+
   chart('k',Z('单位有效劳动的产出与持平投资','Output and investment per efficiency unit'),[0,3,6,9,12,15],[0,1,2,3],[['f(k)',blue],['0.1k',teal],[Z('切线','Tangent'),gray,dashed]],({line,seg,mark,text})=>{
    const k=(a/.1)**1.5,v=k**a
    line(u=>u**a);line(u=>.1*u,teal);line(u=>v+.1*(u-k),gray,dashed)
    seg(k,.1*k,k,v,copper,'',2.8);mark(k,v);mark(k,.1*k)
    text(k+.4,(v+.1*k)/2,'c(GR)',copper,'start')
   },'(b) 量出最大的竖直距离。沿用 α = 1/3 和持平斜率 0.10。让生产函数的切线平行于绿线，切点就给出黄金律资本 6.09。橙线段长约 1.22，等于最高稳态消费。','(b) The largest vertical gap. Keep α = 1/3 and the break-even slope at 0.10. The tangent parallel to the green line touches output at golden-rule capital 6.09. The orange segment measures maximum steady consumption of about 1.22.')+
   chart('k / k(GR)','c* / c(GR)',[0,.5,1,1.5,2,2.5],[0,.25,.5,.75,1],[['α = 1/3',blue],[Z('黄金律','Golden rule'),copper,dashed]],({line,mark,vline})=>{
    vline(1,1,copper);line(x=>(x**a-a*x)/(1-a));mark(1,1)
   },'(b) 把每个资本水平上的竖直距离单独画出。两轴都以黄金律数值为 1。超过峰顶后，再增加资本带来的产出已经不足以覆盖多出的持平投资。','(b) Plot each vertical gap separately. Both axes use the golden-rule value as one. Beyond the peak, extra output from more capital fails to cover the extra break-even investment.')+
   chart(Z('储蓄率 s','Saving rate s'),'c*(s)',[0,.2,.4,.6,.8,1],[0,.35,.7,1.05,1.4],[['c*(s)',blue],['s = α',copper,dashed]],({line,mark,vline,text})=>{
    vline(a,c(a),copper);line(c);mark(a,c(a));text(.38,.96,'s = 1/3',copper,'start')
   },'(c) 从资本换回储蓄率。仍取 n + g + δ = 0.10。每一个 s 对应一个稳态，消费在 s = α = 1/3 处最高。两端是 s 趋于 0 和 1 时的极限。','(c) Switch from capital to the saving rate. Keep n + g + δ = 0.10. Each saving rate selects a steady state. Consumption peaks at s = α = 1/3. The endpoints show the limits as s tends to 0 and 1.')
 }
 if(id==='1.6'){
  // The three panels below share the original population example's calibration.
  const z=t=>1.6-.6*exp(-.06*t),gy=t=>100*(.02+.4*(.16/z(t)-.1))
  return shift(.4,.25,.25,.16,.10,6,1,
    '人口增速下降时的投资线。以下各图另取 α = 0.4、s = 0.25、δ = 8%、g = 0，n 从 8% 降到 2%。持平投资下降，原有资本和人口水平都连续。橙箭头表示随后调整的方向。',
    'Investment after slower population growth. For this set of graphs take α = 0.4, s = 0.25, δ = 8% and g = 0. The fall in n from 8% to 2% lowers break-even investment. Capital and population are continuous. The orange arrow shows the subsequent adjustment.')+
   chart(yr,Z('人均水平，初值为 1','Per worker, initial level = 1'),t80,[1,1.3,1.6,1.9,2.2],[['k',blue],['y, c',teal]],({line})=>{
    line(t=>z(t)**(1/.6));line(t=>z(t)**(.4/.6),teal)
   },'(a) 用同一基准比较增幅。人均资本趋近初值的 2.19 倍，人均产出与人均消费趋近 1.37 倍。后两者在图中重合，因为储蓄率保持不变。','(a) Compare percentage changes. Capital per worker approaches 2.19 times its original level. Output and consumption per worker both approach 1.37 times their initial levels because the saving rate stays fixed.')+
   chart(yr,rate,[-10,0,20,40,60,80],[0,2,4,6,8],[['g(Y)',blue],['n₀',gray,dashed],['n₁',teal,dashed]],({line,seg,mark})=>{
    seg(0,8,80,8,gray,dashed);seg(0,2,80,2,teal,dashed)
    seg(-10,8,0,8,blue,'',2.5);seg(0,8,0,gy(0),blue,dashed)
    line(gy,blue,'',0);mark(0,gy(0))
   },'(b) 总产出增速。第 0 年先从 8% 降至 2% + 0.4 × 6% = 4.4%。资本深化暂时抵消部分人口放缓的影响。资本趋稳后，总产出增速趋近 2%。','(b) Aggregate output growth. It first falls from 8% to 2% + 0.4 × 6% = 4.4%. Capital deepening temporarily offsets part of the slowdown. Once capital per worker stabilizes, output growth approaches 2%.')+
   chart(yr,'ln [Y(t) / Y(0)]',t80,[0,1.6,3.2,4.8,6.4],[[prior,gray,dashed],[after,blue]],({line})=>{
    line(t=>.08*t,gray,dashed);line(t=>.02*t+(.4/.6)*log(z(t)))
   },'(b) 把增速累积成总量。两条路径从同一点出发。冲击后人口仍在增长，总产出也继续增加，但与原路径的对数差距越来越大。','(b) Accumulate growth into a level. Both paths start at the same point. Population and output keep rising after the shock, while the log shortfall relative to the original path widens.')
 }
 if(id==='1.7'){
  const f=n=>100*sqrt(7/(n+5)),mid=f(1.5)
  return chart(Z('人口增长率 n (%)','Population growth n (%)'),Z('稳态产出，n = 2% 时为 100','Steady output, 100 at n = 2%'),[0,.5,1,1.5,2,2.5,3],[90,100,110,120],[[Z('精确水平','Exact level'),blue],[Z('中点切线','Midpoint tangent'),copper,dashed]],({line,mark,vline,text})=>{
   for(const n of [1,2])vline(n,f(n))
   line(f);line(n=>mid*(1-(n-1.5)/13),copper,dashed)
   mark(1,f(1),blue);mark(2,f(2),blue);text(1,112,'108.01',blue);text(2,104,'100',blue)
  },'人口变慢的水平效应。取 g + δ = 5%，并在全区间设 α = 1/3。沿蓝线从右向左读，n 从 2% 降至 1% 时产出增加 8.01%。将中点切线的斜率除以中点产出，再乘以人口增速的变化量（−1 个百分点），得到约 7.69% 的一阶估计。','A lower population growth rate raises steady output. Take g + δ = 5% and α = 1/3 throughout. Moving left along the blue curve from 2% to 1% gives an exact gain of 8.01%. Divide the tangent slope by midpoint output and multiply by −1 percentage point for the first-order estimate of 7.69%.')
 }
 if(id==='1.8'){
  const z=t=>1.2-.2*exp(-.04*t),growth=t=>100*(.02+(.072/z(t)-.06)/3)
  return shift(1/3,.15,.18,.06,.06,8,.6,
    '储蓄率上升。取 α = 1/3，n + g + δ = 0.06。实际投资曲线由 0.15f(k) 上移到 0.18f(k)。资本密度从 3.95 逐渐增至 5.20。冲击时移动的是目标稳态，资本存量连续。',
    'Higher saving. Set α = 1/3 and n + g + δ = 0.06. Investment rises from 0.15f(k) to 0.18f(k). Capital per effective worker gradually moves from 3.95 to 5.20. The target moves immediately while the stock is continuous.')+
   chart(yr,index,[-10,0,20,40,60,80,100],[95,100,105,110,115,120,125,130,135],[['k',gray],['y',blue],['c',teal]],({line,seg,mark})=>{
    seg(-10,100,0,100,gray,'',2.5);seg(0,100,100,100,gray,dashed)
    seg(0,100,0,100*.82/.85,teal,dashed,2)
    line(t=>100*z(t)**1.5,gray,'',0);line(t=>100*sqrt(z(t)),blue,'',0)
    line(t=>100*.82/.85*sqrt(z(t)),teal,'',0);mark(0,100*.82/.85,teal)
   },'同一冲击下的三个水平。每一项都把原路径设为 100。投资份额提高时产出连续，消费先降到 96.47。长期资本、产出与消费分别趋近 131.45、109.54 和 105.68。','Three levels after the same shock. Index each original path to 100. Output is continuous and consumption initially drops to 96.47. Capital, output and consumption eventually approach 131.45, 109.54 and 105.68, respectively.')+
   chart(yr,rate,[-10,0,20,40,60,80],[1.9,2,2.1,2.2,2.3,2.4,2.5],[['g(Y/L)',blue],['g',teal,dashed]],({line,seg,mark})=>{
    seg(-10,2,80,2,teal,dashed);seg(-10,2,0,2,blue,'',2.5);seg(0,2,0,2.4,blue,dashed)
    line(growth,blue,'',0);mark(0,2.4)
   },'额外增长能维持多久？在上例中再取 g = 2%。人均产出增速从 2% 跳到 2.4%，随后回到 2%。过渡期积累的水平优势仍然保留。','How long does the extra growth last? Set g = 2% in this example. Growth of output per worker jumps from 2% to 2.4% and returns to 2%. The level gain accumulated during the transition persists.')
 }
 if(id==='1.9'){
  const z=t=>1-.5*exp(-.04*t),d=t=>.04*(1-z(t))/z(t)
  const gw=t=>100*(.02+.5*d(t)),gr=t=>-100*.08*d(t)/(.08-.03*z(t))
  return chart('k',Z('单位有效劳动产出','Output per efficiency unit'),[0,2,4,6,8],[0,1,2,3],[['f(k)',blue],[Z('切线','Tangent'),teal,dashed]],({line,mark,text,seg})=>{
   line(sqrt);line(k=>1+.25*k,teal,dashed)
   seg(0,1,4,1,teal,dashed);seg(4,0,4,1,teal,'',3.5);seg(4,1,4,2,copper,'',3.5)
   mark(4,2);mark(0,1,teal);text(4.2,.43,'w/A = 1',teal,'start');text(4.2,1.45,'k f′(k) = 1',copper,'start')
  },'(a)(b) 从切线读出分配。取 f(k) = √k、k = 4。切线斜率为 1/4，纵截距等于 w/A。把总产出 2 分成劳动报酬 1 和资本总报酬 1，再从后者扣除 4δ 才得到资本净报酬。','(a)(b) Factor payments from a tangent. At k = 4 with f(k) = √k, the tangent has slope 1/4 and intercept w/A. Output of 2 splits into labor income of 1 and gross capital income of 1. Deduct 4δ from the latter for net capital income.')+
   chart(time,rate,t100,[-6,-4,-2,0,2,4,6],[['g(w)',blue],['g(r)',copper],['g',teal,dashed]],({line,mark})=>{
    line(()=>2,teal,dashed);line(gw);line(gr,copper);mark(0,gw(0),blue);mark(0,gr(0))
   },'(c)(d) 从资本不足出发。另取 α = 1/3、s = 0.25、n = 1%、g = 2%、δ = 3%，初始 K/Y 为稳态的一半。工资增速从 4% 回落至 2%。净回报 r 从 13% 降至 5%，橙线画的是它的增长率，从负值趋于零。','(c)(d) Start with scarce capital. Now take α = 1/3, s = 0.25, n = 1%, g = 2% and δ = 3%, and half the steady K/Y. Wage growth falls from 4% to 2%. The net return r falls from 13% to 5%. Orange tracks its growth rate, which approaches zero from below.')
 }
 if(id==='1.10'){
  // Under C = wL the gross investment share is α for Cobb–Douglas.
  const zStar=1/(3*.08),z=t=>zStar+(2-zStar)*exp(-2*.08*t/3)
  const r=t=>100*(1/(3*z(t))-.03),gy=t=>5+(r(t)-5)/3,net=t=>100*(1/3-.03*z(t))/(1-.03*z(t))
  return chart(time,Z('年率 (%)','Annual rate (%)'),t80,[4,6,8,10,12,14],[['r = g(K)',blue],['g(Y)',teal],['n + g',gray,dashed]],({line})=>{
   line(()=>5,gray,dashed);line(r);line(gy,teal)
  },'(a)–(c) 只消费工资。取 α = 1/3、δ = 3%、n + g = 5%、初始 K/Y = 2。此时投资等于资本总报酬，故资本增速等于净回报 r。蓝绿两线之差正是 K/Y 的增长率，随资本积累趋于零。','(a)–(c) Consume wages only. Take α = 1/3, δ = 3%, n + g = 5% and initial K/Y = 2. Gross capital income funds investment, so capital grows at the net return r. The gap between blue and green measures growth of K/Y and vanishes as capital accumulates.')+
   chart(time,'K / Y',t80,[2,2.5,3,3.5,4,4.5],[['K/Y',blue],[Z('极限 4.17','Limit 4.17'),teal,dashed]],({line,mark})=>{
    line(()=>zStar,teal,dashed);line(z);mark(0,2,blue)
   },'(b)(c) 把增速之差累积成比值。沿用上图参数。K/Y 从 2 向上逼近 α/(n + g + δ) = 4.17。虽然每个有限时点仍有 r 大于产出增速，比值仍有有限上界。','(b)(c) From the growth gap to the ratio. With the preceding parameters, K/Y increases from 2 toward α/(n + g + δ) = 4.17. The ratio remains bounded even though r exceeds output growth at every finite date.')+
   chart(time,Z('资本收入份额 (%)','Capital income share (%)'),t80,[22,25,28,31,34],[[Z('总份额','Gross'),gray,dashed],[Z('净份额','Net'),copper]],({line,mark})=>{
    line(()=>100/3,gray,dashed);line(net,copper);mark(0,net(0))
   },'(d) 资本产出比上升时，净份额反而下降。总份额恒为 1/3。扣除折旧以后，资本净收入占净产出的份额从 29.08% 降至 23.81%。若 δ 为零，两条线会重合。','(d) A rising capital-output ratio and a falling net share. The gross share stays at 1/3. After depreciation, net capital income as a share of net output falls from 29.08% to 23.81%. With zero depreciation the curves would coincide.')
 }
 if(id==='1.11'){
  const derivative=s=>100*(.05-.08*.91/s)/(.91**2)
  return chart(Z('替代弹性 σ','Elasticity of substitution σ'),Z('净份额对 K/Y 的导数（百分点）','Net share slope against K/Y (pp)'),[.5,1,1.5,2,2.5,3],[-12,-8,-4,0,4],[['100 dη / d(K/Y)',blue],['σ = 1.456',copper,dashed]],({line,vline,mark,text})=>{
   vline(1.456,0,copper);line(derivative);mark(1.456,0);mark(1,derivative(1),blue)
   text(1.54,-4.8,'1.456',copper,'start');text(.81,-8.5,Z('下降','Falls'),blue);text(2.49,-2,Z('上升','Rises'),blue)
  },'比较同一投入点上的局部斜率。固定 K/Y = 3、δ = 3% 和资本边际产出 8%，改变替代弹性。σ = 1 时导数仍为负。只有跨过 1.456，增加资本才会提高资本净收入份额。横轴不表示时间。','Local slopes at the same input point. Hold K/Y = 3, δ = 3% and the marginal product of capital at 8%, and vary the elasticity of substitution. At σ = 1 the derivative is still negative. Only above 1.456 does more capital raise the net share. The horizontal axis does not denote time.')
 }
 if(id==='1.12'){
  const f=x=>8*x**(-2/3),traj=u=>t=>(1+(u**(2/3)-1)*exp(-.08*2*t/3))**1.5
  return chart('k / k(GR)',Z('年率 (%)','Annual rate (%)'),[.25,.5,1,1.5,2,2.5],[0,5,10,15,20,25],[['f′(k)',blue],['n + g + δ',teal,dashed]],({line,vline,mark,vec,text})=>{
   line(f);line(()=>8,teal,dashed);vline(1,8);mark(1,8)
   vec(.4,2,.87,2);vec(2.25,2,1.14,2)
   text(.69,17,Z('k 上升','k rises'),blue);text(1.87,11,Z('k 下降','k falls'),blue)
  },'为什么稳态恰好是黄金律？取 α = 1/3、n + g + δ = 8%。蓝线减绿线同时给出资本密度的增长率和稳态可行消费对资本的导数。两者在同一个 k 处从正变负。','Why is the steady state the golden rule? Take α = 1/3 and n + g + δ = 8%. Blue minus green gives both the growth rate of k and the derivative of feasible steady consumption with respect to k. Both change sign at the same capital stock.')+
   chart(time,'k / k(GR)',t80,[0,.5,1,1.5,2],[['k₀ = 0.25 k(GR)',blue],['k₀ = 2 k(GR)',copper]],({line,mark})=>{
    line(()=>1,gray,dashed);line(traj(.25));line(traj(2),copper);mark(0,.25,blue);mark(0,2)
   },'从两侧验证收敛。沿用上图参数。初始资本只有黄金律水平的四分之一时，投资超过持平需要。若初始资本是其两倍，资本密度逐步下降。两条路径都不越过稳态。','Convergence from both sides. With the same parameters, starting at one quarter of golden-rule capital produces investment above break-even. Starting at twice that level makes k fall. Neither trajectory crosses the steady state.')
 }
 if(id==='1.13'){
  const exact=t=>sqrt(1-.75*exp(-.04*t)),approx=t=>1-.5*exp(-.04*t)
  return chart('y / y*',Z('每年变化量，按 y* 的百分比计','Annual change as a percentage of y*'),[.5,.75,1,1.25,1.5],[-2,-1,0,1,2,3],[[Z('精确动态','Exact dynamics'),blue],[Z('稳态切线','Local tangent'),copper,dashed]],({line,mark,vline})=>{
   line(x=>2*(1/x-x));line(x=>4*(1-x),copper,dashed);vline(1,0);mark(1,0)
  },'线性化发生在哪里？令 α = 1/3、n + g + δ = 0.06。横轴为相对产出 x = y/y*。精确方程是 dx/dt = 0.02(1/x − x)，在 x = 1 的斜率为 −0.04。切线只在稳态附近贴近原曲线。','Where is the linearization taken? With α = 1/3 and n + g + δ = 0.06, relative output x = y/y* satisfies dx/dt = 0.02(1/x − x). The slope at x = 1 is −0.04. The tangent approximates the original curve near the steady state.')+
   chart(time,'y / y*',t80,[.5,.6,.7,.8,.9,1],[[Z('精确路径','Exact path'),blue],[Z('局部近似','Local approximation'),copper,dashed]],({line,mark,seg})=>{
    line(exact);line(approx,copper,dashed);seg(20,approx(20),20,exact(20));mark(20,exact(20),blue);mark(20,approx(20))
   },'把局部近似延伸到远处会怎样？取 y(0) = 0.5y*。第 20 年精确值为稳态的 81.4%，指数近似仅为 77.5%。两条路径在接近稳态时才逐渐贴合。','How well does the local approximation travel? With y(0) = 0.5y*, exact output in year 20 is 81.4% of its steady level versus 77.5% for the exponential approximation. The paths draw together near the steady state.')
 }
 if(id==='1.14'){
  const cap=Z('资本增强型','Capital-augmenting'),emb=Z('体现型','Embodied')
  return chart(time,Z('对数总量相对初值的变化','Change in log aggregate'),[0,10,20,30,40],[0,.5,1,1.5,2,2.5],[['Y, K, J/A',blue],['J',copper]],({line,seg,mark,text})=>{
   line(t=>.025*t);line(t=>.055*t,copper)
   seg(30,.75,30,1.65,gray,dashed);mark(30,.75,blue);mark(30,1.65)
   text(29,1.14,'μt',gray,'end')
  },'(a)(b) 两种技术的平衡增长率。设 α = 1/3、μ = 3%、n = 1%，故 φ = 1/2。两种模型的 Y、资本增强型的 K 和体现型的 J/A 都以 2.5% 增长，体现型的 J 以 5.5% 增长。两条对数路径的差每年扩大 0.03。','(a)(b) Balanced growth. Take α = 1/3, μ = 3% and n = 1%, so φ = 1/2. Output in both models, K under capital augmentation and J/A under embodied progress grow at 2.5%. J grows at 5.5%. The log gap widens by 0.03 each year.')+
   chart(Z('储蓄率 s','Saving rate s'),Z('标准化稳态产出','Steady output per normalized unit'),[.05,.1,.15,.2,.25,.3,.35,.4],[0,.5,1,1.5,2,2.5],[[cap,blue],[emb,teal]],({line,mark})=>{
    for(const [q,c] of [[.075,blue],[.105,teal]]){
     const f=s=>sqrt(s/q)
     line(f,c);mark(.2,f(.2),c);mark(.3,f(.3),c)
    }
   },'(c) 水平不同，储蓄弹性相同。再设 δ = 5%，两个模型的持平系数分别为 0.075 和 0.105。s 从 0.2 增至 0.3 时，两条曲线上的产出都乘以 √1.5，因为储蓄弹性均为 1/2。','(c) Different levels, equal saving elasticities. With δ = 5%, the two break-even coefficients are 0.075 and 0.105. Raising s from 0.2 to 0.3 multiplies output on both curves by √1.5 because each elasticity is 1/2.')+
   chart(time,Z('初始偏差的剩余比例 (%)','Initial deviation remaining (%)'),[0,10,20,30,40,50,60],[0,25,50,75,100],[[Z('标准模型','Standard Solow'),blue],[emb,teal]],({line,mark,vline,seg})=>{
    seg(0,50,60,50,gray,dashed)
    for(const [r,c] of [[.05,blue],[.07,teal]]){
     line(t=>100*exp(-r*t),c);const h=log(2)/r;vline(h,50,c);mark(h,50,c)
    }
   },'(d)(e) 匹配长期人均增速。令标准模型的 g = φμ = 1.5%，沿用前两图参数。按局部近似，标准模型以 5% 的速度收敛，初始偏差减半需 13.86 年。体现型以 7% 的速度收敛，只需 9.90 年。','(d)(e) Match long-run per-worker growth by setting g = φμ = 1.5% in standard Solow. Keeping the previous parameters, the local rates of convergence are 5% and 7%. Half of the initial deviation remains after 13.86 years in standard Solow and 9.90 years with embodied progress.')
 }
 if(id==='1.15'){
  return chart(time,Z('累计对数增长','Cumulative log growth'),[0,5,10,15,20],[0,.1,.2,.3,.4,.5,.6],[[Z('人均产出','Output per worker'),blue],[Z('资本深化贡献','Capital contribution'),teal]],({line,seg,text,mark})=>{
   line(t=>.03*t);line(t=>.01*t,teal);seg(18,.18,18,.54,copper,'',2)
   mark(18,.18,teal);mark(18,.54,blue)
   text(17.45,.338,Z('技术贡献','Technology'),copper,'end')
  },'核算与增长来源。设平衡增长路径上 g = 3%、资本份额为 1/3。每年人均产出增长 3%，其中资本深化贡献 1 个百分点，技术直接贡献 2 个百分点。橙色竖线是累计技术贡献。资本深化也由持续技术进步维持。','Accounting and the source of growth. Along a balanced path with g = 3% and capital share 1/3, output per worker grows at 3% a year. Capital deepening accounts for one percentage point and technology directly accounts for two. The orange gap is cumulative direct technical progress. Continued technical progress also sustains capital deepening.')
 }
 if(id==='1.16'){
  // The first two panels use the same scales to compare directions of error.
  const axes=[0,1,2,3,4],ticks=[0,.5,1,1.5,2]
  return chart(Z('初期对数收入','Initial log income'),Z('对数收入变化','Change in log income'),axes,ticks,[[Z('真实关系','True relationship'),blue],[Z('观测误差','Measurement error'),copper]],({line,vec,mark})=>{
   line(x=>3-x,blue,'',1,3)
   for(const [a,u] of [[1.25,.42],[2.05,-.23],[2.32,.42]]){mark(a,3-a,blue);vec(a,3-a,a+u,3-a-u)}
  },'(a) 初期误差同时进入两轴。示意取截距 3、斜率 −1，暂令扰动为零。初期对数收入高估 u，增长量就低估 u。每支箭头的位移均为 (u, −u)，恰好沿着原回归线移动。','(a) Initial error affects both axes. For illustration take intercept 3, slope −1 and zero disturbances. Overstating initial log income by u understates its change by u. Every displacement (u, −u) lies along the original regression line.')+
   chart(Z('初期对数收入','Initial log income'),Z('对数收入变化','Change in log income'),axes,ticks,[[Z('真实关系','True relationship'),blue],[Z('期末误差','Final error'),copper]],({line,vec,mark})=>{
    line(x=>1.8-.35*x)
    for(const [a,u] of [[.45,.27],[1.25,-.44],[2.2,.31],[3.45,-.24]]){
     const v=1.8-.35*a;mark(a,v,blue);vec(a,v,a,v+u)
    }
   },'(b) 期末误差只改变纵坐标。以斜率 −0.35 为例，箭头方向说明误差如何进入每个观测值。总体斜率不变依赖于误差与初期收入不相关，不能从有限几个点的排列推出。','(b) Final error affects only the vertical coordinate. With an illustrative slope of −0.35 the arrows show how individual observations move. The population slope is unchanged because the error is uncorrelated with initial income. A few plotted points cannot establish that assumption.')+
   chart(Z('初期误差方差占观测初值方差的比例','Initial error variance / observed initial variance'),Z('总体回归斜率','Population regression slope'),[0,.25,.5,.75,1],[-1,-.8,-.6,-.4,-.2,0],[['b = −1',blue],['b = −0.35',teal],['b = 0',copper]],({line})=>{
    for(const [b,c] of [[-1,blue],[-.35,teal],[0,copper]])line(q=>b-(1+b)*q,c)
   },'为何 −1 特殊？初期误差越大，观测斜率越靠近 −1。若真实斜率就是 −1，任何误差方差都不会改变它。方差占比等于 1 的端点只表示极限。','Why is −1 special? Greater initial measurement error pulls the observed slope toward −1. If the true slope is already −1, it stays there for every error variance. The endpoint at variance share one is a limit.')
 }
 if(id==='1.17'){
  const g=(2*.5/.7),loss=(.2*1+.1*1)/.7
  return chart(Z('资源与土地的合计份额 β + γ','Combined resource and land share β + γ'),Z('长期人均产出增速 (%)','Long-run growth per worker (%)'),[0,.1,.2,.3,.4,.5,.6,.7],[0,.5,1,1.5,2],[['g(Y/L)',blue],['g = 2%',gray,dashed]],({line,mark,vline,text})=>{
   line(()=>2,gray,dashed);line(u=>2*(.7-u)/.7);vline(.2,g);mark(.2,g);text(.225,g+.16,'1.43%',copper,'start')
  },'人均资源不变时，技术如何传到产出？取 α = 0.3、g = 2%，R 和 T 都与劳动同步增长。β + γ = 0.2 时，人均产出增速为 (0.5/0.7) × 2% ≈ 1.43%。横轴两端表示份额趋于边界的极限。','Technology with constant resources per worker. Set α = 0.3 and g = 2%, with R and T both growing at the rate of labor. At β + γ = 0.2, output per worker grows at (0.5/0.7) × 2% ≈ 1.43%. The two endpoints are limiting shares.')+
   chart(time,Z('人均产出相对初值的对数变化','Log change in output per worker'),[0,10,20,30,40,50],[0,.2,.4,.6,.8],[[Z('人均投入固定','Fixed per worker'),blue],[Z('资源稀释','Resource dilution'),copper]],({line,seg})=>{
    line(t=>g*t/100);line(t=>(g-loss)*t/100,copper);seg(40,40*g/100,40,40*(g-loss)/100,gray,dashed)
   },'与资源下降、土地固定的路径对照。再设 β = γ = 0.1、n = 1%，两条平衡路径各以自身初值为基准。蓝线维持人均资源和土地，橙线令资源用量每年减少 1%、土地总量固定。人均产出增速相差约 0.43 个百分点。','Compare two balanced paths, each relative to its own initial value. Take β = γ = 0.1 and n = 1%. Blue keeps resources and land per worker fixed. Orange holds total land fixed and cuts resource use by 1% a year. Annual growth per worker differs by about 0.43 percentage points.')
 }
 return ''
}
