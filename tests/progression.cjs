const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const progress=D.tree.progress
const fresh=()=>D.fresh(42)
{
 const g=fresh(),before=JSON.stringify(g)
 assert.deepEqual(progress(g).nav,[true,true,true,false,true,false,false,false])
 assert.ok(!progress(g).publicOpinion&&!progress(g).control&&!progress(g).valuation)
 assert.ok(progress(g,true).social&&progress(g,true).reserves)
 assert.ok(D.gate(g,4))
 assert.ok(!D.assign(g,4,0)&&!D.start(g,4,2,3))
 assert.deepEqual(D.cooperation.options(g,0),[])
 assert.equal(JSON.stringify(g),before)
 for(let i=0;i<4;i++)assert.ok(D.tick(g))
 assert.ok(progress(g).culture)
 assert.deepEqual(progress(g).ideas,[false,false,true])
 assert.ok(!D.adopt(g,2)&&D.adopt(g,4))
 g.skills[0]=30
 assert.deepEqual(progress(g).ideas,[false,true,true])
 assert.ok(!D.gate(g,4)&&!progress(g).industry)
 g.skills[1]=30
 assert.ok(progress(g).near&&progress(g).ideas[0])
}
{
 const g=fresh()
 g.lines[0].lv=1
 const a=progress(g)
 assert.ok(a.industry&&a.alignment&&a.publicOpinion&&!a.politics)
 assert.ok(a.market(0)&&!a.market(1)&&!a.revenue)
 g.company.tier=1
 assert.ok(progress(g).revenue&&progress(g).politics&&!progress(g).social)
 g.company.tier=0;g.company.skyline=2
 assert.ok(progress(g).social&&!progress(g).wide)
 g.skills[1]=30
 assert.ok(progress(g).market(4))
}
{
 const g=fresh()
 g.stage=1;g.skills=[39,30,31,34,86]
 assert.ok(progress(g).agi&&!progress(g).industry&&!progress(g).reserves&&!progress(g).social)
 g.skills[0]=50
 assert.ok(progress(g).reserves&&!progress(g).wide)
 g.skills[1]=45
 assert.ok(progress(g).wide)
 g.stage=2
 assert.ok(progress(g).asi&&progress(g).control&&!progress(g).politics)
}
for(const change of [{bill:{id:0}},{laws:[0]},{verdict:{id:1}}]){
 assert.ok(progress(Object.assign(fresh(),change)).politics)
}
for(const change of [{jobCrisis:true},{reg:26},{support:34}]){
 assert.ok(progress(Object.assign(fresh(),change)).social)
}
const risk=fresh()
risk.control=94
assert.ok(progress(risk).control&&progress(risk).alignment)
console.log('Information, milestones, risk overrides and action gates passed')
