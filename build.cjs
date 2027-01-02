const fs=require('fs'),katex=require('katex')
const read=f=>fs.readFileSync(f,'utf8'),content=f=>JSON.parse(read('content/'+f+'.json'))
function validate(rows){
 let count=0
 for (const r of rows) for(const field of ['title','q','a','hint','text']) if(field in r){
  if(r[field].length!==2||r[field].some(s=>!s.trim())) throw Error(r.id+' '+field)
  for(const s of r[field]){
   const rest=s.replace(/(\$\$|\$)([^$]+?)\1/g,(m,d,f)=>{
    try{katex.renderToString(f,{throwOnError:true,strict:'ignore',trust:false});count++}
    catch(e){console.error(r.id,field,e.message);process.exitCode=1}
    return ''
   })
   if(/[\\$\x00-\x08\x0B-\x1F]|【|¦/.test(rest)){console.error(r.id,field,rest.match(/.{0,26}[\\$\x00-\x08\x0B-\x1F【¦].{0,26}/)?.[0]);process.exitCode=1}
  }
 }
 console.log(rows.length,'entries,',count,'math spans')
}
module.exports={validate}
if(require.main===module){
 const data={references:content('references'),rbc:require('./rbc-content.cjs')(read('content/rbc.txt'),validate),traps:content('traps'),coaching:content('coaching'),questions:[3,4,5].flatMap(i=>content('ch'+i)),midterm:{...content('midterm'),questions:[1,2].flatMap(i=>content('ch'+i)),lessons:[]},cards:content('cards'),links:content('links'),lessons:content('lessons')}
 data.guides=[1,2,3,4,5].flatMap(ch=>require('./solve-content.cjs')(read('content/solve'+ch+'.txt'),ch,content('ch'+ch),...['reading','template','asks'].map(k=>read('content/'+k+ch+'.txt'))))
 if(new Set(data.guides.map(g=>g.key)).size!==data.guides.length)throw Error('Repeated case slug')
 for(const batch of [data,data.midterm])validate([...batch.questions,...batch.cards,...batch.lessons,...Object.entries(batch.coaching).flatMap(([id,v])=>Object.entries(v).map(([k,text])=>({id:id+k,text}))),...batch.traps.flatMap(t=>['topic','ask','why','test','answer'].map(k=>({id:t.id+k,text:t[k]})))])
 const referenceFields=[]
 for(const note of data.references){
  const {key,ids,label,title,source,body,intro,table}=note
  if(!/^[a-z-]+$/.test(key)||!ids.length||!source||!body)throw Error('Invalid reference '+key)
  const entry=text=>referenceFields.push({id:key,text:typeof text==='string'?[text,text]:text})
  ;[label,title,body,intro].filter(Boolean).forEach(entry)
  if(!table)continue
  table.head.forEach(entry)
  for(const cells of table.rows){
   if(cells.length!==table.head.length)throw Error(key+' table columns')
   cells.forEach(entry)
  }
 }
 validate(referenceFields)
 if(process.exitCode)process.exit(1)
 const dist='node_modules/katex/dist/'
 const css=read(dist+'katex.min.css').replace(/url\((fonts\/[^)]+\.woff2)\) format\("woff2"\)[^;}]+/g,(_,file)=>'url(data:font/woff2;base64,'+fs.readFileSync(dist+file).toString('base64')+') format("woff2");')+'\n'+read('src/style.css')+'\n'+read('src/edition.css')+'\n'+read('src/labui.css')+'\n'+read('src/study-ui.css')+'\n'+read('src/desk.css')+'\n'+['rbc','rbc-lab','school','solution-ui','paper-ui','methods','textbook','solve'].map(v=>read('src/'+v+'.css')).join('\n')
 if(css.includes('url(fonts/'))throw Error('unbundled fonts')
 const html=read('src/frame.html').replace('<!--style-->',()=>'<style>'+css+'</style>').replace('<!--app-->',()=>['<script>'+read(dist+'katex.min.js')+'</script>','<script>const DB='+JSON.stringify(data).replace(/</g,'\\u003c')+';\n'+['study-ui','web','rbc-solve','rbc-lab','rbc','school','course','graphs','tax','solow','ramsey','dynamics','fourfive','labs','reader','solution-ui','paper-ui','methods','textbook','solve','app'].map(s=>read('src/'+s+'.js')).join('\n')+'</script>'].join('\n'))
 fs.writeFileSync('index.html',html)
}
