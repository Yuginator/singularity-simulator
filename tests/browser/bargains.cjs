const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 const issues=[]
 try{
  const p=await browser.newPage({reducedMotion:'reduce',ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  p.on('pageerror',err=>issues.push(err.message))
  p.setDefaultTimeout(6000)
  const url=process.env.GAME_URL||'http://127.0.0.1:3298/'
  const choose=async id=>{
   const k=await p.evaluate(id=>D.civilization.scene(g).options.findIndex(o=>o.id===id),id)
   assert.ok(k>=0,id)
   await p.locator('dialog[open] [data-do="answer '+k+'"]').click()
  }
  const advance=()=>p.evaluate(()=>{
   dialog.close()
   for(let t=0;t<50&&!g.end&&g.queue[0]?.kind!=='civil';t++){
    if(!g.queue.length)D.tick(g)
    else if(!D.choose(g,0))throw Error('unresolved event')
   }
   done()
  })
  const fits=async()=>assert.ok(await p.evaluate(()=>[...document.querySelectorAll('dialog[open],.civOption,.film')].every(el=>el.scrollWidth<=el.clientWidth+2)))
  for(const [slug,second,third,result,width] of [
   ['factory-trust','ally-labour','trust','joint',360],
   ['supply-deal','pledge','price','treaty',1366],
   ['backup-fleet','pledge','buyout','takeover',390],
   ['priority-call','security','pact','deep',1366],
   ['old-orders','evidence','watch','watchdog',360],
   ['recall','recall','relief','refuge',320],
   ['off-grid','isolate','command','machine',390]
  ]){
   await p.setViewportSize({width,height:800})
   await p.goto(url+'?trial='+slug)
   const choices=await p.locator('.civOption').count()
   assert.ok(choices>=2&&choices<=3,slug)
   await fits()
   await choose(second)
   await p.reload()
   assert.equal(await p.evaluate(()=>g.civil.final.choices[1].id),second)
   await advance()
   assert.ok(await p.locator('.civDeal').isVisible())
   await fits()
   await choose(third)
   if(!await p.evaluate(()=>g.end))await advance()
   assert.equal(await p.evaluate(()=>g.civil.final.result.kind),result,slug)
   await fits()
   assert.ok((await p.locator('.filmResult').innerText()).length>20)
   if(third==='trust')assert.match(await p.locator('.filmResult').innerText(),/公共信托/)
   await p.locator('[data-do="epilogue 1"]').click()
   await fits()
   assert.equal(await p.evaluate(()=>localStorage.getItem(saveKey(0))),null)
  }
  assert.deepEqual(issues,[])
  console.log('Seven isolated second-act trials, reloads, orders, films and mobile layouts passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
