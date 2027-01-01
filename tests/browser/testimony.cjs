const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM})
 const issues=[]
 try{
  const url=process.env.GAME_URL||'http://127.0.0.1:3196/'
  // Check the pause, partial answer, complete answer and reactions separately.
  const chat=await b.newPage({ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1',reducedMotion:'no-preference'})
  chat.on('pageerror',e=>issues.push(e.message))
  await chat.clock.install({time:new Date('2026-01-01T00:00:00Z')})
  await chat.clock.pauseAt(new Date('2026-01-01T00:00:01Z'))
  await chat.goto(url+'?trial=defense-caring')
  const box=chat.locator('.witnessBox'),line=box.locator('.spoken')
  const reply=await chat.evaluate(()=>g.civil.final.testimony.rounds[0].text)
  await chat.clock.runFor(500)
  assert.ok(await box.locator('.thinking').isVisible())
  assert.ok(!(await box.innerText()).includes(reply))
  await chat.clock.runFor(800)
  const partial=await line.innerText()
  assert.ok(partial.length>0&&partial.length<reply.length&&reply.startsWith(partial))
  assert.equal(await box.locator('.witnessDeltas').innerText(),'')
  for(let i=0;i<50&&await line.innerText()!==reply;i++)await chat.clock.runFor(100)
  assert.equal(await line.innerText(),reply)
  assert.equal(await box.locator('.witnessDeltas').innerText(),'')
  assert.equal(await box.locator('[data-do]').count(),0)
  await chat.clock.runFor(650)
  assert.match(await box.innerText(),/公众支持/)
  await box.locator('button').evaluate(b=>b.click())
  assert.equal(await line.innerText(),'')
  await box.getByText('显示全文').evaluate(b=>b.click())
  assert.equal(await line.innerText(),await chat.evaluate(()=>g.civil.final.testimony.rounds[1].text))
  await chat.clock.runFor(5000)
  assert.equal(await chat.evaluate(()=>g.civil.final.testimony.page),1)
  await chat.close()
  for(const [slug,second,third,result] of [
   ['defense-curious','inspect','compact','compact'],['defense-caring','alone','proposal','refuge'],
   ['defense-expansion','security','proposal','pax'],['economy-curious','refuse','publish','commons'],
   ['economy-caring','refuse','safeguard','joint'],['economy-expansion','refuse','hold','collapse']
  ]){
   const p=await b.newPage({ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1',reducedMotion:'reduce',viewport:{width:360,height:740}})
   p.on('pageerror',e=>issues.push(e.message))
   const click=a=>p.locator('dialog[open] [data-do="'+a+'"]').first().click()
   async function fits(){
    assert.deepEqual(issues,[])
    assert.ok(await p.evaluate(()=>dialog.open&&dialog.scrollWidth<=dialog.clientWidth+1&&!/undefined|NaN/.test(dialog.innerText)),slug)
   }
   await p.goto(url+'?trial='+slug)
   const ready=()=>p.locator('.witnessBox [data-do="answer 0"]').waitFor()
   for(let i=0;i<3;i++){
    await ready()
    if(i===1){
     const text=await p.locator('.witnessBox').innerText()
     await p.reload()
     await ready()
     assert.equal(await p.locator('.witnessBox').innerText(),text)
     await p.setViewportSize({width:1366,height:830})
    }
    await fits()
    assert.equal(await p.locator('.witnessBox button').count(),1)
    assert.match(await p.locator('.witnessBox').innerText(),new RegExp('第 '+(i+1)+' / 3 问'))
    assert.ok(await p.locator('.witnessDeltas canvas').count()>=2)
    await click('answer 0')
   }
   await p.setViewportSize({width:360,height:740})
   async function advance(){
    await p.evaluate(()=>{
     dialog.close()
     for(let step=0;step<40&&!g.end;step++){
      const q=g.queue[0]
      if(q?.kind==='civil')break
      if(q){if(!D.choose(g,0))throw Error('unexpected '+q.kind)}
      else D.tick(g)
     }
     done()
    })
   }
   for(const id of [second,third]){
    await advance()
    await p.locator('.transcript summary').first().click()
    assert.equal(await p.locator('.transcript section').count(),3)
    await fits()
    const k=await p.evaluate(id=>D.civilization.scene(g).options.findIndex(o=>o.id===id),id)
    assert.ok(k>=0)
    await click('answer '+k)
   }
   if(slug.startsWith('defense'))await advance()
   await fits()
   assert.equal(await p.evaluate(()=>g.civil.final.result.kind),result)
   assert.ok((await p.locator('.filmResult').innerText()).length>25)
   await click('epilogue 1')
   await fits()
   await p.reload()
   assert.equal(await p.locator('.filmResult').count(),1)
   await p.close()
  }
  assert.deepEqual(issues,[])
  console.log('All six independent hearings, mid-session reloads, transcripts and final orders passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
