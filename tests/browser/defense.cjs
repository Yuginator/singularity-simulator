const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 const errors=[]
 try{
  for(const [slug,width,ids,result] of [
   ['defense',390],['guardian',1366,['submit','safety','watch'],'watchdog'],
   ['pentagon',390,['refuse','security','pact'],'deep'],
   ['sovereignty',1366,['isolate','command'],'machine'],
   ['dossier',390,['evidence','watch'],'watchdog'],
   ['ultimatum',390,['alone','resist'],'seized']
  ]){
   const p=await browser.newPage({viewport:{width,height:820},ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
   p.setDefaultTimeout(6000)
   p.on('pageerror',e=>errors.push(e.message))
   const click=a=>p.locator('dialog[open] [data-do="'+a+'"]').first().click()
   const check=async()=>{
    assert.deepEqual(errors,[])
    assert.ok(await p.evaluate(()=>[...document.querySelectorAll('dialog[open],.civOption,.film')].every(el=>el.scrollWidth<=el.clientWidth+2)),slug+' overflow')
   }
   await p.goto((process.env.GAME_URL||'http://localhost:3000/')+'?trial='+slug)
   await check()
   if(slug==='defense'){
    assert.match(await p.locator('.racePanel').innerText(),/每周进度来源[\s\S]*军用机器人覆盖率/)
    await click('defenseBid')
    await click('answer 1')
    await p.reload()
    assert.equal(await p.evaluate(()=>g.factions.contract.mode),'patrol')
    await p.close()
    continue
   }
   if(slug==='guardian'){
    await click('defenseConfirm')
    await click('startDefense')
   }
   for(const id of ids){
    await check()
    const i=await p.evaluate(id=>D.civilization.scene(g).options.findIndex(o=>o.id===id),id)
    assert.ok(i>=0,slug+' '+id)
    await click('answer '+i)
    if(slug==='pentagon'){
     // Exercise all 12 turns through the mobile UI, including market changes.
     for(let n=0;n<4;n++){
      await p.locator('[data-do=week]:visible').first().click()
      if(id==='refuse'&&n===1)for(let j=0;j<3;j++)await click('answer 0')
     }
     continue
    }
    await p.evaluate(()=>{
     dialog.close()
     for(let j=0;j<25&&!g.end;j++){
      if(g.queue[0]?.kind==='civil')break
      if(g.queue.length){
       if(![0,1,2,3].some(k=>D.choose(g,k)))throw Error('blocked')
      }else D.tick(g)
     }
     done()
    })
   }
   await check()
   assert.equal(await p.evaluate(()=>g.civil.final.result.kind),result)
   await click('epilogue 1')
   await check()
   await click('epilogue 0')
   await p.reload()
   await click('epilogue 1')
   await check()
   if(slug==='guardian'){
    await click('reset')
    await click('new')
    await p.locator('dialog[open] [data-do=defenseConfirm]').waitFor()
   }
   await p.close()
  }
  assert.deepEqual(errors,[])
  console.log('Defense trials, saved orders, mobile and desktop passed')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
