const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const url=process.env.GAME_URL||'http://localhost:3000/'
  const p=await browser.newPage({viewport:{width:1366,height:768},ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  await require('./continue-unlocks.js')(p)
  p.setDefaultTimeout(5000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const click=s=>p.locator('[data-do="'+s+'"]:visible').first().click()
  const panel=p.locator('dialog[open]')
  const saved=()=>p.evaluate(()=>localStorage.getItem('adventIV.network.6'))
  await p.goto(url)
  const original=await saved()
  await p.goto(url+'?trial=size')
  const cards=p.locator('.rivalCard')
  const badge=i=>cards.nth(i).locator('.firmSize')
  assert.equal(await p.locator('.rivalCard .firmSize').count(),6)
  assert.match(await badge(2).textContent(),/明星企业/)
  await badge(5).hover()
  assert.match(await p.locator('#explain').innerText(),/行业用户覆盖率/)
  assert.equal((await p.locator('#explain').innerText()).includes("再过 2 周"),await p.evaluate(()=>access().reserves))
  assert.match(await cards.nth(2).innerText(),/忌惮/)
  await click('week')
  await p.reload()
  await click('week')
  assert.match(await badge(5).textContent(),/明星企业↓/)
  await click('week')
  assert.match(await badge(2).textContent(),/科技巨头↑/)
  assert.match(await cards.nth(2).innerText(),/友好/)
  await click('rivalBook 5')
  assert.match(await panel.innerText(),/降为明星企业/)
  await click('close')
  assert.equal(await saved(),original)
  for(const width of [1366,1024,390,320]){
   await p.setViewportSize({width,height:768})
   assert.ok(await cards.evaluateAll(rows=>rows.every(row=>{
    const right=row.querySelector('.firmIdentity').getBoundingClientRect().right
    const pin=row.parentNode.querySelector('.dealPin')
    return !pin||right<=pin.getBoundingClientRect().left
   })),String(width))
  }
  assert.deepEqual(errors,[])
  console.log('Size badges, consecutive turns, attitude shift, reload and layout passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
