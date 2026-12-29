// Run each policy with the same founders, prices aside, for up to 520 weeks.
const assert=require('node:assert/strict')
const play=require('./play.cjs'),D=require('../../site/genesis.js')
const [, ,strategy='standard',count='100']=process.argv
const n=Number(count)
assert.ok(['standard','discount','premium','free'].includes(strategy)&&Number.isInteger(n)&&n>0)
const samples=[]
const median=arr=>arr.length?arr.sort((a,b)=>a-b)[Math.floor(arr.length/2)]:null
for(let seed=1;seed<=n;seed++){
 const first=[],debut=[],majority=[],max=[],results={}
 let before
 function policy(g){
  before=g.markets.map((m,i)=>D.audience.count(m,i))
  if(strategy==='standard')return
  for(const [id,t] of g.lines.entries())if(t.lv){
   const share=g.markets[D.products[id][1]].share
   const target=strategy==='free'?0:strategy==='discount'?(share<20&&g.cash>100?2:3):(share>20?4:3)
   if(D.pricing.tier(t)!==target)D.pricing.change(g,id,target)
  }
 }
 function observe(g){
  const w=g.week-1
  first[g.company.tier]??=w
  for(const [i,m] of g.markets.entries()){
   assert.ok(D.round(D.sum(m.others)+m.share)===100&&m.share>=0)
   if(m.share>0||m.flow.net>0)debut[i]??=w
   if(m.share>50)majority[i]??=w-debut[i]+1
   if(w-debut[i]<4)max[i]=Math.max(max[i]||0,m.share)
   assert.equal(m.accounts[0]-before[i],m.flow.net)
   assert.equal(D.sum(m.accounts),D.audience.total(i,m.use))
   assert.ok(m.accounts.every(v=>Number.isSafeInteger(v)&&v>=0))
  }
  for(const r of g.foes)assert.ok(Number.isFinite(r.business.cash))
  assert.ok(Number.isFinite(g.cash))
  if(w===52||w===156||w===260)results[w]=Math.round(g.cash/100)
 }
 const [week,end]=play(seed,policy,observe)
 samples.push({week,end,first,majority,max,results})
}
const weeks=key=>Array.from({length:6},(_,i)=>{
 const arr=samples.map(s=>s[key][i]).filter(Number.isFinite)
 return [arr.length,median(arr)]
})
console.log(JSON.stringify({strategy,n,ends:samples.reduce((a,s)=>{const k=s.end||'open';a[k]=(a[k]||0)+1;return a},{}),
  firstMajority:median(samples.filter(s=>s.majority.some(Boolean)).map(s=>Math.min(...s.majority.filter(Boolean)))),
 majorityRuns:samples.filter(s=>s.majority.some(Boolean)).length,
 promotions:weeks('first').slice(1,5),majority:weeks('majority'),early:samples.filter(s=>s.max.some(x=>x>50)).length,
 fourth:weeks('max'),cashM:[52,156,260].map(w=>median(samples.map(s=>s.results[w]).filter(Number.isFinite)))}))
