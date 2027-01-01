// Render every outcome independently from the decision-path tests. The page
// must be pure even when revisited, with unique art for every shot.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const p=await browser.newPage({reducedMotion:'reduce',ignoreHTTPSErrors:process.env.IGNORE_HTTPS==='1'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto((process.env.GAME_URL||'http://127.0.0.1:3138/')+'?trial=legion')
  for(const viewport of [{width:1366,height:768},{width:360,height:740}]){
   await p.setViewportSize(viewport)
   const rows=await p.evaluate(()=>{
    const results=[],art=new Set()
    const base=structuredClone(g)
    const defense=['watchdog','compact','machine','pax','seized','deep','lab','refuge','maintenance']
    const variants={treasury:'takeover',buyout:'takeover',jobs:'treaty',trust:'joint',reserve:'treaty',bonds:'nationalized',rescue:'defeat'}
    for(const outcome of [...defense,...Object.keys(variants),'empire','abundance','sovereign','joint','treaty','commons','nationalized','collapse','independent','defeat','lost','broke','update','amend','protocol','ticket','credit']){
     g=structuredClone(base)
     const f=g.civil.final
     const kind=['empire','abundance'].includes(outcome)?'takeover':variants[outcome]||outcome
     g.end=['takeover','sovereign'].includes(kind)?'won':kind
     g.ending=Number(outcome==='abundance')
     g.queue=[]
     if(defense.includes(kind)){
      f.route='defense'
      f.choices.push({id:'watch',title:'最终命令'})
      f.result={kind}
      g.end=['machine','watchdog','deep','lab','refuge'].includes(kind)?'won':kind
     }else if(!['lost','broke'].includes(kind)){
      if(['independent','defeat'].includes(kind))f.firm=3
      if(outcome==='bonds')f.crisis={scene:'bonds'}
      f.choices.push({id:outcome==='bonds'?'sell':variants[outcome]?outcome:kind,title:'决定'})
      f.result={kind}
      if(kind==='sovereign')f.deployed=3
     }
     const before=JSON.stringify(g)
     for(const page of [0,1]){
      civilEnding(page)
      const frame=document.querySelector('.film')
      if(!page&&frame.querySelector('.filmResult p').innerText.length<15)throw Error(outcome+' missing settlement')
      const shot=frame.querySelector('canvas').toDataURL()
      if(art.has(shot)||/undefined|NaN/.test(frame.innerText))throw Error(outcome+' shot '+page)
      if(dialog.scrollWidth>dialog.clientWidth+1)throw Error(outcome+' overflow')
      art.add(shot)
      results.push(frame.querySelector('h3').innerText)
     }
     if(JSON.stringify(g)!==before)throw Error('Replay mutated '+outcome)
    }
    g=base
    return results
   })
   assert.equal(new Set(rows).size,66)
  }
  assert.deepEqual(errors,[])
  console.log('66 distinct epilogue scenes at desktop and phone widths, no game state changes')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
