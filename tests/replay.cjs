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
 [0, 53, "5b8c5da82317a3a61096d7e63fa180bc031a0a9e12b158e071e2c97118f45a30"],
 [1, 70, "54ba0db134176cacb1ee915aab4af097ffc8fa096dc3ac74e447ec0ec9a81b80"],
 [2, 120, "c644890778442b338af16ca35267ea73bed37dfb9c02c8d7c36aef2099ebe0bb"],
 [8, 153, "a7581aaddddaed7073452609f8a4e5231d8addeca2e076fdfc2449cdffd19a96"],
 [10, 197, "959404da1ea855688b7be38c97a621bc51d3aea321c53752b69ce64e8529e9fd"]
])
