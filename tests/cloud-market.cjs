const assert=require('node:assert/strict')
const D=require('../site/genesis.js'),C=D.capacity,M=C.cloud
function tick(g){
 while(g.queue.length)assert.ok([0,1,2,3].some(i=>D.choose(g,i)))
 assert.ok(D.tick(g))
}
{
 const g=D.fresh(7),k=g.pool.find(k=>g.candidates[k][5]===0)
 g.cash=10000
 assert.ok(D.assign(g,0,k)&&D.start(g,0,3,5))
 const initial=D.tenure(g,0)
 assert.equal(initial.now,initial.base*.5)
 tick(g)
 assert.equal(D.tenure(g,0).weeks,1)
 assert.ok(D.pauseLab(g,0))
 tick(g)
 assert.equal(D.tenure(g,0).weeks,1)
 assert.ok(D.start(g,0,3,5))
 for(let j=2;j<=21;j++){
  tick(g)
  const x=D.tenure(g,0)
  assert.equal(x.weeks,Math.min(20,j))
  if(j===6)assert.equal(x.now,x.base)
  if(j>=20)assert.equal(x.now,x.max)
 }
 const p=g.labs[0].p
 assert.ok(D.move(g,1,k))
 assert.equal(g.labs[0].p,p)
 assert.equal(D.tenure(g,1).weeks,0)
 assert.ok(D.move(g,0,k))
 assert.equal(D.tenure(g,0).weeks,0)
}
{
 const g=D.fresh(1)
 const before=structuredClone(g),free=M.view(g).free
 assert.ok(!C.lease(g,free+1))
 assert.deepEqual(g,before)
 assert.ok(C.lease(g,free))
 const cards=g.cards
 tick(g)
 assert.equal(g.cards,cards)
 assert.equal(M.view(g).free,0)
 assert.ok(g.foes.some(r=>r.business.last.training.reason==='supply'))
 assert.ok(g.foes.every(r=>!r.cloud))
 assert.ok(C.lease(g,-free))
 tick(g)
 assert.ok(g.foes.some(r=>r.cloud>0&&r.business.last.training.rate>0))
 assert.ok(M.view(g).used<=M.view(g).stock)
}
{
 let g=D.fresh(9)
 const s=M.init(g),before=g.cards
 assert.ok(!C.reserve(g,1))
 s.lots=[{count:9,due:g.week+2}]
 const r=g.foes[0]
 r.rack={owned:0,need:15}
 assert.ok(C.reserve(g,6))
 assert.ok(!C.reserve(g,2))
 assert.ok(M.book(g,r,3,.3,true))
 assert.ok(M.book(g,g.foes[1],3,.3,true))
 assert.equal(C.offer(g).pending,12)
 assert.equal(g.cards,before)
 assert.equal(M.locked(g),0)
 g=D.restore(JSON.parse(JSON.stringify(g)))
 g.week+=2
 M.arrive(g,D.log)
 const n=M.locked(g)
 assert.equal(n,5)
 assert.equal(n+g.foes.reduce((a,r)=>a+M.locked(r),0),9)
 assert.equal(g.cards,before+n)
 assert.ok(!C.lease(g,-before-1))
 assert.ok(C.lease(g,-before))
 assert.equal(C.snapshot(g).fee,n*.27)
 assert.equal(M.fee(g,.2),n*.2)
 g.week+=25
 M.arrive(g,D.log)
 assert.ok(!C.lease(g,-1))
 g.week++
 M.arrive(g,D.log)
 assert.equal(g.cards,n)
 assert.ok(C.lease(g,-n))
 assert.equal(g.cards,0)
}
{
 const g=D.fresh(6),s=M.init(g)
 assert.ok(C.lease(g,M.view(g).free))
 for(let i=0;i<4;i++){M.sample(g,40);g.week++}
 assert.equal(M.rate(g),.4)
 assert.equal(s.lots[0].due,g.week+11)
 assert.ok(C.reserve(g,4,true))
 const owned=g.cards
 g.week=s.lots[0].due
 M.arrive(g,D.log)
 assert.equal(g.cards,owned+4)
 assert.equal(s.managed||0,0)
 g.week+=26
 M.arrive(g,D.log)
 assert.equal(s.managed,4)
}
