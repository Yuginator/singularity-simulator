const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  const url=process.env.GAME_URL||'http://localhost:3000/'
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(5000)
  const click=s=>p.locator('[data-do="'+s+'"]:visible').first().click()
  const bench=p.locator('.productBench'),hold=bench.locator('.workHold')
  const panel=p.locator('dialog[open]')
  const fit=()=>bench.evaluate(el=>[el,...el.querySelectorAll('.workScene,.workInfo,.workResources,.workHold')].every(x=>x.scrollWidth<=x.clientWidth+1))
  await p.goto(url+'?trial=workshop')
  const before=await p.evaluate(()=>JSON.stringify(g))
  assert.equal(await bench.locator('[data-do="lead 5"]').count(),1)
  assert.match(await hold.innerText(),/推理还差 4 点/)
  assert.match(await bench.locator('.workResources').innerText(),/2 卡/)
  assert.equal(await bench.locator('.productPath .sealed').count(),4)
  assert.doesNotMatch(await bench.innerText(),/查看原因|个人助理/)
  for(const width of [1366,1024,768,390,320]){
   await p.setViewportSize({width,height:844})
   assert.ok(await fit(),String(width))
   assert.ok(await bench.evaluate(el=>el.querySelector('.stageHead').offsetTop<el.querySelector('.workActions').offsetTop))
  }
  await bench.locator('.workResources').click()
  assert.match(await panel.innerText(),/2 人 · 2 卡/)
  await click('close')
  await p.setViewportSize({width:1366,height:768})
  for(const [act,title] of [['review 0',/发布/],['ad 0',/营销/],['pricing 0',/定价/],['route 0 2',/每日简报/],['ledger 5',/账单/]]){
   await click(act)
   assert.match(await panel.innerText(),title)
   await click('close')
  }
  assert.equal(await p.evaluate(()=>JSON.stringify(g)),before)
  await hold.locator('button').click()
  assert.match(await panel.innerText(),/推理研究/)
  await click('start')
  assert.ok(await p.evaluate(()=>g.labs[0].run&&g.lines[0].wait))
  await p.reload()
  assert.match(await hold.innerText(),/研究中 · 还需/)
  await click('stop 5')
  assert.ok(await p.evaluate(()=>!g.lines[0].wait))
  // Check every shortage against the game's own preview.
  await p.evaluate(()=>{
   g=opening(D,22)
   g.skills[0]=30;g.people=0;g.cards=0;g.cash=0
   render()
  })
  for(const k of [0,1,2])assert.ok(await hold.locator('[data-do="shop '+k+'"]').isVisible())
  await p.goto(url+'?trial=asi')
  await click('page 2')
  const tiles=p.locator('.productTile')
  assert.equal(await tiles.count(),8)
  for(const width of [1366,390,320]){
   await p.setViewportSize({width,height:768})
   for(let k=0;k<8;k++){
    await tiles.nth(k).click()
    assert.ok(await fit(),width+' / '+k)
    assert.equal(await p.locator('#view [data-do="lead '+(k+5)+'"]').count(),1)
   }
  }
  await p.goto(url+'?trial=future')
  assert.ok(await bench.locator('[data-do="powers 7"]').isVisible())
  assert.deepEqual(errors,[])
  console.log('Workshop launch, shortcuts, gaps, saved progress, pricing, all product tabs and layouts passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
