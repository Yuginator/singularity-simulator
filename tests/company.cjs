// Run with node tests/company.cjs. No browser or dependencies required.
const {readFileSync}=require('node:fs')
const {runInNewContext}=require('node:vm')
const assert=require('node:assert/strict')
runInNewContext(readFileSync(__dirname+'/../site/sim.js','utf8')+'\n('+suite.toString()+')()', {assert,console})
function suite(){
 function startBoth(){
  assert.ok(commitProject(0,proposal(0)))
  assert.ok(commitProject(3,proposal(3)))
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
 assert.ok(speed(3)>1.35&&speed(3)<1.4)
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
 assert.deepEqual(first.resources,[3,4,5])
 for(const r of [[2,4,5],[3,3,5],[3,4,4]])assert.equal(commitProject(0,{...first,resources:r}),false)
 assert.ok(commitProject(0,first))
 assert.equal(eta(0),'18 周')
 assert.equal(commitProject(3,{id:0,resources:[4,3,3]}),false)
 assert.equal(commitProject(0,{id:0,resources:[3,4,5]}),false)
 for(const r of [[2,4,5],[4,4,5],[3,4,4],[3,4,6]])assert.equal(commitProject(0,{id:1,resources:r}),false)
 assert.ok(commitProject(0,{id:1,resources:[3,5,5]}))
 assert.ok(commitProject(0,first))
 assert.ok(commitProject(3,proposal(3)))
 assert.equal(available().join(','),'1,1,1')
 g.lines[3].stopAfter=true
 g.next=40
 for(let i=0;i<3;i++)tick()
 assert.equal(available().join(','),'3,4,4')
 assert.equal(g.lines[0].done,3)
 assert.equal(g.lines[3].id,-1)
 assert.ok(g.lines[3].saved)
 for(let w=4;w<=18;w++){
  g.queue=[];tick()
  if(w===9){assert.equal(g.queue[0].review,0);reviewLab(0)}
  if(w<18)assert.equal(g.lines[0].id,1)
 }
 assert.equal(g.roll.ok,false)
 assert.equal(available().join(','),g.res.join(','))
 g.queue=[]
 assert.ok(commitProject(0,proposal(0)))
 buy(0);buy(2)
 assert.equal(alloc(0).join(','),'3,4,5')
 g=fresh()
 for(const id of [0,2])assert.equal(validProject(0,{...proposal(0),id}),false)
 g.gen=4
 for(const id of [0,2])assert.ok(validProject(0,{id,resources:minimum(0,id)}))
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
 g.points=100;g.ideas=[4];g.doctrines=[26,28];g.apps[0].sym=5000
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
 g.civic.nextVote=50
 assert.ok(fileBill(5))
 assert.ok(lobby(0))
 assert.equal(lobby(1),false)
 Math.random=()=>0
 for(let j=0;j<12;j++){g.week++;socialWeek(0)}
 assert.ok(enacted(5))
 assert.ok(fileBill(5))
 Math.random=()=>.999
 for(let j=0;j<12;j++){g.week++;socialWeek(0)}
 assert.ok(enacted(5))
 assert.equal(g.civic.history.length,2)
 // Legacy saves and three independent model generations.
 g=fresh()
 g.lines=[idle(1),idle(0)];delete g.roadmap;delete g.market;delete g.programs
 expandCompany()
 assert.equal(g.lines.length,10)
 g.iq=55;g.res=[11,14,17];g.cash=500;g.next=100
 for(let i=0;i<6;i++){
  if(i===4)assert.ok(!commitProject(i,{id:0,resources:[1,1,1]}))
  assert.ok(commitProject(i,{...proposal(i),resources:minimum(i,choiceId(i))}))
  if(isProduct(i))g.lines[i].stopAfter=true
 }
 assert.equal(available().join(','),'0,0,0')
 assert.equal(finance().dev.toFixed(2),'10.20')
 assert.equal(new Set([3,4,5].map(i=>g.lines[i].id)).size,3)
 Math.random=()=>0
 for(let i=0;i<18;i++){tick();g.queue=[]}
 assert.equal(g.gen,2)
 assert.equal(g.iq,63)
 assert.equal(g.models.map(m=>m.gen).join(),'1,1')
 assert.equal(g.models.map(m=>m.score).join(),'40,16')
 assert.equal(g.apps.length,3)
 assert.equal(available()[0],11)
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
  assert.equal(g.cash,pr?247:257)
  assert.equal(g.queue.length,0)
  return [r.lost,r.diverted,round(r.revenue),n]
 }
 const idleTeam=contest(false,false),publicTeam=contest(true,false),protectedTeam=contest(true,true)
 console.log({idleTeam,publicTeam,protectedTeam})
 assert.ok(idleTeam[0]>publicTeam[0]&&publicTeam[0]>protectedTeam[0])
 assert.ok(idleTeam[2]>protectedTeam[2])
 g=fresh();g.points=100;g.ideas=[0,3,6]
 pledge(0);g.iq+=8;g.week=7;judgePledge();assert.ok(g.pledge)
 g.week++;judgePledge();assert.equal(g.res[1],12)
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
 assert.ok(validProject(3,proposal(3)))
 finishIdea(38);assert.ok(validProject(0,proposal(0)))
 assert.ok(!has(40))
 // Resource staging, generation scaling, migration and review effects.
 g=fresh()
 for(let j=0;j<3;j++)for(let x=0;x<minimum(0,1)[j];x++)assert.ok(shiftResource(0,j,1))
 assert.ok(prepared(0))
 assert.ok(shiftResource(0,0,-1));assert.ok(!prepared(0))
 shiftResource(0,0,1);tick()
 assert.ok(!shiftResource(0,0,-1));assert.ok(!shiftResource(0,2,1))
 assert.ok(shiftResource(0,1,1))
 assert.ok(shiftResource(officeBay+1,0,1));assert.ok(shiftResource(officeBay+1,1,1))
 assert.ok(commission('pr',0));assert.ok(!shiftResource(officeBay+1,0,-1))
 workOffices();workOffices();assert.equal(g.benches[1].join(),'0,0,0')
 g=fresh();g.lines[0]={id:1,target:2,resources:[2,3,3],done:2}
 delete g.roadmap;delete g.factory;delete g.benches;expandCompany();expandCompany()
 assert.equal(g.lines[0].done/need(0),.5)
 assert.ok(validProject(0,proposal(0)))
 g.queue=[{review:0}];reviewLab(1)
 assert.equal(odds(g.lines[0]),74);assert.equal(need(0),21)
 g=fresh();g.gen=4
 assert.deepEqual(minimum(0,2),[5,6,9])
 assert.ok(projectSpeed(0,[100,100,100])<=1.5)
 for(let k=0;k<countermoves.length;k++){
  g=fresh();g.apps=[{id:0,channel:0,lv:1,users:2000}]
  appoint(0,3,3);commitProject(0,proposal(0))
  const duel=Math.floor(k/2)+1,hit={id:duel,products:[[0,100]]}
  g.market.last={hits:[hit]};g.market.history=[g.market.last]
  g.queue=[{duel,hit}];counter((k+2)%12)
  assert.ok(g.queue.length)
  counter(k);assert.ok(!g.queue.length)
  assert.ok(Number.isFinite(finance().net))
 }
 // All six launch plans reserve the PR staff until release.
 for(let id=1;id<=6;id++){
  g=fresh();g.market.id=id;g.market.due=3;g.next=50
  g.apps=[{id:0,lv:1,channel:0,users:2000}]
  assert.ok(!planLaunch())
  assert.ok(shiftResource(officeBay+1,0,1)&&shiftResource(officeBay+1,1,1))
  assert.ok(planLaunch());assert.ok(!planLaunch())
  assert.ok(!commission('pr',0)&&!shiftResource(officeBay+1,0,-1))
  assert.equal(available()[0],5)
  for(let i=0;i<3;i++)tick()
  assert.equal(g.queue[0].plan,id)
  assert.ok(!g.market.plan&&!g.programs[1])
  assert.equal(available().join(),g.res.join())
 }
 g=fresh()
 assert.ok(shiftResource(3,0,1))
 assert.equal(choiceId(4),1)
 assert.ok(!commitProject(4,{id:0,resources:[1,1,1]}))
 assert.ok(shiftResource(3,0,-1))
 assert.equal(choiceId(3),0)
 // Sympathy must precede loyalty, including during the first quarter.
 g=fresh();g.apps=[{id:0,users:3000,channel:0,lv:1}];g.points=500
 socialWeek(0);assert.equal(sympathizers(),0)
 finishIdea(4)
 g.week++;socialWeek(0)
 assert.ok(sympathizers()>0);assert.equal(believers(),0)
 g.week++;socialWeek(0)
 assert.ok(believers()>0&&!g.civic.open)
 assert.ok(!commission('charter',2))
 for(const [index,[anchor]] of charters.entries()){
  g=fresh();g.civic.open=true;g.points=500
  g.apps=[{id:0,users:5000,loyal:99,channel:0,lv:1}]
  assert.equal(lineage(anchor).length,3)
  for(const id of lineage(anchor))finishIdea(id)
  assert.ok(!commission('charter',index))
  g.apps[0].loyal=100
  assert.ok(commission('charter',index))
  for(let w=0;w<7;w++)workOffices()
  assert.equal(g.civic.charter,-1)
  workOffices()
  assert.equal(g.civic.charter,index)
  assert.equal(believers(),100)
  finishIdea(parentOf(anchor))
  assert.equal(g.civic.charter,-1)
  assert.equal(believers(),100)
  for(let i=0;i<15;i++){
   g.week++;socialWeek(0)
   assert.ok(believers()+sympathizers()<=users())
  }
 }
 g=fresh();g.civic.open=true;g.civic.nextVote=100
 assert.ok(fileBill(0,true))
 const proposed=g.civic.bill
 const start=voteForecast(proposed),bank=g.cash
 assert.ok(lobby(0));assert.equal(g.cash,bank)
 assert.deepEqual(voteForecast(proposed),start)
 talkWeek(proposed)
 assert.equal(g.cash,bank-.5)
 assert.equal(voteForecast(proposed).scores[0],start.scores[0]-1)
 assert.ok(lobby(0));talkWeek(proposed)
 assert.equal(proposed.lobby[0],1)
 assert.equal(g.cash,bank-.5)
 assert.ok(lobby(0))
 for(let i=1;i<=8;i++)talkWeek(proposed)
 assert.equal(g.cash,bank-4)
 assert.equal(proposed.talks[0].active,false)
 assert.equal(lobby(0),false)
 g=fresh();g.civic.open=true;g.civic.charter=1;g.civic.nextVote=100
 g.apps=[{id:0,users:100,loyal:60,lv:1,channel:0}]
 assert.ok(fileBill(0,true))
 const existing=g.civic.bill
 existing.left=3;existing.lobby[0]=24;delete existing.trend;delete existing.talks
 expandCompany();expandCompany()
 assert.equal(existing.left,3);assert.equal(existing.lobby[0],24);assert.equal(existing.talks[0].active,false)
 assert.equal(charterType(),1);assert.equal(believers(),60)
 // One permanent bench per series, no duplicated targets or shared pity.
 g=fresh();g.res=[18,24,30]
 const targets=new Set()
 for(let i=0;i<3;i++){
  assert.ok(commitProject(i,proposal(i)))
  const l=g.lines[i]
  targets.add(modelLabel(i,l.target))
  assert.ok(!shiftResource(i,0,-1)&&!shiftResource(i,2,-1))
  assert.ok(chance(1,0,i,l.resources.map(n=>n+1))>odds(l))
 }
 assert.equal(targets.size,3)
 assert.ok(!commitProject(3,{id:1,resources:[3,4,5]}))
 const visual=productBay(2),infra=()=>finance().infra
 g.apps=[{id:0,users:20000,lv:1,channel:0}]
 const costBefore=infra()
 assert.ok(!validProject(visual,proposal(visual)))
 Math.random=()=>.999
 research(g.lines[0])
 assert.equal(g.pity,12)
 assert.equal(modelState(1).pity,0)
 Math.random=()=>0
 research(g.lines[1]);research(g.lines[2])
 assert.equal(g.pity,12);assert.equal(g.iq,35)
 assert.ok(infra()<costBefore)
 assert.ok(validProject(visual,proposal(visual)))
 assert.ok(projectSpeed(visual,[2,3,3])>1)

 // Stopping, reserving, and retrying are distinct. Loading never awards a stage.
 function roundTrip(){
  const save=JSON.stringify(g)
  g=JSON.parse(save);expandCompany()
  assert.equal(JSON.stringify(g),save)
 }
 function week(){
  g.queue=[];tick()
  assert.ok(!g.ended)
  assert.ok(available().every(v=>v>=0))
 }
 const code=productBay(1),heart=productBay(6)
 g=fresh();g.next=100;g.cash=1000
 appoint(0,1,lineJob(1));appoint(1,4,lineJob(6))
 appoint(2,7,lineJob(1))
 assert.equal(g.team[2],-1)
 for(const i of [code,heart])assert.ok(commitProject(i,proposal(i)))
 const codeSpeed=speed(code),heartSpeed=speed(heart)
 appoint(0,1,5);assert.ok(speed(code)<codeSpeed);assert.equal(speed(heart),heartSpeed)
 appoint(0,1,lineJob(1))
 g.lines[code].stopAfter=true
 roundTrip()
 for(let w=0;w<3;w++)week()
 assert.equal(level(1),1);assert.equal(level(6),1)
 assert.equal(g.lines[code].saved.join(),'2,3,3')
 assert.equal(g.lines[heart].resources.join(),'2,3,3')
 assert.ok(prepared(heart));assert.ok(!prepared(code))
 assert.equal(g.jobs.join(),'7,12,-1,-1,-1,-1')
 assert.equal(available().join(),[4,g.res[1]-3,6].join())
 assert.equal(g.queue.length,0)
 assert.ok(commitProject(0,proposal(0)))
 assert.ok(!resumeLine(code))
 assert.equal(g.lines[code].saved.join(),'2,3,3')
 buy(0);buy(1);buy(2)
 assert.ok(resumeLine(code));assert.ok(!resumeLine(code))
 roundTrip();week()
 assert.ok(g.lines[heart].done>0&&g.lines[code].done>0)
 assert.ok(!pauseLine(code));assert.ok(!shiftResource(code,2,-1))
 assert.ok(!commitProject(code,{id:1,resources:[1,3,3]}))
 assert.ok(!commitProject(3,{id:0,resources:[2,3,3]}))

 // Gated continuations retain their allocations. No fee until the stage starts.
 g=fresh();g.cash=1000;g.next=100
 assert.ok(commitProject(code,proposal(code)))
 for(let w=0;w<25&&level(1)<3;w++)week()
 assert.equal(level(1),3)
 assert.match(waitingFor(code),/42/)
 assert.equal(finance().dev,0)
 assert.equal(available().join(),[4,g.res[1]-3,6].join())
 roundTrip();week();assert.equal(level(1),3)
 g.iq=49;g.cash=.5
 assert.equal(waitingFor(code),'资金不足')
 assert.equal(finance().dev,0)
 g.cash=1000;week();assert.ok(g.lines[code].done>0)
 for(let w=0;w<40&&!autonomous();w++)week()
 assert.ok(autonomous())
 assert.equal(available().join(),g.res.join())
 assert.equal(finance().payroll,0)
 assert.ok(!commitProject(code,proposal(code)))
 roundTrip();week()
 assert.equal(app(1).lv,5)
 assert.equal(g.log.filter(([,tag])=>tag==='全线完成').length,1)
 g.res=[0,15,18]
 for(const i of [0,1,2,heart]){
  assert.ok(commitProject(i,proposal(i)))
  assert.equal(alloc(i)[0],0)
  assert.ok(speed(i)>0)
 }
 g.market.due=g.week+4
 assert.ok(shiftResource(officeBay+1,1,1));assert.ok(planLaunch())
 g.civic.open=true;g.civic.laws=[2]
 assert.equal(policyEffect(1,0,30000).reach,0)
 assert.ok(displacement(1)>1)
 g=fresh();g.cash=1.5
 for(const i of [3,code])for(let j=0;j<3;j++)assert.ok(shiftResource(i,j,1))
 assert.equal(waitingFor(code),'资金不足');assert.equal(finance().dev,1)
 week();assert.equal(g.lines[3].id,0);assert.ok(g.lines[code].staged)
 week();assert.equal(g.lines[code].id,1)

 // Every route can finish unattended. Final abilities persist in operation.
 for(const id of catalog.keys()){
  g=fresh();g.iq=100;g.cash=2000;g.next=200;g.market.due=200
  const i=productBay(id)
  assert.ok(commitProject(i,proposal(i)))
  for(let w=0;w<60&&!complete(id);w++){
   const stage=level(id)
   week()
   if(stage!==level(id)){
    assert.equal(level(id),stage+1)
    if(!complete(id))assert.equal(alloc(i).join(),'2,3,3')
    roundTrip()
   }
  }
  assert.equal(level(id),5)
  assert.equal(available().join(),g.res.join())
  assert.ok(app(id).users>0&&sales(app(id))>0)
  if(id===0){const d=g.res[1];week();assert.ok(g.res[1]>d)}
  if(id===2){
   g.foes[3].delta=10
   acquire(4)
   assert.equal(g.market.last.hits[0].diverted,0)
  }
  if(id===3){
   Math.random=()=>.999
   assert.ok(commitProject(0,proposal(0)))
   g.lines[0].done=need(0)-.1;week()
   assert.equal(g.lines[0].done,need(0)/2)
   g.lines[0].done=need(0)-.1;week()
   assert.equal(g.lines[0].id,-1)
   Math.random=()=>0
  }
  if(id===4){const c=g.res[2];for(let w=0;w<4;w++)week();assert.equal(g.res[2],c+2)}
  if(id===5){g.job=9;socialWeek(0);assert.ok(g.job<8.7)}
  if(id===6){
   g.ideas=[5];app(id).users=5000
   communityWeek();assert.ok(sympathizers()>0);assert.equal(believers(),0)
   communityWeek();assert.ok(believers()>0)
   g.apps.push({id:1,users:1000,sym:1000,channel:0,lv:1})
   g.foes[0].delta=10;acquire(1)
   assert.equal(g.market.last.hits[0].products.find(p=>p[0]===1)[1],0)
   assert.ok(believers()+sympathizers()<=users())
  }
 }
 // Migrate a six-slot factory with two simultaneous reviews and a high-level app.
 g=fresh();delete g.roadmap;delete g.models
 g.res=[16,24,25];g.apps=[{id:1,users:5000,lv:8,channel:1,loyal:900}]
 g.team[0]=1;g.jobs[0]=1
 const oldLab=()=>({id:1,target:2,done:9,resources:[3,4,5]})
 g.lines=[oldLab(),{id:1,done:6,resources:[2,3,3]},oldLab(),idle(0),oldLab(),idle(0)]
 g.queue=[{review:2},{review:4}]
 const oldFree=available().join()
 expandCompany()
 assert.equal(available().join(),oldFree)
 for(const i of [0,1,2,code])assert.equal(g.lines[i].done/need(i),.5)
 assert.equal(g.jobs[0],lineJob(1));assert.equal(app(1).users,5000);assert.equal(believers(),900)
 assert.equal(g.queue.map(q=>q.review).join(),'1,2')
 roundTrip()
 reviewLab(0);reviewLab(1)
 assert.ok(g.lines[1].reviewed&&g.lines[2].reviewed)
 assert.equal(g.lines[2].adjust,14)
 // Verify repeatability of cash flow and quarterly bookkeeping over 100 seeded companies.
 let seed=444
 Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<100;i++){
  g=fresh()
  appoint(0,i%2?0:6)
  for(let w=1;w<=104&&!g.ended;w++){
   for(const i of [0,3])if(g.lines[i].id<0&&!g.lines[i].staged)commitProject(i,proposal(i))
   tick()
   while(g.queue.length){
    if(g.queue[0].review!=null){reviewLab(0);continue}
    const q=g.queue.shift()
    if(q.event!=null&&events[q.event].length>2)resolveEvent(q.event,3)
   }
   if(g.points>=20&&g.ideas.length<3)commission('idea',[i%2,3,7][g.ideas.length])
   assert.equal(board().length,7)
   assert.equal(new Set(g.team.filter(k=>k>=0)).size,1)
   assert.ok(Number.isFinite(g.cash)&&Number.isFinite(users()))
   assert.ok(Math.abs(g.cash-(260+80*g.fund+g.reports.reduce((s,q)=>s+q.profit,0)+g.income-g.cost))<.001)
  }
 }
}
console.log('Company simulation checks passed')
