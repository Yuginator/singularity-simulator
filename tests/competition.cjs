// node tests/competition.cjs
const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const sector=g=>D.economic(g).outputs[0]
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function company(seed=1){
 const g=D.fresh(seed,true)
 Object.assign(g,{cash:1e6,principle:0,request:999,nextTalk:999,nextBill:999,nextEvent:999})
 g.lines[0].lv=1
 return g
}
function step(g,weeks=1){
 for(let i=0;i<weeks;i++){
  while(g.queue.length)assert.ok(D.choose(g,0)||D.choose(g,1))
  assert.ok(D.tick(g))
 }
}
function check(g){
 for(const [i,o] of D.economic(g).outputs.entries()){
  const m=g.markets[i]
  assert.equal(D.round(D.sum(m.others)+m.share),100)
  assert.equal(D.round(D.sum(o.board.map(r=>r.share))),100)
  assert.ok(Math.abs(D.sum(o.board.map(r=>r.choice))-1)<1e-9)
  for(const row of o.board){
   assert.ok(row.share>=0&&row.share<=100)
   assert.ok(row.choice>=0&&row.choice<=1)
   assert.ok(row.items.every(p=>D.products[p.id][1]===i))
  }
  if(m.flow){
   const f=m.flow
   assert.ok(Math.abs(f.fresh+f.incoming-f.outgoing+(f.event||0)-f.net)<.21)
   assert.ok(Math.abs(D.sum(f.changes))<1e-8)
   assert.ok(Math.abs(f.incoming-f.outgoing-D.sum(f.exchanges))<.45)
  }
 }
}
// Hold all four model skills constant across firms. Vary only one decision each time.
{
 const g=company()
 g.skills.fill(45,0,4)
 for(const r of g.foes){r.power=45;r.skills.fill(45);r.next=999}
 const upgraded=structuredClone(g),led=structuredClone(g),discount=structuredClone(g),trusted=structuredClone(g)
 upgraded.lines[0].lv=3
 const k=led.pool[0]
 assert.ok(D.assign(led,5,k))
 assert.ok(D.pricing.change(discount,0,2))
 trusted.support=92
 const initial=sector(g)
 const shares=[]
 for(const game of [g,upgraded,led,discount,trusted]){
  const o=sector(game)
  assert.equal(o.frontier,45)
  assert.equal(o.adoption,initial.adoption)
  if(game!==g)assert.ok(o.board[0].choice>initial.board[0].choice)
  step(game,8);check(game)
  shares.push(game.markets[0].accounts[0])
 }
 assert.ok(shares.slice(1).every(n=>n>shares[0]))
 console.log('Equal models after eight weeks (baseline, upgrade, manager, discount, trust)',shares)
}
// Changing the strongest live product grows the whole industry. Lower-ranked firms can win.
{
 const g=company()
 const initial=sector(g)
 const challenger=g.foes[1]
 challenger.skills.fill(65);challenger.power=65
 const stronger=sector(g)
 assert.ok(stronger.adoption>initial.adoption)
 assert.ok(stronger.board[0].choice<initial.board[0].choice)
 const silent=g.foes[0]
 silent.skills.fill(100);silent.power=100
 assert.deepEqual(sector(g),stronger)
 g.skills.fill(51,0,4);g.lines[0].lv=2;g.lines[6].lv=2
 assert.ok(D.researchScore(g)<challenger.power)
 assert.ok(sector(g).board[0].choice>sector(g).board[2].choice)
}
// Incumbents cannot be erased in a week. An industry can grow faster than our customer base.
{
 const g=company()
 g.markets[0].share=85
 step(g)
 assert.ok(g.markets[0].share>55&&g.markets[0].share<85)
 const rapid=company()
 rapid.markets[0].use=1;rapid.markets[0].share=55
 step(rapid)
 assert.ok(rapid.markets[0].delta<0&&rapid.markets[0].flow.net>0)
 check(rapid)
}
// Legacy markets keep their stake. Redistribute events across competitors and never double bill.
{
 const g=company()
 for(const m of g.markets)delete m.others
 for(const r of g.foes)delete r.portfolio
 g.lines[1].discovery={source:'market',week:4}
 g.lines[1].debut={week:4,rival:0}
 g.week=12;g.markets[0].share=67.2
 const old=reload(g)
 assert.equal(old.markets[0].share,67.2)
 assert.ok(old.foes[0].portfolio.some(p=>p.id===1))
 check(old);step(old)
 for(const q of [{kind:'event',id:5},{kind:'ask',id:5}]){
  old.queue=[q];assert.ok(D.choose(old,0));check(old)
 }
 assert.deepEqual(reload(old),old)
}
// Multiple rivals can launch and upgrade the same product. Menus and restores cannot change the race.
{
 const g=company(31)
 // Both labs target the same medical launch, irrespective of their later pivots.
 for(const i of [0,4])g.foes[i].profile.goals=["X13"]
 let upgraded=false
 for(let week=1;week<=145;week++){
  step(g);check(g)
  for(const r of g.foes){
   assert.equal(new Set(r.portfolio.map(t=>t.id)).size,r.portfolio.length)
   for(const t of r.portfolio){
    assert.ok(D.discovered(g,t.id))
    assert.ok(!('ad' in t))
    if(t.lv>1)upgraded=true
   }
  }
 }
 assert.ok(g.foes.filter(r=>r.portfolio.some(p=>p.id===3)).length>=2)
 assert.ok(upgraded)
 const back=reload(g)
 D.operations(back)
 step(back,5);step(g,5)
 assert.deepEqual(back,g)
}
console.log('Competitive choice, adoption, switching, conservation, portfolios and restore passed')
// Hold the best product constant to isolate retention from improved acquisition.
{
 const losses=[0,1,2].map(level=>{
  const g=company()
  g.lines[0].lv=2;g.skills[0]=g.skills[2]=100;g.skills[1]=0;g.cards=1000
  g.lines[6].lv=Number(level>0);g.lines[D.PRODUCT.PARTNER].lv=Number(level===2)
  Object.assign(g.markets[0],{use:80,share:40,others:[0,30,30,0,0,0,0]})
  const row=sector(g).board[0]
  assert.equal(row.best.id,0)
  step(g)
  return g.markets[0].flow.outgoing/(1-row.choice)
 })
 assert.ok(Math.abs(losses[1]/losses[0]-.85)<.002)
 assert.ok(Math.abs(losses[2]/losses[0]-.75)<.002)
}
