// Two panels share the same quarterly clock. The shock is a log deviation times 100.
const rblExperiment=(()=>{
 const N=40,left=58,right=300,base=rbcMath.solve()
 const value=(v,k=4)=>Math.abs(v)<.5*10**(-k)?(!v?'0':v.toExponential(1).replace(/-/g,'−')):v.toFixed(k).replace('-','−')
 const pct=(v,k=4)=>value(v,k)+'%'
 const labels=()=>({Y:Z('产出','Output'),C:Z('消费','Consumption'),L:Z('劳动','Labor'),K:Z('资本','Capital')})
 function chart(rows,t,items){
  const names=labels(),values=rows.flatMap(r=>items.map(k=>r[k]))
  let low=Math.min(0,...values),high=Math.max(0,...values)
  if(!low&&!high){low=-.1;high=.1}
  const unit=Math.pow(10,Math.floor(Math.log10((high-low)/3)))
  const step=[1,2,2.5,5,10].map(a=>a*unit).find(a=>a>=(high-low)/3)||10*unit
  const first=Math.floor(low/step),last=Math.ceil(high/step)
  const decimals=[0,1,2,3,4,5].find(n=>Math.abs(step-Number(step.toFixed(n)))<1e-9)
  const x=i=>left+(right-left)*i/N,y=v=>12+128*(last-v/step)/(last-first)
  let grid='',paths='',markers=''
  for(let j=first;j<=last;j++){
   const z=y(j*step)
   grid+='<path d="M'+left+' '+z+'H'+right+'" stroke="'+(j?'#dce5ed':'#8297ad')+'"/><text x="'+(left-6)+'" y="'+(z+4)+'" text-anchor="end">'+value(j*step,decimals)+'</text>'
  }
  for(let j=0;j<=N;j+=10){
   grid+='<path d="M'+x(j)+' 12V140" stroke="#dce5ed" stroke-dasharray="2 4"/><text x="'+x(j)+'" y="161" text-anchor="middle">'+j+'</text>'
  }
  const legend=items.map((k,i)=>{
   const color=i?'#a7471a':'#135c90',a=x(t),b=y(rows[t][k])
   const points=rows.map((r,n)=>x(n).toFixed(2)+','+y(r[k]).toFixed(2)).join(' ')
   paths+='<polyline points="'+points+'" fill="none" stroke="'+color+'" stroke-width="2.4" stroke-linejoin="round" '+(i?'stroke-dasharray="6 3"':'')+'/>'
   markers+=i?'<path d="M'+a+' '+(b-4.5)+'l4.5 4.5 -4.5 4.5 -4.5 -4.5Z" fill="white" stroke="'+color+'" stroke-width="2"/>':'<circle cx="'+a+'" cy="'+b+'" r="4" fill="'+color+'" stroke="white" stroke-width="1.4"/>'
   return '<span><i></i>'+names[k]+' '+k+'<b>'+pct(rows[t][k])+'</b></span>'
  }).join('')
  return '<figure><figcaption>'+legend+'<em>t = '+t+'</em></figcaption><svg viewBox="0 0 316 170" role="img" aria-label="'+items.map(k=>names[k]+' '+pct(rows[t][k])).join(', ')+Z('，第 ',' at quarter ')+t+Z(' 季度','')+'">'+grid+'<path stroke="#526980" stroke-width="1.3" d="M'+x(t)+' 6V145"/>'+paths+markers+'</svg></figure>'
 }
 function output(k,rho,mag,t){
  const tech=k==='A',j=tech?1:2,m=rbcMath.solve(tech?rho:.95,tech ? .95 : rho)
  const rows=rbcMath.path(m,tech?mag:0,tech?0:mag,N),r=rows[t]
  const panel=chart(rows,t,['Y','C'])+chart(rows,t,['K','L'])
  const body=[['C','a','C'],['L','a','L'],['B','b','K']].map(([row,a,v])=>'<tr><th scope="row"><i>'+a+'</i><sub>'+v+k+'</sub></th><td>'+value(base[row][j],6)+'</td><td>'+value(m[row][j],6)+'</td></tr>').join('')
  const change=m.C[j]*r[k],carry=m.C[0]*r.K
  const calc='<table><thead><tr><th scope="col">'+Z('系数','Term')+'</th><th scope="col">ρ = 0.95</th><th scope="col">'+Z('当前','Now')+' · '+rho.toFixed(2)+'</th></tr></thead><tbody>'+body+'</tbody></table>'+
   '<div class="rbl-calc"><strong>'+Z('把第 '+t+' 期代回消费方程','Consumption in quarter '+t)+'</strong>'+
   '<div><span>'+Z('资本项','Capital')+' <i>a</i><sub>CK</sub> × K̃</span><b>'+pct(carry,5)+'</b></div>'+
   '<div><span>'+Z('冲击项','Shock')+' <i>a</i><sub>C'+k+'</sub> × '+(tech?'Ã':'G̃')+'</span><b>'+pct(change,5)+'</b></div>'+
   '<div><span>'+Z('消费偏离','Consumption gap')+' C̃</span><b>'+pct(r.C,5)+'</b></div></div>'
  const reading=mag===0?Z('没有初始冲击，所有变量都沿基准路径运行。','Without a shock, all variables remain on their baseline paths.'):
   (t===0?Z('冲击到来时，资本已由上季决定，偏离为零。','Capital on impact was chosen last quarter. Its gap is zero. '):Z('本季资本继承了上季的积累结果。','This quarter’s capital was determined last quarter. '))+
   Z('下季资本偏离为 '+pct(r.next)+'。','Next quarter’s capital gap is '+pct(r.next)+'. ')+
   (!tech?Z('政府购买挤占可用资源。正冲击使家庭在当季减少消费、增加劳动，负冲击的方向相反。','Government purchases absorb resources. On impact, a positive shock lowers consumption and raises labor. A negative shock reverses both effects.'):
   Z('技术改善会在冲击当季提高工资，带动劳动和产出上升。技术退步时方向相反。','On impact a technology improvement raises wages, labor and output. A deterioration reverses these responses.'))
  return {panel,calc,reading,shock:k+' · '+pct(r[k])}
 }
 function markup(){
  const o=output('A',.95,1,0)
  const control=(id,text,min,max,step,val,display)=>'<label class="rbl-'+id+'"><span>'+text+'</span><output for="rbl-'+id+'">'+display+'</output><input type="range" id="rbl-'+id+'" aria-label="'+text+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></label>'
  return '<div class="rbl-wrap">'+
   '<div class="rbl-top"><div role="group" aria-label="'+Z('冲击来源','Shock source')+'"><button type="button" data-rbl="A" aria-pressed="true">'+Z('技术 A','Technology A')+'</button><button type="button" data-rbl="G" aria-pressed="false">'+Z('政府购买 G','Purchases G')+'</button></div><button type="button" data-rbl="reset">'+Z('复位','Reset')+'</button></div>'+
   '<div class="rbl-controls">'+control('mag',Z('初始冲击','Initial shock'),-2,2,.1,1,'1.0%')+control('rho',Z('持续性 ρ','Persistence ρ'),0,.99,.01,.95,'0.95')+'</div>'+
   '<div class="rbl-clock">'+control('time',Z('冲击后的季度','Quarters since shock'),0,N,1,0,'t = 0')+'<span>'+Z('当期冲击变量','Current state')+'<b class="rbl-state">'+o.shock+'</b></span></div>'+
   '<div class="rbl-panel">'+o.panel+'</div>'+
   '<div class="rbl-note">'+Z('横轴为季度，纵轴为对数偏离 × 100，两图各自定标。点击曲线所在区域可同时选期。','Horizontal axis in quarters. Vertical axes show 100 times the log gap on separate scales. Tap either plot to select a quarter.')+'</div>'+
   '<div class="rbl-reading">'+o.reading+'</div>'+
   '<div class="rbl-title">'+Z('改变持续性，重新求系数','How persistence changes the coefficients')+'</div>'+
   '<div class="rbl-note">'+Z('基准列取教材参数，当前列只改所选冲击的持续性。试把 ρ 调到 0，观察一次性扰动留下的资本效应。','Compare the baseline with a change in the selected shock’s persistence. Set ρ to zero to isolate the capital effect after impact.')+'</div>'+
   '<div class="rbl-bottom">'+o.calc+'</div></div>'
 }
 function bind(){
  const root=document.querySelector('.rbl-wrap')
  if(!root||root.dataset.bound)return
  root.dataset.bound='1'
  const find=s=>root.querySelector(s),rho=find('#rbl-rho'),mag=find('#rbl-mag'),time=find('#rbl-time'),panel=find('.rbl-panel')
  let source='A'
  function update(){
   const o=output(source,+rho.value,+mag.value,+time.value)
   for(const k of ['A','G'])find('[data-rbl="'+k+'"]').setAttribute('aria-pressed',String(k===source))
   find('.rbl-rho output').textContent=(+rho.value).toFixed(2)
   find('.rbl-mag output').textContent=pct(+mag.value,1)
   find('.rbl-time output').textContent='t = '+time.value
   find('.rbl-state').textContent=o.shock
   panel.innerHTML=o.panel
   find('.rbl-bottom').innerHTML=o.calc
   find('.rbl-reading').textContent=o.reading
  }
  root.addEventListener('input',update)
  root.addEventListener('click',e=>{
   const b=e.target.closest('[data-rbl]')
   if(!b)return
   if(b.dataset.rbl==='reset'){source='A';rho.value=.95;mag.value=1;time.value=0}
   else source=b.dataset.rbl
   update()
  })
  let rect
  function pick(e){
   if(!rect)return
   const t=Math.max(0,Math.min(N,Math.round(((e.clientX-rect.left)*316/rect.width-left)*N/(right-left))))
   if(+time.value!==t){time.value=t;update()}
  }
  panel.addEventListener('pointerdown',e=>{
   const plot=e.target.closest('svg')
   if(!plot||e.button!==0||!e.isPrimary)return
   rect=plot.getBoundingClientRect()
   panel.setPointerCapture(e.pointerId)
   pick(e)
  })
  panel.addEventListener('pointermove',e=>{if(panel.hasPointerCapture(e.pointerId))pick(e)})
  panel.addEventListener('lostpointercapture',()=>{rect=null})
 }
 return {markup,bind}
})()
function rbcLabMarkup(){return rblExperiment.markup()}
function bindRbcLab(){rblExperiment.bind()}
