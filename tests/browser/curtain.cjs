// Take the actual final decision, reload, then inspect the two-shot epilogue.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const Trials=require('../../site/content/trials.js')
const routes=[
 ['empire','update','总统点了同意'],['hostile','treasury','今天轮到我开价'],
 ['zero','free','全场免单'],['on-hold','ticket','人类最昂贵的未接来电'],
 ['dividend','trust','史上最大的一次分红'],['white-house','strike','请总统取号']
]
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const p=await browser.newPage({reducedMotion:'reduce',ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  const errors=[],shots=new Set()
  p.on('pageerror',e=>errors.push(e.message))
  for(const [i,[slug,id,title]] of routes.entries()){
   await p.setViewportSize(i%2?{width:360,height:740}:{width:1366,height:768})
   await p.goto((process.env.GAME_URL||'http://127.0.0.1:3138/')+'?trial='+slug)
   const slot=Trials.find(slug).id
   if(!i)await p.evaluate(()=>localStorage.setItem(saveKey(0),'main-slot'))
   const index=await p.evaluate(id=>D.civilization.scene(g).options.findIndex(o=>o.id===id),id)
   assert.ok(index>=0,slug)
   await p.locator('dialog[open] [data-do="answer '+index+'"]').click()
   assert.equal(await p.locator('.film h3').innerText(),title)
   const state=await p.evaluate(()=>localStorage.getItem(key))
   assert.equal(JSON.parse(state).civil.final.choices[2].id,id)
   await p.reload()
   assert.equal(await p.locator('.film h3').innerText(),title)
   for(const page of [0,1]){
    if(page)await p.locator('[data-do="epilogue 1"]').click()
    const shot=await p.locator('.film > canvas').evaluate(el=>el.toDataURL())
    assert.ok(!shots.has(shot),slug+' shot '+page)
    shots.add(shot)
    assert.doesNotMatch(await p.locator('.film').innerText(),/undefined|NaN/)
    assert.ok(await p.evaluate(()=>dialog.scrollWidth<=dialog.clientWidth+1))
   }
   await p.locator('.filmText > details > summary').click()
   const history=await p.locator('.filmHistory').innerText()
   const expected=await p.evaluate(()=>{
    const f=g.capital.firstRound
    return f?[D.funds[f.firm][0],dollars(f.amount),D.round(f.share*100)+'%']:['没拿过一笔股权融资']
   })
   for(const term of expected)assert.ok(history.includes(term),history)
   if(!i)assert.ok(await p.evaluate(()=>{
    const old=structuredClone(g)
    delete old.capital.firstRound
    return !economyEpilogue(old).shots[0][2].includes('买下了')&&economyEpilogue(old).records[0].includes('轮融资')
   }))
   await p.locator('[data-do="epilogue 0"]').click()
   assert.equal(await p.locator('.film h3').innerText(),title)
   assert.equal(await p.evaluate(id=>localStorage.getItem(saveKey(id)),slot),state)
   assert.equal(await p.evaluate(()=>localStorage.getItem(saveKey(0))),'main-slot')
  }
  assert.deepEqual(errors,[])
  console.log('6 independent final decisions, 12 scenes, financing and replay OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
