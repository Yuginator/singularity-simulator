// Each slot starts on the third military order. Go through the real four-week
// handover and verify that the finished film and archived deal survive reload.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const Trials=require('../../site/content/trials.js')
const cases=[
 ['red-phone','deep'],['salute','machine'],['first-light','lab'],
 ['second-signature','watchdog'],['lifeline','refuge'],['last-badge','seized'],['two-keys','compact']
]
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const p=await browser.newPage({ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(12000)
  assert.deepEqual(Trials.entries.filter(t=>t.command).map(t=>t.slug),cases.map(([slug])=>slug))
  for(const [i,[slug,kind]] of cases.entries()){
   await p.setViewportSize(i%2?{width:360,height:740}:{width:1366,height:768})
   await p.goto((process.env.GAME_URL||'http://localhost:3398/')+'?trial='+slug,{timeout:40000})
   const k=await p.evaluate(kind=>D.civilization.scene(g).options.findIndex(o=>o.outcome===kind),kind)
   assert.ok(k>=0,slug)
   await p.locator('dialog[open] [data-do="answer '+k+'"]').click()
   for(let j=0;j<4;j++)await p.locator('[data-do=week]:visible').first().click()
   await p.locator('.film').waitFor()
   const before=await p.evaluate(()=>localStorage.getItem(key))
   assert.equal(JSON.parse(before).civil.final.result.kind,kind)
   for(let page=0;page<2;page++){
    if(page)await p.locator('[data-do="epilogue 1"]').click()
    assert.ok(await p.evaluate(()=>dialog.scrollWidth<=dialog.clientWidth+1))
    assert.doesNotMatch(await p.locator('.film').innerText(),/undefined|NaN/)
   }
   await p.locator('.filmText > details > summary').click()
   const story=await p.locator('.filmHistory').innerText()
   assert.match(story,/防务方针/)
   const ties=await p.locator('.filmBacking').innerText()
   assert.match(ties,/国家安全集团/)
   assert.ok(await p.locator('.filmBacking canvas').count()>0)
   assert.ok(await p.evaluate(()=>dialog.scrollWidth<=dialog.clientWidth+1))
   await p.reload()
   await p.locator('[data-do="epilogue 1"]').click()
   await p.locator('.filmText > details > summary').click()
   assert.equal(await p.locator('.filmHistory').innerText(),story)
   assert.equal(await p.locator('.filmBacking').innerText(),ties)
   assert.equal(await p.evaluate(()=>localStorage.getItem(key)),before)
   assert.equal(await p.evaluate(()=>localStorage.getItem(saveKey(0))),null)
   assert.deepEqual(errors,[])
  }
  console.log('Seven command slots, handovers, animation, mobile layout and saved records passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
