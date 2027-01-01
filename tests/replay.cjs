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
 [0, 53, "3f46218734425e8ddad2543b442b840b57fea1ab7c725d93fdecb78eb00abdf3"],
 [1, 70, "aa14a363dca40935b7282b5925bb7d5a07746cc68734c10192adc1993fc72001"],
 [2, 120, "a1170d7b5bef108e2ef341139d6e44536e7c51f3427ba4254db0b9f63368d622"],
 [8, 153, "7fb4a2ce884c71bab86b562f56d48c859d13dfe46716071c917fe20915292e31"],
 [10, 197, "33d4c45822aa70b123f2788c69439a1961de3f6323b028d0c01c6d00babcf81d"]
])
