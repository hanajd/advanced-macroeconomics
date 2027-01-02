// Default reading density, position, shortcuts and interactive formulas.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href

async function walk(browser,width){
 const phone=width<=600
 const p=await browser.newPage({offline:true,viewport:{width,height:845},isMobile:phone,hasTouch:phone})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(5000)
 const click=s=>p.locator(s).first().click()
 const at=id=>p.waitForFunction(id=>cur===id,id)
 const go=async id=>{await p.goto(url+'#'+id);await at(id)}
 const open=()=>p.locator('#reading .methodPart[open]').evaluateAll(els=>els.map(n=>+n.dataset.index))
 const step=n=>p.waitForFunction(n=>Solve.state().step===n,n)
 const selected=async n=>{
  await step(n)
  assert.equal(await p.locator('#solveStep').inputValue(),String(n))
  assert.equal(await p.locator('.solveOutline [aria-current]').getAttribute('data-v'),String(n))
 }
 await go('solve-rbc-general-bellman')
 await p.evaluate(()=>document.fonts.ready)
 assert.deepEqual(await open(),[0])
 assert.equal(await p.locator('.solveTemplate .methodPart').count(),4)
 assert.equal(await p.locator('.solveOutline .solveGroup[open],.solveCase,.solvePart').count(),0)
 assert.equal(await p.locator('.solveJump').isVisible(),width<=1130)
 const last=p.locator('.methodPart>summary').last()
 await last.press('Enter')
 assert.deepEqual(await open(),[3])
 await click('#pager .next')
 await selected(1)
 assert(await p.locator('.solveCase .solveAsks li').count()>1)
 assert.equal(await p.locator('.solveSources:visible a').count(),3)
 await click('#pager .next')
 await selected(2)
 assert(await p.locator('.solveMap').isVisible())
 await click('#pager .next')
 await selected(3)
 assert.equal(await p.locator('.solvePart').count(),1)
 assert.equal(await p.locator('.solveGroup[open]').count(),1)
 await click('.solvePad>summary')
 await p.fill('.solvePad textarea','K(t+1)')
 await click('.solveWork>summary')
 await click('#pager .solveBackToCase')
 await selected(1)
 await click('#pager .solveBackToCase')
 await selected(3)
 assert(await p.locator('.solveWork[open]').isVisible())
 assert.equal(await p.locator('.solvePad textarea').inputValue(),'K(t+1)')
 await click('.solveToggle')
 await p.waitForFunction(()=>scrollY>200)
 assert.equal(await p.locator('.solveChunk').count(),16)
 assert.equal(await p.locator('.solvePart').count(),12)
 await click('#pager .next')
 await step(4)
 await p.waitForFunction(()=>{const y=document.querySelector('[data-chunk="4"]').getBoundingClientRect().top
  return y>=document.querySelector('.solveMeta').getBoundingClientRect().bottom-1&&y<innerHeight/2})
 const b=await p.locator('.solveToggle').boundingBox()
 assert(b.y>0&&b.y<180)
 await click('.solveToggle')
 await selected(4)
 await click('.solveMethods [href="#solve-rbc-general"]')
 await at('solve-rbc-general')
 await selected(3)
 await click('.solveMethods [href="#solve-rbc-general-bellman"]')
 await at('solve-rbc-general-bellman')
 await selected(4)
 await go('rbc')
 assert.deepEqual(await open(),[0])
 assert.equal(await p.locator('.rbRow').count(),11)
 assert.equal(await p.locator('.rbRow:visible').count(),2)
 await click('.rbIndex .methodPart[data-index="2"]>summary')
 assert.deepEqual(await open(),[2])
 await click('.rbRow:visible')
 await at('rbc-capital')
 const slider=p.locator('#rbInput')
 const box=slider.locator('xpath=ancestor::details[contains(@class,"methodPart")]')
 if(!await slider.isVisible())await box.locator(':scope>summary').click()
 const amount=await p.innerText('#rbDiff0')
 await slider.press('Home')
 assert.notEqual(await p.innerText('#rbDiff0'),amount)
 await go('rbc-lab')
 assert(await p.locator('#rbl-mag').isVisible())
 await go('methods')
 assert.equal(await p.locator('#reading .row').count(),3)
 assert.equal(await p.locator('.methodRefs .rel').count(),4)
 assert.equal(await p.locator('.methodRefs[open]').count(),+(width>1130))
 if(width<=1130)await click('.methodRefs>summary')
 assert(await p.locator('.methodRefs [href="#5.11"]').isVisible())
 await click('#reading .row')
 await at('bellman')
 assert.deepEqual(await open(),[0])
 await click('.methodPart[data-index="1"]>summary')
 assert.deepEqual(await open(),[1])
 await click('#tools [data-act=lang][data-value="1"]')
 assert.deepEqual(await open(),[1])
 await click('[data-expand]')
 assert.equal((await open()).length,await p.locator('#reading .methodPart').count())
 await click('[data-expand]')
 assert.deepEqual(await open(),[1])
 assert.deepEqual(errors,[])
 await p.close()
 console.log('Methods, grouped topics, step recall and controls passed at',width)
}

async function layouts(browser){
 const p=await browser.newPage({offline:true})
 await p.goto(url+'#methods')
 await p.evaluate(()=>document.fonts.ready)
 for(const width of [320,390,768,1131,1440]){
  await p.setViewportSize({width,height:844})
  const issues=await p.evaluate(async()=>{
   const errors=[]
   // Let native details toggles run and math fonts settle before measuring.
   const settle=async()=>{
    await new Promise(r=>requestAnimationFrame(r))
    await document.fonts.ready
    await new Promise(r=>requestAnimationFrame(r))
   }
   for(const lang of [0,1]){
    S.lang=lang
    for(const id of ['methods','bellman','verify','hjb',...rbcIds.slice(0,-1)]){
     render(id)
     const check=()=>{
      if(document.documentElement.scrollWidth>innerWidth+1||document.querySelector('.katex-error')||main.innerText.includes('## '))errors.push([innerWidth,id,lang,'content'])
      for(const e of main.querySelectorAll('.methodPart>summary,.methodText,.methodSwitch,.rbRow')){
       if(e.clientWidth&&e.scrollWidth>e.clientWidth+2)errors.push([innerWidth,id,lang,e.className])
      }
     }
     if(id!=='methods'&&main.querySelectorAll('.methodPart[open]').length!==1)errors.push([id,lang,'default'])
     await settle();check()
     const all=main.querySelector('[data-expand]')
     if(all){all.click();await settle();check();all.click()}
    }
   }
   return errors
  })
  assert.deepEqual(issues.slice(0,10),[])
 }
 await p.close()
 console.log('Chinese and English chapters passed at five viewport widths.')
}

;(async()=>{
 const b=await chromium.launch({headless:true,...(process.env.CHROME_CHANNEL?{channel:process.env.CHROME_CHANNEL}:{})})
 try{
  const results=await Promise.allSettled([layouts(b),...[320,390,1131,1440].map(w=>walk(b,w))])
  for(const r of results)if(r.status==='rejected'){console.error(r.reason);process.exitCode=1}
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
