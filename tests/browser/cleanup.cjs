const assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const url=process.env.GAME_URL||'http://localhost:3000/'
  const key='adventIV.genesis.2'
  const p=await browser.newPage({viewport:{width:1366,height:768},ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  p.setDefaultTimeout(5000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  const click=s=>p.locator('[data-do="'+s+'"]:visible').first().click()
  await p.goto(url)
  const saved=await p.evaluate(k=>localStorage.getItem(k),key)
  assert.equal(JSON.parse(saved).queue[0].kind,'founding')
  await p.evaluate(k=>{const game=IV.fresh(71);game.week=105;localStorage.setItem(k+'.backup',JSON.stringify(game));localStorage.setItem(k,'{"version":2,')},key)
  await p.reload()
  assert.equal(await p.locator('#heading').textContent(),'无法读取存档')
  await p.keyboard.press('Escape')
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),'{"version":2,')
  await click('recover')
  assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).week,key),105)
  assert.equal(await p.evaluate(k=>localStorage.getItem(k+'.unreadable'),key),'{"version":2,')
  await p.reload()
  await click('week')
  assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).week,key),106)
  await p.evaluate(k=>{localStorage.setItem(k,'{"version":99}');localStorage.removeItem(k+'.backup')},key)
  await p.reload()
  await click('temporary')
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),'{"version":99}')
  await p.reload()
  await click('restartSlot')
  assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).week,key),1)
  assert.equal(await p.evaluate(k=>localStorage.getItem(k+'.unreadable'),key),'{"version":99}')
  for(const trial of ['agi','asi','plots','capital','discovery','markets','future','singularity','quarter']){
   await p.goto(url+'?trial='+trial)
   assert.ok((await p.locator('#view').innerHTML()).length>100)
   if(trial==='agi'){
    for(const i of [1,2,4,5,6,3,7,0]) {
     if(i===7)await click("menu")
     await click('page '+i)
     assert.equal(await p.locator('#view').getAttribute('data-page'),String(i))
     if(i===5||i===6)assert.doesNotMatch(await p.locator('body').innerText(),/独立审计|资助转岗培训/)
    }
   }
  }
  assert.deepEqual(errors,[])
  console.log('OK',url,'save protection, recovery, temporary session, 9 demos, 8 screens and retired actions')
 }finally{await browser.close()}
})()
