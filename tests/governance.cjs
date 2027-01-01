const assert=require('node:assert/strict')
const D=require('../site/genesis.js'),I=D.interviews
const {opening}=require('../site/checkpoints.js')
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-9,x+' != '+y)
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function tick(g){
 while(g.queue.length)assert.ok([0,1,2,3].some(i=>D.choose(g,i)))
 assert.ok(D.tick(g))
 close(D.ownership(g)+D.sum([...g.capital.stakes,...D.gov.grants(g)].map(s=>s.share)),1)
 assert.ok(D.ownership(g)>=D.gov.reservedEquity(g))
}
function hire(g,k,idx){
 assert.ok(I.begin(g,k))
 if(I.current(g,k).step==='role')assert.ok(I.answer(g,k,'role',-1))
 const packs=I.packages(g,k)
 assert.ok(packs.length>=2)
 assert.ok(packs[1].pay<packs[0].pay&&packs[1].share>0)
 assert.ok(!I.sign(g,k,-1,-1))
 assert.ok(I.sign(g,k,-1,idx))
 assert.equal(g.partners[k][2],packs[idx].pay/10)
 return packs[idx].share
}
{
 let g=D.fresh(3)
 const o=D.offers(g)[0]
 assert.ok(D.raise(g,o.firm))
 assert.ok(!D.raise(g,o.firm)&&D.offers(g).length===0)
 assert.equal(g.cash,240)
 assert.equal(g.capital.stakes.length,0)
 g=reload(g)
 for(let n=1;n<=o.delay;n++){
  const cash=g.cash,net=D.economic(g).net
  tick(g)
  close(g.cash,D.round(cash+net+(n===o.delay?o.amount:0)))
  assert.equal(g.capital.stakes.length,+(n===o.delay))
 }
 tick(g)
 assert.equal(g.capital.round,1)
 assert.equal(g.capital.pending,undefined)
 const s=g.capital.stakes[0],k=s.k
 assert.ok(D.assign(g,0,k)&&g.partners[k][2]>0)
 assert.ok(D.assign(g,0,-1)&&!g.partners[k][2])
 g.morale[k].value=0
 assert.ok(D.quitChance(g,k)>0)
 assert.ok(!D.assign(g,0,k))
 assert.ok(!D.leave(g,k))
 assert.ok(D.leave(g,k,'辞职'))
 assert.ok(!g.team.includes(k)&&s.k!==k&&g.team.includes(s.k))
 assert.equal(g.capital.stakes.length,1)
 assert.equal(s.share,o.share)
 assert.equal(s.term,o.term)
 assert.deepEqual(reload(g).capital,g.capital)
}
{
 const g=D.fresh(7)
 assert.ok(D.raise(g,D.offers(g)[0].firm))
 g.cash=-1
 D.checkEnd(g)
 assert.equal(g.capital.pending,undefined)
 assert.equal(g.queue[0].kind,'bridge')
 assert.ok(D.choose(g,2))
 for(let i=0;i<5;i++)tick(g)
 assert.equal(g.capital.round,1)
}
{
 let g=D.fresh(13)
 const k=g.pool[0],name=g.candidates[k][0],share=hire(g,k,1)
 assert.equal(D.ownership(g),1)
 assert.equal(D.boardVote(g,'self').total,1)
 assert.ok(D.raise(g,D.offers(g)[2].firm))
 g.cash=5000
 for(let w=0;w<25;w++)tick(g)
 const diluted=share*(1-g.capital.stakes[0].share)
 close(D.gov.grants(g)[0].total,diluted)
 assert.equal(D.gov.grants(g)[0].share,0)
 tick(g)
 g=reload(g)
 const s=D.gov.grants(g)[0]
 close(s.share,diluted/4)
 assert.equal(D.repurchase(g,k).why,'股份尚未全部归属')
 assert.ok(D.leave(g,k))
 close(s.share,s.total)
 for(let i=0;i<40;i++)tick(g)
 assert.equal(g.candidates[k][0],name)
 close(s.share,diluted/4)
 const q=D.repurchase(g,k)
 assert.ok(D.buyback(g,k))
 close(D.ownership(g),q.after)
 assert.ok(!D.buyback(g,k))
}
{
 const g=D.fresh(30),k=g.pool[0]
 hire(g,k,1)
 assert.ok(D.leave(g,k))
 assert.equal(D.gov.grants(g).length,0)
}
{
 const g=opening(D,46)
 assert.ok(D.ownership(g)>.75)
 assert.ok(!D.permit(g,0))
 assert.equal(D.boardVote(g,'self').support,2)
 g.skills[4]=92
 assert.ok(D.permit(g,0))
 g.skills[4]=76
 assert.ok(D.permit(g,0)&&!g.rights[0])
}
{
 const g=opening(D,45),o=D.offers(g).find(x=>x.firm===7)
 assert.ok(D.raise(g,o.firm))
 assert.ok(D.gov.binding(g,'sell'))
 for(let i=0;i<o.delay;i++)tick(g)
 const k=g.capital.stakes[0].k
 assert.equal(g.capital.stakes[0].term,'strategic')
 assert.ok(!D.cooperation.options(g,0).some(x=>x.kind==='sell'))
 assert.ok(D.factions.overview(g).some(x=>x.records.some(r=>r.label==='接受国家战略投资')))
 g.week+=13;g.cash=1e8
 assert.ok(D.buyback(g,k))
 assert.equal(D.gov.binding(g,'sell'),'')
 assert.ok(!D.offers(g).some(o=>o.firm===7))
}
{
 const g=D.fresh(88)
 g.stage=2
 g.skills[4]=70
 const k=g.pool[0]
 D.hire(g,k)
 g.capital.stakes=[{firm:2,k,term:'safety',share:.5}]
 assert.ok(!D.shareholderVote(g).passed)
 assert.ok(!D.permit(g,0))
 g.skills[4]=90
 assert.ok(D.permit(g,0))
 g.capital.stakes[0].term='human'
 assert.ok(!D.permit(g,1))
 g.capital.stakes[0].term='jobs'
 g.unemployment=11
 assert.ok(!D.staffing(g,true))
}
console.log('Governance, settlement, exit, grants, government and vetoes passed')
