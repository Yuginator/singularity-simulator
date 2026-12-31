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
  p.setDefaultTimeout(5000)
  const panel=p.locator('dialog[open]')
  const click=action=>p.locator('[data-do="'+action+'"]:visible').first().click()
  const fit=async()=>assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth))
  async function sign(index,locked=false){
   assert.equal(await panel.locator('.proposalHead').count(),3)
   await fit()
   const expected=await p.evaluate(i=>{
    const o=D.offers(g)[i]
    return {firm:o.firm,cash:D.round(g.cash+o.amount),share:D.ownership(g)*(1-o.share),director:o.person[0],round:g.capital.round+1}
   },index)
   await click('offer '+index)
   assert.ok((await panel.innerText()).includes(expected.director))
   await fit()
   await click(locked?'answer '+index:'raise '+expected.firm)
   if(!locked){
    expected.cash=await p.evaluate(()=>{
     const {due,amount}=g.capital.pending
     while(g.week<due){
      const cash=g.cash,net=D.economic(g).net
      while(g.queue.length)D.choose(g,0)
      if(!D.tick(g))throw Error('settlement failed')
      if(g.week===due){
       save();render()
       return D.round(cash+net+amount)
      }
     }
    })
   }
   const actual=await p.evaluate(()=>{
    const {firm,k}=g.capital.stakes.at(-1)
    return {firm,cash:g.cash,share:D.ownership(g),director:g.team.includes(k)&&g.candidates[k][0],round:g.capital.round}
   })
   assert.ok(Math.abs(expected.share-actual.share)<1e-9)
   assert.deepEqual({...actual,share:expected.share},expected)
  }
  await p.goto(url)
  await click('offers')
  await sign(1,true)
  await p.reload()
  assert.equal(await p.evaluate(()=>g.capital.stakes.length),1)
  // Use an isolated browser profile throughout, including a self-funded start.
  await p.evaluate(()=>localStorage.clear())
  await p.reload()
  await click('answer 3')
  await click('shop 0')
  assert.match(await panel.innerText(),/28 周/)
  assert.equal(await panel.locator('.costTrack').count(),3)
  assert.equal(await panel.locator('.fundStats').count(),0)
  await fit()
  await click('offers')
  await click('offer 0')
  await click('back')
  await click('back')
  assert.equal(await p.evaluate(()=>g.capital.round),0)
  await click('offers')
  await sign(0)
  for(const width of [390,320]){
   await p.setViewportSize({width,height:800})
   await click('shop 0')
   await panel.locator('.fundStats summary').click()
   await fit()
   await click('offers')
   await sign(2)
  }
  await p.reload()
  await click('shop 0')
  assert.ok(await panel.locator('[data-do="offers"]').isDisabled())
  await panel.locator('.stakes>summary').click()
  assert.equal(await panel.locator('.stake').count(),3)
  await panel.locator('.stake').first().click()
  assert.ok(await panel.locator('[data-do^="redeem "]').isDisabled())
  await click('close')
  await p.evaluate(()=>{g.week+=13;g.cash=2000;render()})
  await click('shop 0')
  await panel.locator('.stakes>summary').click()
  await panel.locator('.stake').first().click()
  await panel.locator('[data-do^="redeem "]').click()
  await click('shop 0')
  assert.ok(await panel.locator('[data-do="offers"]').isEnabled())
  await click('close')
  await p.evaluate(()=>{g=D.fresh(32);g.cash=-10;D.checkEnd(g);render();pending()})
  assert.match(await panel.innerText(),/紧急融资/)
  await sign(0,true)
  assert.ok(await p.evaluate(()=>g.cash>=0&&!g.queue.length&&!g.end))
  assert.deepEqual(errors,[])
  console.log('Angel, regular and emergency investment, dilution, seats, reload, buyback and small screens passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
