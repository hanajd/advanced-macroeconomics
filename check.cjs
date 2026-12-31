const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const page=fs.readFileSync('index.html','utf8')
const data=JSON.parse(page.split('const DB=')[1].split(';\n')[0])
const {questions:q,lessons:l,cards:c,links}=data
assert.equal(q.length,85);assert.equal(l.length,3);assert.equal(c.length,50)
const ids=new Set([...q,...c,...l].map(x=>x.id));assert.equal(ids.size,138)
for(const [i,n] of [17,21,15,12,16].entries())
 for(let j=1;j<=n;j++)assert(ids.has((i+1)+'.'+j))
for(const item of q){
 assert(links[item.id].length)
 assert(links[item.id].every(k=>c.some(r=>r.id===k)))
 for(const field of ['q','hint','a']){
  const [z,e]=item[field];assert(/[\u4e00-\u9fff]/.test(z)&&!(/[\u4e00-\u9fff]/.test(e)),item.id+' '+field)
  assert(z.length>14&&e.length>14,item.id)
 }
}
for(const r of c)assert(Object.values(links).flat().includes(r.id))
for(const r of l)assert(r.related.every(k=>ids.has(k)))
assert(!/<script[^>]+src=|<iframe|@import |url\(fonts\//i.test(page))
assert.equal((page.match(/data:font\/woff2/g)||[]).length,20)
const ctx=vm.createContext({S:{lang:0},Z:(a,b)=>a,esc:s=>s})
const read=k=>vm.runInContext(k,ctx)
vm.runInContext(['graphs','tax','solow','ramsey','fourfive','dynamics','labs','reader'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n'),ctx)
const extras=read('extraIds'),labs=read('studioIds')
const known=new Set([...ids,...extras,...labs])
assert.equal(labs.length,8)
for(const seq of read('tracks'))for(const id of seq[2].split(' '))assert(known.has(id),id)
for(const test of data.traps)assert(ids.has(test.card)&&ids.has(test.ref))
assert.equal(data.traps.length,22)
const guide=Object.entries(data.coaching)
for(const [id,steps] of guide){
 const exercise=q.find(row=>row.id===id)
 for(const [letter,hints] of Object.entries(steps)){
  assert.equal(hints.length,2)
  for(const text of exercise.q)assert(text.includes('('+letter+')'),id+letter)
 }
}
const count={}
for(const lang of [0,1]){
 ctx.S.lang=lang;ctx.Z=(a,b)=>lang?b:a
 for(const id of [...q.map(x=>x.id),...extras]){
  const svg=ctx.graphs(id)
  assert(!/undefined|NaN|Infinity|<script/.test(svg),id)
  const n=(svg.match(/<figure\b/g)||[]).length
  assert(n>0,id);assert.equal((svg.match(/<svg\b/g)||[]).length,n)
  assert.equal((svg.match(/<figcaption>/g)||[]).length,n)
  if(lang)assert.equal(count[id],n,id)
  else count[id]=n
 }
 assert(ctx.solow(.18).includes('11.7'))
}
const subtotal=rows=>rows.reduce((sum,id)=>sum+count[id],0)
console.log('Exercises',subtotal(q.map(x=>x.id)),'Supplementary',subtotal(extras),'Figures',subtotal(Object.keys(count)),'Hints',guide.length,guide.reduce((n,v)=>n+Object.keys(v[1]).length,0))
assert.equal(count['3.6'],8)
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
const sol=read('D=sheets[1];prepareSolow()'),cross=sol.pts[sol.timeline[0][1]]
assert(Math.abs(cross[0]-11.7)<.1&&Math.abs(cross[3]-1)<1e-10)
const tax=read('D=sheets[2];prepareTax()')
assert(tax.pts[tax.timeline[2][1]][0]<30)
const best=read('D=sheets[6];policyDesk()')
assert(Math.abs(best.s-.3135)<1e-9)
for(const a of [.15,.3,.65])for(const b of [.7,.91,.99]){
 const d=a/(1-a*b),s=b*d/(1+b*d)
 assert(Math.abs(s-a*b)<1e-12)
 assert(Math.abs((1-a*b)*(1+b*d)-1)<1e-12)
}
assert(Math.abs(.08*(1-.03*3)/.05-1.456)<1e-10)
console.log('Coverage, bilingual fields, card links, plots, offline assets and numeric checks passed.')

for(let i=0;i<6;i++){
 const gov=read('D=sheets[7];D.fiscal='+i+';preparePurchases()')
 assert(gov.pts.length>20)
 for(const [name,j] of gov.timeline)assert(j>=1&&j<gov.pts.length,name)
 assert.equal(gov.horizon,60)
}
