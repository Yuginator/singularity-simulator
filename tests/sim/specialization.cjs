// One row per paired run. node tests/sim/specialization.cjs 1 60 260
// RACE=base|staff|autonomy PORTFOLIO=software|media node tests/sim/specialization.cjs 1 20 260
// One portfolio gives 100 games (20 seeds × five priorities). Measure milestones, not wins.
const race=process.env.RACE
if(race&&!['base','staff','autonomy'].includes(race))throw Error('Unknown RACE strategy')
const D=require('../../site/genesis.js'),play=require('./play.cjs')
const [first=1,count=60,weeks=260]=process.argv.slice(2).map(Number)
for(let seed=first;seed<first+count;seed++)for(let focus=-1;focus<4;focus++){
 const portfolio=process.env.PORTFOLIO||'software'
 const row={seed,focus,portfolio}
 const P=D.PRODUCT
 const products=portfolio==='media'?[P.CHAT,P.COMPANION,P.VIDEO,P.VR,P.TUTOR,P.MEDICINE]:[P.CHAT,P.VIDEO,P.CODE,P.ROBOTICS,P.SCIENCE,P.FACTORY]
 const agent={
  init(g,k){D.assign(g,Math.max(0,focus),k)},
  manage(g){
   if(race&&race!=='base'){
    const ids=[D.IDEA.RESEARCH,D.IDEA.OPTIMISM]
    if(race==='autonomy')ids.push(D.IDEA.AUTONOMY)
    for(const id of ids)if(!D.tree.has(g,id))D.adopt(g,id)
    if(g.stage>0){
     if(!g.rights[D.POWER.STAFF])D.permit(g,D.POWER.STAFF)
     if(g.rights[D.POWER.STAFF])for(const j of [0,1,2,3].sort((a,b)=>g.skills[a]-g.skills[b])){
      if(g.labs[j].lead===-1&&g.skills[j]<100)D.assign(g,j,-2)
     }
    }
   }
   if(process.env.SELF==='1'||race==='staff'||race==='autonomy'){
    if(g.stage>=2&&!g.rights[D.POWER.SELF]&&g.skills[4]>=70&&D.permit(g,D.POWER.SELF)&&g.rights[D.POWER.SELF])row.authorized??=g.week
   }
   const {net,outputs}=D.economic(g)
   // Same response for every route, based only on visible operating losses.
   if(process.env.FIXED_PRICE!=='1')for(const o of outputs){
    if(o.inference>o.sales)for(const item of o.board[0].items)D.pricing.change(g,item.id,4)
   }
   if(g.cash>200&&net>8){
    const target=Math.min(1200,Math.max(24,Math.ceil(g.cash/50)))
    const gap=target-D.hearing.total(g),market=D.capacity.cloud
    if(gap>=market.minimum&&!g.orders?.some(o=>o.kind===2))D.purchase(g,2,Math.min(30,Math.ceil(gap/market.group)))
    else if(gap>0&&gap<market.minimum)D.capacity.lease(g,Math.min(gap,market.view(g).available))
    if(g.people<16&&!g.orders?.some(o=>o.kind===0))D.purchase(g,0)
   }
   const iSafety=Math.min(24,Math.ceil(D.safety(g).need))
   if(net>10&&g.cash>250&&(!g.labs[4].run||g.labs[4].h!==iSafety))D.setSafety(g,iSafety)
   for(const id of products){
    const i=D.productJob(id),t=D.project(g,i)
    if(D.reserved(t)||D.gate(g,i))continue
    const l=D.requirements(g,i)
    if(!id||g.cash>100+l.fee*2)D.start(g,i,Math.max(2,l.h),Math.max(3,l.c))
   }
   // Prioritize one discipline by one training tier and give it the best lead.
   const score=i=>g.skills[i]-(i===focus?22:0)
   for(const i of [0,1,2,3].sort((a,b)=>score(a)-score(b))){
    const t=g.labs[i]
    if(t.run||t.wait||g.skills[i]>=100)continue
    const l=D.requirements(g,i)
    if(g.cash<l.fee*1.6+Math.max(65,30*(l.weekly-net)))continue
    const n=focus===i?1:0
    if(D.start(g,i,Math.ceil((2+n)*l.scale),Math.ceil((4+n)*l.scale)))t.target=Math.min(100,g.skills[i]+(i===focus?18:9))
   }
   return false
  },
  done(g){
   if(race)Object.assign(row,{race,control:g.control,rivals:g.foes.map(r=>({
    stage:r.stage,closed:r.business.closed||0,failed:r.failures||0,rewrites:r.rewrites||0
   }))})
   Object.assign(row,{week:g.week,end:g.end,stage:g.stage,skills:g.skills,cash:g.cash,net:D.economic(g).net,load:D.economic(g).load.users,
    products:g.lines.reduce((a,t)=>a+t.lv,0),fails:g.labs.slice(0,4).reduce((a,t)=>a+(t.failures||0),0),checks:g.safetyHistory?.checks||0,flags:g.safetyHistory?.flags||0,
    rival:Math.max(...g.foes.map(x=>D.model.stage(x.skills)))})
  }
 }
 play(seed,()=>{},g=>{
  if(g.foes.some(r=>r.stage>=3))row.frontier??=g.week
  if(g.stage>=1)row.agi??=g.week
  if(g.stage>=2)row.asi??=g.week
  if(g.stage>=3)row.singularity??=g.week
  if(g.week===130){const f=D.economic(g);Object.assign(row,{income:f.income,power:f.power,net130:f.net,profit130:g.books.trend.reduce((a,b)=>a+b,0)/g.books.trend.length})}
  if(g.week===78)Object.assign(row,{mid:g.skills.slice(),balance:g.cash,profit:D.economic(g).net})
 },0,weeks,false,null,(g,q)=>{if([0,1,2,3,4,5,6,7].some(i=>D.choose(g,i)))return true;throw Error(JSON.stringify(q))},false,agent)
 console.log(JSON.stringify(row))
}
