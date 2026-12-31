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
vm.runInContext(fs.readFileSync('src/graphs.js','utf8')+'\n'+fs.readFileSync('src/tax.js','utf8'),ctx)
for(const lang of [0,1]){
 ctx.S.lang=lang;ctx.Z=(a,b)=>lang?b:a
 for(const r of q){
  const svg=ctx.graphs(r.id)
  assert(!/undefined|NaN|Infinity|<script/.test(svg),r.id)
  if(['1.2','1.6','1.8','2.11','2.12','2.13','2.15','3.4','3.6','3.7','4.5','4.8','5.8','5.9'].includes(r.id))assert(svg.includes('<svg'))
 }
 assert(ctx.solow(.18).includes('11.7'))
 for(let i=0;i<2;i++)for(let k=0;k<3;k++)assert(!/NaN|Infinity/.test(ctx.rdPlot(i,k)))
}
for(const a of [.15,.3,.65])for(const b of [.7,.91,.99]){
 const d=a/(1-a*b),s=b*d/(1+b*d)
 assert(Math.abs(s-a*b)<1e-12)
 assert(Math.abs((1-a*b)*(1+b*d)-1)<1e-12)
}
assert(Math.abs(.08*(1-.03*3)/.05-1.456)<1e-10)
console.log('Coverage, bilingual fields, card links, plots, offline assets and numeric checks passed.')
