const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const url=process.env.GAME_URL||'http://localhost:3000/'
  const p=await browser.newPage({viewport:{width:1366,height:768},ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await require('./continue-unlocks.js')(p)
  p.setDefaultTimeout(7500)
  const click=s=>p.locator('[data-do="'+s+'"]:visible').first().click()
  const original=()=>p.evaluate(()=>localStorage.getItem('adventIV.genesis.2'))
  const quote=p.locator('#priceQuote'),hero=p.locator('.living')
  const widths=async()=>{
   for(const width of [1366,390,320]){
    await p.setViewportSize({width,height:768})
    assert.ok(await p.evaluate(()=>[...document.querySelectorAll('dialog[open],.serviceQuote,.priceBill,.socialOffer,.civicStats')].every(x=>x.scrollWidth<=x.clientWidth+1)),'overflow at '+width)
   }
  }
  await p.goto(url)
  const save=await original()
  await p.goto(url+'?trial=living')
  assert.match(await hero.innerText(),/生活水平[\s\S]*40%/)
  await click('pricing 2')
  await click('previewPrice 2 2')
  assert.match(await quote.innerText(),/43.3%/)
  await click('previewPrice 2 0')
  assert.match(await quote.innerText(),/75.8 卡[\s\S]*50.7%[\s\S]*公司周净利/)
  assert.equal(await p.evaluate(()=>D.pricing.tier(g.lines[2])),3)
  await widths()
  await click('setPrice 2 0')
  await p.reload()
  assert.match(await hero.innerText(),/50.7%[\s\S]*普惠服务[\s\S]*10.7/)
  assert.match(await p.locator('.socialOffer').first().innerText(),/私人导师[\s\S]*生活水平/)
  const med=p.locator('.socialOffer[data-do="pricing 3"]')
  if(!await med.isVisible())await p.locator('[data-fold="socialProducts"] summary').click()
  await med.click()
  await click('previewPrice 3 0')
  assert.match(await quote.innerText(),/58.8%[\s\S]*缺 38 卡[\s\S]*84%/)
  await widths()
  await click('setPrice 3 0')
  await click('week')
  assert.equal(await p.evaluate(()=>g.week),102)
  assert.equal(await original(),save)
  assert.deepEqual(errors,[])
  console.log('Living standards, two price changes, capacity, responsive layout and save isolation passed',url)
 }finally{await browser.close()}
})()
