// Shared study reader. Keep navigation, drawer, tools and paging independent of course data.
const StudyUI=(()=>{
 const paths={
 menu:'M3 6h18M3 12h18M3 18h18',search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z',saved:'M3 6V4h7l2 3h9v13H3V6Zm0 4h18',
 close:'M5 5l14 14M5 19 19 5',back:'M19 12H5m6-6-6 6 6 6',next:'M5 12h14m-6-6 6 6-6 6',
 right:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',yes:'M4 12l5 5L20 6',check:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9M8 12l3 3 5-6',
 retry:'M4 9a8.5 8.5 0 1 1 0 7M4 4v6h6',paper:'M5 3h10l4 4v14H5zM14 3v6h5M8 12h8M8 16h6',
 plus:'M12 4v16M4 12h16',book:'M12 6C9 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 2v14',
 bulb:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9H9Zm1 3h4',
 compare:'M3 5h7v14H3zM14 5h7v14h-7z',clock:'M12 7v6l4 2M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
 export:'M12 3v12M7 10l5 5 5-5M4 14v6h16v-6',list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
 chart:'M4 3v17h17M7 15l5-6 4 3 5-7',print:'M7 9V3h10v6M6 17H3V9h18v8h-3M6 14h12v7H6z',arrow:'M5 19 19 5M6 5h13v13'
};
const icon=k=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';

 const byId=id=>document.getElementById(id)
 const tool=(action,label,body,cls='icon',attrs='')=>`<button type="button" class="${cls}" data-act="${action}" aria-label="${label}" title="${label}" ${attrs}>${body}</button>`
 let config,installed=false
 function drawer(show,returnFocus=true){
  if(show&&window.innerWidth>980)return
  const left=byId('left'),menu=byId('menu')
  const wasOpen=document.body.classList.contains('open')
  document.body.classList.toggle('open',show)
  byId('veil').hidden=!show
  menu.setAttribute('aria-expanded',String(show))
  for(const id of ['mast','reader'])byId(id).inert=show
  if(show){
   left.setAttribute('role','dialog');left.setAttribute('aria-modal','true')
   left.querySelector('.hideLeft').focus({preventScroll:true});reveal()
  }else{
   left.removeAttribute('role');left.removeAttribute('aria-modal')
   if(wasOpen&&returnFocus)menu.focus({preventScroll:true})
  }
 }
 function reveal(){
  const list=byId('list'),item=list.querySelector('[aria-current]')
  if(!item)return
  const r=item.getBoundingClientRect(),l=list.getBoundingClientRect()
  if(r.bottom>l.bottom-6)list.scrollTop+=r.bottom-l.bottom+12
  if(r.top<l.top+4)list.scrollTop+=r.top-l.top-12
 }
 function setup(){
  installed=true
  document.addEventListener('click',e=>{
   const action=e.target.closest('[data-act]')
   if(action?.dataset.act==='menu'){drawer(!document.body.classList.contains('open'));return}
   const link=e.target.closest('a[href^="#"]')
   if(link&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
    const id=link.hash.slice(1)
    if(id&&config.go){e.preventDefault();drawer(false,false);config.go(id);return}
   }
   if(action&&Object.hasOwn(config.actions,action.dataset.act)){
    drawer(false,false);config.actions[action.dataset.act](action.dataset.value)
   }else if(e.target.closest('#left button[data-op]'))drawer(false,false)
  })
  document.addEventListener('keydown',e=>{
   if(!document.body.classList.contains('open'))return
   if(e.key==='Escape'){e.preventDefault();drawer(false);return}
   if(e.key==='Tab'){
    const nodes=[...byId('left').querySelectorAll('a,button,summary')].filter(n=>n.offsetWidth&&!n.disabled)
    if(document.activeElement===(e.shiftKey?nodes[0]:nodes.at(-1))){
     e.preventDefault();(e.shiftKey?nodes.at(-1):nodes[0]).focus()
    }
   }
  })
  window.addEventListener('resize',()=>{
   if(window.innerWidth>980&&document.body.classList.contains('open'))drawer(false,false)
  })
 }
 function mount(c){
  config=c
  if(!installed)setup()
  drawer(false,false)
  const z=(a,b)=>c.en?b:a
  const menu=byId('menu'),sections=byId('sections'),list=byId('list'),tools=byId('tools')
  const prev=document.activeElement?.closest('#mast [data-act],#pager [data-op]')
  const key=prev?.dataset.act,value=prev?.dataset.value
  menu.innerHTML=icon('menu')
  menu.setAttribute('aria-label',z('打开目录','Open contents'))
  byId('veil').setAttribute('aria-label',z('关闭目录','Close contents'))
  byId('brandText').innerHTML='<span>'+c.title+'</span><b>'+c.shortTitle+'</b><small>'+c.subtitle+'</small>'
  byId('brandText').parentElement.setAttribute('aria-label',c.title+' · '+c.subtitle)
  byId('brandText').parentElement.href='#'+c.home
  sections.setAttribute('aria-label',z('学习栏目','Study sections'))
  sections.innerHTML=c.tabs.map(({id,label,short,key})=>`<a href="#${id}" aria-label="${label}"${key===c.active?' aria-current="page"':''}><span>${label}</span><b>${short}</b></a>`).join('')
  const focus=sections.querySelector('[aria-current]')
  if(focus&&sections.scrollWidth>sections.clientWidth){
   sections.scrollLeft+=focus.getBoundingClientRect().left-sections.getBoundingClientRect().left-(sections.clientWidth-focus.offsetWidth)/2
  }
  const paper=z('组卷','Build')+(c.count?' '+c.count:'')
  tools.innerHTML=tool('search',z('搜索','Search'),icon('search'))+
   tool('paper',paper,icon('paper')+'<span>'+paper+'</span>'+(c.count?'<i class="paperCount">'+c.count+'</i>':''),'tool')+
   tool('saved',z('收藏夹','Saved'),icon('saved'))+tool('settings',z('阅读设置','Reading settings'),'Aa','sizeBtn')+
   '<div class="seg" role="group" aria-label="'+z('语言','Language')+'">'+
   tool('lang','中文','中<span>文</span>','','data-value="0" aria-pressed="'+!c.en+'"')+tool('lang','English','EN','','data-value="1" aria-pressed="'+c.en+'"')+'</div>'
  const search=z('搜索题号、概念或公式','Search topics or questions')
  byId('railHead').innerHTML=tool('search',search,icon('search')+search+'<kbd>/</kbd>','find')+c.shortcut+
   '<div class="railTitle"><b>'+c.heading+'</b><span>'+c.measure+'</span>'+tool('menu',z('关闭目录','Close contents'),icon('close'),'icon hideLeft')+'</div>'
  byId('left').setAttribute('aria-label',z('目录','Contents'))
  list.setAttribute('aria-label',c.heading)
  const same=list.dataset.group===c.group
  const expanded=same?[...list.querySelectorAll('details[open]')].map(d=>d.dataset.group):[]
  const y=same?list.scrollTop:0
  list.innerHTML=c.directory;list.dataset.group=c.group
  for(const d of list.querySelectorAll('details'))if(expanded.includes(d.dataset.group))d.open=true
  list.scrollTop=y
  byId('progress').innerHTML=c.progress
  byId('page').className=c.pageClass
  byId('context').innerHTML=c.related
  byId('context').setAttribute('aria-label',z('延伸阅读','Related material'))
  byId('context').scrollTop=0
  byId('pager').innerHTML=c.footer
  byId('pager').setAttribute('aria-label',z('翻页和练习进度','Page and progress'))
  if(key==='lang')tools.querySelector('[data-act=lang][data-value="'+value+'"]').focus({preventScroll:true})
  reveal()
 }
 return Object.freeze({mount,icon,drawer})
})()

