const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  const url=process.env.GAME_URL||'http://localhost:3000/',errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(6000)
  const click=s=>p.locator('[data-do="'+s+'"]:visible').first().click()
  await p.goto(url+'?trial=society')
  const hero=p.locator('.societyHero'),view=p.locator('#view')
  assert.match(await hero.innerText(),/经济衰退[\s\S]*25%[\s\S]*62.5%/)
  assert.match(await hero.innerText(),/公司支持率[\s\S]*对本公司的监管/)
  for(const [key,desc] of [['公众支持',/公众有多支持你的公司/],['监管强度',/政府对你公司的监管力度/]]){
   await hero.locator('[data-term="'+key+'"]').hover()
   assert.match(await p.locator('#explain').innerText(),desc)
  }
  assert.equal(await view.locator('.socialOffer:visible').count(),4)
  assert.match(await view.innerText(),/需求 \+/)
  await view.locator('[data-fold="socialProducts"] summary').click()
  assert.equal(await view.locator('.socialOffer:visible').count(),await view.locator(".socialOffer").count())
  for(const width of [1366,900,768,390,320]){
   await p.setViewportSize({width,height:800})
   assert.ok(await view.evaluate(el=>[el,...el.querySelectorAll('.civicStats,.socialOffer,.civicColumns,.societyHero')].every(x=>x.scrollWidth<=x.clientWidth+1)),'width '+width)
  }
  await click('pricing 0')
  assert.match(await p.locator('.socialQuote').innerText(),/需求 -56/)
  await click('previewPrice 0 0')
  assert.match(await p.locator('.socialQuote').innerText(),/获客 \+/)
  assert.equal(await p.evaluate(()=>g.lines[0].price),4)
  await click('setPrice 0 0')
  await p.reload()
  assert.equal(await p.evaluate(()=>g.lines[0].price),0)
  await click('lobby 1')
  assert.equal(await p.evaluate(()=>g.bill.lobby),1)
  await click('week')
  assert.deepEqual(await p.evaluate(()=>[g.week,g.bill.left,g.bill.work]),[102,9,1])
  assert.deepEqual(errors,[])
  console.log('Society, pricing, scope tooltips, saved choices, lobbying and responsive layout passed',url)
 }finally{await browser.close()}
})()
