// Starting from the same first victory opportunity, decline to end the game.
// Compare no further procurement with bulk buying. Disable cloud rental and
// pause new fabs in both arms. Honor any existing orders and event rewards.
const assert=require('node:assert/strict')
const D=require('../../site/genesis'),play=require('./play.cjs')
function extend(company,buy){
 const g=structuredClone(company),week=g.week,initial=g.cash,cards=g.cards
 assert.ok(D.capacity.configure(g,1))
 let weeksShort=0,negative=0,minimum=g.cash,paid=0,added=0,peak=0,six
 for(let j=0;j<260&&!g.end;j++){
  while(g.queue.length&&!g.end)assert.ok([0,1,2,3].some(i=>D.choose(g,i)))
  if(g.end)break
  if(D.worlds.every((_,i)=>g.lines[D.PRODUCT.ECONOMY+i].lv))six??=j
  if(g.lines.every((t,id)=>t.lv===D.limit(id)))break
  if(D.unlocked(g,'H4')&&!g.fabPaused)assert.ok(D.capacity.toggleFab(g))
  if(g.skills[4]<75)D.start(g,4,2,4)
  for(const [id,t] of g.lines.entries()){
   const i=D.productJob(id)
   if(D.reserved(t)||D.gate(g,i))continue
   const l=D.requirements(g,i)
   D.start(g,i,l.h,l.c)
  }
  const f=D.economic(g)
  if(f.load.short)weeksShort++
  if(f.net<0)negative++
  if(buy&&f.load.free<60&&!g.orders?.some(o=>o.kind===2)&&D.purchase(g,2,20)){
   paid+=D.prices(g)[2]*20
   added+=80
  }
  peak=Math.max(peak,g.lines.filter((t,id)=>D.isWorld(id)&&t.run).length)
  minimum=Math.min(minimum,g.cash)
  assert.ok(D.tick(g))
 }
 if(D.worlds.every((_,i)=>g.lines[D.PRODUCT.ECONOMY+i].lv))six??=g.week-week
 return {buy,weeks:g.week-week,worlds:D.worlds.filter((_,i)=>g.lines[D.PRODUCT.ECONOMY+i].lv).length,six,complete:g.lines.every((t,i)=>t.lv===D.limit(i)),
  end:g.end,peak,initial,cards,finalCards:g.cards,minimum,final:g.cash,negative,weeksShort,added,paid}
}
const count=Number(process.argv[2]||5)
for(let seed=1;seed<=count;seed++)for(let world=0;world<6;world++){
 const result={seed,world}
 const [week,end]=play(seed,g=>{
  if(D.canHandover(g)){
   result.fixed=extend(g,false)
   result.expand=extend(g,true)
  }
 },()=>{},world)
 console.log(JSON.stringify({...result,week,end}))
}
