// Run from the checkout under test. Compare JSONL across revisions by seed
// and route. Keep the original six-route order when comparing older versions.
const play=require(process.cwd()+'/tests/sim/play.cjs')
const D=require(process.cwd()+'/site/genesis.js')
const {createHash}=require('node:crypto')
const seeds=Number(process.argv[2]||50)
if(!Number.isSafeInteger(seeds)||seeds<1)throw Error('Expected a positive seed count')
for(let seed=1;seed<=seeds;seed++)for(let world=0;world<D.worlds.length;world++){
 let agi,asi,last
 const seq=createHash('sha256')
 const result=play(seed,g=>{last=g},g=>{
  if(g.stage>=1)agi??=g.week
  if(g.stage>=2)asi??=g.week
  const sample=[g.week,g.cash,g.skills,g.people,g.cards,g.support,g.control,g.unemployment,
   g.markets.map(m=>m.share),g.lines.map(l=>l.lv),g.foes.map(f=>f.power)]
  const json=JSON.stringify(sample)
  if(json.includes('null'))throw Error('Invalid weekly sample at '+[seed,world,g.week])
  seq.update(json)
 },world)
 console.log(JSON.stringify({seed,world,agi,asi,result,ending:last?.ending,hash:seq.digest('hex')}))
}
