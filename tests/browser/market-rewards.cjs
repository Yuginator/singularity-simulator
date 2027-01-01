const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const url=process.env.GAME_URL||'http://localhost:3000/'
  const p=await browser.newPage({viewport:{width:1366,height:768},ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  await require('./continue-unlocks.js')(p)
  p.setDefaultTimeout(5000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const click=s=>p.locator('[data-do="'+s+'"]:visible').first().click()
  const panel=p.locator('dialog[open]')
  const tip=p.locator('#explain')
  const rewards=p.locator('.sectorReward')
  await p.goto(url+'?trial=markets#markets')
  assert.equal(await rewards.count(),7)
  await click('company')
  assert.match(await panel.innerText(),/用户数[\s\S]*年化营收[\s\S]*科技巨头[\s\S]*10%[\s\S]*\$1B[\s\S]*26 周/)
  await click('close')
  await click('sector 0')
  const counts=await p.evaluate(()=>{
   const m=g.markets[0],f=m.flow
   return [m.accounts[0],f.fresh+f.incoming,-f.outgoing,f.net]
  })
  assert.deepEqual(await panel.locator('.userFlow b [data-tip]').evaluateAll(els=>
   els.map(el=>Number(el.dataset.tip.replaceAll(',','').replace('−','-')))),counts)
  for(const width of [320,390,1366]){
   await p.setViewportSize({width,height:800})
   assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  }
  await click('close')
  for(const [i,effect] of ['+20%','+20%','+0.6','−40%','+25%','+50%','−15%'].entries()){
   await rewards.nth(i).hover()
   const text=await tip.innerText()
   assert.ok(text.includes(effect)&&text.includes('>50%'),text)
  }
  await p.evaluate(()=>{Object.assign(g.markets[0],{share:46,delta:-1.9});render()})
  const change=p.locator('[data-do="sector 0"] .shareDelta')
  assert.match(await change.innerText(),/▼\s*1.9/)
  await change.hover()
  assert.equal(await tip.innerText(),'47.9% → 46%')
  await click('sector 0')
  assert.match(await panel.innerText(),/上周新增[\s\S]*上周流失/)
  assert.doesNotMatch(await panel.innerText(),/每 100K 人/)
  await click('close')
  // A live decision can grant multiple rewards. Exactly 50% is not enough.
  await p.evaluate(()=>{
   g.markets[0].share=50
   g.markets[1].share=50
   g.lines[D.PRODUCT.TUTOR].lv=1
   g.queue=[{kind:'ask',id:5}]
   done()
  })
  await click('answer 0')
  assert.equal(await panel.locator('.rewardChange.gained').count(),2)
  await p.reload()
  assert.equal(await panel.locator('.rewardChange.gained').count(),2)
  await click('answer 0')
  assert.equal(await p.locator('.district.ruled').count(),2)
  await rewards.first().hover()
  assert.match(await tip.innerText(),/≤50%/)
  await p.evaluate(()=>{g.markets[0].share=55;g.queue=[{kind:'event',id:5}];done()})
  await click('answer 0')
  assert.match(await panel.innerText(),/55% → 50%/)
  assert.equal(await panel.locator('.rewardChange.lost').count(),1)
  await click('answer 0')
  assert.equal(await p.locator('.district.ruled').count(),1)
  // A weekly settlement can cross back below the threshold.
  await p.evaluate(()=>{g.markets[0].share=50.1;g.markets[1].share=60;render()})
  await click('week')
  assert.equal(await panel.locator('.rewardChange.lost').count(),1)
  await click('answer 0')
  for(const width of [390,320]){
   await p.setViewportSize({width,height:800})
   await rewards.first().click()
   assert.match(await tip.innerText(),/安全团队效能/)
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await p.keyboard.press('Escape')
  }
  await p.setViewportSize({width:1366,height:800})
  await p.goto(url+'?trial=future#markets')
  for(const [i,name,lines] of [[6,'娱乐',['虚拟现实','AI 影像','沉浸式影视']],[5,'政府',['军用机器人','公共安全','公共服务']],[1,'教育',['私人导师','职业教育']],[4,'科研',['科学研究','能源研究']],[0,'信息',['个人助理','情感陪伴','AI 伴侣']],[3,'工商业',['软件开发','企业智能体','机器人','无人工厂']]]){
   await click('sector '+i)
   assert.equal(await panel.locator('#heading').innerText(),name+'市场')
   assert.deepEqual(await panel.locator('.sectorAction .grow > b').allInnerTexts(),lines)
   await click('close')
  }
  assert.deepEqual(errors,[])
  console.log('Market rewards, thresholds, weekly changes, event grouping, save and mobile layout passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
