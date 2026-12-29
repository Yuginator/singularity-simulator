const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const url=process.env.GAME_URL||'http://localhost:3000/'
  const p=await browser.newPage({viewport:{width:1366,height:768},ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  p.setDefaultTimeout(5000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const click=s=>p.locator('[data-do="'+s+'"]:visible').first().click()
  const panel=p.locator('dialog[open]')
  const tip=p.locator('#explain')
  const rewards=p.locator('.sectorReward')
  await p.goto(url+'?trial=markets#markets')
  assert.equal(await rewards.count(),6)
  for(const [i,effect] of ['+20%','+20%','+0.6','−40%','+25%','+50%'].entries()){
   await rewards.nth(i).hover()
   const text=await tip.innerText()
   assert.ok(text.includes(effect)&&text.includes('>50%'),text)
  }
  await p.evaluate(()=>{Object.assign(g.markets[0],{share:46,delta:-1.9});render()})
  const change=p.locator('[data-do="sector 0"] .shareDelta')
  assert.match(await change.innerText(),/▼\s*1.9/)
  await change.hover()
  assert.equal(await tip.innerText(),'47.9% → 46%')
  await click('sector 0')
  assert.match(await panel.innerText(),/每 100K 人/)
  await click('close')
  // A live decision can grant multiple rewards. Exactly 50% is not enough.
  await p.evaluate(()=>{
   g.markets[0].share=50
   g.markets[1].share=50
   g.queue=[{kind:'ask',id:5}]
   done()
  })
  await click('answer 0')
  assert.equal(await panel.locator('.rewardChange.gained').count(),2)
  await p.reload()
  assert.equal(await panel.locator('.rewardChange.gained').count(),2)
  await click('answer 0')
  assert.equal(await p.locator('.district.ruled').count(),2)
  await rewards.first().hover()
  assert.match(await tip.innerText(),/≤50%/)
  await p.evaluate(()=>{g.markets[0].share=55;g.queue=[{kind:'event',id:5}];done()})
  await click('answer 0')
  assert.match(await panel.innerText(),/55% → 50%/)
  assert.equal(await panel.locator('.rewardChange.lost').count(),1)
  await click('answer 0')
  assert.equal(await p.locator('.district.ruled').count(),1)
  // A weekly settlement can cross back below the threshold.
  await p.evaluate(()=>{g.markets[1].share=50.1;render()})
  await click('week')
  assert.equal(await panel.locator('.rewardChange.lost').count(),1)
  await click('answer 0')
  for(const width of [390,320]){
   await p.setViewportSize({width,height:800})
   await rewards.first().click()
   assert.match(await tip.innerText(),/对齐研究速度/)
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await p.keyboard.press('Escape')
  }
  assert.deepEqual(errors,[])
  console.log('Market rewards, thresholds, weekly changes, event grouping, save and mobile layout passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
