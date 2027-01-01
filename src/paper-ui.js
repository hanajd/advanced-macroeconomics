// Keep each edit session tied to one term. Both previews use the export renderer.
const PaperUI=(()=>{
 const btn=(action,text,cls='btn',attrs='')=>
  `<button type="button" class="${cls}" data-paper="${action}" ${attrs}>${text}</button>`
 const option=(k,label)=>`<option value="${k}">${esc(label)}</option>`
 const downloadIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>'
 const exportButton=solved=>btn(solved?'exportA':'exportQ',downloadIcon+port.sheet(solved),'btn','data-needs')
 const norm=s=>s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')
 function open(){
  const session=S,start=cur
  const find=selector=>dlg.querySelector(selector)
  let dirty=false,positions=[0,0,0],returnTo=''
  const heading=termName()+' · '+Z('组卷','Build a paper')
  const groups=[['all',Z('全部练习','All problems')],['stars',Z('已收藏','Saved')],['again',Z('再看','Review')],['ok',Z('已掌握','Mastered')],
   ...plans.map((p,i)=>['plan'+i,Z('限时计划 · ','Timed set · ')+txt(p)])]
  const searchLabel=Z('搜索题号或标题','Search by number or title')
  const editor=document.createElement('div')
  editor.className='paperEditor'
  editor.innerHTML=`
   <div class="paperTools">
    ${btn('previewQ',Z('预览试题','Preview paper'),'primary','data-needs')}
    ${btn('previewA',Z('预览解析','Preview solutions'),'btn','data-needs')}
    ${exportButton(false)}${exportButton(true)}
   </div>
   <div class="paperGrid">
    <div class="paperPool">
     <div class="pickTools">
      <select data-paper="scope" aria-label="${Z('题目分组','Problem group')}">${groups.map(a=>option(...a)).join('')}</select>
      <select data-paper="chapter" aria-label="${Z('章节','Chapter')}">${option(0,Z('全部章节','All chapters'))}${nums.map((n,i)=>option(n,Z('第 '+n+' 章','Ch. '+n)+' · '+txt(chapters[i]))).join('')}</select>
     </div>
     <div class="pickTools">
      <input type="search" data-paper="search" autocomplete="off" placeholder="${Z('题号或标题','Number or title')}" aria-label="${searchLabel}">
      <input type="number" data-paper="qty" inputmode="numeric" min="1" max="${Q.length}" value="3" aria-label="${Z('抽题数量','Draw count')}">
      ${btn('random',Z('随机加入','Draw'))}
     </div>
     <div class="paperTotals"><span role="status"></span>${btn('all',Z('全部加入','Add all'),'minor')}</div>
     <div class="paperCandidates"></div>
    </div>
    <div class="paperCart">
     <div class="paperTotals"><strong aria-live="polite"></strong>${btn('clear',Z('清空','Clear'),'minor','data-needs')}</div>
     <div class="paperConfirm" hidden>
      <span>${Z('清空本卷的所有选题？','Clear this paper?')}</span>
      ${btn('cancel',Z('取消','Cancel'))}${btn('confirm',Z('确认清空','Clear paper'),'primary')}
     </div>
     <div class="paperChosen"></div>
    </div>
   </div>`
  const get=action=>editor.querySelector('[data-paper="'+action+'"]')
  const candidates=editor.querySelector('.paperCandidates'),chosen=editor.querySelector('.paperChosen')
  const notice=editor.querySelector('[role=status]'),confirmBox=editor.querySelector('.paperConfirm')
  const scope=get('scope'),chapter=get('chapter'),search=get('search'),qty=get('qty')
  function pool(){
   const key=scope.value,query=norm(search.value)
   const rows=key.startsWith('plan')?plans[+key.slice(4)][2].map(([,id])=>P[id]):Q
   return rows.filter(x=>(!+chapter.value||chap(x)===+chapter.value)&&
    (key==='stars'?S.stars.includes(x.id):key==='again'||key==='ok'?S.status[x.id]===key:true)&&
    (!query||norm(code(x)+' '+x.title.join(' ')).includes(query)))
  }
  function filter(){
   candidates.innerHTML=pool().map(x=>`
    <label class="paperCandidate"><input type="checkbox" data-paper="pick" value="${esc(x.id)}">
     <span>${esc(x.id)}</span><span>${title(x)}</span></label>`).join('')||
     '<p class="muted">'+Z('没有匹配的题目。可更换分组、章节或关键词。','No matches. Change the group, chapter or search term.')+'</p>'
   candidates.scrollTop=0
   refresh()
  }
  function orderButton(action,ic,label,id,disabled=false){
   const name=esc(label+' '+id)
   return btn(action,icon(ic),'icon',`aria-label="${name}" title="${name}" ${disabled?'disabled':''}`)
  }
  function refresh(message=''){
   confirmBox.hidden=true
   const selected=new Set(S.paper),boxes=candidates.querySelectorAll('input')
   let available=0
   for(const box of boxes){
    box.checked=selected.has(box.value)
    if(!box.checked)available++
   }
   notice.textContent=message||Z(boxes.length+' 道候选题 · 可加入 '+available+' 道',boxes.length+' matches · '+available+' available')
   get('all').disabled=get('random').disabled=!available
   for(const b of editor.querySelectorAll('[data-needs]'))b.disabled=!selected.size
   editor.querySelector('.paperCart strong').textContent=Z('已选 '+selected.size+' 题','Selected · '+selected.size)
   const top=chosen.scrollTop
   chosen.innerHTML=S.paper.map((id,i)=>`
    <div class="paperSelected" data-id="${esc(id)}">
     <b>${i+1}</b>${btn('go',esc(id)+'　'+title(P[id]),'paperLink')}
     <span>${orderButton('up','up',Z('上移','Move up'),id,!i)}${orderButton('down','down',Z('下移','Move down'),id,i===S.paper.length-1)}${orderButton('remove','close',Z('移除','Remove'),id)}</span>
    </div>`).join('')||'<p class="muted">'+Z('勾选题目或按章随机加入，也可从习题页加入。','Select problems, draw from a chapter or add items from an exercise page.')+'</p>'
   chosen.scrollTop=top
  }
  function count(){
   const n=Math.max(1,Math.min(Q.length,Math.floor(+qty.value||1)))
   qty.value=n
   return n
  }
  function save(message){
   dirty=true
   persist()
   refresh(message)
  }
  function edit(){
   pop(heading,'')
   dlg.classList.add('paperDlg')
   const body=find('.dlgBody')
   body.append(editor)
   body.scrollTop=positions[0];candidates.scrollTop=positions[1];chosen.scrollTop=positions[2]
   if(returnTo)get(returnTo).focus({preventScroll:true})
  }
  function preview(solved){
   const label=solved?Z('预览解析','Preview solutions'):Z('预览试题','Preview paper')
   pop(termName()+' · '+label,`<div class="paperTools">
    ${btn('edit',icon('back')+Z('返回编辑','Edit'))}
    ${btn(solved?'previewQ':'previewA',solved?Z('查看试题','View paper'):Z('查看解析','View solutions'))}
    ${exportButton(solved)}
   </div><div class="rich">${sheetBody(solved)}</div>`)
   dlg.classList.add('paperDlg','paperPreview')
   fit(dlg)
   find('[data-paper="edit"]').focus({preventScroll:true})
  }
  function click(e){
   const b=e.target.closest('button[data-paper]')
   if(!b||session!==S||!dlg.classList.contains('paperDlg'))return
   const op=b.dataset.paper,id=b.closest('.paperSelected')?.dataset.id,i=S.paper.indexOf(id)
   switch(op){
    case 'go':dlg.close();port.go(id);return
    case 'edit':edit();return
    case 'previewQ':case 'previewA':
     if(editor.isConnected){
      positions=[find('.dlgBody').scrollTop,candidates.scrollTop,chosen.scrollTop]
      returnTo=op
     }
     preview(op==='previewA');return
    case 'exportQ':case 'exportA':port.export(op==='exportA');return
    case 'clear':confirmBox.hidden=false;get('cancel').focus();return
    case 'cancel':confirmBox.hidden=true;get('clear').focus();return
    case 'confirm':S.paper=[];save();find('.dlgHead button').focus({preventScroll:true});return
    case 'random':case 'all':{
     const ids=pool().map(x=>x.id).filter(k=>!S.paper.includes(k))
     if(op==='random'){
      for(let n=ids.length-1;n>0;n--){
       const j=Math.floor(Math.random()*(n+1))
       ;[ids[n],ids[j]]=[ids[j],ids[n]]
      }
      ids.splice(count())
     }
     S.paper.push(...ids)
     save(Z('本次加入 '+ids.length+' 题','Added '+ids.length))
     chosen.scrollTop=chosen.scrollHeight
     return
    }
    case 'remove':case 'up':case 'down':{
     const j=op==='up'?i-1:op==='down'?i+1:i
     if(i<0||j<0||j>=S.paper.length)return
     if(op==='remove')S.paper.splice(i,1)
     else [S.paper[i],S.paper[j]]=[S.paper[j],S.paper[i]]
     save()
     const row=chosen.children[Math.min(j,S.paper.length-1)]
     const target=row?.querySelector('[data-paper="'+op+'"]:enabled')||row?.querySelector('.paperLink')||find('.dlgHead button')
     target.focus({preventScroll:true})
     if(row)row.scrollIntoView({block:'nearest'})
    }
   }
  }
  search.oninput=scope.onchange=chapter.onchange=filter
  qty.onchange=count
  candidates.onchange=e=>{
   if(session!==S||e.target.dataset.paper!=='pick')return
   toggle('paper',e.target.value)
   save()
  }
  function navigate(){if(dlg.classList.contains('paperDlg')&&dlg.open)dlg.close()}
  function close(){
   // A close event queued by the previous dialog may arrive after this one opens.
   if(dlg.open&&editor.isConnected)return
   dlg.removeEventListener('close',close)
   window.removeEventListener('hashchange',navigate)
   dlg.removeEventListener('click',click)
   if(!dlg.open)dlg.classList.remove('paperDlg','paperPreview')
   if(dirty&&session===S&&cur===start&&!dlg.open)render(localId(cur),true)
  }
  filter()
  edit()
  dlg.addEventListener('click',click)
  dlg.addEventListener('close',close)
  window.addEventListener('hashchange',navigate)
 }
 return {open}
})()
