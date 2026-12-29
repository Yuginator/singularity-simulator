// Full-state regression fingerprints including rival budgets and product pricing.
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
 }else D.setPlan(g,[3,4,5,6],100,10,0)
 const hash=createHash('sha256')
 for(let i=0;i<52&&!g.end;i++){
  while(g.queue.length)assert.ok([0,1,2,3].some(k=>D.choose(g,k)))
  if(i%10===0)D.campaign(g,0,0)
  if(i%7===0)g=D.restore(JSON.parse(JSON.stringify(g)))
  assert.ok(D.tick(g))
  hash.update(JSON.stringify(g))
 }
 return [id,g.week,hash.digest('hex')]
}
const actual=[0,1,2,8,10].map(replay)
assert.deepEqual(actual,[
 [0, 53, "eaa2ed6cf8702c53cc61a4b710c683294ee81c03c15ce71d03a88e03b0a1a7ce"],
 [1, 70, "95b7a91ffbd8e38a9af176c4c12bc6852cad1c098580a67b02b245528c956836"],
 [2, 120, "fd8e4ca1f81ff7c868f0433cf6712141d3b5ec1b101a9ee8260466e402bb40df"],
 [8, 153, "1fad854668fa68a1f79e40097a0f6553ca444b9457c5863f0e79ef5f1f903a04"],
 [10, 197, "36b00fb56a2f770efc82cc601673c26f92232533c9fa458646e67395a1c717ab"]
])
