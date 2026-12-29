// Repeat the normal bot with the same seeds. Limit offer checks to every
// fourth week so this exercises auto-research and pending negotiations too.
const assert=require('node:assert/strict')
const D=require('../../site/genesis.js'),play=require('./play.cjs')
const C=D.cooperation,n=Number(process.argv[2]||100)
for(const strategy of ['independent','licensing','joint']){
 const stats={strategy,n,ends:{},buy:0,sell:0,joint:0,renew:0,weeks:0}
 function policy(g){
  if(strategy==='independent'||g.week%4!==2)return
  for(const [i,r] of g.foes.entries()){
   if(r.business.closed)continue
   if(r.deal){
    if(r.deal.until<=g.week+4&&C.renew(g,i))stats.renew++
    continue
   }
   const choices=C.options(g,i).filter(x=>!x.reason)
   const offer=strategy==='joint'?choices.find(x=>x.kind==='joint'&&g.cash>x.fee+100):
    choices.find(x=>x.kind==='sell')||choices.find(x=>x.kind==='buy'&&x.after-x.before>=8)
   if(offer&&C.sign(g,i,offer.kind,offer.id))stats[offer.kind]++
  }
 }
 function observe(g){
  stats.weeks++
  assert.ok(Number.isFinite(g.cash))
  for(const [i,r] of g.foes.entries()){
   assert.ok(Number.isFinite(r.business.cash))
   if(!r.deal)continue
   assert.ok(!r.business.closed&&r.deal.total>=0)
   if(r.deal.kind==='joint'){
    const lab=g.labs[r.deal.id]
    assert.ok(lab.run||lab.interrupted)
    assert.equal(C.joint(g,r.deal.id),i)
   }else assert.ok(r.deal.until>g.week)
  }
  for(const m of g.markets)assert.equal(D.round(m.share+D.sum(m.others)),100)
 }
 for(let seed=1;seed<=n;seed++){
  const [,end]=play(seed,policy,observe)
  stats.ends[end||'open']=(stats.ends[end||'open']||0)+1
 }
 console.log(JSON.stringify(stats))
}
