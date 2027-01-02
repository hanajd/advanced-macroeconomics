// Run with Playwright and Chromium, using an isolated offline browser context.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href

async function walk(browser,width){
 const p=await browser.newPage({offline:true,viewport:{width,height:844},hasTouch:width<600,isMobile:width<600})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(5500)
 const at=id=>p.waitForFunction(x=>cur===x,id)
 const click=selector=>p.locator(selector).first().click()
 const step=i=>p.locator('#solveStep').selectOption(String(i))
 const open=()=>click('.solveWork>summary')
 await p.goto(url)
 await click('#main .solveEntry')
 await at('how-to-solve')
 const find=p.locator('#solveFilter')
 await find.fill('RBC')
 assert.equal(await p.locator('.solveRow').count(),3)
 await find.fill('5.8')
 assert.equal(await p.locator('.solveRow').count(),1)
 await click('.solveRow')
 await at('solve-rbc')
 assert.equal(await p.locator('.solvePage>.solveMethods a').count(),2)
 const structure=await p.evaluate(()=>[...document.querySelectorAll('.solveChunk')].slice(0,4).map(n=>n.querySelector('h2').textContent))
 assert.deepEqual(structure.slice(0,3),['通用分析模板','完整例题','拿到一道 RBC 题，先找什么？'])
 assert.match(structure[3],/第 1 步/)
 assert.equal(await p.locator('.solveAsks li').count(),6)
 assert.equal(await p.locator('.solveMap tbody tr').count(),4)
 await click('.solveAnchors [data-v="1"]')
 await p.waitForFunction(()=>Solve.state().step===1)
 await click('#pager .next')
 await p.waitForFunction(()=>Solve.state().step===2)
 await click('#pager .solveBackToCase')
 await p.waitForFunction(()=>Solve.state().step===1)
 await click('#pager .solveBackToCase')
 await p.waitForFunction(()=>Solve.state().step===2)
 await click('.solvePhase .solveMethods [href="#solve-rbc-bellman"]')
 await at('solve-rbc-bellman')
 await p.waitForFunction(()=>Solve.state().step===3)
 await click('.solvePage>.solveMethods [href="#solve-rbc"]')
 await at('solve-rbc')
 await click('.solveAnchors [data-v="0"]')
 await click('.solveToggle')
 await step(1)
 await click('#pager .next')
 await open()
 await click('.solvePad>summary')
 await p.fill('.solvePad textarea','temporary practice')
 await click('#pager .next')
 await open()
 await click('.solveOptions button')
 assert.equal(await p.locator('.isWrong').count(),1)
 await click('.solveQuiz .solveQuiet')
 assert.equal(await p.locator('.isWrong').count(),0)
 await p.locator('.solveOptions button').nth(1).click()
 assert.equal(await p.locator('.isRight[aria-pressed=true]').count(),1)
 await p.keyboard.press('ArrowRight')
 await open()
 const fill=(i,j)=>p.locator('select[data-field="'+i+'"]').selectOption(String(j))
 await fill(0,1);await fill(1,2);await fill(2,1)
 await click('.solveCheck')
 assert.equal(await p.locator('.solveFields .isWrong').count(),1)
 await fill(0,0);await click('.solveCheck')
 assert.equal(await p.locator('.solveFields select.isRight').count(),3)
 await click('.solveMethods [href="#solve-rbc-bellman"]')
 await at('solve-rbc-bellman')
 await step(3);await open()
 assert.match(await p.innerText('#main'),/递推方程/)
 await click('.solveMethods [href="#solve-rbc"]')
 await at('solve-rbc')
 assert.equal(await p.locator('#solveStep').inputValue(),'4')
 assert.equal(await p.locator('.solveFields select.isRight').count(),3)
 await step(2)
 assert.equal(await p.locator('.solvePad textarea').inputValue(),'temporary practice')
 assert(!await p.evaluate(()=>JSON.stringify(localStorage).includes('temporary practice')))
 await step(7);await open()
 await p.locator('.solveOptions button').nth(1).click()
 await p.locator('[data-slider="phi"]').press('Home')
 await p.locator('[data-slider="j"]').press('Home')
 const values=()=>p.locator('.solveLegend span').allTextContents()
 assert.deepEqual(await values(),['ΔY 1.000','ΔK 0.000','ΔC 0.116'])
 await p.locator('[data-slider="j"]').press('ArrowRight')
 assert.deepEqual(await values(),['ΔY -0.679','ΔK 0.884','ΔC 0.116'])
 await click('.solveToggle')
 assert.equal(await p.locator('.solveCompare').count(),1)
 await click('.solveFigure[data-id="5.9"]')
 assert(await p.locator('dialog[open] svg').count()>0)
 await p.keyboard.press('Escape')
 await click('#tools [data-act=lang][data-value="1"]')
 assert.match(await p.innerText('#main'),/Where do the methods meet/)
 if(width<=980)await click('#menu')
 await click('#progress [data-id="1"]')
 await p.waitForFunction(()=>midterm&&cur==='how-to-solve')
 assert.equal(await p.locator('#solveRows [href*="rbc"]').count(),0)
 await click('.solveStart')
 await at('solve-solow-golden')
 assert(await p.url().endsWith('#mid-solve-solow-golden'))
 await click('.solveSources a')
 await at('1.5')
 await click('.solveRelated')
 await at('solve-solow-golden')
 assert.deepEqual(errors,[])
 await p.close()
 console.log('Case switching, scope, hints, fields, charts and drafts passed at',width)
}

async function layouts(browser){
 const p=await browser.newPage({offline:true})
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 const issues=[]
 for(const width of [320,390,768,1131,1440]){
  await p.setViewportSize({width,height:844})
  for(const lang of [0,1]){
   const failures=await p.evaluate(lang=>{
    const errors=[]
    S.lang=lang
    for(const route of ['how-to-solve','mid-how-to-solve',...Solve.routes]){
     if(route.includes('solve-'))Solve.state(route.replace(/^mid-/, '')).all=false
     render(route)
     const check=mode=>{
      const report=kind=>errors.push([innerWidth,lang,route,mode,kind])
      if(document.documentElement.scrollWidth>innerWidth+1)report('page overflow')
      if(document.querySelector('.katex-error'))report('math')
      if(document.querySelectorAll('#sections a').length!==8)report('section count')
      for(const selector of ['#main','.solveOptions button','.solveQuestions button','.solveBar','.solveMethods','.solveFields','.solveCompare','.solvePlot']){
       for(const e of document.querySelectorAll(selector)){
        if(e.scrollWidth>e.clientWidth+2)report(selector)
       }
      }
     }
     check('case')
     if(!Solve.current())continue
     Solve.state().all=true
     render(route)
     check('solution')
     Solve.state().all=false
    }
    return errors
   },lang)
   issues.push(...failures)
  }
 }
 await p.close()
 if(issues.length)console.log('Layout failures',issues.length)
 assert.deepEqual(issues.slice(0,15),[])
 console.log('All bilingual case and full-solution layouts passed.')
}

;(async()=>{
 const b=await chromium.launch({headless:true,...(process.env.CHROME_CHANNEL?{channel:process.env.CHROME_CHANNEL}:{})})
 try{
  const results=await Promise.allSettled([layouts(b),walk(b,390),walk(b,1440)])
  for(const r of results)if(r.status==='rejected'){console.error(r.reason);process.exitCode=1}
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
