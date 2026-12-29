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
 [0, 53, "9790c7788dd5ab0347e705187c65ff4cef4ee4f6458b622378857e8590de0505"],
 [1, 70, "9b29745af9ee38b66641953547984986929037b1f0bc988de34a056a2af7fb0c"],
 [2, 120, "8ddb2c712329238d7140235a7fc3b493f7739f8df1c22069066703fe9d5c23ee"],
 [8, 153, "ecf2d89ffdcf881051726148dfe4110a256183e19076f36d9625fd6db4a550ba"],
 [10, 197, "dd4849861eb7a22c8ac84f9f83676ff52e338ea4ee76ae35af16c1d5599c0a93"]
])
