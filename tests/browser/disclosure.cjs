const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const url=process.env.GAME_URL||'http://localhost:3000/'
  const p=await browser.newPage({viewport:{width:1366,height:768},ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(9000)
  const click=s=>p.locator('[data-do="'+s+'"]:visible').first().click()
  const graph=p.locator('.networkMap')
  const toggle=async()=>{await click('menu');await click('devMode');await click('close')}
  const ordinary=async()=>{
   assert.equal(await graph.locator('[data-mode],.choice,.netVeil').count(),0)
   assert.doesNotMatch(await graph.innerHTML(),/全部产品|结局预览|机械军团|火星基地|AI 邪教|缸中之脑/)
   assert.ok(await graph.evaluate(el=>[...el.querySelectorAll('.wire[data-from]')].every(w=>
    [w.dataset.from,w.dataset.to].every(k=>el.querySelector('[data-key="'+k+'"]')))))
  }
  await p.goto(url+'?trial=agi#network-endings')
  await ordinary()
  assert.equal(await graph.locator('[data-key="A2"]').count(),1)
  assert.equal(await graph.locator('[data-key="A3"]').count(),0)
  await graph.locator('[data-key="A2"]').click()
  assert.match(await graph.locator('.netDetail').innerText(),/Software Factory/)
  await click('close')
  await toggle()
  await click('page 2');await click('combos')
  await graph.locator('[data-mode="1"]').click()
  assert.equal(await graph.locator('[data-key="X9"]').count(),1)
  await graph.locator('[data-mode="2"]').click()
  assert.equal(await graph.locator('.choice').count(),12)
  await click('close');await toggle()
  await p.goto(url+'?trial=video#network')
  await ordinary()
  assert.equal(await graph.locator('[data-key="G3"]').count(),1)
  assert.equal(await graph.locator('[data-key="X15"],[data-key="D4"]').count(),0)
  await click('close')
  await click('selectWork 13')
  const bench=p.locator('.productBench')
  assert.doesNotMatch(await bench.innerHTML(),/沉浸式影视|虚拟世界/)
  assert.match(await bench.innerText(),/先研发AI 影视制作/)
  await bench.locator('.workHold button').first().click()
  assert.match(await bench.innerText(),/AI 影视制作/)
  // A competitor can reveal the result before the player knows its ingredients.
  const market=await p.evaluate(()=>{
   g=D.fresh(5)
   g.lines[10].discovery={week:1,source:'market'}
   g.lines[10].debut={week:1,rival:2}
   g.plan.priority='X9'
   syncGuides(D.capacity.snapshot(g))
   comboPanel(2)
   return [guideEntries.find(x=>x.id==='line10').impact,stageCopy(10,0)[1],projectLinks(10,0),
    publicNews('竞争','矩阵集团推出了「火星基地」。'),routePreview(g)].join(' ')
  })
  assert.match(market,/无人工厂/)
  assert.doesNotMatch(market,/火星基地|Software Factory|人形机器人|软件工厂/)
  await ordinary()
  await p.setViewportSize({width:390,height:844})
  await graph.locator('[data-key="X1"]').click()
  assert.doesNotMatch(await graph.locator('.netDetail').innerText(),/Software Factory|人形机器人|软件工厂/)
  assert.ok(await p.evaluate(()=>dialog.scrollWidth<=dialog.clientWidth+1))
  assert.deepEqual(errors,[])
  console.log('Discovery, deep links, trial modes, mixed prerequisites, rival news and developer switch passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
