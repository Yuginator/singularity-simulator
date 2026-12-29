// Full-state regression fingerprints with milestone-only prompts and passive news.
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
 [0, 53, "c8b47ae06b37f383e5f4a8fa61debdb5a155355d49a22ece1fd1a36dc48eb2a4"],
 [1, 70, "369a78004ee3324ecf34d18eaa190dc2f18dffa3d56575bbb51c4c481f82b36c"],
 [2, 120, "3626da2e5e1f761b3e424922dd2ada00d1fbf615bec4c2fda5cfc805635b3f7f"],
 [8, 153, "d3db523508cd7a6c886026715b41541803ceb07225fc345a28cd79d49acb634f"],
 [10, 197, "a9e526d01ad2a542915f26760d19d113f8e4b67efa6a6c5da1670fe990867757"]
])
