const assert=require('node:assert/strict')
const D=require('../../site/genesis.js')
function play(seed,policy=()=>{},observe=()=>{},world=0,weeks=520,claim=true,supply=null,decide=null,hardware=false,agent=null){
 const g=D.fresh(seed)
 const k=g.pool.find(k=>g.candidates[k][5]===0)
 if(agent)agent.init(g,k)
 else assert.ok(D.assign(g,0,k))
 // Keep a starter product for cash, then follow actual prerequisites.
 const projects=new Set([D.PRODUCT.CHAT])
 function want(node){
  node.deps.forEach(key=>want(D.owner[key]))
  projects.add(node.id)
 }
 if(hardware){want(D.owner.H2);want(D.owner.H4)}
 want(D.owner[D.worldSpecs[world].key])
 const order=Array.from(projects,D.productJob)
 function buy(i){if(!g.orders?.some(o=>o.kind===i)&&g.cash>D.prices(g)[i]+22)D.purchase(g,i)}
 function act(){
  while(g.queue.length){
   if(decide&&decide(g,g.queue[0]))continue
   const q=g.queue[0]
   if(claim&&q.kind==='civil'&&!q.notice&&D.civilization.defense.active(g)){
    const options=D.civilization.scene(g).options
    const pick=options.findIndex(o=>!o.why)
    if(pick<0||!D.choose(g,pick))throw Error('Defense blocked')
    continue
   }
   if(claim&&q.kind==='civil'&&!q.notice){
    // Keep the supply chain independent and bid against an incumbent if qualified.
    const options=D.civilization.scene(g).options
    const priorities=[['open','fund'],['pledge','witness'],['strike','legion',...(g.civil.final.firm?['buyout']:[]),'accept']]
    const choice=priorities[q.act].map(id=>options.findIndex(o=>o.id===id&&!o.why)).find(i=>i>=0)
    if(choice!=null&&D.choose(g,choice))continue
   }
   // In a shortage neither size of the logistics order may fit. Decline it.
   if(!D.choose(g,0)&&!D.choose(g,1)&&!(q.kind==='outreach'&&D.choose(g,2)))throw Error('stuck '+JSON.stringify(q))
  }
  if(g.end)return
  if(agent&&!agent.manage(g))return
  // Grant self-improvement from the permissions panel once we trust the AI.
  if(g.stage&&!g.rights[0]&&g.skills[4]>=70&&!D.council.active(g).some(d=>d.kind==='rights'))D.permit(g,0)
  if(supply)supply(g)
  else if(D.allocation(g).cards<0)buy(2)
  if(D.economic(g).net>10&&g.cash>200){
   if(!supply&&g.cards<40)buy(2)
   if(!supply&&g.stage&&g.cash>5000&&g.cards<180&&!g.orders?.some(o=>o.kind===2))D.purchase(g,2,10)
   if(g.people<15&&!g.stage)buy(0)
  }
  if(g.skills[4]<75)D.start(g,4,2,4)
  for(let i of agent?agent.products(g,order):order){
   const t=D.project(g,i)
   if(!D.reserved(t)&&!D.gate(g,i)){
    const l=D.requirements(g,i)
    D.start(g,i,Math.max(2,l.h),Math.max(3,l.c))
   }
   if(!supply&&t.wait&&D.block(g,i).includes('算力'))buy(2)
  }
  for(const i of [0,1,2,3].sort((a,b)=>g.skills[a]-g.skills[b])){
   if(g.skills[i]>=90||g.labs[i].run)continue
   const {h,c,fee,scale}=D.requirements(g,i)
   if(scale>1&&g.cash<fee*1.4+65)continue
   if(!supply&&scale>1&&g.cards<scale*16&&!g.orders?.some(o=>o.kind===2))D.purchase(g,2,Math.ceil((scale*16-g.cards)/4))
   D.start(g,i,Math.ceil(3*scale),Math.ceil(5*scale))||D.start(g,i,Math.max(3,h),Math.max(5,c))
  }
 }
 // Allow up to ten years for multi-year deployments. Track the original five-year split too.
 for(let j=0;j<weeks&&!g.end;j++){
  act();if(g.end)break
  if(D.worldSpecs[world].flow==='defense'){
   for(const id of [D.IDEA.PEACE,D.IDEA.HUMAN_COMMAND,D.IDEA.STATE])D.adopt(g,id)
   if(!g.factions?.stories?.defense&&D.factions.bid(g))continue
   if(claim&&D.civilization.defense.launch(g))continue
  }
  policy(g)
  if(claim&&D.worldSpecs[world].flow==='crisis'&&D.civilization.launch(g))continue
  if((!claim||!D.handover(g,D.eligible(g)[0]))&&D.tick(g))observe(g)
 }
 if(agent)agent.done(g)
 return [g.week,g.end,g.stage,g.capital.round,g.skills,g.cash]
}
module.exports=play
