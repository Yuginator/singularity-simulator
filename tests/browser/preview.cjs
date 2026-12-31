const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const p=await browser.newPage()
  await p.goto((process.env.GAME_URL||'http://localhost:3000/')+'?trial=future')
  await p.evaluate(()=>{
   Object.assign(g,{cards:120,cloud:0,hearing:{due:g.week,result:2}})
   g.lines[D.PRODUCT.TUTOR].price=0
   g.labs[0].c=g.labs[1].c=50
   pricePanel(D.PRODUCT.TUTOR)
  })
  const before=await p.evaluate(()=>JSON.stringify(g))
  const click=act=>p.locator('[data-do="'+act+'"]:visible').first().click()
  for(const price of [3,4,3]){
   await click('previewPrice 2 '+price)
   assert.ok(await p.evaluate(data=>JSON.stringify(g)===data,before),'quote mutated live company')
  }
  await p.locator('#close').click()
  await click('page 1')
  await p.reload()
  const state=()=>p.evaluate(()=>[g.lines[2].price,g.labs.filter(t=>t.run).length,g.labs.filter(t=>t.interrupted).length])
  assert.deepEqual(await state(),[0,2,0])
  await p.evaluate(()=>pricePanel(2))
  await click('previewPrice 2 3')
  await click('setPrice 2 3')
  assert.deepEqual(await state(),[3,1,1])
 }finally{await browser.close()}
})()
