// Full-state regression fingerprints including rival scale, attitudes and product pricing.
// No wall clock, browser, or external fixtures. Replay all five companies on save/reload.
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const D=require('../site/genesis.js')
const {createCheckpoint:create}=require('../site/checkpoints.js')
function replay(id){
 let g=id?create(D,id):D.founding(319)
 if(!id){
  assert.ok(D.choose(g,0))
  D.assign(g,5,g.team[0])
  D.start(g,5,2,3)
  D.start(g,0,3,6)
 }else D.setPlan(g,[2,3],100,10,0)
 const hash=createHash('sha256')
 for(let i=0;i<52&&!g.end;i++){
  while(g.queue.length)assert.ok([0,1,2,3].some(k=>D.choose(g,k)))
  if(i%7===0)g=D.restore(JSON.parse(JSON.stringify(g)))
  assert.ok(D.tick(g))
  hash.update(JSON.stringify(g))
 }
 return [id,g.week,hash.digest('hex')]
}
const actual=[0,1,2,8,10].map(replay)
assert.deepEqual(actual,[
 [0, 53, "1c09eccd641ca99be5b585ad64dd92552d231971b5fcb51f401348d95bcce697"],
 [1, 70, "06e50499d40f126a099c571eb6b92dddefc23156d6a273e01624bacda82ef9b8"],
 [2, 120, "973da3bcd0087013b423f9701755aca20800b797a9da9be0795fdcf1023f9770"],
 [8, 153, "ab9e1b0d766231c554e6ec35277968efd3fdc6a74966e180ba9e41dee9ee8070"],
 [10, 197, "780a0b44c0351d44197fad19345181ab18d8d391a50bf973be0a7430e1930429"]
])
// A buyback removes the investor from the cap table, not from the company story.
{
 const g=D.founding(319)
 assert.ok(D.choose(g,0))
 const {firm,week,amount,share,k}=g.capital.stakes[0]
 assert.deepEqual(g.capital.firstRound,{firm,week,amount,share})
 g.week=20
 g.cash=1e6
 assert.ok(D.buyback(g,k))
 const first=D.restore(JSON.parse(JSON.stringify(g))).capital.firstRound
 assert.deepEqual(first,{firm,week,amount,share,exit:{week:20,price:D.round(1e6-g.cash)}})
}
