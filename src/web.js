const storageKey='macro.review.1'
const port={
 load(){
  let data
  try{data=JSON.parse(localStorage.getItem(storageKey))}catch{}
  if(!data||typeof data!=='object')data={}
  if(!Array.isArray(data.history)){
   data.history=[]
   for(const term of ['final','midterm'])try{
    const items=JSON.parse(localStorage.getItem('study.ui.recent.1.macro.'+term))
    if(Array.isArray(items))data.history.push(...items.slice(0,6).map(item=>item?.id))
   }catch{}
  }
  return data
 },
 save(data){try{localStorage.setItem(storageKey,JSON.stringify(data));return true}catch(e){return false}},
 start(last){return location.hash.slice(1)||last},
 go(id){if(location.hash.slice(1)!==id)location.hash=id;else render(id)},
 listen(){window.addEventListener('hashchange',()=>render(location.hash.slice(1)||'home'))},
 settings(){return '<div class="line">'+act('offline',Z('下载离线版 HTML','Offline HTML'))+act('backup',Z('导出记录','Back up'))+act('restore',Z('导入记录','Import'))+'</div>'},
 sheet(solved){return Z(solved?'导出解析':'导出试题',solved?'Save solutions':'Save paper')},
 export(solved){
  const title=termName()+' · '+rangeName()+' · '+Z(solved?'高宏 · 作答与解析':'高宏 · 练习卷',solved?'Worked solutions':'Practice paper')
  const body=sheetBody(solved)
  download(solved?'macro-solutions.html':'macro-paper.html','<!doctype html><html lang="'+document.documentElement.lang+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+'</title><style>'+document.querySelector('style').textContent+'</style><body class="print"><main><h1>'+title+'</h1>'+body+'</main></body></html>','text/html')
 },
 extra(op){
  if(op==='backup')download('macro-progress.json',JSON.stringify(packed()),'application/json')
  if(op==='offline'){
   const doc=document.documentElement.cloneNode(true)
   const root=doc.querySelector('body')
   root.removeAttribute('class')
   for(const el of doc.querySelectorAll('#mast,#menu,#reader,#left,#page,#main,#dialog,#toast,#veil')){
    for(const attr of ['style','inert','open','class','aria-modal','role'])el.removeAttribute(attr)
   }
   doc.querySelector('#menu').className='icon'
   doc.querySelector('#menu').setAttribute('aria-expanded','false')
   doc.querySelector('#veil').hidden=true
   doc.querySelector('#toast').setAttribute('role','status')
   for(const el of doc.querySelectorAll('#main,#dialog,#toast,#list,#railHead,#progress,#pager,#context,#tools,#sections,#brandText,#menu'))el.replaceChildren()
   doc.querySelector('#list').removeAttribute('data-group')
   doc.removeAttribute('style');doc.lang='zh-CN';doc.querySelector('title').textContent='高级宏观经济学 · 期末复习手册'
   download('macro-study.html','<!doctype html>'+doc.outerHTML,'text/html')
  }
  if(op==='restore'){
   const el=document.createElement('input');el.type='file';el.accept='.json'
   el.onchange=async()=>{
    try{
     const data=JSON.parse(await el.files[0].text())
     if(!Array.isArray(data.stars)||!Array.isArray(data.paper)||!data.status)throw Error()
     const r=normal(data)
     for(const [idx,part] of scoped.entries())for(const k of ['stars','paper'])part[k]=Array.from(new Set(part[k].concat(partition(r,!!idx)[k])))
     Object.assign(S,scoped[+midterm])
     S.status=Object.assign({},r.status,S.status);persist();dlg.close();render(localId(cur));toast(Z('已合并记录','Records merged'))
    }catch(e){toast(Z('无法读取记录文件','Invalid progress file'))}
   };el.click()
  }
 }
}
function download(name,val,type){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([val],{type:type+';charset=utf-8'}))
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
