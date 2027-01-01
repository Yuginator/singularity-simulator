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
 const before=structuredClone(g),{available,free}=M.view(g)
 assert.ok(available>0&&available<free)
 assert.ok(!C.lease(g,available+1))
 assert.deepEqual(g,before)
 assert.ok(C.lease(g,available-1))
 const saved=D.restore(JSON.parse(JSON.stringify(g)))
 assert.equal(M.view(saved).available,1)
 assert.ok(C.lease(saved,1))
 assert.ok(!C.lease(saved,1))
 const cards=saved.cards
 tick(saved)
 assert.equal(saved.cards,cards)
 assert.ok(saved.foes.every(r=>r.cloud>0))
 assert.ok(M.view(saved).used<=M.view(saved).stock)
 assert.ok(C.lease(saved,-available))
}
{
 assert.deepEqual(M.allot([20,20,20],12,2),[4,4,4])
 assert.deepEqual(M.allot([20,2,20],12,2),[5,2,5])
 assert.deepEqual(M.allot([3,2,1],12,2),[3,2,1])
 // The player rents instantly. Competition is resolved at settlement, with
 // the same tie-break as a simultaneous order, even for indivisible cards.
 for(const stock of [1,2,4,5,12,14]){
  const wins=[0,0,0]
  for(let week=1;week<=3;week++){
   const g=D.fresh(2)
   g.week=week
   const s=M.init(g)
   s.stock=M.view(g).used+stock
   M.open(g,[30,30])
   const us=M.view(g).available
   if(us)assert.ok(C.lease(g,us))
   assert.ok(!C.lease(g,1))
   const split=[us,...M.close(g,[30,30])]
   assert.deepEqual(split,M.allot([30,30,30],stock,week))
   split.forEach((n,i)=>wins[i]+=n)
  }
  assert.deepEqual(wins,[stock,stock,stock])
 }
 const g=D.fresh(6),s=M.init(g)
 s.stock=M.view(g).used+12
 M.open(g,[10,10])
 assert.ok(C.lease(g,2))
 assert.deepEqual(M.close(g,[10,10]),[5,5])
}
{
 const g=D.fresh(6),s=M.init(g)
 s.stock=M.view(g).used
 const cards=g.cards
 for(let i=0;i<4;i++){M.sample(g);g.week++}
 assert.equal(M.rate(g),.45)
 const lot=s.lots[0]
 assert.equal(lot.due,g.week+11)
 g.week=lot.due
 M.arrive(g)
 assert.equal(M.view(g).free,lot.count)
 assert.equal(g.cards,cards)
 assert.equal(M.fee(g,.2),cards*.2)
}
console.log('Lead tenure, weekly cloud sharing, rotation and expansion passed')
