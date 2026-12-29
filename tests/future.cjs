// node tests/future.cjs
const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
function game(){
 const g=D.fresh(72)
 Object.assign(g,{week:57,stage:2,skills:[78,78,78,78,85],people:26,cards:110,cash:5000,
  nextTalk:999,nextEvent:999,nextBill:999,request:999,principle:0})
 D.discover(g,true)
 return g
}
const reload=g=>D.restore(JSON.parse(JSON.stringify(g)))
function step(g,n=1){
 for(let i=0;i<n;i++){
  while(g.queue.length)assert.ok(D.choose(g,0))
  assert.ok(D.tick(g))
 }
}
function audience(g,i,share=45){
 Object.assign(g.markets[i],{use:60,share})
 delete g.markets[i].others
 D.restore(g)
}
// An old medical project keeps its permanent index, paid costs and work in progress.
for(let id=2;id<8;id++){
 const g=game(),t=g.lines[id]
 assert.equal(D.products[id][5].length,7)
 t.lv=6
 const {h,c,fee}=D.requirements(g,id+5)
 assert.ok(!D.start(g,id+5,3,6))
 assert.ok(D.start(g,id+5,h,c))
 t.p=.999
 const next=reload(g)
 assert.equal(next.lines[id].p,.999)
 step(next)
 assert.equal(next.lines[id].lv,7)
 assert.ok(!next.lines[id].run&&!next.lines[id].wait)
 assert.equal(D.start(next,id+5,3,6),false)
 assert.equal(reload(next).lines[id].lv,7)
 assert.equal(next.books.lines[id+5].opening,fee)
}
{
 const g=game()
 const [k,j]=g.pool
 D.assign(g,0,k);D.hire(g,j)
 g.candidates[k][1]=[10,92,21,15,50]
 g.candidates[j][1]=[92,22,85,95,30]
 const before=D.role(g,0)
 g.lines[2].lv=7
 assert.deepEqual(D.sharedSkills(g,k),[92,92,85,95,50])
 assert.ok(D.role(g,0)[0]>before[0]&&D.role(g,0)[2]>before[2])
 assert.equal(g.candidates[k][1][0],10)
 D.leave(g,j)
 assert.deepEqual(D.role(g,0),before)
}
{
 const g=game()
 audience(g,2)
 g.lines[3].lv=5
 assert.equal(D.patients(g),2700)
 const copy=reload(g)
 copy.lines[3].lv=7
 copy.support=10
 step(g);step(copy)
 assert.ok(g.markets[2].flow.outgoing>0)
 assert.equal(copy.markets[2].flow.outgoing,0)
 assert.ok(copy.support>=60)
}
{
 const g=game()
 g.lines[4].lv=7
 g.skills=[72,70,68,65,85]
 assert.ok(D.start(g,0,6,14))
 g.labs[0].p=.999
 step(g)
 assert.deepEqual(g.skills.slice(0,4),[87,70,68,71])
 assert.ok(D.start(g,4,2,3))
 g.labs[4].p=.999
 step(g)
 assert.deepEqual(g.skills.slice(0,4),[87,70,68,71])
}
{
 const g=game()
 assert.equal(D.decree(g,1),false)
 g.lines[5].lv=7
 g.bill={id:1,left:2,lobby:0,shift:0,repeal:false}
 assert.ok(D.decree(g,1));assert.ok(!g.bill&&D.law(g,1))
 assert.equal(g.support,57)
 assert.equal(g.past.length,1)
 const copy=reload(g)
 assert.equal(D.decree(copy,1),false)
 assert.equal(D.decreeWait(copy),13)
 step(copy,13)
 assert.ok(D.decree(copy,1))
 assert.equal(D.law(copy,1),false)
}
{
 const g=game()
 g.lines[6].lv=7
 audience(g,0,70)
 assert.equal(D.faithful(g),0)
 const initial=D.lobbyPower(g)
 const audienceAtStart=g.markets[0].use*g.markets[0].share
 step(g)
 assert.equal(D.faithful(g),Math.ceil(audienceAtStart*.05))
 const ordinary=reload(g)
 ordinary.lines[6].faithful=0
 step(ordinary);step(g)
 assert.ok(D.lobbyPower(g)>initial)
 assert.ok(g.markets[0].flow.outgoing<ordinary.markets[0].flow.outgoing)
 assert.ok(D.adopt(g,4))
 const before=D.faithful(g)
 assert.ok(D.adopt(g,5))
 assert.equal(D.faithful(reload(g)),Math.floor(before/2))
 const empty=game()
 empty.lines[6].lv=7;empty.markets[0].use=0;empty.skills.fill(0,0,4);for(const r of empty.foes)r.skills.fill(0)
 step(empty)
 assert.equal(D.faithful(empty),0)
}
{
 const g=game()
 g.lines[7].lv=7;g.reg=80;g.laws=[2]
 audience(g,3,54)
 const growth=D.economic(g).growth[7]
 assert.equal(D.brigades(g),1)
 assert.equal(D.occupy(g,1),false)
 assert.ok(D.occupy(g,3))
 assert.equal(g.markets[3].share,64)
 assert.equal(g.support,55);assert.equal(g.reg,88)
 assert.ok(D.economic(g).growth[7]>growth)
 const copy=reload(g)
 assert.equal(D.brigades(copy),0)
 assert.ok(D.garrisoned(copy,3))
 step(copy,2);assert.equal(D.brigades(copy),0)
 step(copy);assert.equal(D.brigades(copy),1)
 assert.equal(copy.cards,114)
 assert.equal(D.occupy(copy,3),false)
 copy.lines[2].lv=1
 assert.ok(D.occupy(copy,1))
 for(const m of copy.markets)assert.equal(D.round(D.sum(m.others)+m.share),100)
 copy.queue.push({kind:'event',id:1})
 copy.lines[5].lv=7
 assert.equal(D.decree(copy,2),false)
}
console.log('Six product finales, market retention, orders, cooldowns and old saves passed')
