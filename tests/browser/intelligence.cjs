const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const url=process.env.GAME_URL||'http://localhost:3783/'
  const page=await browser.newPage({viewport:{width:1366,height:768},ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  const errors=[]
  page.setDefaultTimeout(9000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url+'?trial=race')
  const panel=page.locator('dialog[open]'),board=page.locator('.modelBoard')
  const fits=el=>el.evaluate(e=>e.scrollWidth<=e.clientWidth+1)
  assert.match(await panel.innerText(),/全球首次突破 · 第 30 周[\s\S]*AGI[\s\S]*远帆智能[\s\S]*效率还差 6 点/)
  for(const width of [320,390,1366]){
   await page.setViewportSize({width,height:768})
   assert.ok(await fits(panel))
  }
  await panel.locator('[data-do="answer 0 2"]').click()
  await panel.waitFor({state:'hidden'})
  assert.equal(await board.locator('.modelEntry .stageTag').count(),7)
  assert.equal(await board.locator('.modelMetric').count(),28)
  assert.ok(await board.evaluate(e=>e.getBoundingClientRect().bottom<=document.querySelector('#nav').getBoundingClientRect().top))
  await page.reload()
  assert.match(await board.locator('.raceHistory').innerText(),/AGI[\s\S]*远帆智能[\s\S]*30 周/)
  assert.equal(await page.locator('.raceEvent').count(),0)
  for(const width of [1366,390,320]){
   await page.setViewportSize({width,height:768})
   assert.ok(await fits(board))
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await board.locator('.modelEntry').first().click()
   assert.match(await panel.innerText(),/远帆智能[\s\S]*自我改进/)
   assert.ok(await fits(panel))
   await panel.locator('[data-do="close"]').first().click()
  }
  assert.equal(await page.evaluate(()=>localStorage.getItem('adventIV.network.6')),null)
  assert.deepEqual(errors,[])
  console.log('Global first, leaderboard, company details, save isolation and reload passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
