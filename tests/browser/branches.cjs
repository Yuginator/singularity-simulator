const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const url=(process.env.GAME_URL||'http://localhost:3131/')+'?trial=branches'
  const p=await b.newPage({viewport:{width:1440,height:900},ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  p.setDefaultTimeout(6000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const click=a=>p.locator('[data-do="'+a+'"]:visible').first().click()
  await p.goto(url)
  const bench=p.locator('.productBench')
  assert.match(await bench.innerText(),/应急热线/)
  await click('combos')
  const net=p.locator('.netStage')
  for(const key of ['T1','P1','R1','N1'])assert.equal(await net.locator('[data-key="'+key+'"]').count(),1)
  assert.equal(await net.locator('[data-key="P4"],[data-key="drill"],.choice').count(),0)
  await click('close')
  for(const job of [30,31,32,33]){
   await click('selectWork '+job)
   await bench.locator('.workActions [data-do="project '+job+'"]').click()
   await click('start')
  }
  await p.reload()
  assert.ok(await p.evaluate(()=>g.lines.slice(25).every(t=>t.run)))
  assert.equal(await p.evaluate(()=>localStorage.getItem(saveKey(0))),null)
  await p.evaluate(()=>localStorage.setItem('singularity.developer','1'))
  await p.goto(url+'#network-endings')
  await p.reload()
  assert.equal(await net.locator('[data-key]').count(),85)
  for(const [key,need] of [['P4','X2'],['N3','B2'],['T3','A3'],['R4','H1'],['drill','D2']]){
   await net.locator('[data-key="'+key+'"]').click()
   assert.equal(await net.locator('[data-key="'+need+'"]:not(.dim)').count(),1)
  }
  assert.deepEqual(errors,[])
  console.log('Four launches, save isolation, discovery and full network passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
