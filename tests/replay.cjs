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
 [0, 53, "d290a7bcd6be1e99fd5d8422f67947ccfaa82a89b1018aad25f62160dc1cca6c"],
 [1, 70, "7460ad3c2d030f4c3118941dc984c1548e103a79279f276b747cf877a68cfc9c"],
 [2, 120, "4f93114c19208e47f2176110eb9162b4fa8f46b39aadb2921ec5e6e4b3b251a1"],
 [8, 153, "ea19815de86c851b913fdd59d7819ec5dacecac057a08c6e55c5769e09814f84"],
 [10, 197, "9fbded4263d0701097a51609e3839151cff8eab10e3a5b213ded95bd90c2ed9a"]
])
