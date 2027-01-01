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
 [0, 53, "9de28fcd42ab9571c49deb9145018ad15257aeff88ef3501df3f9f0201e48624"],
 [1, 70, "940b8bead4bcaf1921959ace9f11d2d603cb46c2109c3bbf848fb2cd3a841952"],
 [2, 120, "fe6db597d2ea4ad4de7506cb55cad20a132abcb593992423846ec7ebc045e37f"],
 [8, 153, "ba457f6c514dbe5c153f309e930445e274db10434c17abcbca7d8d4f9439e76a"],
 [10, 197, "64e58f6556015b7e99b45e5f7ecb7dee2fee7934ee9f560b3db7d8a698ec0c01"]
])
