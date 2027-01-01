// Exercise reader only. Paper previews and exports use the original solutionBody.
const SolutionUI=(()=>{
 const button=(action,label,attrs='')=>`<button type="button" data-sol="${action}" ${attrs}>${label}</button>`
 const bulb='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9H9Zm1 3h4"/></svg>'

 // A solution may start with shared calculations, combine (a) and (c), or
 // repeat the same letter for (d)(i) and (d)(ii). Keep its original text.
 function split(text){
  const groups=[]
  for(const body of text.split(/\n+(?=\([a-h]\))/)){
   const tag=body.match(/^\([a-h]\)(?:[、, ]*\([a-h]\))*/)?.[0]||''
   const key=tag.replace(/[^a-h]/g,'')
   const last=groups[groups.length-1]
   if(last?.key===key)last.body+='\n\n'+body
   else groups.push({key,body})
  }
  return groups
 }
 function sections(x){
  const hints=book.coaching[x.id]||{}
  const [zh,en]=x.a.map(split)
  const aligned=zh.length===en.length&&zh.every((g,i)=>g.key===en[i].key)
  // Avoid guessing correspondences when the translations use different parts.
  const parts=aligned?zh.map(({key,body},i)=>({key,work:[body,en[i].body]})):[{key:'',work:x.a}]
  if(parts[0].key)parts.unshift({key:''})
  const used=new Set()
  for(const p of parts){
   p.hints=p.key?[]:[['',x.hint]]
   for(const k of p.key)if(hints[k]&&!used.has(k)){
    p.hints.push([k,hints[k]])
    used.add(k)
   }
  }
  for(const k of Object.keys(hints))if(!used.has(k))parts[0].hints.push([k,hints[k]])
  return parts
 }
 function parallel([zh,en]){
  const pair=(a,b)=>`<div class="paired"><div lang="zh-Hans">${rich(a)}</div><div lang="en">${rich(b)}</div></div>`
  const paragraphs=s=>s.split(/\n\s*\n/).map(t=>t.trim()).filter(Boolean)
  const a=paragraphs(zh),b=paragraphs(en)
  // Only match paragraphs if both translations agree on formula boundaries.
  if(a.length!==b.length||a.some((s,i)=>s.startsWith('$$')!==b[i].startsWith('$$')))return pair(zh,en)
  return a.map((s,i)=>s===b[i]?rich(s):pair(s,b[i])).join('')
 }
 function contents(parts,compare){
  const show=pair=>compare?parallel(pair):rich(txt(pair))
  const label=(zh,en)=>compare?zh+' · '+en:Z(zh,en)
  return parts.map(({key,work,hints})=>{
   const multi=!key&&parts.length>1
   const approach=hints.length?`<aside class="approach"><div class="approachLabel">${multi?label('总体思路','Overall approach'):label('思路','Approach')}</div>${hints.map(([k,h])=>(k&&hints.length>1?'<strong>('+k+')</strong>':'')+show(h)).join('')}</aside>`:''
   const reveal=multi?Z('查看共同推导','Show shared steps'):key?Z('查看本问作答','Show this part'):Z('查看作答','Show solution')
   const writeup=work?button('reveal',reveal+icon('down'))+`<div class="writeup" tabindex="-1"><div class="solutionLabel">${multi?label('共同推导','Shared steps'):label('作答','Solution')}</div>${show(work)}</div>`:''
   const body=approach+writeup
   if(!key)return `<section class="solutionIntro">${body}</section>`
   const tag=[...key].map(k=>'('+k+')').join(Z('、',', '))
   const title=Z('第 '+tag+' 问',(key.length>1?'Parts ':'Part ')+tag)
   return `<details class="solutionPart" data-part="${key}" open><summary>${title}${icon('down')}</summary>${body}${button('top',icon('up')+Z('返回小问目录','Back to parts'))}</details>`
  }).join('')
 }
 function html(x){
  const parts=sections(x),keys=parts.map(p=>p.key).join('').split('').sort()
  const modes=[['guide',Z('只看思路','Hints')],['full',Z('完整解析','Full')],['work',Z('只看作答','Solution')]]
  const tabs=modes.map(([mode,name])=>button('mode',name,`data-value="${mode}" aria-pressed="${mode==='full'}"`)).join('')
  const jumps=keys.length?`<nav class="partIndex" aria-label="${Z('跳转到小问','Jump to part')}">${keys.map(k=>button('jump','('+k+')',`data-value="${k}"`)).join('')}${button('fold',Z('收起小问','Close parts'))}</nav>`:''
  const summary=`<summary>${bulb}<span class="whenClosed">${Z('查看解析','Show solution')}</span><span class="whenOpen">${Z('收起解析','Hide solution')}</span>${icon('down')}</summary>`
  const controls=`<div class="answerControls" tabindex="-1"><div class="solModes" role="group" aria-label="${Z('解析模式','Solution mode')}">${tabs}</div>${button('compare',Z('中英对照','中 / EN'),'aria-pressed="false"')}${jumps}</div>`
  const n=graphCount(x.id)
  const figures=n?`<div class="solFigures"><div class="figureNav"><b>${Z('图解','Figures')} · ${n}</b>${act('diagrams',Z('逐图放大','View gallery'),'chip',x.id)}</div>${graphs(x.id)}</div>`:''
  return `<div class="solveActions solutionShell"><details class="answer" data-question="${esc(x.id)}" data-mode="full" data-compare="false">${summary}<div class="answerText">${controls}<div class="solutionParts rich">${contents(parts,false)}</div>${figures}</div></details>${button('start',Z('先看思路','Get a hint'))}</div>`
 }

 const groups=d=>Array.from(d.querySelectorAll('.solutionPart'))
 function syncFold(d){
  const b=d.querySelector('[data-sol=fold]')
  if(b)b.textContent=groups(d).every(p=>p.open)?Z('收起小问','Close parts'):Z('展开小问','Open parts')
 }
 function mode(d,value){
  d.dataset.mode=value
  for(const b of d.querySelectorAll('[data-sol=mode]'))b.setAttribute('aria-pressed',String(b.dataset.value===value))
  for(const part of d.querySelectorAll('.revealed'))part.classList.remove('revealed')
 }
 function capture(){
  const d=document.querySelector('#main .solveActions details.answer')
  if(!d)return null
  return {id:d.dataset.question,open:d.open,mode:d.dataset.mode,compare:d.dataset.compare==='true',
   collapsed:groups(d).filter(p=>!p.open).map(p=>p.dataset.part),
   revealed:Array.from(d.querySelectorAll('.revealed'),p=>p.dataset.part||'')}
 }
 function restore(state){
  const d=document.querySelector('#main .solveActions details.answer')
  if(!state||!d||d.dataset.question!==state.id)return
  if(state.compare!==(d.dataset.compare==='true')){
   d.dataset.compare=String(state.compare)
   d.querySelector('[data-sol=compare]').setAttribute('aria-pressed',d.dataset.compare)
   // Leave the gallery and its original zoom handlers intact.
   d.querySelector('.solutionParts').innerHTML=contents(sections(P[state.id]),state.compare)
  }
  d.open=state.open
  mode(d,state.mode)
  for(const p of groups(d))p.open=!state.collapsed.includes(p.dataset.part)
  for(const p of d.querySelectorAll('.solutionIntro,.solutionPart'))p.classList.toggle('revealed',state.revealed.includes(p.dataset.part||''))
  syncFold(d)
 }
 function scrollToPart(target){
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'start'})
 }
 document.addEventListener('toggle',e=>{
  if(e.target.matches?.('.solveActions details.solutionPart'))syncFold(e.target.closest('.answer'))
 },true)
 document.addEventListener('click',e=>{
  const b=e.target.closest('.solveActions button[data-sol]')
  if(!b)return
  const d=b.closest('.solveActions').querySelector('.answer')
  const {sol,value}=b.dataset
  let target
  if(sol==='start'){
   mode(d,'guide')
   d.open=true
   for(const p of groups(d))p.open=true
   target=d.querySelector('summary')
  }else if(sol==='mode')mode(d,value)
  else if(sol==='compare'){
   const state=capture()
   restore({...state,compare:!state.compare})
  }else if(sol==='fold'){
   const parts=groups(d),open=parts.some(p=>!p.open)
   for(const p of parts)p.open=open
   syncFold(d)
  }else if(sol==='jump'){
   const p=groups(d).find(p=>p.dataset.part.includes(value))
   p.open=true
   target=p.querySelector('summary')
  }else if(sol==='top')target=d.querySelector('.answerControls')
  else if(sol==='reveal'){
   const part=b.parentElement
   part.classList.add('revealed')
   target=part.querySelector('.writeup')
  }
  fit(d)
  if(target)scrollToPart(target)
 })
 return {html,capture,restore}
})()
