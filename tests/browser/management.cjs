const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const p=await b.newPage({viewport:{width:1366,height:768},ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(5000)
  const url=process.env.GAME_URL||'http://localhost:3000/'
  const click=act=>p.locator('[data-do="'+act+'"]:visible').first().click()
  const modal=p.locator('dialog[open]')
  await p.goto(url+'?trial=leads')
  const bench=p.locator('.productBench')
  await bench.locator('[data-do="careerNote 1"]').click()
  await click('pledge 1')
  await p.reload()
  assert.match(await bench.innerText(),/带完本轮/)
  await click('lead 5')
  assert.match(await modal.innerText(),/违反带队承诺/)
  await click('close')
  await click('page 1')
  await click('selectWork 1')
  await click('project 1')
  for(const n of [2,1,0,2]){
   await click('preset '+n)
   const chosen=await p.evaluate(()=>[draft.h,draft.c])
   const expected=await p.evaluate(n=>{
    const {h,c,maxH,maxC}=D.requirements(g,1)
    return n===2?[maxH,maxC]:n===1?[Math.round((h+maxH)/2),Math.round((c+maxC)/2)]:[h,c]
   },n)
   assert.deepEqual(chosen,expected)
   assert.equal(await modal.locator('[data-do="start"]').isEnabled(),true)
  }
  await click('start')
  assert.ok(await p.evaluate(()=>g.labs[1].run))
  const numbers=await p.locator('#stock .amount b').allTextContents()
  assert.deepEqual(numbers.slice(-2).map(Number),await p.evaluate(()=>[D.allocation(g).people,D.allocation(g).cards]))
  await p.goto(url+'?trial=ideas')
  for(const n of [16,20]){
   await click('debate '+n)
   await click('idea '+n)
   assert.ok(await modal.locator('[data-do="adopt '+n+'"]').isEnabled())
   await click('close')
  }
  assert.deepEqual(errors,[])
  console.log('Management trial, agreement, available resources, presets and stances passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
