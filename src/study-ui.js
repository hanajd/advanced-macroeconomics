// The four readers share this file. A course adapter supplies actions and labels.
;(function initStudyUI(global){
 'use strict'
 const names={
  macro:['高级宏观经济学','Macroeconomics'],
  micro:['高级微观经济学','Microeconomics'],
  econometrics:['高级计量经济学','Econometrics'],
  probability:['高等概率论','Probability']
 }
 const words={
  home:['首页','Home'], practice:['习题','Practice'], notes:['知识','Concepts'],
  paper:['组卷','Paper'], more:['更多','More'], search:['搜索','Search'],
  settings:['阅读设置','Reading settings'], outline:['目录','Contents'],
  close:['关闭','Close'],lang:['切换到英文','Switch to Chinese'],library:['切换课程','Change course']
 }
 const paths={
  home:'M3 10.4 12 3l9 7.4M5 9v11h5v-6h4v6h5V9',
  practice:'M13 4H5v16h14v-9M9 15l1-4 9-9 3 3-9 9-4 1Zm7-10 3 3',
  notes:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
  paper:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h4',
  more:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  search:'M16.5 16.5 21 21M18.5 11a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Z',
  outline:'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
  next:'M9 5l7 7-7 7',go:'M4 12h16m-7-7 7 7-7 7',close:'M6 6l12 12M6 18 18 6',
  recent:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l3 2', down:'M5 9l7 7 7-7'
 }
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 const svg=(d,view='0 0 24 24',cls='su-icon')=>'<svg class="'+cls+'" viewBox="'+view+'" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>'
 const icon=k=>svg('<path d="'+paths[k]+'"/>')
 function seal(name){
  if(name==='macro')return '<svg class="su-seal su-romer" focusable="false" viewBox="0 0 42 42" aria-hidden="true"><rect x="1" y="1" width="40" height="40" rx="11" fill="#244ebc"/><path d="M8 33Q11 11 34 11" fill="none" stroke="white" stroke-width="2.5"/><path d="M8 33L34 6" stroke="#73e3c5" stroke-width="2.5"/><circle cx="28" cy="12" r="3" fill="#fff"/></svg>'
  const a={micro:'M6 4Q7 37 41 36',probability:'M4 36C21 36 13 7 23 7S25 36 42 36',econometrics:'M5 34 40 8'}[name]
  const b={micro:'M5 14 36 40',probability:'M30 13V38',econometrics:'M5 27h.2M12 34h.2M14 22h.2M20 25h.2M26 12h.2M33 19h.2M39 14h.2'}[name]
  return svg('<path d="M5 6V39H41" stroke="#accce4" stroke-width="1.6"/><path stroke="#73e5c4" stroke-width="'+(name==='econometrics'?4:3.2)+'" d="'+b+'"/><path stroke="#fff9e8" stroke-width="3" d="'+a+'"/>','0 0 46 46','su-seal')
 }
 // Subject sketches are decorative. No answer data or scraped graphics are used.
 function sketch(name){
  const curve=(d,color='#b2f7df',w=2.6,dash='')=>'<path stroke="'+color+'" stroke-width="'+w+'" d="'+d+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
  const dot=(x,y,r=4,color='#f9f5e6')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="none" fill="'+color+'"/>'
  let art='',grid=''
  for(let i=0;i<8;i++)grid+='M'+(22+44*i)+' 8V184'
  for(let i=0;i<5;i++)grid+='M22 '+(8+44*i)+'H330'
  if(name==='macro'){
   art=curve('M22 184L314 10')+curve('M22 184C31 84 141 59 330 41','#fff9e8',3.2)
   art+=curve('M22 50.34H246.32V184','#c1e9e8',1.3,'4 6')+dot(246.32,50.34,9,'#13395b')+dot(246.32,50.34,5.9)
  }else if(name==='micro'){
   for(const [i,v] of [3000,6500,10600].entries()){
    let d=''
    for(let t=v/170;t<=306;t+=2)d+=(d?'L':'M')+Number((22+t).toFixed(2))+' '+Number((184-v/t).toFixed(2))
    art+=curve(d,i===1?'#fff9e8':'#79c4c1',i===1?3:1.5)
   }
   art+=curve('M22 54L222 184')+dot(122,119,5.5)
  }else if(name==='probability'){
   const y=x=>(184-156*Math.exp(-.5*((x-176)/49)**2)).toFixed(2)
   let d='',fill='M176 184'
   for(let x=22;x<=330;x+=2){d+=(d?'L':'M')+x+' '+y(x);if(x>=176&&x<=242)fill+='L'+x+' '+y(x)}
   art='<path d="'+fill+'L242 184Z" fill="#79d7c7" opacity=".42" stroke="none"/>'+curve(d,'#fff9e8',3)+curve('M176 28V184M242 '+y(242)+'V184','#8aeaca',1.5,'4 4')
  }else{
   art=curve('M22 167 L330 25','#fff9e8',2.8)
   ;[9,-14,12,-33,4,22,-19,3,-26,44,6,-17,26,-19,12,-35,16,-15,38,-12,4].forEach((v,i)=>{
    const x=35+i*14,y=167-(x-22)*142/308
    art+=curve('M'+x+' '+y+'v'+v,'#8fd9e4',1.25)+dot(x,y+v,3.9,'#91efd3')
   })
  }
  return svg('<g opacity=".17">'+curve(grid,'#c4e7ff',1)+'</g>'+curve('M22 7V184H334','#8cb5cb',1.35)+art,'0 0 354 206','su-plot')
 }
 let cfg=null,homeData=null,layer=null,opener=null
 const memory=new Map()
 const historyKey=(subject,scope='')=>'study.ui.recent.1.'+subject+(scope?'.'+scope:'')
 function trail(subject,scope,valid){
  const k=historyKey(subject,scope)
  let data=memory.get(k)
  if(!data)try{data=JSON.parse(global.localStorage.getItem(k))}catch(_){}
  if(!Array.isArray(data))return []
  const seen=new Set(),items=[]
  for(const row of data){
   if(typeof row?.id!=='string'||typeof row.title!=='string')continue
   const id=row.id.trim()
   if(!id||id.length>120||seen.has(id)||(valid&&!valid(id)))continue
   items.push({id,title:row.title.slice(0,320)})
   seen.add(id)
   if(items.length===6)break
  }
  return items
 }
 function recent(subject,scope,valid){return trail(subject,scope,valid)[0]?.id||''}
 function remember({subject,scope,current}){
  if(!current||current.id==null)return
  const id=String(current.id),k=historyKey(subject,scope)
  const list=[{id,title:String(current.title||id)},...trail(subject,scope).filter(x=>x.id!==id)].slice(0,6)
  memory.set(k,list)
  try{global.localStorage.setItem(k,JSON.stringify(list))}catch(_){}
 }
 function control(action,html,cls='',attrs=''){
  return '<button type="button" class="su-btn '+cls+'" data-su="'+action+'" '+attrs+'>'+html+'</button>'
 }
 function home(d){
  homeData=d
  const z=(a,b)=>d.en?b:a, s=d.start
  const resumed=!!(s?.resume||d.resume)
  const special=(d.scopes||[]).map((k,i)=>control('scope-'+i,esc(k.label),'su-scope','aria-pressed="'+!!k.selected+'"')).join('')
  const meta=(d.meta?'<span class="su-meta">'+esc(d.meta)+'</span>':'')
  const top=special?'<div class="su-scopebar"><div class="su-tabs" role="group" aria-label="'+z('考试范围','Exam scope')+'">'+special+'</div>'+meta+'</div>':''
  const hero=s?'<section class="su-hero"><div class="su-intro"><div class="su-ref">'+
    (s.code||s.id?'<span>'+esc(s.code||s.id)+'</span>':'')+(!special?meta:'')+'</div>'+
    '<h1>'+esc(s.title)+'</h1>'+control('start',z(resumed?'继续练习':'开始练习',resumed?'Continue':'Start practice')+icon('go'),'su-start')+'</div>'+
    sketch(d.subject)+'</section>':''
  const rows=d.sections.map((q,i)=>{
   const n=Number(q.count), done=Number(q.done)
   const text=Number.isFinite(n)&&n>0?(done>0?Math.min(n,done)+' / '+n+z(' 已掌握',' done'):n+z(' 题',' problems')):(q.count?String(q.count):'')
   return control('section-'+i,(q.code!=null?'<span class="su-no">'+esc(q.code)+'</span>':'')+
    '<span class="su-info"><strong>'+esc(q.title)+'</strong>'+(q.hint?'<small>'+esc(q.hint)+'</small>':'')+'</span>'+
    '<span class="su-score">'+esc(text)+'</span>'+icon('next'),'su-unit')
  }).join('')
  const extras=(d.shortcuts||[]).map((q,i)=>control('shortcut-'+i,'<span class="su-info"><strong>'+esc(q.label)+'</strong>'+(q.hint?'<small>'+esc(q.hint)+'</small>':'')+'</span>'+icon('next'),'su-unit')).join('')
  return '<div class="su-desk">'+top+hero+'<div class="su-columns"><section class="su-primary"><h2>'+esc(d.heading||z('按章练习','Practice by chapter'))+'</h2>'+rows+'</section>'+(extras?'<section class="su-extras"><h2>'+esc(d.shortHeading||z('专题工具','Study tools'))+'</h2>'+extras+'</section>':'')+'</div></div>'
 }
 function close(returnFocus=true){
  if(!layer)return
  const host=layer;layer=null
  if(host.open&&host.close)host.close()
  for(const el of host.suBlocked||[])el.inert=false
  host.remove()
  document.body.classList.remove('su-popup')
  if(returnFocus&&opener?.isConnected)opener.focus({preventScroll:true})
  opener=null
 }
 function panel(mode,source){
  const {subject,en,more=[],scope,onResume}=cfg, z=(a,b)=>en?b:a
  close(false)
  opener=source
  const dlg=document.createElement('dialog')
  layer=dlg;dlg.id='studyPanel';dlg.setAttribute('aria-labelledby','su-title')
  const list=mode==='library'?Object.keys(names).map(id=>{
   const body=seal(id)+'<strong>'+names[id][+!!en]+'</strong>'
   if(id===subject)return control('close',body+z('当前','Current'),'su-option','aria-current="page"')
   return '<a class="su-option" href="'+id+'.html">'+body+icon('next')+'</a>'
  }).join(''):more.map((v,i)=>control('extra-'+i,'<span class="su-info"><strong>'+esc(v.label)+'</strong>'+(v.hint?'<small>'+esc(v.hint)+'</small>':'')+'</span>'+icon('next'),'su-option')).join('')
  const past=mode==='more'&&onResume?trail(subject,scope,cfg.resolveRecent).filter(x=>!cfg.current||x.id!==String(cfg.current.id)):[]
  if(mode==='more'&&cfg.resolveRecent){
   for(let i=past.length-1;i>=0;i--){
    const v=cfg.resolveRecent(past[i].id)
    if(v)past[i]={id:past[i].id,title:v.title,code:v.code||past[i].id}
    else past.splice(i,1)
   }
  }
  const visits=past.length?'<details class="su-visits"><summary>'+icon('recent')+z('最近练习','Recent exercises')+'</summary>'+past.map((q,i)=>control('visit-'+i,esc(q.title===q.id?q.id:(q.code||q.id)+'　'+q.title),'su-visit')).join('')+'</details>':''
  dlg.innerHTML='<div class="su-modalhead"><h2 id="su-title">'+(mode==='library'?z('切换课程','Change course'):z('更多工具','More tools'))+'</h2>'+control('close',icon('close'),'su-tool','autofocus aria-label="'+z('关闭','Close')+'"')+'</div><div class="su-options">'+list+'</div>'+visits
  dlg.suVisits=past
  dlg.addEventListener('cancel',e=>{e.preventDefault();close()})
  dlg.addEventListener('click',e=>{if(e.target!==dlg||e.detail===0)return;const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()})
  document.body.append(dlg);document.body.classList.add('su-popup')
  dlg.setAttribute('aria-modal','true')
  dlg.addEventListener('keydown',event=>{
   event.stopPropagation()
   if(event.key==='Escape'){event.preventDefault();close();return}
   if(event.key==='Tab'&&dlg.suBlocked){
    const buttons=Array.from(dlg.querySelectorAll('button,a,summary')).filter(n=>n.getClientRects().length)
    const first=buttons[0],last=buttons[buttons.length-1]
    if(document.activeElement===(event.shiftKey?first:last)){
     event.preventDefault();(event.shiftKey?last:first).focus()
    }
   }
  })
  if(dlg.showModal)dlg.showModal()
  else{
   dlg.setAttribute('open','')
   dlg.suBlocked=Array.from(document.body.children).filter(el=>el!==dlg&&!el.inert)
   for(const el of dlg.suBlocked)el.inert=true
  }
  dlg.querySelector('[autofocus]').focus({preventScroll:true})
 }
 function dispatch(e){
  const target=e.target.closest?.('[data-su]')
  if(!target||!cfg||!target.closest('#studyHeader,#studyDock,#studyPanel,.su-desk'))return
  const key=target.dataset.su
  if(key==='more'||key==='library'){panel(key,target);return}
  if(key==='close'){close();return}
  const [group,pos]=key.split('-'),n=Number(pos)
  const item=group==='visit'?layer?.suVisits[n]:null
  close(false)
  if(item){cfg.onResume?.(item.id);return}
  if(group==='extra'){cfg.more[n]?.run?.();return}
  if(key==='start'){homeData?.start?.run?.();return}
  const groups={section:'sections',shortcut:'shortcuts',scope:'scopes'}
  if(groups[group]){homeData?.[groups[group]]?.[n]?.run?.();return}
  cfg.actions[key]?.()
 }
 function mount(data){
  cfg=data
  close(false)
  const {subject,active,en,actions,paperCount}=cfg
  remember(cfg)
  const tag=k=>words[k][+!!en]
  const body=document.body
  document.documentElement.lang=en?'en':'zh-CN'
  body.classList.add('su-on')
  body.classList.toggle('su-home',active==='home')
  body.dataset.suSubject=subject
  let bar=document.getElementById('studyHeader'),dock=document.getElementById('studyDock')
  if(!bar){bar=document.createElement('header');bar.id='studyHeader';body.prepend(bar)}
  if(!dock){dock=document.createElement('nav');dock.id='studyDock';body.append(dock)}
  const previous=document.activeElement?.closest?.('#studyHeader [data-su],#studyDock [data-su]')
  const root=previous?.closest('header,nav')===dock?dock:bar,focusKey=previous?.dataset.su
  const nav=['home','practice','notes','paper','more'].map(k=>control(k,icon(k)+'<span>'+tag(k)+(k==='paper'&&paperCount>0?'<b class="su-count">'+esc(paperCount)+'</b>':'')+'</span>','su-nav', (k===active?'aria-current="page" ':'')+(k==='more'?'aria-haspopup="dialog"':''))).join('')
  const tool=k=>control(k,k==='lang'?(en?'中文':'EN'):k==='settings'?'Aa':icon(k)+(k==='search'?'<span class="su-searchword">'+tag(k)+'</span>':''),'su-tool su-'+k,'title="'+tag(k)+'" aria-label="'+tag(k)+'"')
  const subjectSwitcher=body.hasAttribute('data-study-library')
  const title=names[subject][+!!en]
  const brand=control(subjectSwitcher?'library':'home',seal(subject)+'<span class="su-fullname">'+title+'</span>'+(data.context?'<span class="su-shortname">'+esc(data.shortName||title)+'</span>':'')+(subjectSwitcher?icon('down'):''),'su-brand','aria-label="'+(subjectSwitcher?tag('library'):title)+'"'+(subjectSwitcher?' aria-haspopup="dialog"':''))
  const outline=active!=='home'&&actions.outline?tool('outline'):''
  const context=data.context?control('context',esc(data.context)+icon('down'),'su-context','aria-haspopup="dialog"'):''
  const headerHTML='<div class="su-shell"><div class="su-identity">'+outline+brand+context+'</div><nav class="su-mainnav" aria-label="'+(en?'Navigation':'主导航')+'">'+nav+'</nav><div class="su-tools">'+['search','lang','settings'].filter(k=>actions[k]).map(tool).join('')+'</div></div>'
  if(bar.suHTML!==headerHTML){bar.innerHTML=headerHTML;bar.suHTML=headerHTML}
  dock.setAttribute('aria-label',en?'Bottom navigation':'底部导航')
  if(dock.suHTML!==nav){dock.innerHTML=nav;dock.suHTML=nav}
  if(focusKey)root.querySelector('[data-su="'+focusKey+'"]')?.focus({preventScroll:true})
 }
 function updatePaper(n){
  if(!cfg)return
  cfg.paperCount=n
  for(const id of ['studyHeader','studyDock']){const el=document.getElementById(id);if(el)el.suHTML=null}
  for(const span of document.querySelectorAll('#studyHeader [data-su=paper]>span,#studyDock [data-su=paper]>span')){
   span.innerHTML=words.paper[+!!cfg.en]+(n>0?'<b class="su-count">'+esc(n)+'</b>':'')
  }
 }
 document.addEventListener('click',dispatch)
 global.StudyUI=Object.freeze({mount,home,recent,updatePaper,close,icon})
})(window);

