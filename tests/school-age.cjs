// Test the actual offline page. Mouse and touch both use the rendered axes.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const file=pathToFileURL(path.resolve(__dirname,'../index.html')).href
const near=(a,b)=>assert(Math.abs(a-b)<1.1,[a,b])

async function checkAge(p,age){
 const info=await p.evaluate(()=>{
  const one=s=>document.querySelector(s)
  const x=s=>one(s).getBoundingClientRect().x+one(s).getBoundingClientRect().width/2
  const {x:left,width}=one('.scLifeBar').getBoundingClientRect()
  return {a:+one('#scSlider').value,age:one('#scValue').textContent,birth:one('.scBirthLine b').textContent,
   width,birthMark:x('.scBirthLine i')-left,ageMark:x('.scCursor')-left,
   fills:[...document.querySelectorAll('.scLifeBar')].map(el=>parseFloat(getComputedStyle(el,'::after').left)),
   states:[...document.querySelectorAll('.scLifeTitle strong')].map(el=>el.textContent)}
 })
 assert.equal(info.a,age)
 assert.equal(info.age,age+' 岁')
 assert.equal(info.birth,age?'t − '+age:'t')
 for(const value of [...info.fills, info.ageMark,info.width-info.birthMark])near(value,info.width*age/80)
 return info.states
}

async function interact(b,width){
 const mobile=width<500
 const p=await b.newPage({offline:true,viewport:{width,height:1000},isMobile:mobile,hasTouch:mobile})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 try{
  await p.goto(file+'#school-age')
  await p.evaluate(()=>document.fonts.ready)
  const pick=(key,val)=>p.locator('button[data-sc="'+key+'"][data-value="'+val+'"]').click()
  const play=p.locator('.scPlay'),slider=p.locator('#scSlider')
  await pick('R',65)
  await p.locator('#scPanel').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  assert.deepEqual(await checkAge(p,14),['已工作 2 年','已读 14 年'])
  if(!mobile){
   const box=await slider.boundingBox()
   const to=a=>p.mouse.move(box.x+8+(box.width-16)*a/79,box.y+box.height/2,{steps:6})
   await to(14);await p.mouse.down()
   await to(26)
   assert.deepEqual(await checkAge(p,26),['已工作 14 年','已工作 10 年'])
   assert.match(await p.locator('.scAgeRead').textContent(),/离退休还有 39 年/)
   await to(42)
   assert.deepEqual(await checkAge(p,42),['已工作 30 年','已工作 26 年'])
   await p.mouse.up()
  }
  const session=mobile?await p.context().newCDPSession(p):null
  async function drag(selector,start,end){
   const rect=await p.locator(selector).first().boundingBox()
   const at=a=>({x:rect.x+rect.width*a/80,y:rect.y+rect.height/2})
   if(mobile){
    const touch=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points})
    await touch('touchStart',[at(start)])
    for(let i=1;i<=6;i++)await touch('touchMove',[at(start+(end-start)*i/6)])
    await touch('touchEnd',[])
   }else{
    await p.mouse.move(at(start).x,at(start).y)
    await p.mouse.down()
    await p.mouse.move(at(end).x,at(end).y,{steps:8})
    await p.mouse.up()
   }
  }
  await drag('.scLifeBar',14,26)
  assert.deepEqual(await checkAge(p,26),['已工作 14 年','已工作 10 年'])
  await drag('.scBirthLine',54,11)
  assert.deepEqual(await checkAge(p,69),['已退休 4 年','已退休 4 年'])
  assert.deepEqual(await p.locator('.scStage').allTextContents(),['共工作 53 年','共工作 49 年'])
  await pick('R',80)
  assert.deepEqual(await checkAge(p,69),['已工作 57 年','已工作 53 年'])
  assert.equal(await p.locator('.scLifeBar i').count(),4)
  await pick('R',65)
  await pick('age',65)
  assert.deepEqual(await checkAge(p,65),['刚退休','刚退休'])
  await pick('age',12)
  assert.deepEqual(await checkAge(p,12),['刚开始工作','已读 12 年'])
  await slider.press('ArrowRight')
  assert.deepEqual(await checkAge(p,13),['已工作 1 年','已读 13 年'])
  await pick('age',16)
  assert.deepEqual(await checkAge(p,16),['已工作 4 年','刚开始工作'])
  await slider.press('Home');await checkAge(p,0)
  await slider.press('End');await checkAge(p,79)
  assert.equal(await play.textContent(),'重播')
  await play.click()
  await p.waitForFunction(()=>+document.querySelector('#scSlider').value>=1&&+document.querySelector('#scSlider').value<10)
  await play.click()
  const stopped=+await slider.inputValue()
  await p.waitForTimeout(350)
  await checkAge(p,stopped)
  await slider.press('End');await slider.press('ArrowLeft')
  await play.click()
  await p.waitForFunction(()=>document.querySelector('.scPlay').textContent==='重播')
  await checkAge(p,79)
  await pick('age',26);await play.click()
  await drag('[data-school="16"] .scLifeBar',22,14)
  await p.waitForTimeout(350)
  await checkAge(p,14)
  assert.equal(await play.textContent(),'播放')
  // Switching tabs must dispose age playback without altering the reform clock.
  await play.click()
  await p.locator('.scTab[data-id="school"]').click()
  await p.locator('#scSlider[data-sc="year"]').waitFor({timeout:2500})
  assert.equal(await slider.getAttribute('data-sc'),'year')
  assert.equal(await slider.inputValue(),'14')
  const saved=await p.evaluate(()=>schoolState.age)
  await play.click()
  await p.waitForFunction(()=>+document.querySelector('#scSlider').value!==14)
  await p.waitForTimeout(400)
  await p.locator('.scTab[data-id="school-age"]').click()
  await p.locator('#scSlider[data-sc="age"]').waitFor({timeout:2500})
  await checkAge(p,saved)
  assert.deepEqual(errors,[])
  console.log('Age, mirrored dates, retirement, playback and tab isolation passed at',width)
 }finally{await p.close()}
}

async function widths(b){
 const p=await b.newPage({offline:true})
 try{
  await p.goto(file+'#school-age')
  await p.evaluate(()=>document.fonts.ready)
  for(const width of [320,360,390,415,540,541,700,701,980,981,1131,1440]){
   await p.setViewportSize({width,height:880})
   const issues=await p.evaluate(()=>{
    const errors=[]
    for(const lang of [0,1]){
     S.lang=lang
     render('school-age')
     for(const R of [65,80]){
      document.querySelector('[data-sc=R][data-value="'+R+'"]').click()
      const input=document.querySelector('#scSlider')
      for(const age of [0,12,13,14,16,26,64,65,79]){
       input.value=age
       input.dispatchEvent(new Event('input'))
       for(const el of document.querySelectorAll('#scPanel,.scLifeTitle,.scJumps,.scBirthLine,.scAgeRead')){
        if(el.scrollWidth>el.clientWidth+8)errors.push({lang,R,age,node:el.className})
       }
       const area=document.querySelector('#scPanel').getBoundingClientRect()
       for(const el of document.querySelectorAll('.scBirthLine b,.scCursor,.scTicks span,.scLifeTitle strong')){
        const rect=el.getBoundingClientRect()
        if(rect.left<area.left||rect.right>area.right)errors.push({lang,R,age,node:el.outerHTML})
       }
       if(document.documentElement.scrollWidth>innerWidth+1||document.querySelector('.katex-error'))errors.push({lang,R,age})
      }
     }
    }
    return errors.slice(0,4)
   })
   assert.deepEqual(issues,[],'Layout at '+width+'px '+JSON.stringify(issues))
  }
  console.log('Bilingual age charts passed at 12 viewport widths.')
 }finally{await p.close()}
}

;(async()=>{
 const b=await chromium.launch({headless:true,...(process.env.CHROME_CHANNEL?{channel:process.env.CHROME_CHANNEL}:{})})
 try{
  const results=await Promise.allSettled([widths(b),interact(b,1440),interact(b,390)])
  for(const result of results)if(result.status==='rejected'){console.error(result.reason);process.exitCode=1}
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
