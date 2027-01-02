// One model groups related exercises. Q lines identify the sources of one self-contained case.
const katex=require('katex')
const assert=require('node:assert/strict')
module.exports=function parse(text,chapter,questions,reading,template,asks){
 const models=[],seen=new Set()
 let at,model,step,quiz,steps,n=0,source="solve"
 function check(test,message){assert(test,source+chapter+'.txt, line '+at+': '+message)}
 function math(latex){
  check(latex.length&&!latex.includes('$'),'invalid equation')
  try{katex.renderToString(latex,{displayMode:true,strict:'ignore',trust:false,throwOnError:true})}
  catch(e){throw Error(source+chapter+'.txt, line '+at+' '+e.message)}
 }
 function pair(text){
  const a=text.split(/\s+\|\|\s+/).map(x=>x.trim())
  if(a.length===1&&/^(?:\$[^$]+\$|[0-9.]+)$/.test(a[0]))a.push(a[0])
  check(a.length===2&&a.every(Boolean)&&!/[一-鿿]/.test(a[1]),'expected Chinese || English')
  for(const s of a){
   const parts=s.split('$')
   check(parts.length%2===1,'unbalanced $')
   for(const [i,part] of parts.entries()){
    if(i%2)math(part)
    else check(!/\\|<script/i.test(part),'unescaped text')
   }
  }
  return a
 }
 function finishQuiz(){
  check(!quiz,'missing feedback')
 }
 // X inserts an entire worked exercise part. The guide and the exercise use
 // the same bilingual paragraphs and display equations, including on export.
 function exercisePart(value){
  const [id,letter]=value.split(' ')
  const q=questions.find(q=>q.id===id)
  check(q&&model.examples.includes(id)&&steps===model.paths?.bellman,'unrelated exercise')
  const get=s=>{
   const part=s.split(/\n+(?=\([a-h]\) )/).find(p=>p.startsWith('('+letter+') '))
   check(part,'missing '+value)
   return part.slice(4).trim()
  }
  model.bellmanAsks??=[]
  check(letter===String.fromCharCode(97+model.bellmanAsks.length),'out-of-order part')
  model.bellmanAsks.push(q.q.map(get))
  const [zh,en]=q.a.map(s=>get(s).split(/\n\n/))
  check(zh.length===en.length,'bilingual paragraphs do not match')
  zh.forEach((p,i)=>{
   if(p.startsWith('$$')){
    check(p===en[i]&&p.endsWith('$$'),'bilingual equations do not match')
    step.blocks.push({m:p.slice(2,-2)})
   }else step.blocks.push({p:pair(p+' || '+en[i])})
  })
 }
 function finish(){
  finishQuiz()
  if(!model)return
  check(model.title&&model.setup.length&&model.examples.length&&model.cues.length>=2&&model.why&&model.first&&model.end,'incomplete guide')
  for(const path of model.paths?['ordinary','bellman']:['']){
   const prefix=path?model.paths[path]:[]
   check(!path||prefix.length,'missing method')
   const set=[...prefix,...model.steps]
   check(set.length>=3&&set.every(s=>s.blocks.length),'empty or short steps')
   check(set.some(s=>s.blocks.some(b=>b.ask||b.blanks)),'no interaction')
  }
  check(n>0,'missing practice')
  model.count=n
 }
 for(const [i,line] of text.split(/\r?\n/).entries()){
  at=i+1
  if(!line.trim())continue
  const [tag,...rest]=line.trim().split(' '),value=rest.join(' ').trim()
  if(tag==='##'){
   finish()
   check(/^[a-z0-9-]+$/.test(value),'invalid slug')
   model={key:value,ch:chapter,examples:[],setup:[],cues:[],steps:[]}
   models.push(model);steps=model.steps;step=null;n=0;continue
  }
  check(model&&!model.end,'field outside model')
  if(quiz)check(['+','-','!'].includes(tag),'expected choices and feedback')
  if(tag==='T'){check(!model.title,'repeated title');model.title=pair(value)}
  else if(tag==='I')model.setup.push({p:pair(value)})
  else if(tag==='J'){math(value);model.setup.push({m:value})}
  else if(tag==='Q'){
   const id=value
   check(questions.some(q=>q.id===id)&&!seen.has(id),'invalid or repeated question '+id)
   seen.add(id)
   model.examples.push(id)
  }
  else if(tag==='R')model.cues.push(pair(value))
  else if(tag==='F'){check(!model.why,'repeated first step');model.why=pair(value)}
  else if(tag==='M'&&!step){check(model.why&&!model.first,'missing F or repeated M');math(value);model.first=value}
  else if(tag==='@'){
   check(['ordinary','bellman','common'].includes(value),'method name')
   model.paths??={ordinary:[],bellman:[]}
   steps=value==='common'?model.steps:model.paths[value];step=null
  }
  else if(tag==='S'){
   check(model.first,'missing first equation')
   step={title:pair(value),blocks:[]};steps.push(step)
  }
  else if(tag==='E')model.end=pair(value)
  else{
   check(step,'missing step')
   if(tag==='X')exercisePart(value)
   else if(tag==='G'){
    check(model.examples.includes(value)&&!step.figure,'unrelated or repeated figure '+value)
    step.figure=value
   }else if(tag==='P')step.blocks.push({p:pair(value)})
   else if(tag==='M'){math(value);step.blocks.push({m:value})}
   else if(tag==='?'){
    quiz={i:n++,ask:pair(value),choices:[],correct:-1};step.blocks.push(quiz)
   }else if(tag==='+'||tag==='-'){
    check(quiz,'expected a question')
    if(tag==='+'){check(quiz.correct<0,'two right answers');quiz.correct=quiz.choices.length}
    quiz.choices.push(pair(value))
   }else if(tag==='!'){
    check(quiz?.choices.length===3&&quiz.correct>=0,'expected three choices and one right answer')
    quiz.feedback=pair(value);quiz=null
   }else if(tag==='B'||tag==='D'){
    check(model.examples[0]==='5.8','unexpected widget')
    step.blocks.push(tag==='B'?{i:n++,blanks:true}:{plot:true})
   }else check(false,'unrecognized '+tag)
  }
 }
 finish()
 check(questions.every(q=>seen.has(q.id)),'missing questions '+questions.filter(q=>!seen.has(q.id)).map(q=>q.id).join(', '))
 // Model-specific reading cards and pre-solution prompts are authored separately.
 source='reading'
 let guide,part,parts=[],idx=0,partIndex=0
 function done(){
  if(!guide)return
  check(guide.name&&guide.rows.length>=3&&guide.roles.length>=2&&guide.reasons.length,'missing analysis')
  check(partIndex===parts.length,guide.key+' needs '+parts.length+' hints, got '+partIndex)
 }
 for(const [i,line] of reading.split(/\r?\n/).entries()){
  at=i+1
  if(!line.trim())continue
  const [tag,...rest]=line.trim().split(' '),value=rest.join(' ').trim()
  if(tag==='##'){
   done()
   guide=models[idx++]
   check(guide?.key===value,'wrong model order '+value)
   Object.assign(guide,{rows:[],roles:[],reasons:[]})
   parts=[...(guide.paths?.ordinary||[]),...(guide.paths?.bellman||[]),...guide.steps]
   part=null;partIndex=0
   continue
  }
  check(guide,'expected a model')
  if(tag==='N')guide.name=pair(value)
  else if(tag==='L'||tag==='A'){
   const cells=value.split(/\s+<>\s+/)
   check(cells.length===(tag==='L'?3:2),'invalid columns')
   guide[tag==='L'?'rows':'roles'].push(cells.map(pair))
  }else if(tag==='W')guide.reasons.push(pair(value))
  else if(tag==='H'){
   part=parts[partIndex++]
   check(part,'extra hint')
   part.hint=pair(value)
   part.bridge=[]
  }else if(tag==='P'||tag==='M'){
   check(part,'missing hint')
   if(tag==='M')math(value)
   part.bridge.push(tag==='M'?{m:value}:{p:pair(value)})
  }else check(false,'unknown reading marker '+tag)
 }
 done()
 check(idx===models.length,'missing reading cards')
 for(const [file,label,marker,field,min] of [[template,'template','T','template',3],[asks,'asks','U','asks',2]]){
  source=label;idx=0;guide=null
  for(const [i,line] of file.split(/\r?\n/).entries()){
   at=i+1
   if(!line.trim())continue
   if(line.startsWith('## ')){
    guide=models[idx++]
    check(guide?.key===line.slice(3).trim(),'model order')
    guide[field]=[]
    if(field==='template')guide.headings=[]
   }else if(field==='template'&&line.startsWith('H ')){
    check(guide&&guide.template.length===guide.headings.length,'misplaced template heading')
    guide.headings.push(pair(line.slice(2)))
   }else{
    check(guide&&line.startsWith(marker+' '),'unexpected marker')
    if(field==='template')check(guide.headings.length===guide.template.length+1,'missing template heading')
    guide[field].push(pair(line.slice(2)))
   }
  }
  check(idx===models.length&&models.every(g=>g[field].length>=min&&g.headings.length===g.template.length),'incomplete '+label)
 }
 // The first two tasks of the direct case are replaced by 5.11 (a)–(f).
 // The population and preference extensions belong to both paths.
 for(const g of models)if(g.bellmanAsks)g.bellmanAsks.push(...g.asks.slice(2))
 return models
}
