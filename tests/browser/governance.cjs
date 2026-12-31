const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const url=process.env.GAME_URL||'http://localhost:3000/'
  for(const width of [1366,390]){
   const p=await browser.newPage({viewport:{width,height:830}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await require('./continue-unlocks.js')(p)
   p.setDefaultTimeout(5500)
   const panel=p.locator('dialog[open]')
   const click=action=>p.locator('[data-do="'+action+'"]:visible').first().click()
   const check=async name=>{
    if(process.env.CAPTURE)await p.screenshot({path:'/tmp/'+name+width+'.jpg'})
    assert.ok(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')].every(el=>el.scrollWidth<=el.clientWidth+1)),name)
   }
   await p.goto(url+'?trial=directors')
   await check('directors')
   await click('right 0')
   await panel.locator('.ballot summary').click()
   assert.ok(await panel.locator('[data-do="permit 0"]').isDisabled())
   assert.match(await panel.innerText(),/要求对齐度/)
   await check('veto')
   await p.goto(url+'?trial=state-fund')
   await click('shop 0')
   await click('offers')
   await check('offers')
   await click('offer 1')
   assert.match(await panel.innerText(),/不得新增或续签/)
   await check('fund')
   await click('raise 7')
   await p.reload()
   assert.equal(await p.evaluate(()=>g.capital.pending.firm),7)
   await p.goto(url+'?trial=hire')
   await click('talkrole 4 6')
   await click('offerStock 4 1')
   await check('grant')
   await click('signDeal 4 -1 1')
   assert.ok(await p.evaluate(()=>g.capital.grants[0].total>0))
   await p.reload()
   assert.equal(await p.evaluate(()=>g.capital.grants[0].share),0)
   assert.deepEqual(errors,[])
   await p.close()
  }
  console.log('Desktop and mobile board, veto, state investment, compensation and isolated saves passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
