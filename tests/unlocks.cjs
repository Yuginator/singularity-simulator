const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const U=require('../site/core/unlocks.js')
const fresh=()=>{
 const g=D.fresh(7)
 U.track(g,U.entries(D,g))
 assert.deepEqual(g.guidance.pending,[])
 return g
}
const scan=g=>{
 const items=U.entries(D,g,D.capacity.snapshot(g))
 for(const row of items)for(const field of ['reason','impact','title','place','action']){
  assert.ok(row[field]&&!/undefined|NaN/.test(row[field]),row.id+' '+field)
 }
 assert.equal(new Set(items.map(i=>i.id)).size,items.length)
 U.track(g,items)
 return Object.fromEntries(items.map(i=>[i.id,i]))
}
{
 const g=fresh()
 g.skills[0]=30;g.skills[4]--
 g.bulletins=[{week:g.week-1,i:0,before:18,after:30}]
 assert.match(scan(g).alignment.reason,/推理.*18.*30/)
 assert.deepEqual(g.guidance.pending,['alignment'])
 g.guidance.pending=[]
 g.skills[0]+=12
 scan(g)
 assert.deepEqual(g.guidance.pending,[])
}
{
 const g=fresh()
 g.week=9;g.lines[0].lv=1
 const rows=scan(g)
 assert.equal(rows.alignment.reason,rows.industry.reason)
 assert.match(rows.industry.reason,/聊天机器人.*上线/)
 assert.ok(rows.support.intel)
 g.lines[1].discovery={week:9,source:'market'}
 g.lines[1].debut={week:9,rival:0}
 assert.ok(scan(g).line1.reason.includes(g.foes[0].profile.brand[0]))
 assert.match(scan(g).line1.impact,/还差推理 2 点、执行 2 点/)
 g.markets[0].shareHistory=Array.from({length:4},(_,i)=>[i,1])
 assert.ok(scan(g).trends)
}
{
 const g=fresh()
 g.company.tier=2
 scan(g)
 assert.ok(g.guidance.pending.includes('social')&&g.guidance.pending.includes('lobby'))
 g.guidance.pending=[]
 g.company.tier=0;scan(g)
 g.company.tier=2;scan(g)
 assert.deepEqual(g.guidance.pending,[])
}
for(const [state,why] of [[{reg:29},/监管.*29/],[{support:24},/支持率.*24/],[{jobCrisis:true},/失业率/]]){
 const g=Object.assign(fresh(),state)
 assert.match(scan(g).social.reason,why)
}
{
 const g=fresh()
 Object.assign(g,{stage:3,week:400,skills:[90,90,90,90,80]})
 g.lines.forEach((t,id)=>t.lv=D.limit(id))
 const rows=scan(g)
 for(const id of ['agi','finance','reserves','cashflow','forecast','wide','delegate','brigades','line14',...Object.keys(D.combos)])assert.ok(rows[id],id)
 delete g.guidance
 scan(g)
 assert.deepEqual(g.guidance.pending,[])
}
console.log('Unlock causes, first-use tracking and trial baselines passed')
