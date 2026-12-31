const assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:844},ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
   const errors=[]
   p.on('pageerror',err=>errors.push(err.message))
   p.setDefaultTimeout(5200)
   await require('./continue-unlocks.js')(p)
   await p.goto((process.env.GAME_URL||'http://localhost:3000/')+'?trial=plots')
   // Retain three research leads between experiments. Start only efficiency.
   const assigned=await p.evaluate(()=>{
    g=D.fresh(22)
    Object.assign(g,{cash:2000,cards:40,people:18,skills:[29,24,29,18,80]})
    D.discover(g,true)
    const ok=[1,0,2].map(i=>D.assign(g,i,g.pool[0]))
    ok.push(D.start(g,3,2,3))
    render()
    return ok
   })
   assert.ok(assigned.every(Boolean))
   const dialog=p.locator('dialog[open]')
   const sign=p.locator('.labPin')
   assert.match(await sign.innerText(),/在研 1.*待开工 3/s)
   assert.equal(await p.locator('.plotHit:not(.vacant)').count(),1)
   await sign.click()
   assert.equal(await dialog.locator('.deskPick.working').count(),1)
   assert.equal(await dialog.locator('.deskPick').filter({hasText:'待开工'}).count(),3)
   await p.keyboard.press('Escape')
   await p.locator('.productPin').click()
   await dialog.locator('[data-do="project 6"]').click()
   await dialog.locator('[data-do="lead 6"]').click()
   assert.equal(await dialog.locator('.candidate').filter({hasText:'待开工'}).count(),3)
   await p.evaluate(()=>{dialog.close();D.start(g,1,3,5);render()})
   assert.match(await sign.innerText(),/在研 2.*待开工 2/s)
   await p.locator('.plotHit[data-do="project 1"]').click()
   assert.match(await dialog.innerText(),/感知研究/)
   await p.evaluate(()=>{dialog.close();pickLead(6)})
   assert.match(await dialog.innerText(),/感知研究 · 在研/)
   await p.evaluate(()=>{
    dialog.close()
    Object.assign(g.labs[1],{run:false,wait:true,interrupted:true,p:.45,humans:null})
    render()
   })
   assert.match(await sign.innerText(),/在研 1.*等待 1.*待开工 2/s)
   assert.match(await p.locator('.plotHit[data-do="project 1"]').getAttribute('aria-label'),/45%/)
   await p.evaluate(()=>pickLead(6))
   assert.match(await dialog.innerText(),/感知研究 · 已暂停/)
   // Exercise every hit target in a crowded product wing.
   const count=await p.evaluate(()=>{
    dialog.close()
    Object.assign(g,{people:1000,cards:10000,stage:3})
    g.skills.fill(96)
    g.lines.forEach(t=>Object.assign(t,{discovery:{week:1},run:true,p:.65}))
    folds.set('industry',false)
    document.querySelector('.industry')?.remove()
    render()
    return g.lines.length
   })
   const tiles=p.locator('.plotHit.packed')
   await tiles.first().click({trial:true})
   assert.equal(await tiles.count(),count)
   const hidden=await tiles.evaluateAll(els=>els.filter(el=>{
    const r=el.getBoundingClientRect()
    const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
    if(hit!==el)el.dataset.overlap=hit?.outerHTML.slice(0,90)
    return hit!==el
   }).map(el=>[innerWidth,el.dataset.do,el.dataset.overlap]))
   assert.deepEqual(hidden,[])
   await tiles.last().click()
   assert.equal(await dialog.getAttribute('data-project'),String(await p.evaluate(()=>D.productJob(g.lines.length-1))))
   assert.deepEqual(errors,[])
   await p.close()
  }
  console.log('Assigned, running and interrupted projects and full office hit targets passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
