// Final-exam supplements use the same router, typography and language as the exercises.
const rbcIds=['rbc',...DB.rbc.map(p=>p.id)]
const rbcName=()=>Z('RBC 计算专题','RBC calculations')
const rbcTitles=()=>[Z('切线与对数偏离','Tangents and log gaps'),Z('计算法则','Calculation rules'),Z('5.10 · 基准路径','5.10 · Baseline'),Z('5.14 · 去趋势','5.14 · Detrending'),Z('期内条件','Intratemporal choice'),Z('5.15 · 资本积累','5.15 · Accumulation'),Z('Euler 与期望','Euler and expectations'),Z('求根与稳定性','Root selection'),Z('解出九个系数','All nine coefficients'),Z('冲击响应例题','Impulse responses'),Z('互动实验','Experiment')]
const rbcProblem=['5-log','5-log','5.10','5.14','5-foc','5.15','5-risk','5-rbc','5.15','5.10','5.15']
function topicBar(id){
 if(midterm)return ''
 const target=({'4.1':'school','4.2':'school-retire','4-school':'school','4-schoolopt':'school-retire','5.10':'rbc-base','5.14':'rbc-trend','5.15':'rbc-capital','5-log':'rbc-rules','5-rbc':'rbc','5-foc':'rbc-labor','5-risk':'rbc-euler'})[id]
 if(!target)return ''
 const i=rbcIds.indexOf(target)
 return jump(target,(i<0?schoolName():rbcName()+(i?' · '+rbcTitles()[i-1]:''))+icon('next'),'topicJump')
}
function topicRow(id){
 const school=id==='school',rbc=id==='rbc'
 return jump(id,'<span><strong>'+(school?schoolName():rbc?rbcName():Z('RBC · 一般模型冲击实验','RBC · General model'))+'</strong><small>'+
  (school?Z('学制延长四年，何时少了工人，何时提高技能？','Follow workers and skills after a four-year school extension.'):rbc?Z('从一阶展开到待定系数法，串联 5.10、5.14 与 5.15','From Taylor expansion to undetermined coefficients, via 5.10, 5.14 and 5.15.'):Z('改变技术或政府购买，逐季查看产出、消费、劳动与资本。','Compare output, consumption, labor and capital after a shock.'))+'</small></span>'+icon('next'),'labIndexRow')
}
function topicHits(term,hit){
 if(midterm||!term)return ''
 const hits=[]
 if(hit('教育 上学 接受教育 退休 学制 学生 出生队列 劳动人数 人力资本 schooling retirement cohort'))hits.push(topicRow('school'))
 if(hit('rbc 计算专题 线性化 对数线性化 泰勒展开 待定系数 求解 计算法则 冲击响应 euler undetermined coefficients log-linearization'))hits.push(topicRow('rbc'))
 if(term!=='rbc')for(const [i,p] of DB.rbc.entries()){
  if(hit(p.title.join(' ')+' '+p.blocks.filter(b=>b.kind==='h').map(b=>b.text.join(' ')).join(' ')))hits.push(jump(p.id,'RBC '+nn(i+1)+'　'+title(p)+icon('next'),'topicJump'))
 }
 return hits.slice(0,5).join('')
}
function rbcNav(compact=false){
 const groups=[[0,2,Z('线性化工具','Linearization')],[2,5,Z('基准、趋势与选择','Baseline and choices')],[5,9,Z('待定系数法','Undetermined coefficients')],[9,11,Z('冲击响应','Impulse responses')]]
 return '<div class="rbIndex'+(compact?' rbCompact':'')+'">'+groups.map(([a,b,name])=>'<section><h2>'+name+'</h2>'+DB.rbc.slice(a,b).map((p,i)=>jump(p.id,'<b>'+nn(a+i+1)+'</b><span>'+(compact?rbcTitles()[a+i]:title(p))+'</span>'+icon('next'),'rbRow'+(p.id===cur?' here':''))).join('')+'</section>').join('')+'</div>'
}
function rbcOutline(){pop(rbcName(),jump('rbc',Z('专题首页','Overview'),'minor')+rbcNav(true))}
function rbcPartial(){
 return '<div class="rbPartial"><label for="rbInput">'+Z('固定其他变量，改变当期资本的对数偏离','Vary the capital gap with all other inputs fixed')+'</label><div><input type="range" id="rbInput" min="-20" max="20" value="10" step="1"><output for="rbInput" id="rbK"></output></div><dl>'+[Z('精确值','Exact'),Z('一阶近似','Linear'),Z('精确减近似','Difference')].map((s,i)=>'<div><dt>'+s+'</dt><dd id="rbDiff'+i+'"></dd></div>').join('')+'</dl><small>'+Z('下期资本偏离乘 100。把偏离从 10 调到 5，看误差如何变化。','Next capital gap times 100. Move from 10 to 5 and compare the errors.')+'</small></div>'+
 '<details class="rbCheck"><summary>'+Z('精确值怎样计算？','How is the exact value computed?')+'</summary>'+inline(Z('写 $u=\\widetilde K_t$。固定其他项时，资本和产出分别变为基准的 $e^u$ 和 $e^{\\alpha u}$ 倍。两条资本式作差，除以下期基准，再加 1 取对数。','Let $u=\\widetilde K_t$. Holding other variables fixed multiplies baseline capital and output by $e^u$ and $e^{\\alpha u}$. Subtract the baseline law, divide by next capital on trend, add one and take logs.')+'$$\\widetilde K_{t+1}=\\ln\\!\\left[1\\!+\\!\\frac{(1-\\delta)(e^u-1)+v(e^{\\alpha u}-1)}{\\Gamma}\\right].$$')+'</details>'
}
function rbcTable(){
 const u=rbcMath.solve()
 return '<div class="rbNumbers"><table><thead><tr><th>'+Z('响应','Response')+'</th>'+['K_t','A_t','G_t'].map(k=>'<th>'+inline('$\\widetilde '+k+'$')+'</th>').join('')+'</tr></thead><tbody>'+[u.C,u.L,u.B].map((row,i)=>'<tr><th>'+inline('$\\widetilde '+['C_t','L_t','K_{t+1}'][i]+'$')+'</th>'+row.map(v=>'<td>'+v.toFixed(6).replace('-','−')+'</td>').join('')+'</tr>').join('')+'</tbody></table><small>'+Z('三条期内、三条跨期、三条资本式的最大绝对残差为 ','Maximum absolute residual across all nine equations is ')+Math.max(...u.residuals.map(Math.abs)).toExponential(2)+'</small></div>'
}
function rbcBlock(b){
 const v=b.text?inline(txt(b.text)):''
 switch(b.kind){
  case 'h':return '<h2>'+v+'</h2>'
  case 'math':return v
  case 'note':return '<aside class="rbNote">'+v+'</aside>'
  case 'ask':return '<details class="rbCheck"><summary>'+v+'</summary>'
  case 'end':return '</details>'
  case 'tool':return {coef:rbcTable,partial:rbcPartial,lab:rbcLabMarkup}[b.name]()
  default:return '<p>'+v+'</p>'
 }
}
function rbcPage(id){
 const i=rbcIds.indexOf(id),n=DB.rbc.length
 if(!i)return '<article class="sheet rbTopic">'+jump('ch5',icon('back')+Z('第 5 章 · 实际经济周期','Ch. 5 · Real business cycles'),'crumb')+head(rbcName(),Z('用同一组季度参数，算出消费、劳动和下期资本对三种状态的反应。','Use one quarterly calibration to solve the responses of consumption, labor and next-period capital to three states.'))+
 '<div class="line">'+jump('rbc-linear',Z('从线性化开始','Start with linearization')+icon('next'),'primary')+jump('rbc-lab',Z('试算冲击响应','Try a shock'),'btn')+'</div>'+rbcNav()+
 '<p class="rbSource">David Romer · <i>Advanced Macroeconomics</i> · 5e · §§5.3–5.7<br>'+Z('5.10、5.14 和 5.15 按题意重述。第 5.6 节后的消元、数值验算和互动实验为配套推导。','Exercises are restated. Elimination steps, numerical checks and simulations extend the approach in §5.6.')+'</p></article>'
 const p=DB.rbc[i-1],other=rbcProblem[i-1],names=rbcTitles()
 return '<article class="sheet rbTopic"><div class="around">'+jump('rbc',icon('back')+rbcName(),'crumb')+'<span class="rbCount">'+nn(i)+' / '+n+'</span></div>'+
 '<div class="rbMeter" aria-hidden="true"><span style="width:'+100*i/n+'%"></span></div>'+head(title(p),inline(txt(p.intro)))+
 '<div class="rich rbLesson">'+p.blocks.map(rbcBlock).join('')+'</div>'+
 '<div class="line rbLinks">'+jump('rbc',Z('全部章节','All lessons'),'minor')+jump(other,(P[other].q?'Romer '+other:title(P[other]))+icon('next'),'minor')+'</div>'+
 '<div class="actionbar">'+jump(rbcIds[i-1],icon('back')+(i>1?Z('上一节','Previous'):Z('目录','Index')),'btn')+jump(rbcIds[i+1]||'rbc',(i<n?nn(i+1)+' · '+names[i]:Z('回到专题首页','Overview'))+icon('next'),'btn')+'</div></article>'
}
function bindRbc(id){
 if(id==='rbc-lab')bindRbcLab()
 if(id!=='rbc-capital')return
 const slider=$('#rbInput'),m=rbcMath.solve()
 slider.oninput=()=>{
  const z=rbcMath.partial(m,Number(slider.value)/100)
  $('#rbK').textContent=slider.value+'%'
  ;[z.exact,z.approx,z.gap].forEach((v,i)=>$('#rbDiff'+i).textContent=(100*v).toFixed(6).replace('-','−'))
 }
 slider.oninput()
}
