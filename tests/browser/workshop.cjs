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
  assert.equal(await bench.locator('.productPath button').count(),2)
  assert.match(await bench.innerText(),/个人助理/)
  assert.match(await bench.innerText(),/全球发布会/)
  assert.doesNotMatch(await bench.innerText(),/查看原因|每日简报|营销|一美元试点/)
  for(const width of [1366,1024,768,390,320]){
   await p.setViewportSize({width,height:844})
   assert.ok(await fit(),String(width))
   assert.ok(await bench.evaluate(el=>el.querySelector('.stageHead').offsetTop<el.querySelector('.workActions').offsetTop))
  }
  await bench.locator('.workResources').click()
  assert.match(await panel.innerText(),/2 人 · 2 卡/)
  await click('close')
  await p.setViewportSize({width:1366,height:768})
  for(const [act,title] of [['pricing 0',/定价/],['route 0 1',/个人助理/],['ledger 5',/账单/]]){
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
  const groups=await p.evaluate(()=>[0,1,2,3].map(j=>D.catalog(g).filter(id=>workGroup(id)===j).map(D.productJob)))
  assert.deepEqual(groups.map(a=>a.length),[7,8,0,1])
  for(const width of [1366,390,320]){
   await p.setViewportSize({width,height:768})
   for(const [j,group] of groups.entries()){
    assert.equal(await tiles.count(),groups.flat().length)
    for(const job of group){
     await click('selectWork '+job)
     assert.ok(await fit(),width+' / '+job)
     assert.equal(await p.locator('#view [data-do="lead '+job+'"]').count(),1)
    }
   }
  }
  await p.goto(url+'?trial=future')
  assert.ok(await p.locator('.productRail h3').filter({hasText:'文明项目'}).isVisible())
  await click('menu');await click('devMode');await click('close')
  await click('combos')
  await p.locator('[data-mode="1"]').click()
  await p.locator('[data-key="X9"]').click()
  assert.match(await panel.locator('.netDetail').innerText(),/火星基地/)
  assert.deepEqual(errors,[])
  console.log('Workshop launch, shortcuts, gaps, saved progress, pricing, all product tabs and layouts passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
