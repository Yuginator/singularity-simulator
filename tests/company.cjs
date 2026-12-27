// Run with node tests/company.cjs. No browser or dependencies required.
const {readFileSync}=require('node:fs')
const {runInNewContext}=require('node:vm')
const assert=require('node:assert/strict')
runInNewContext(readFileSync(__dirname+'/../site/sim.js','utf8')+'\n('+suite.toString()+')()', {assert,console})
function suite(){
 function startBoth(){
  assert.ok(commitProject(0,proposal(0)))
  assert.ok(commitProject(1,proposal(1)))
 }
 startBoth()
 const lab=g.lines[0]
 assert.equal(chance(),60)
 Math.random=()=>.60
 research(lab)
 assert.equal(g.iq,35)
 assert.equal(chance(),72)
 appoint(0,0)
 assert.equal(chance(),92)
 research(lab)
 assert.equal(g.iq,43)
 assert.equal(chance(),80)
 assert.equal(g.pity,0)
 appoint(1,1)
 assert.ok(speed(1)>1.35&&speed(1)<1.4)
 appoint(1,1,0)
 assert.equal(g.team[1],1)
 assert.ok(skill(0)>1.3)
 appoint(3,6,0,'联席')
 assert.ok(skill(0)>1.6)
 release(1)
 assert.ok(skill(0)>1.4&&skill(0)<1.5)
 assert.equal(chance(),89)
 assert.equal(g.titles[3],'联席')
 g.points=80
 for(const k of [0,3,7]){
  assert.ok(commission('idea',k))
  assert.ok(!commission('idea',1))
  while(g.programs[0])workOffices()
 }
 assert.equal(g.ideas.join(','),'0,3,7')
 g=fresh()
 const first=proposal(0)
 assert.equal(commitProject(0,{...first,resources:[0,3,3]}),false)
 assert.ok(commitProject(0,first))
 assert.equal(commitProject(1,{id:0,resources:[3,3,3]}),false)
 assert.equal(commitProject(0,{id:0,resources:[2,3,3]}),false)
 for(const r of [[1,3,3],[3,3,3],[2,3,2],[2,3,4]])assert.equal(commitProject(0,{id:1,resources:r}),false)
 assert.ok(commitProject(0,{id:1,resources:[2,2,3]}))
 assert.ok(commitProject(0,first))
 assert.ok(commitProject(1,proposal(1)))
 assert.equal(available().join(','),'0,0,0')
 g.next=20
 for(let i=0;i<3;i++)tick()
 assert.equal(available().join(','),'2,3,3')
 assert.equal(g.lines[0].done,3)
 assert.equal(g.lines[1].id,-1)
 g.queue=[];tick()
 assert.equal(g.roll.ok,false)
 assert.equal(available().join(','),'4,6,6')
 assert.ok(commitProject(0,proposal(0)))
 buy(0);buy(2)
 assert.equal(alloc(0).join(','),'2,3,3')
 g=fresh()
 for(const id of [0,2])assert.equal(validProject(0,{...proposal(0),id}),false)
 g.gen=4
 for(const id of [0,2])assert.ok(validProject(0,{...proposal(0),id}))
 assert.equal(candidates.length,12)
 candidates.forEach(([,stats])=>assert.equal(stats.length,5))
 weights.forEach(w=>assert.equal(w.reduce((a,b)=>a+b),100))
 assert.ok(fit(0,0)>fit(0,5))
 assert.ok(fit(1,1)>fit(1,0))
 g=fresh();delete g.principlesVersion;g.ideas=[6,11];g.points=2
 migratePrinciples();migratePrinciples()
 assert.equal(g.points,42);assert.equal(g.ideas.length,0)
 g=fresh();g.split=[2,3,3];g.lines=[{id:0,done:1},{id:0,done:0}]
 migrateProjects()
 assert.equal(alloc(0).join(','),'2,3,3')
 assert.equal(g.lines[1].id,-1)
 g=fresh()
 g.cash=1
 tick()
 assert.equal(g.fund,1)
 assert.equal(g.ended,false)
 g.queue=[];g.fund=3;g.cash=1;tick()
 assert.equal(g.ended,true)
 g=fresh();g.iq=100;g.apps=[{id:0,users:50000,lv:1,channel:0}];g.income=99
 report()
 assert.equal(g.won,true)
 g.foes[0].iq=110
 assert.equal(g.reports[0].board[0].iq,100)
 g=fresh()
 g.points=19
 resolveEvent(3,3)
 assert.equal(g.queue[0].idea,true)
 for(let event=0;event<events.length;event++){
  for(let j=2;j<events[event].length;j++){
   g=fresh();assert.equal(resolveEvent(event,j),true)
  }
 }
 // Public policy does not affect the first quarter. Sales restrictions apply
 // only to new buyers, while existing contracts and loyalty remain intact.
 g=fresh()
 g.apps=[{id:4,users:40000,loyal:10000,lv:1,channel:0}]
 g.week=13
 socialWeek(1)
 assert.ok(g.civic.open)
 g.civic.laws=[2]
 const receipts=sales(g.apps[0])
 assert.equal(policyEffect(4).reach,0)
 assert.ok(policyEffect(0).reach>0)
 acquire()
 assert.equal(users(),38200)
 assert.equal(believers(),10000)
 assert.ok(sales(g.apps[0])>0)
 g.civic.laws.push(1)
 assert.ok(sales(g.apps[0])<receipts*.71)
 g.civic.laws.push(4)
 assert.ok(policyEffect(4).reach>0)
 g.points=20
 assert.ok(commission('charter',2))
 assert.equal(g.civic.charter,-1)
 while(g.programs[0])workOffices()
 promote()
 socialWeek(0)
 assert.ok(believers()>10000&&believers()<=users())
 distribute(4,2)
 assert.ok(believers()<=users())
 const proposalFor=motion(5),restriction=motion(0)
 const before=voteForecast(proposalFor).probability,against=voteForecast(restriction).probability
 g.civic.opposition+=25
 assert.ok(voteForecast(proposalFor).probability<before)
 assert.ok(voteForecast(restriction).probability>against)
 g.civic.nextVote=30
 assert.ok(fileBill(5))
 assert.ok(lobby(0))
 assert.equal(lobby(1),false)
 Math.random=()=>0
 for(let j=0;j<4;j++){g.week++;socialWeek(0)}
 assert.ok(enacted(5))
 assert.ok(fileBill(5))
 Math.random=()=>.999
 for(let j=0;j<4;j++){g.week++;socialWeek(0)}
 assert.ok(enacted(5))
 assert.equal(g.civic.history.length,2)
 // Older two-project saves, six concurrent lines and same-generation results.
 g=fresh()
 g.lines.length=2;delete g.market;delete g.programs
 expandCompany()
 assert.equal(g.lines.length,6)
 g.iq=55;g.res=[6,6,6]
 for(let i=0;i<6;i++){
  if(i===3)assert.ok(!commitProject(i,{id:0,resources:[1,1,1]}))
  assert.ok(commitProject(i,{...proposal(i),resources:[1,1,1]}))
 }
 assert.equal(available().join(','),'0,0,0')
 assert.equal(finance().dev.toFixed(2),'8.85')
 assert.equal(new Set([1,3,5].map(i=>g.lines[i].id)).size,3)
 Math.random=()=>0
 for(let i=0;i<11;i++){tick();g.queue=[]}
 assert.equal(g.gen,2)
 assert.equal(g.iq,71)
 assert.equal(g.apps.length,3)
 assert.equal(available()[0],6)
 // Same launch, same installed base, different company decisions.
 function contest(pr,shield){
  g=fresh();g.week=6;g.iq=45
  g.apps=[{id:0,users:20000,loyal:3000,lv:1,channel:0}]
  if(pr)appoint(0,4,4)
  if(shield)g.market.shield=6
  Math.random=()=>.99
  const lead=compete(),rival=g.foes[lead-1],prior=rival.users
  acquire(lead)
  const q=g.queue[0],r=q.hit
  assert.equal(rival.users-prior,r.lost+r.diverted)
  assert.ok(users()>=believers())
  assert.ok(r.revenue>0)
  const n=returnOffer(q),total=users()+rival.users
  recover()
  assert.equal(users()+rival.users,total)
  assert.equal(g.cash,pr?167:177)
  assert.equal(g.queue.length,0)
  return [r.lost,r.diverted,round(r.revenue),n]
 }
 const idleTeam=contest(false,false),publicTeam=contest(true,false),protectedTeam=contest(true,true)
 console.log({idleTeam,publicTeam,protectedTeam})
 assert.ok(idleTeam[0]>publicTeam[0]&&publicTeam[0]>protectedTeam[0])
 assert.ok(idleTeam[2]>protectedTeam[2])
 g=fresh();g.points=100;g.ideas=[0,3,6]
 pledge(0);g.iq+=8;g.week=7;judgePledge();assert.ok(g.pledge)
 g.week++;judgePledge();assert.equal(g.res[1],10)
 pledge(0);assert.ok(commission('idea',2))
 assert.ok(commission('pr',0))
 assert.ok(!commission('idea',4))
 for(let i=0;i<4;i++){workOffices();judgePledge();g.week++}
 assert.equal(g.pledge,null);assert.equal(g.rep,57)
 assert.ok(!has(0)&&has(2)&&has(3)&&has(6))
 assert.ok(liveCampaign('shield'))
 // Every node can be reached from a new company by following its parents.
 function finishIdea(id){
  assert.ok(commission('idea',id),policies[id][0])
  while(g.programs[0])workOffices()
 }
 for(let id=0;id<policies.length;id++){
  g=fresh();g.civic.open=true;g.points=500
  if(id>=9)assert.equal(commission('idea',id),false)
  for(const k of lineage(id)){
   if(k===46){g.civic.charter=2;g.civic.laws.push(6)}
   finishIdea(k)
   assert.ok(has(k))
  }
  assert.ok(Number.isFinite(finance().net))
  assert.ok(Number.isFinite(chance(1)))
  assert.ok(Number.isFinite(policyEffect(0).reach))
 }
 g=fresh();g.points=500;g.civic.open=true;g.civic.nextVote=100
 finishIdea(4);finishIdea(25);finishIdea(27)
 assert.ok(!resolveEvent(9,2))
 finishIdea(45)
 assert.ok(policyEffect(0,2).reach>0&&policyEffect(0,2).reach<.6)
 finishIdea(26)
 assert.ok(has(4)&&!has(25)&&!has(27)&&!has(45))
 assert.ok(!fileBill(6))
 finishIdea(28)
 assert.ok(!commission('idea',46))
 Math.random=()=>0
 assert.ok(fileBill(6));resolveBill()
 assert.ok(monopoly())
 assert.ok(!commission('idea',3))
 const oldIQ=g.foes.map(f=>f.iq).join()
 compete();assert.equal(g.foes.map(f=>f.iq).join(),oldIQ)
 g.civic.charter=2;finishIdea(46)
 assert.equal(modifier('faith'),100)
 g.week=g.civic.review;socialWeek(0)
 assert.equal(g.civic.bill.id,6)
 resolveBill()
 assert.ok(!has(46)&&!monopoly())
 finishIdea(3)
 assert.ok(!has(4)&&!has(28))
 g=fresh();g.points=500;g.ideas=[7];expandCompany()
 finishIdea(38);finishIdea(40)
 assert.ok(!validProject(0,proposal(0)))
 assert.ok(validProject(1,proposal(1)))
 finishIdea(38);assert.ok(validProject(0,proposal(0)))
 assert.ok(!has(40))
 // Verify repeatability of cash flow and quarterly bookkeeping over 100 seeded companies.
 let seed=444
 Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<100;i++){
  g=fresh()
  appoint(0,i%2?0:6)
  for(let w=1;w<=104&&!g.ended;w++){
   for(let i=0;i<2;i++)if(g.lines[i].id<0)commitProject(i,proposal(i))
   tick()
   while(g.queue.length){
    const q=g.queue.shift()
    if(q.event!=null&&events[q.event].length>2)resolveEvent(q.event,3)
   }
   if(g.points>=20&&g.ideas.length<3)commission('idea',[i%2,3,7][g.ideas.length])
   assert.equal(board().length,7)
   assert.equal(new Set(g.team.filter(k=>k>=0)).size,1)
   assert.ok(Number.isFinite(g.cash)&&Number.isFinite(users()))
   assert.ok(Math.abs(g.cash-(180+80*g.fund+g.reports.reduce((s,q)=>s+q.profit,0)+g.income-g.cost))<.001)
  }
 }
}
console.log('Company simulation checks passed')
