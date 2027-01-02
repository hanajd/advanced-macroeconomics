// Each citation opens the relevant material without leaving the problem.
// Only the selected panel is typeset on screen. Papers are static and self-contained.
const Textbook=(()=>{
 const notes=new Map(),picked=new Map()
 for(const note of DB.references){
  for(const id of note.ids){
   if(!notes.has(id))notes.set(id,[])
   notes.get(id).push(note)
  }
 }
 const panelId='bookMaterial'
 const content=cell=>inline(Array.isArray(cell)?txt(cell):cell)
 function table({layout,head,rows},title){
  const headings=head.map(cell=>'<th scope="col">'+content(cell)+'</th>').join('')
  const values=rows.map(row=>'<tr>'+row.map((cell,i)=>i?'<td>'+content(cell)+'</td>':'<th scope="row">'+content(cell)+'</th>').join('')+'</tr>').join('')
  return `<table class="bookTable ${layout}" aria-label="${esc(title)}"><thead><tr>${headings}</tr></thead><tbody>${values}</tbody></table>`
 }
 function article(note){
  const label=txt(note.label),title=txt(note.title)
  const caption=`<header><h3>${esc(label)} · ${esc(title)}</h3><small>Romer 5e · ${esc(note.source)}</small></header>`
  return '<article class="bookArticle rich">'+caption+(note.intro?rich(txt(note.intro)):'')+
   (note.table?table(note.table,label+' · '+title):'')+rich(txt(note.body))+'</article>'
 }
 function cite(plain){
  // Called only on plain spans of an exercise, never on math or rendered HTML.
  const tagged=termMarkup(plain)
  const refs=notes.get(cur)
  if(!refs)return tagged
  const active=picked.get(cur)
  return refs.reduce((s,n)=>{
   for(const marker of n.mentions||[]){
    if(!s.includes(marker))continue
    const name=Z('查看教材补充','Textbook reference')+' · '+txt(n.title)
    const item=`<button type="button" class="bookCite" data-book="${n.key}" aria-expanded="${n.key===active}" aria-controls="${panelId}" title="${esc(name)}">${esc(marker)}</button>`
    s=s.replaceAll(marker,()=>item)
   }
   return s
  },tagged)
 }
 function shelf(id){
  const refs=notes.get(id)
  if(!refs)return ''
  const title=Z('教材补充','Textbook references')
  const active=refs.find(n=>n.key===picked.get(id))
  const tabs=refs.map(n=>`<button type="button" class="bookTab" data-book="${n.key}" aria-controls="${panelId}" aria-expanded="${active===n}" title="${esc(txt(n.title))}">${esc(txt(n.label))}${sign('down')}</button>`).join('')
  return `<aside class="bookShelf" data-shelf="${esc(id)}" aria-label="${title}">
    <div class="bookBar"><span>${sign('book')}${title}</span><div>${tabs}</div></div>
    <div id="${panelId}"${active?'':' hidden'}>${active?panel(active):''}</div>
   </aside>`
 }
 function panel(note){
  return article(note)+'<button class="bookClose" type="button" data-close-book>'+icon('up')+Z('收起补充','Close reference')+'</button>'
 }
 function print(id){
  return (notes.get(id)||[]).map(n=>'<section class="bookPrinted">'+article(n)+'</section>').join('')
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-book],[data-close-book]')
  if(!button)return
  const shelf=main.querySelector('.bookShelf')
  if(!shelf)return
  const id=shelf.dataset.shelf,key=button.dataset.book
  const current=picked.get(id),close=!key||(current===key&&button.classList.contains('bookTab'))
  const active=close?null:notes.get(id).find(n=>n.key===key)
  if(active)picked.set(id,active.key)
  else picked.delete(id)
  const box=shelf.querySelector('#'+panelId)
  box.hidden=!active
  box.innerHTML=active?panel(active):''
  for(const b of main.querySelectorAll('[data-book]'))b.setAttribute('aria-expanded',String(b.dataset.book===active?.key))
  if(active)fit(box)
  const tab=shelf.querySelector('[data-book="'+(key||current)+'"]')
  tab?.focus({preventScroll:true})
  const y=shelf.getBoundingClientRect().top
  if(button.classList.contains('bookCite')||!key||y<$('#mast').offsetHeight||y>innerHeight*.5)
   shelf.scrollIntoView({block:'start'})
 })
 return {cite,shelf,print,article}
})()
