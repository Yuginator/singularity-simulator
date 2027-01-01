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
  const [winner,week]=await page.evaluate(()=>[g.foes[g.race[1].firms[0]-1].profile.brand[0],g.race[1].week])
  assert.match(await panel.innerText(),/全球首次突破[\s\S]*AGI[\s\S]*综合智能 ≥30[\s\S]*最低单项/)
  assert.ok((await panel.innerText()).includes(winner))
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
  const history=await board.locator('.raceHistory').innerText()
  assert.ok(history.includes(winner)&&history.includes(week+' 周'))
  assert.equal(await page.locator('.raceEvent').count(),0)
  for(const width of [1366,390,320]){
   await page.setViewportSize({width,height:768})
   assert.ok(await fits(board))
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await board.locator('.modelEntry').filter({hasText:winner}).first().click()
   assert.match(await panel.innerText(),/AGI[\s\S]*当前模型|当前模型[\s\S]*AGI/)
   assert.ok(await fits(panel))
   await panel.locator('[data-do="close"]').first().click()
  }
  assert.equal(await page.evaluate(()=>localStorage.getItem('adventIV.network.6')),null)
  assert.deepEqual(errors,[])
  console.log('Global first, leaderboard, company details, save isolation and reload passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
