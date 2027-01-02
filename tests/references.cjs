// Interactive book citations and self-contained HTML paper output.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href
async function walk(browser,width){
 const p=await browser.newPage({offline:true,viewport:{width,height:844},isMobile:width<600,hasTouch:width<600})
 const errors=[]
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(e.message))
 const go=async id=>{await p.goto(url+'#'+id);await p.waitForFunction(id=>cur===id,id)}
 const click=s=>p.locator(s).first().click()
 const open=async(key,rows=0)=>{
  await click('.bookTab[data-book="'+key+'"]')
  assert.equal(await p.locator('#bookMaterial .bookArticle').count(),1)
  assert.equal(await p.locator('.bookTab[aria-expanded=true]').count(),1)
  assert.equal(await p.locator('#bookMaterial tbody tr').count(),rows)
  assert(await p.locator('#bookMaterial .katex').count()>0)
  assert.equal(await p.locator('#bookMaterial img,.katex-error').count(),0)
 }
 await go('5.1')
 assert.equal(await p.locator('.bookCite').count(),3)
 assert.equal(await p.locator('#bookMaterial:visible,.answer[open]').count(),0)
 await click('#tools [data-value="1"][data-act=lang]')
 await click('.bookCite[data-book="peaks"]')
 assert.equal(await p.locator('#bookMaterial tbody tr').count(),11)
 assert.match(await p.locator('#bookMaterial tbody tr').last().textContent(),/2009/)
 await open('shares',8)
 await click('#tools [data-value="0"][data-act=lang]')
 assert.match(await p.innerText('#bookMaterial'),/存货投资/)
 await open('indicators',10)
 assert.match(await p.innerText('#bookMaterial'),/1959/)
 await click('.bookClose')
 assert(!await p.locator('#bookMaterial').isVisible())
 assert.equal(await p.locator('.answer[open]').count(),0)
 await click('#context .toPaper')
 await click('#tools [data-act=paper]')
 await click('[data-paper="previewQ"]')
 assert.equal(await p.locator('dialog .bookPrinted table').count(),3)
 const downloaded=p.waitForEvent('download')
 await click('[data-paper="exportQ"]')
 const d=await downloaded,filename=(await d.path())+'.html'
 await d.saveAs(filename)
 const f=await browser.newPage({offline:true,viewport:{width,height:844}})
 await f.goto(pathToFileURL(filename).href)
 await f.evaluate(()=>document.fonts.ready)
 assert.equal(await f.locator('.bookPrinted tbody tr').count(),29)
 assert.equal(await f.locator('button,script,img,.katex-error').count(),0)
 assert(!/v62305752/.test(await f.innerText('body')))
 assert(await f.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'standalone paper width '+width)
 await f.close()
 await p.keyboard.press('Escape')
 await go('5.2');await open('peaks',11);await open('indicators',10)
 await go('5.16');await open('stlouis',7)
 await go('5.15');await open('prices');await open('policies')
 await go('5.5');await click('.bookCite')
 assert.equal(await p.locator('.bookTab[aria-expanded=true]').getAttribute('data-book'),'euler')
 await go('solve-cycle-data')
 await click('#pager .next')
 await open('peaks',11)
 await click('#pager .next')
 assert.equal(await p.locator('.bookShelf').count(),0)
 await click('#pager .solveBackToCase')
 assert.equal(await p.locator('#bookMaterial tbody tr').count(),11)
 await go('1.13');await open('capital-gap')
 assert.deepEqual(errors,[])
 await p.close()
 console.log('Citations, table switching, recall, print and offline paper passed at',width)
}

async function layouts(browser){
 const p=await browser.newPage({offline:true})
 await p.goto(url+'#5.1')
 const failures=[]
 for(const width of [320,390,768,1131,1440]){
  await p.setViewportSize({width,height:844})
  const result=await p.evaluate(async()=>{
   const errors=[]
   for(const lang of [0,1]){
    S.lang=lang
    for(const row of DB.references){
     const id=row.ids[0]
     render(id)
     const button=main.querySelector('.bookTab[data-book="'+row.key+'"]')
     if(button.getAttribute('aria-expanded')!=='true')button.click()
     const article=main.querySelector('.bookArticle')
     const check=msg=>errors.push([innerWidth,lang,id,row.key,msg])
     if(article.querySelector('.katex-error,img')||!article.querySelector('.katex'))check('math')
     if(document.documentElement.scrollWidth>innerWidth+1)check('page width')
     for(const el of main.querySelectorAll('.bookShelf,.bookBar,.bookArticle,.bookTable,.bookTable td,.bookTable th')){
      if(el.scrollWidth>el.clientWidth+2)check([el.tagName,el.className,el.scrollWidth,el.clientWidth])
     }
    }
   }
   return errors
  })
  failures.push(...result)
 }
 await p.close()
 assert.deepEqual(failures.slice(0,12),[])
 console.log('Every bilingual reference passed at five viewport widths.')
}
;(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_CHANNEL?{channel:process.env.CHROME_CHANNEL}:{})})
 try{
  const results=await Promise.allSettled([layouts(browser),walk(browser,390),walk(browser,1440)])
  for(const r of results)if(r.status==='rejected'){console.error(r.reason);process.exitCode=1}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
