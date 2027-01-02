const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const page=fs.readFileSync('index.html','utf8')
const data=JSON.parse(page.split('const DB=')[1].split(';\n')[0])
assert(!/<script[^>]+src=|<iframe|@import |url\(fonts\//i.test(page))
assert.equal((page.match(/data:font\/woff2/g)||[]).length,20)

for(const id of ['mast','menu','left','sections','pager','tools','reader']){
 assert.equal(page.split('id="'+id+'"').length-1,1,'A single '+id)
}
assert(!page.includes('id="studyDock"'))
// Exercise the same reader and term-selection logic that the bundled page uses.
const ctx=vm.createContext({
 DB:data,katex:require('katex'),document:{addEventListener(){},querySelector:()=>null,body:{classList:{toggle(){}}}},
 port:{go(){},save(){return true},load(){return {
  stars:['5.11','2.17','B3','5.11'],paper:['1.1','3.1','B1','bellman'],
  status:{'3.1':'ok','1.1':'again',B2:'ok'},last:'B4',recent:['2.10','5.11']
 }}}
})
const read=k=>vm.runInContext(k,ctx)
ctx.window=ctx
read(fs.readFileSync('src/study-ui.js','utf8'))
const code=['rbc-solve','rbc-lab','rbc','school','course','graphs','tax','solow','ramsey','dynamics','fourfive','labs','reader','solution-ui','paper-ui','methods','textbook','solve','app']
 .map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')
assert(page.includes(code),'Run the build before checking the bundle')
const stop=code.indexOf("document.addEventListener('click',e=>{",code.indexOf('function selectTerm('))
assert(stop>0,'Missing application startup')
read(code.slice(0,stop))
const {valid,belongsMid,bucket,localId,firstLab,trackIds,indexOfGraph}=read('({valid,belongsMid,bucket,localId,firstLab,trackIds,indexOfGraph})')
assert.equal(read('state.last'),'focus')
assert.deepEqual([...read('state.recent')],['',''])
assert.deepEqual(Object.keys(read('state.status')).sort(),['1.1','3.1'])
for(const id of ['B1','B2','B3','B4','ch6','toString'])assert(!valid(id),id)
const extras=read('extraIds'),labs=read('studioIds')
assert.equal(new Set(extras).size,7)
assert.deepEqual([...labs],['lab','skillsLab','rbcLab','bellmanLab','solowLab','ramseyLab','olgLab','govLab'])
const prep=['prepareRD','prepareSkills','prepareImpulse','policyDesk','prepareSolow','prepareTax','prepareOLG','preparePurchases']
const bilingual=(pair,where)=>{
 assert.equal(pair.length,2,where)
 assert(pair.every(s=>typeof s==='string'&&s.trim()),where)
 assert(/[\u4e00-\u9fff]/.test(pair[0])&&!/[\u4e00-\u9fff]/.test(pair[1]),where)
}
const clean=(s,id)=>assert(!/undefined|NaN|Infinity|<script|katex-error/.test(s),id)
const linksIn=(html,op)=>Array.from(html.matchAll(/data-op="([^"]+)" data-id="([^"]*)"/g))
 .filter(m=>m[1]===op).map(m=>m[2])
const count={}
for(const mid of [false,true]){
 ctx.selectTerm(mid)
 const b=mid?data.midterm:data
 const {questions:q,cards:c,lessons:l,links,coaching,traps}=b
 const chapters=mid?[[1,17],[2,21]]:[[3,15],[4,12],[5,16]]
 const questionIds=chapters.flatMap(([ch,n])=>Array.from({length:n},(_,i)=>ch+'.'+(i+1)))
 const cardIds=new Set(c.map(x=>x.id))
 const itemIds=new Set([...q,...c,...l].map(x=>x.id))
 assert.deepEqual(q.map(x=>x.id),questionIds)
 assert.deepEqual(Object.keys(links).sort(),[...questionIds].sort())
 assert.equal(q.length,mid?38:43)
 assert.equal(c.length,mid?22:28)
 assert.equal(itemIds.size,mid?60:74)
 assert.deepEqual(l.map(x=>x.id).sort(),mid?[]:['bellman','hjb','verify'])
 assert.equal(read('book'),b)
 assert.equal(read('Q'),q);assert.equal(read('C'),c);assert.equal(read('L'),l)
 assert.equal(read('quiz()'),traps)
 assert.deepEqual([...read('nums')],chapters.map(([n])=>n))
 for(const [n,size] of chapters)assert.equal(bucket(n).length,size)
 assert.deepEqual([...read('S.paper')],[mid?'1.1':'3.1'])
 assert.deepEqual([...read('S.stars')],[mid?'2.17':'5.11'])
 for(const key of read('shared'))assert.equal(localId(key),(mid?'mid-':'')+key)
 for(const item of [...q,...c,...l]){
  bilingual(item.title,item.id+' title')
  for(const field of item.q?['q','hint','a']:['text']){
   bilingual(item[field],item.id+' '+field)
   assert(item[field].every(s=>s.length>14),item.id+' '+field)
  }
 }
 for(const item of q){
  const id=item.id,keys=links[id],steps=coaching[id]||{}
  assert(keys.length&&keys.every(k=>cardIds.has(k)),id)
  assert.equal(new Set(keys).size,keys.length,id)
  for(const text of item.q){
   const letters=new Set(Array.from(text.matchAll(/\(([a-h])\)/g),m=>m[1]))
   assert.deepEqual(Object.keys(steps).sort(),[...letters].sort(),id+' subparts')
  }
  for(const [letter,pair] of Object.entries(steps))bilingual(pair,id+letter)
  for(const other of ctx.related(item))assert(other.id!==id&&q.includes(other),id+' related')
 }
 assert.deepEqual(new Set(Object.values(links).flat()),cardIds)
 for(const row of l)assert(row.related.length&&row.related.every(k=>itemIds.has(k)),row.id)
 assert.equal(Object.keys(coaching).length,mid?31:38)
 assert.equal(Object.values(coaching).flatMap(Object.keys).length,mid?99:115)
 assert(Object.keys(coaching).every(id=>questionIds.includes(id)))
 assert.equal(traps.length,mid?8:14)
 assert.equal(new Set(traps.map(t=>t.id)).size,traps.length)
 for(const t of traps){
  assert(links[t.ref]?.includes(t.card),t.id+' reference')
  assert.equal(typeof t.truth,'boolean')
  for(const field of ['topic','ask','why','test','answer'])bilingual(t[field],t.id+' '+field)
 }

 const tracks=read('tracks'),routes=read('routeIds'),studios=read('activeStudios()')
 assert.equal(tracks,read(mid?'midTracks':'finalTracks'))
 assert.equal(routes,read(mid?'midRoutes':'finalRoutes'))
 assert.equal(tracks.length,mid?5:8)
 assert.equal(routes.length,tracks.length)
 assert.deepEqual(Array.from(studios,s=>s[0]),[...labs].slice(mid?4:0,mid?8:4))
 assert.equal(firstLab(),studios[0][0])
 const inScope=new Set([...itemIds,...studios.map(s=>s[0]),...(mid?extras:[])])
 for(const id of [...inScope,...routes]){
  assert(valid(id),id)
  assert.equal(belongsMid(id),mid,id)
 }
 for(const s of studios){
  const links=s[5].split(' ')
  for(const id of links)assert(itemIds.has(id),s[0]+' → '+id)
  const target=read('labTargets')[labs.indexOf(s[0])]
  assert(questionIds.includes(target)&&links.includes(target),s[0]+' return link')
 }
 const checkJumps=(html,where)=>{
  for(const id of linksIn(html,'go')){
   const dest=localId(id)
   assert(valid(dest)&&belongsMid(dest)===mid,where+' → '+dest)
  }
 }
 if(mid)for(const s of read('supplements'))assert(questionIds.includes(s[3]),s[0])
 const visited=new Set()
 for(const [i,track] of tracks.entries()){
  const seq=trackIds(i)
  assert.equal(routes[i],(mid?'midpath':'path')+String(i+1).padStart(2,'0'))
  assert(questionIds.includes(track[5])&&seq.includes(track[5]),routes[i]+' checkpoint')
  for(const id of seq){
   assert(inScope.has(id),routes[i]+' → '+id)
   visited.add(id)
  }
 }
 for(const id of [...questionIds,...studios.map(s=>s[0]),...(mid?extras:[])])assert(visited.has(id),'No route for '+id)
 const plans=read('plans')
 assert.equal(plans.length,3)
 for(const [i,[,,steps]] of plans.entries()){
  for(const [time,id] of steps)assert(time>0&&questionIds.includes(id),id)
  assert.equal(steps.reduce((t,[n])=>t+n,0),[45,120,240][i])
 }

 const plotIds=[...questionIds,...(mid?extras:[])]
 for(const lang of [0,1]){
  read('S.lang='+lang)
  const sections=['focus','cards','plan','bank','methods','labs','traps','atlas']
  const pages=['home','focus','routeIndex','saved','bank','cards','plan','traps','atlas','labs',
   ...chapters.map(([n])=>'ch'+n),...routes,...inScope,
   ...(mid?['midpaths']:['methods',...read('rbcIds'),...read('schoolIds')])]
  for(const id of pages){
   read('cur='+JSON.stringify(id))
   const active=ctx.currentTab(),tabs=ctx.courseTabs()
   assert.deepEqual(Array.from(tabs,t=>t.key),sections)
   assert(sections.includes(active))
   const footer=ctx.pageTurns(active)
   const html=[ctx.directoryFor(active),ctx.contextFor(active),footer,id==='home'?ctx.home():''].join('')
   clean(html,id+' navigation')
   assert(!/\b0 \/ [1-9]/.test(footer),id+' missing page')
   for(const dest of [...tabs.map(t=>t.id),...Array.from(html.matchAll(/href="#([^"]+)"/g),m=>m[1])]){
    assert(valid(dest)&&belongsMid(dest)===mid,id+' → '+dest)
   }
   checkJumps(html,id)
   if(itemIds.has(id))assert(html.includes('href="#'+id+'" aria-current="page"'),id+' directory marker')
   if(questionIds.includes(id)){
    for(const op of ['ok','again'])assert.deepEqual(linksIn(footer,op),[id])
   }
   if(id==='rbc-lab')assert(footer.includes('11 / 11'))
   if(id==='school-retire')assert(footer.includes('4 / 4'))
  }
  for(const [i,id] of routes.entries())clean(ctx.trackPage(i),id)
  for(const id of plotIds){
   const svg=ctx.graphs(id)
   clean(svg,id)
   const n=(svg.match(/<figure\b/g)||[]).length
   assert(n>0,id)
   for(const re of [/<svg\b/g,/<\/svg>/g,/<figcaption>/g,/<\/figure>/g])assert.equal((svg.match(re)||[]).length,n,id)
   if(lang)assert.equal(count[id],n,id)
   else count[id]=n
  }
  for(const tab of [0,1,2]){
   const html=read('atlasPart='+tab+';atlas()')
   const want=mid&&tab===2?[...extras]:questionIds.filter(id=>id.startsWith(chapters[tab][0]+'.'))
   assert.deepEqual(linksIn(html,'diagrams'),want,'Atlas tab '+tab)
   checkJumps(html,'Atlas tab '+tab)
  }
  for(const item of q){
   read('cur='+JSON.stringify(item.id));const html=ctx.problem(item)
   checkJumps(html,item.id)
   for(const key of ['data-sol="start"','class="answer"','su-save']){
    assert.equal(html.split(key).length-1,1,item.id+' single control '+key)
   }
   assert(!/<details class="answer"[^>]* open/.test(html),item.id+' starts folded')
   assert.equal(ctx.contextFor('bank').split('su-add').length-1,1,item.id+' add to paper')
   // In 1.9 and 1.15, “undefined” is part of the economic explanation.
   clean(html.replaceAll('are undefined.','').replaceAll('is undefined.',''),item.id)
   const fold=html.indexOf('<details class="answer"')
   assert(fold>=0&&html.indexOf('<figure')>fold,item.id+' answer visibility')
   assert.equal(indexOfGraph(html),count[item.id],item.id)
  }
  for(const s of studios){
   const id=s[0],i=labs.indexOf(id)
   const html=read('cur=studioIds['+i+'];studio()')
   clean(html,id)
   checkJumps(html,id)
   assert(html.includes('id="livePlots"'),id)
   const lab=read(prep[i]+'()')
   for(const frame of lab.pts?[0,lab.pts.length-1]:[0]){
    const view=lab.view(frame)
    clean(view,id+' '+frame)
    assert(view.includes('<svg')&&view.includes('class="facts"'),id)
   }
  }
  if(mid)assert(ctx.solow(.18).includes('11.7'))
 }
 console.log(mid?'Midterm':'Final',q.length,'questions,',c.length,'cards,',tracks.length,'routes,',
  questionIds.reduce((n,id)=>n+count[id],0),'exercise figures,',mid?extras.reduce((n,id)=>n+count[id],0):0,'supplementary figures')
}
ctx.selectTerm(false)
assert.deepEqual([...read('S.paper')],['3.1'])
assert.deepEqual([...read('packed().paper')],['3.1','1.1'])
assert.deepEqual([...read('packed().stars')],['5.11','2.17'])
for(const [id,n] of Object.entries({'3.3':3,'3.4':2,'3.5':2,'3.6':8,'4.5':2,'4.8':2,'5.11':3,'1.3':6,'2.12':4,'govNews':5}))
 assert(count[id]>=n,id+' missing figures')
for(const [idx,expected] of [[4,[3.635574749,.775479485]],[5,[2.187898804,.980749169]]]){
 const {pts,events}=read('rdSolve(rdField(regimes['+idx+']),[.1,.001])')
 assert.equal(events.length,2)
 for(const [j,[name,i]] of events.entries()){
  assert.equal(name,j?'min':'max')
  assert(Math.abs(pts[i].m-expected[j])<1e-7)
  assert(pts[i].u>0&&pts[i].v>0)
 }
}
for(const i of [0,1]){
 const f=read('rdField(regimes['+i+'])')
 for(const [j,seed] of [[0,[.15,4]],[1,[5,.1]]]){
  const {pts,events}=ctx.rdSolve(f,seed)
  const [axis,at]=events[0],p=pts[at]
  assert.equal(axis,j?'a':'k');assert.equal(p.m,j?null:0)
  assert(Math.abs((j?f.lower:f.upper)(p.a)-p.k)<1e-8)
 }
}

// Compare numerical paths with analytical benchmarks.
const close=(x,y,eps=1e-9)=>assert(Math.abs(x-y)<eps,x+' ≠ '+y)
for(const i of [0,1,2]){
 const r=read('D={...sheets[1],...skillExamples['+i+'],scenario:'+i+'};prepareSkills()')
 const [,k,h,y,dk,dh]=r.pts[0]
 close(k,1);close(h,1);close(y,1)
 assert(dk>0)
 if(i===1){close(dh,.1);close(r.ks,64);close(r.hs,64);close(r.ys,32)}
 else close(dh,0)
}
for(const shock of [0,1]){
 const {pts}=read('D={...sheets[2],shock:'+shock+'};prepareImpulse()')
 close(pts[0][1],0);close(pts[0][2],shock?0:1);close(pts[0][3],shock?-.8:.25/(1.25-.6))
 if(shock){close(pts[1][1],.8);close(pts[1][2],.2);close(pts[1][3],.2)}
 for(let i=1;i<pts.length;i++)close(pts[i][1]-pts[i-1][1],pts[i-1][4])
}
for(const a of [15,33,60])for(const b of [75,95,99]){
 const best=read('D={...sheets[3],elastic:'+a+',discount:'+b+'};policyDesk()')
 const d=(a/100)/(1-a*b/10000)
 close(best.s,a*b/10000)
 close(b/100*d/best.s,1/(1-best.s))
 close((1-a/100)*(1+b/100*d)/best.l,2/(1-best.l))
}
ctx.selectTerm(true)
const sol=read('D=sheets[4];prepareSolow()'),cross=sol.pts[sol.timeline[0][1]]
close(cross[0],11.7,.1);close(cross[3],1)
const tax=read('D=sheets[5];prepareTax()')
assert(tax.pts[tax.timeline[2][1]][0]<30)
const olg=read('D=sheets[6];prepareOLG()')
close(olg.pts[0][1],.2)
close(olg.pts[1][1],4*(1-.45)*.2**.45/(2.1*1.03))
for(let i=0;i<6;i++){
 const gov=read('D={...sheets[7],fiscal:'+i+'};preparePurchases()')
 assert(gov.pts.length>20)
 for(const [name,j] of gov.timeline)assert(j>=1&&j<gov.pts.length,name)
 assert.equal(gov.horizon,60)
}
close(.08*(1-.03*3)/.05,1.456)
console.log('Term isolation, bilingual content, routes, offline assets, figures and all eight labs passed.')

// Reference solution from the independent nonlinear equilibrium test.
const calc=read('rbcMath'),baseline=calc.solve()
assert.equal(data.rbc.length,11)
for(const id of read('[...schoolIds,...rbcIds]'))assert(valid(id)&&!belongsMid(id),id)
for(const [k,numbers] of Object.entries({
  C:[.594186387929,.375784467744,-.125259141995],
  L:[-.313023665515,.349058638707,.150310970394],
  B:[.945128909325,.083444784161,-.003994626262]
}))numbers.forEach((v,i)=>assert(Math.abs(baseline[k][i]-v)<1e-10,k+i))
assert(Math.max(...baseline.residuals.map(Math.abs))<1e-12)
assert.equal(read('schoolStats(14,80).L'),6600)
assert.equal(read('schoolStats(40,80).G'),1.075)
assert.equal(read('schoolStats(65,65).P'),1500)
assert.equal(read('schoolStats(65,65).L'),4900)
// A fixed survey date samples ages 0..79, across both schooling and exit rules.
const life=read('schoolLife')
for(const R of [65,80])for(let a=0;a<80;a++){
 const old=life(a,12,R),young=life(a,16,R)
 for(const {E,study,work,retired,phase} of [old,young]){
  assert.equal(study+work+retired,a)
  assert(Math.min(study,work,retired)>=0&&study<=E&&work<=R-E&&retired<=80-R)
  assert.equal(phase,a<E?'school':a>=R?'retired':'work')
  if(a){
   const prev=life(a-1,E,R)
   assert.equal(work-prev.work,Number(prev.phase==='work'))
   assert.equal(study-prev.study,Number(prev.phase==='school'))
   assert.equal(retired-prev.retired,Number(prev.phase==='retired'))
  }
 }
 assert.equal(old.work-young.work,a<12?0:a<16?a-12:4)
}
console.log('RBC policy coefficients, schooling transition and retirement checks passed.')

// Validate every complete case in both languages, including the two RBC paths.
// Citations must resolve to native text, accessible data tables and math.
const textbook=read('Textbook')
const refKeys=new Set(),refTargets=new Set([...data.questions,...data.midterm.questions,...data.cards,...data.midterm.cards,...data.rbc].map(x=>x.id))
for(const g of data.guides)refTargets.add('solve-'+g.key)
for(const ref of data.references){
 assert(!refKeys.has(ref.key),'Duplicate source panel '+ref.key)
 refKeys.add(ref.key)
 assert.equal(new Set(ref.ids).size,ref.ids.length)
 for(const id of ref.ids)assert(refTargets.has(id),ref.key+' → '+id)
 for(const f of ['title','body'])bilingual(ref[f],ref.key)
 for(const lang of [0,1]){
  read('S.lang='+lang)
  const html=textbook.article(ref)
  clean(html,ref.key)
  assert(!/<(?:img|iframe|canvas)\b|data:image|file:\/\/|(?:src|href)=["']https?:/i.test(html),ref.key+' reference image or external link')
  assert(html.includes('class="katex"')&&html.includes(ref.source),ref.key)
  assert.equal(html.includes('class="bookTable '),!!ref.table,ref.key)
 }
}
const sourceFor=key=>data.references.find(r=>r.key===key)
const sourceRows=key=>sourceFor(key).table.rows
assert.deepEqual(['peaks','shares','indicators','stlouis'].map(k=>sourceRows(k).length),[11,8,10,7])
const quantity=cell=>Number(cell.replace(/[^\d.+-]/g,''))
const quarter=cell=>{const n=quantity(cell);return 4*Math.floor(n/10)+n%10}
for(const [peak,trough,d,change] of sourceRows('peaks')){
 assert.equal(quarter(trough)-quarter(peak),quantity(d))
 assert(quantity(change)<0)
}
for(const i of [1,2])assert(Math.abs(sourceRows('shares').reduce((sum,row)=>sum+quantity(row[i]),0)-100)<1e-8)
assert.equal(sourceRows('indicators').at(-1)[2],'$3/8$')
for(const lang of [0,1]){
 ctx.selectTerm(false)
 read('S.lang='+lang+';cur="5.1"')
 const problem=ctx.problem(read("P['5.1']"))
 assert.equal((problem.match(/class="bookCite"/g)||[]).length,3)
 assert(problem.includes('id="bookMaterial" hidden')&&!problem.includes('class="bookArticle'))
 assert.equal((textbook.print('5.1').match(/<table/g)||[]).length,3)
}
console.log(data.references.length,'bilingual textbook panels, table values and source links passed.')


const solve=read('Solve')
const modes=['rbc','rbc-exact','rbc-general']
// The two entry points for 5.11 must expose the same six derivations.
const fullDep=data.guides.find(g=>g.key==='rbc-exact')
const planner=data.questions.find(q=>q.id==='5.11')
assert.equal(fullDep.paths.bellman.length,6)
assert.equal(fullDep.bellmanAsks.length,8)
for(const lang of [0,1]){
 const answer=fullDep.paths.bellman.map((step,i)=>{
  const prefix='('+String.fromCharCode(97+i)+') '
  assert(planner.q[lang].includes(prefix+fullDep.bellmanAsks[i][lang]))
  return prefix+step.blocks.filter(b=>!b.ask).map(b=>b.m?'$$'+b.m+'$$':b.p[lang]).join('\n\n')
 }).join('\n\n')
 assert.equal(answer,planner.a[lang])
}
// Verify the value, both partial derivatives and policy shares at distinct
// states. A symmetric innovation lets us average the two continuations.
for(const [alpha,d,b,rhoA] of [[1/3,.9,1,.8],[.27,.96,2,-.5],[.49,.82,.5,0]]){
 const s=alpha*d,l=(1-alpha)/(1-alpha+b*(1-s))
 const k=alpha/(1-s),h=1+d*k,z=(1-alpha)*h/(1-d*rhoA)
 const log=Math.log
 const intercept=(log(1-s)+d*k*log(s)+b*log(1-l)+h*(1-alpha)*log(l))/(1-d)
 const V=(K,A)=>intercept+k*log(K)+z*log(A)
 for(const [K,A] of [[.2,1.1],[1,1],[4.8,.7]]){
  const Y=K**alpha*(A*l)**(1-alpha),C=(1-s)*Y,next=s*Y
  const continuation=[-.2,.2].map(e=>V(next,Math.exp(rhoA*log(A)+e)))
  assert(Math.abs(log(C)+b*log(1-l)+d*(continuation[0]+continuation[1])/2-V(K,A))<1e-10)
  assert(Math.abs(1/C-d*k/next)<1e-10)
  assert(Math.abs(b/(1-l)-d*k/next*(1-alpha)*Y/l)<1e-10)
 }
}
assert.deepEqual(data.guides.filter(g=>g.paths).map(g=>g.key),modes)
assert.equal(new Set(solve.routes).size,data.guides.length+modes.length)
for(const mid of [false,true]){
 ctx.selectTerm(mid)
 const guides=solve.visible(),ids=[...read('Q')].map(x=>x.id)
 assert.deepEqual(Array.from(guides).flatMap(g=>g.examples).sort(),ids.sort())
 for(const lang of [0,1]){
  read('S.lang='+lang+';cur="how-to-solve"')
  assert(ctx.home().includes('href="#'+localId(solve.directory)+'"'))
  assert.equal((solve.page().match(/class="solveRow"/g)||[]).length,guides.length)
  for(const id of ids)assert(solve.crossLink(id).includes('href="#'+(mid?'mid-':'')+'solve-'),id)
  for(const raw of solve.routes.filter(id=>belongsMid(id)===mid)){
   assert(valid(raw))
   read('cur='+JSON.stringify(raw.replace(/^mid-/,'')))
   const m=solve.current(),session=solve.state()
   assert.equal(localId(m.id),raw)
   assert(m.steps.length>=3)
   session.step=0;session.all=false
   assert(!solve.page().includes('solveQuiz'))
   session.all=true
   const body=solve.page()
   assert.equal((body.match(/class="solvePart"/g)||[]).length,m.steps.length)
   assert(body.includes('solveQuiz'),raw)
   const ordering=['solveTemplate','solveCase','solveAsks','solveReading','solveMap','solveRoles','solveFirst','solvePart','solveFinish']
   let prev=-1
   for(const cls of ordering){
    const pos=body.indexOf('class="'+cls+'"')
    assert(pos>prev,raw+' sequence '+cls)
    prev=pos
   }
   assert.equal((body.match(/class="solveHint"/g)||[]).length,m.steps.length)
   assert(m.g.template.length>=3&&m.g.asks.length>=2&&m.g.reasons.length>0)
   for(const s of m.steps)assert(s.hint.every(Boolean))
   for(const a of [...m.g.template,...m.g.asks,...m.g.reasons])assert(a.every(Boolean))
   assert.equal((body.match(/scope="row"/g)||[]).length,m.g.rows.length)
   if(m.g.key==='rbc')assert.equal(m.g.rows.length,4)
   assert.equal(body.includes('solveCompare'),!!m.g.paths)
   const html=[body,solve.pager(),solve.context(),solve.list()].join('')
   clean(html,raw)
   for(const [,dest] of html.matchAll(/href="#([^"]+)"/g))assert(valid(dest)&&belongsMid(dest)===mid,raw+' → '+dest)
   for(const id of linksIn(html,'diagrams'))assert(m.g.examples.includes(id),id)
   session.all=false
  }
 }
}
// On impact only output jumps by one. At every horizon, the resource
// constraint and both solution methods must imply the same response.
for(const phi of [-.9,-.1,0,.6,.95]){
 const R=1.25,A=R-1,gamma=A/(R-phi)
 for(let j=0;j<=12;j++){
  const [Y,K,C]=solve.impulse(phi,j),[,nextK]=solve.impulse(phi,j+1)
  close(Y,A*K+phi**j,1e-12)
  close(C,gamma,1e-12)
  close(C,A*(K+phi**j/(R-phi)),1e-12)
  close(nextK-K,Y-C,1e-12)
 }
}
console.log(data.guides.length,'guided cases,',solve.routes.length,'paths and all additive shock identities passed.')
