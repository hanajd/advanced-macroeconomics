// The headings are always visible. State belongs to the current tab only.
const MethodSections=(()=>{
 const memory=new Map()
 const label=all=>all?Z('分节阅读','One at a time'):Z('展开全部','Expand all')
 function switcher(){
  const link=(id,title)=>hrefFor(id,title,'',id===cur?'aria-current="page"':'')
  return '<nav class="methodSwitch" aria-label="'+Z('计算方法','Methods')+'">'+link('rbc',Z('RBC 计算','RBC'))+link('methods',Z('Bellman 方法','Bellman'))+'</nav>'
 }
 function group(rows,{key=cur,bulk=true,numbered=true,initial=0}={}){
  const saved=memory.get(key)||{index:initial,all:false}
  const tools=bulk?`<div class="methodTools"><button type="button" data-expand aria-pressed="${saved.all}">${sign('list')}<span>${label(saved.all)}</span></button></div>`:''
  return `<div class="methodGroup" data-sections="${esc(key)}">${tools}${rows.map(([title,body],i)=>
   `<details class="methodPart" data-index="${i}"${saved.all||saved.index===i?' open':''}>
     <summary>${numbered?'<small>'+nn(i+1)+'</small>':''}<span>${title}</span>${sign('down')}</summary>
     <div class="methodText">${body}</div>
    </details>`).join('')}</div>`
 }
 function lesson(item){
  const rows=[],intro=[]
  for(const p of txt(item.text).split(/\n{2,}/)){
   if(p.startsWith('## '))rows.push([esc(p.slice(3)),[]])
   else (rows.length?rows[rows.length-1][1]:intro).push(p)
  }
  return rich(intro.join('\n\n'),false,true)+group(rows.map(([h,ps])=>[h,rich(ps.join('\n\n'),false,true)]))
 }
 function calculation(page){
  const rows=[]
  for(const b of page.blocks){
   if(b.kind==='h')rows.push([inline(txt(b.text)),[]])
   else rows[rows.length-1][1].push(rbcBlock(b))
  }
  return group(rows.map(([h,items])=>[h,items.join('')]),{numbered:false})
 }
 function update(root,index,all){
  memory.set(root.dataset.sections,{index,all})
  const control=root.querySelector('[data-expand]')
  if(control){
   control.setAttribute('aria-pressed',String(all))
   control.querySelector('span').textContent=label(all)
  }
 }
 document.addEventListener('click',e=>{
  const expand=e.target.closest('[data-expand]')
  if(expand){
   const root=expand.closest('[data-sections]'),all=expand.getAttribute('aria-pressed')!=='true'
   const index=memory.get(root.dataset.sections)?.index??0
   for(const section of root.querySelectorAll(':scope > .methodPart'))section.open=all||+section.dataset.index===Math.max(0,index)
   update(root,Math.max(0,index),all)
   return
  }
  const summary=e.target.closest('.methodPart > summary')
  if(!summary)return
  const part=summary.parentElement,root=part.parentElement
  if(part.open&&memory.get(root.dataset.sections)?.all){
   // Keep the other sections readable when one is closed in expanded mode.
   const first=[...root.querySelectorAll(':scope > .methodPart[open]')].find(d=>d!==part)
   update(root,first?+first.dataset.index:-1,false)
   return
  }
  if(!part.open){
   for(const other of root.querySelectorAll(':scope > .methodPart[open]'))other.open=false
   // Closing a tall preceding section can move the heading behind the toolbar.
   requestAnimationFrame(()=>{
    if(!part.isConnected)return
    const top=summary.getBoundingClientRect().top
    if(top<$('#mast').offsetHeight||top>$('#pager').getBoundingClientRect().top-150)
     summary.scrollIntoView({block:'start'})
   })
  }
  update(root,part.open?-1:+part.dataset.index,false)
 })
 return {group,lesson,calculation,switcher}
})()
