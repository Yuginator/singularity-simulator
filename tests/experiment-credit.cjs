const assert=require('node:assert/strict')
const D=require('../site/genesis')
const {staffing}=require('./sim/research-leads.cjs')
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' should equal '+b)
function start(){
 const g=D.fresh(1),k=g.pool.find(k=>g.candidates[k][5]===0)
 assert.ok(D.assign(g,0,k)&&D.start(g,1,3,5))
 return [g,k]
}
{
 // Same experiment, resources and random stream. Only the final fraction
 // can benefit from moving the scientist in for the last tick.
 const [g,k]=start()
 g.labs[1].p=.999
 const late=structuredClone(g)
 assert.ok(D.move(late,1,k))
 assert.equal(D.odds(late,1),D.odds(g,1))
 D.tick(g);D.tick(late)
 assert.equal(late.skills[1],g.skills[1])
 assert.equal(late.labs[1].lv,1)
 assert.equal(late.labs[1].mix,undefined)
}
{
 const [g,k]=start()
 assert.ok(D.move(g,1,k))
 const lead=D.role(g,1)[2],skill=D.labSkill(g,1)
 D.tick(g)
 const t=g.labs[1],first=t.p
 assert.equal(t.mix.gifted,1)
 assert.ok(D.move(g,0,k))
 const before=structuredClone(g)
 assert.equal(D.odds(g,1),D.model.chance(g.skills,1,first*lead))
 assert.deepEqual(g,before)
 D.tick(g)
 close(t.mix.gifted,first/t.p)
 close(t.mix.skill,skill*first/t.p)
 close(t.mix.odds,lead*first/t.p)
 assert.ok(D.pauseLab(g,1))
 const copy=D.restore(JSON.parse(JSON.stringify(g)))
 assert.deepEqual(copy.labs[1].mix,t.mix)
 assert.ok(D.start(copy,1,3,5))
 assert.equal(D.odds(copy,1),D.odds(g,1))
 assert.ok(D.move(copy,1,k))
 assert.equal(D.odds(copy,1),D.model.chance(g.skills,1,(first+1-t.p)*lead))
 // Partial coverage interpolates the breakthrough bonus, never a boolean switch.
 assert.equal(D.model.result(()=>.06,0,.5),10)
 assert.equal(D.model.result(()=>.06,0,1),15)
}
for(const policy of ['fixed','rotate','strategic','team']){
 const [g,k]=start(),a=staffing(policy)
 a.manage(g)
 g.skills[0]=90;g.skills[1]=75;g.skills[2]=66
 g.week=8
 a.manage(g);a.manage(g)
 assert.equal(D.post(g,k),{fixed:0,rotate:1,strategic:2,team:0}[policy])
 assert.equal(a.stats.handovers,Number(['rotate','strategic'].includes(policy)))
 if(policy==='team'){
  assert.equal(new Set(g.labs.slice(0,4).map(t=>t.lead)).size,4)
  assert.equal(a.stats.hires,3)
 }
}
