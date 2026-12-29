// Full-state regression fingerprints including rival campaigns and partner contributions.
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
 [0, 53, "c04f9b196326c27a0e58cdd4b79cf6c969a30a2e503050896033554e6bd98d08"],
 [1, 70, "bf85fb6d0d8c1f96f874b1e34aea584f8e08b722b88dc011f4382482b6dde0a4"],
 [2, 120, "66ff0b0841b8f863ccd9f9168432da0e9eeda9d5127ab658a5b1b479b36611e4"],
 [8, 153, "6d6576ae843d026a5aa398b04d55aa6d36753b6db46f104ca00e7b33a2a70c04"],
 [10, 197, "9b09f115e5d3cbf438afba67bf306194c9510dc35e55bb75b53915a38779f981"]
])
