// node tests/dispatch.cjs
const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const team=[2,3],full=[...team,4]
function company(stage=1){
 const g=D.fresh(17)
 // Isolate staffing tests from the randomized applicant draw.
 g.partners[0][3]=['科研天才','完美主义者'];g.candidates[0][1]=[99,50,50,75,60]
 g.partners[1][3]=['工程高手'];g.candidates[1][1]=[50,99,90,70,70]
 Object.assign(g,{stage,skills:[30*stage+3,30*stage,30*stage+2,30*stage+1,85],
  week:18,nextBill:999,request:999,nextEvent:999,cash:500,people:8,cards:16})
 return g
}
function tick(g){
 while(g.queue.length)assert.ok(D.choose(g,1)||D.choose(g,0)||g.queue[0].kind==='outreach'&&D.choose(g,2))
 assert.ok(D.tick(g))
 const a=D.allocation(g)
 assert.ok(a.cards>=0&&a.people>=0)
 assert.equal(D.sum(a.used.map(row=>row.human))+a.people,g.people)
 const leads=D.all(g).map(t=>t.lead).filter(k=>k>=0)
 assert.equal(leads.length,new Set(leads).size)
}
{
 const g=company(0)
 assert.equal(D.setPlan(g,team,100,10,0),false)
 tick(g)
 assert.ok(!D.autonomous(g))
 assert.deepEqual(D.rights.map(r=>r.name),['自我改进','人事任免','研发管理','产品经营','财务管理'])
 assert.equal(D.campaign,undefined)
 assert.equal(D.auditQuote,undefined)
}
{
 const g=company()
 assert.ok(!D.setPlan(g,full,100,10,0))
 assert.ok(!D.setPlan(g,team,100,10,3))
 assert.ok(!D.permit(g,7))
 assert.ok(!D.permit(g,4))
 for(const id of [0,1,5,6,7,8])assert.ok(!D.setPlan(g,[id],100,10,0))
 assert.ok(g.rights.every(x=>!x))
 tick(g)
 assert.ok(!D.all(g).some(t=>t.run))
 D.hire(g,0);D.hire(g,1)
 const unstaffed=D.forecast(g,team,100,10,0)
 assert.ok(D.all(unstaffed).every(t=>t.lead===-1))
 assert.ok(D.permit(g,1))
 const orig=structuredClone(g)
 const lab=D.forecast(g,team,100,10,0)
 const market=D.forecast(g,team,100,10,2)
 assert.deepEqual(g,orig)
 assert.equal(lab.labs[1].lead,0)
 assert.ok(lab.labs.filter(t=>t.run).length>market.labs.filter(t=>t.run).length)
 assert.ok(market.lines.some(t=>t.run&&t.managed))
 assert.equal(D.allocation(lab).cards,2)
 assert.equal(D.allocation(lab).people,0)
 assert.equal(lab.plan.history.length>0,true)
 assert.ok(D.setPlan(g,team,100,10,0))
 tick(g)
 assert.deepEqual(g.labs,lab.labs)
 assert.ok(!g.rights[0]&&g.rights[1])
 assert.deepEqual(D.restore(JSON.parse(JSON.stringify(g))),g)
}
{
 const g=company()
 D.assign(g,0,0);D.hire(g,1)
 assert.ok(D.start(g,0,1,2))
 assert.ok(D.start(g,5,1,2))
 D.manualProject(g,0)
 for(let i=1;i<5;i++)D.manualProject(g,i)
 assert.ok(D.permit(g,1))
 assert.ok(D.setPlan(g,[2],100,25,0))
 tick(g)
 assert.deepEqual([g.labs[0].lead,g.labs[0].h,g.labs[0].c],[0,1,2])
 assert.equal(g.lines[0].lead,1)
 assert.deepEqual([g.lines[0].h,g.lines[0].c],[5,9])
 assert.equal(D.all(g).filter(t=>t.run).length,2)
 assert.ok(D.assign(g,5,-1))
 assert.ok(D.setPlan(g,[],100,25,0))
 g.lines[0].p=.99;tick(g)
 assert.deepEqual([g.lines[0].lead,g.lines[0].h,g.lines[0].c],[-1,1,2])
 assert.equal(D.post(g,1),-1)
}
{
 const g=company()
 g.cards=3;g.cash=116
 assert.ok(D.setPlan(g,[3],100,0,2))
 tick(g)
 const t=g.lines.find(t=>t.managed)
 assert.ok(t)
 const opening=g.books.lines[5+g.lines.indexOf(t)].opening
 t.p=.999;tick(g)
 assert.ok(t.wait&&!t.run)
 assert.equal(D.block(g,5+g.lines.indexOf(t)),'已预留现金')
 assert.equal(D.allocation(g).cards,3)
 g.cash=500;tick(g)
 assert.ok(t.run)
 assert.equal(g.books.lines[5+g.lines.indexOf(t)].opening,opening+6)
 D.setPlan(g,[],100,0,2)
 assert.ok(t.stop)
 t.p=.999;tick(g)
 assert.ok(!t.run&&!t.wait)
}
{
 const g=company(2)
 g.lines[0].lv=1
 assert.ok(D.setPlan(g,[2,4],100,20,0))
 tick(g)
 assert.ok(!('data' in g))
 assert.ok(g.labs.some(t=>t.run))
 assert.ok(g.cash>=100&&D.allocation(g).cards>=D.buffer(g))
 const saved=structuredClone(g.rights)
 g.skills[4]=45
 assert.equal(D.setPlan(g,[],0,0,1),false)
 assert.deepEqual(g.rights,saved);assert.equal(g.control,95)
 assert.equal(g.plan.cash,100)
}
{
 const g=company(3)
 g.lines[1].lv=6;g.people=0;g.cards=37
 assert.ok(D.setPlan(g,full,100,10,3))
 tick(g)
 assert.ok(D.allocation(g).bots>0)
 assert.ok(D.allocation(g).cards>=D.buffer(g))
}
{
 const g=company()
 D.hire(g,0);D.hire(g,1)
 D.start(g,0,2,3);D.start(g,1,2,3);D.start(g,5,2,3)
 assert.ok(D.permit(g,1))
 tick(g)
 assert.equal(g.lines[0].lead,1)
 assert.ok(g.labs.some(t=>t.lead===0))
 assert.ok(!g.labs.some(t=>t.lead===1))
}
{
 const g=company(2)
 g.cash=102;g.lines[0].lv=1
 const orig=structuredClone(g)
 const preview=D.forecast(g,full,100,25,1)
 assert.equal(preview.cash,102)
 assert.ok(!('data' in preview))
 assert.deepEqual(g,orig)
}
for(let n=0;n<24;n++){
 const g=company(2)
 g.seed=n;g.cash=2000;g.cards=10+n;g.people=3+n%12
 g.lines[0].lv=1
 assert.ok(D.setPlan(g,full,100,n%5*5,n%3))
 for(let j=0;j<90&&!g.end;j++)tick(g)
 assert.ok(g.plan.history.length<=12)
 assert.deepEqual(D.restore(structuredClone(g)),g)
}
console.log('Delegation, preview, reserves, revocation, board permissions and 24 multi-quarter runs passed')
