const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const url=process.env.GAME_URL||'http://localhost:3783/'
  const page=await browser.newPage({viewport:{width:1366,height:768},ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url+'?trial=rivals#industry')
  const cards=page.locator('.rivalCard')
  await cards.first().waitFor({timeout:10000})
  const names=await cards.locator('.firmIdentity b').allInnerTexts()
  assert.equal(new Set(names).size,6)
  assert.equal(await cards.locator('.firmStrategy').count(),6)
  const live=cards.locator('.firmStrategy').first()
  const identity=await page.evaluate(()=>g.foes.map(r=>[r.profile,r.ethos]))
  for(const width of [1366,390,320]){
   await page.setViewportSize({width,height:768})
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await live.click({timeout:5000})
   const panel=page.locator('dialog[open]')
   await panel.locator('.firmBeliefs summary').click()
   assert.match(await panel.innerText(),/经营理念[\s\S]*创立时[\s\S]*第 \d+ 周/)
   assert.doesNotMatch(await panel.innerText(),/undefined|NaN/)
   assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   await panel.locator('[data-do="close"]').first().click()
  }
  await page.reload()
  assert.deepEqual(await page.evaluate(()=>g.foes.map(r=>[r.profile,r.ethos])),identity)
  assert.equal(await page.evaluate(()=>localStorage.getItem('adventIV.network.6')),null)
  assert.deepEqual(errors,[])
  console.log('Generated industry, decision history, compact widths, isolated save and reload passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
