const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const {opening}=require('../site/checkpoints.js')
const {TUTOR,MEDICINE,CHAT,CODE,ROBOTICS,GOVERNMENT,SCIENCE,COMPANION}=D.PRODUCT
const sample=(...ids)=>{
 const g=opening(D,26)
 for(const id of ids)assert.ok(D.pricing.change(g,id,0))
 return g
}
const social=g=>D.economic(g).social
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b)
{
 const base=sample(),low=sample(),free=sample(TUTOR)
 assert.ok(D.pricing.change(low,TUTOR,2))
 const [a,b,c]=[base,low,free].map(g=>D.economic(g))
 assert.equal(a.social.living,40)
 assert.ok(a.social.living<b.social.living&&b.social.living<c.social.living)
 assert.equal(c.social.power,a.social.power)
 assert.ok(a.net>b.net&&b.net>c.net)
 assert.ok(a.power<b.power&&b.power<c.power)
 assert.ok(c.social.backlash<b.social.backlash&&b.social.backlash<a.social.backlash)
 assert.ok(c.social.retraining>b.social.retraining&&b.social.retraining>a.social.retraining)
 assert.ok(!D.pricing.change(free,TUTOR,3))
 const before=JSON.stringify(free)
 const {lines,overhead}=D.operations(free)
 assert.equal(lines[D.productJob(TUTOR)].income,0)
 assert.ok(lines[D.productJob(TUTOR)].net<0)
 close(D.sum(lines.map(l=>l.cost))+overhead,c.expense)
 assert.equal(JSON.stringify(free),before)
 const saved=D.restore(JSON.parse(before))
 assert.deepEqual(social(saved),c.social)
 for(const g of [base,free,saved])assert.ok(D.tick(g))
 assert.equal(free.unemployment,saved.unemployment)
 assert.ok(D.pupils(free)>D.pupils(base)&&free.unemployment<base.unemployment&&free.support>base.support)
 const advanced=social(free).retraining
 free.lines[TUTOR].lv=1
 assert.ok(social(free).retraining<advanced)
}
{
 const g=sample(TUTOR,MEDICINE),f=D.economic(g)
 assert.ok(f.load.short&&f.load.service<1)
 assert.ok(f.social.medicalFloor>social(sample()).medicalFloor)
 const patients=D.patients(g)
 g.skills[3]=95
 const efficient=D.economic(g)
 assert.equal(efficient.load.short,0)
 assert.ok(efficient.net>f.net&&efficient.social.living>f.social.living&&D.patients(g)>patients)
 g.cards=0
 const dark=social(g)
 assert.equal(dark.living,dark.power)
 assert.equal(D.patients(g),0)
 assert.equal(dark.medicalFloor,0)
}
{
 // No new income from in-kind benefits, even at saturation.
 const g=sample(TUTOR,MEDICINE,ROBOTICS,CODE,GOVERNMENT,CHAT,COMPANION)
 g.unemployment=65;g.cards=3000
 g.ethos={version:3,active:[8],spent:3}
 g.foes.forEach(r=>r.portfolio=[])
 g.lines.forEach((t,i)=>{t.lv=D.limit(i);t.price=0})
 g.markets.forEach(m=>{m.share=m.use=100;m.others.fill(0)})
 const s=social(g)
 assert.ok(s.phase&&s.power<15&&s.living===100)
 close(D.sum(s.relief),s.living-s.power)
 assert.equal(s.backlash,0)
 close(D.sum(s.coverage.filter((_,i)=>D.products[i][1]===0)),1)
 g.unemployment=20
 assert.ok(social(g).retraining>s.retraining)
}
{
 const g=sample(TUTOR)
 const a=social(g)
 g.ethos={active:[1,8]}
 const b=social(g)
 close(b.relief[TUTOR],a.relief[TUTOR]*1.5)
 close(b.own,a.own)
 close(b.power,a.power)
}
{
 // A rival can provide services even if our own company sells none.
 const g=D.fresh(20)
 g.unemployment=30
 const m=g.markets[D.MARKET.EDUCATION]
 m.use=80;m.others.fill(0);m.others[0]=100
 g.foes[0].portfolio=[{id:TUTOR,lv:2,price:0}]
 const s=social(g)
 assert.equal(s.coverage[TUTOR],0)
 assert.ok(s.living>s.power&&s.retraining>0)
}
{
 for(const id of [CODE,ROBOTICS]){
  const g=sample()
  g.lines[id===CODE?ROBOTICS:CODE].lv=0
  const a=social(g)
  assert.ok(D.pricing.change(g,id,0))
  assert.ok(social(g).own>a.own&&social(g).living>a.living)
 }
 const a=sample(),b=sample(GOVERNMENT),c=sample(COMPANION),d=sample(SCIENCE)
 for(const g of [a,b,c,d]){g.lines[D.PRODUCT.HIVE].lv=1;assert.ok(D.tick(g))}
 assert.ok(b.reg<a.reg)
 assert.ok(D.faithful(c)>D.faithful(a))
 assert.ok(d.openResearch>0&&D.speed(d,0,1)>D.speed(a,0,1))
 assert.equal(D.restore(JSON.parse(JSON.stringify(d))).openResearch,d.openResearch)
}
console.log('Pricing, service, living standards, rivals and the eight product effects passed')
