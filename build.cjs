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
 const data={questions:[1,2,3,4,5].flatMap(i=>content('ch'+i)).concat(content('practice')),cards:content('cards'),links:content('links'),lessons:content('lessons')}
 validate([...data.questions,...data.cards,...data.lessons])
 if(process.exitCode)process.exit(1)
 const dist='node_modules/katex/dist/'
 const css=read(dist+'katex.min.css').replace(/url\((fonts\/[^)]+\.woff2)\) format\("woff2"\)[^;}]+/g,(_,file)=>'url(data:font/woff2;base64,'+fs.readFileSync(dist+file).toString('base64')+') format("woff2");')+'\n'+read('src/style.css')
 if(css.includes('url(fonts/'))throw Error('unbundled fonts')
 const html=read('src/frame.html').replace('<!--style-->',()=>'<style>'+css+'</style>').replace('<!--app-->',()=>['<script>'+read(dist+'katex.min.js')+'</script>','<script>const DB='+JSON.stringify(data).replace(/</g,'\\u003c')+';\n'+['web','graphs','tax','app'].map(s=>read('src/'+s+'.js')).join('\n')+'</script>'].join('\n'))
 fs.writeFileSync('index.html',html)
}
