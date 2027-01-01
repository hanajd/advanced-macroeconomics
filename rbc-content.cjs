// One bilingual paragraph per line. Equations are shared by both languages.
module.exports=function parseLessons(source,validate){
 const pages=[],fields=[]
 let page,opened=false
 for(const raw of source.split(/\r?\n/)){
  const s=raw.trim()
  if(!s)continue
  const check=(ok)=>{if(!ok)throw Error('Invalid RBC lesson line: '+s.slice(0,72))}
  if(s[0]==='@'){
   const id=s.slice(1)
   check(!opened&&/^rbc-[a-z]+$/.test(id)&&!pages.some(p=>p.id===id))
   pages.push(page={id,blocks:[]});continue
  }
  const token=['# ','> ','## ','! ','? ','::','~','$$'].find(t=>s.startsWith(t))||''
  const kind=({'# ':'title','> ':'intro','## ':'h','! ':'note','? ':'ask','::':'tool','~':'end','$$':'math'})[token]||'p'
  if(kind==='end'){check(opened&&s==='~');opened=false;page.blocks.push({kind});continue}
  if(kind==='tool'){check(/^::(partial|coef|lab)$/.test(s));page.blocks.push({kind,name:s.slice(2)});continue}
  if(kind==='ask'){check(!opened);opened=true}
  if(kind==='math')check(s.endsWith('$$'))
  const text=kind==='math'?[s,s]:s.slice(token.length).split(' || ')
  fields.push({id:page.id,text})
  if(['title','intro'].includes(kind)){check(!page[kind]);page[kind]=text}
  else page.blocks.push({kind,text})
 }
 if(opened||pages.some(p=>!p.title||!p.intro||!p.blocks.length))throw Error('Incomplete RBC lesson')
 validate(fields)
 return pages
}
