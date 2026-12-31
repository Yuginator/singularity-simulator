// A report is a historical snapshot. Never dereference a past employee slot
// when displaying it: those slots can be recycled after a departure.
function Quarterly({round,cents,cap,researchScore,modelRank,dominates,productJob,nonCommercial}){
 const personKey=typeof module!=='undefined'?require('./core/people.js'):People
 function snapshot(g){
  const score=researchScore(g),powers=g.foes.map(r=>r.business.closed?-1:r.power),best=Math.max(0,...powers)
  return {score,rank:modelRank(g),best,leader:powers.indexOf(best),
   society:[round(g.unemployment),round(cap(g.support)),round(cap(g.reg)),round(cap(g.control))]}
 }
 function totals(row){
  return [row.income,cents(row.cost+row.opening+row.releaseFees)]
 }
 // Open before the first debit, including a launch between weekly ticks.
 function open(g){
  return g.period??={since:g.week,start:snapshot(g),people:[],weekly:[],
   lines:g.lines.map((t,id)=>({level:t.lv,base:g.books?totals(g.books.lines[productJob(id)]):[0,0],leaders:[]}))}
 }
 function identity(g,k){
  return personKey.snapshot(g,k)
 }
 function week(g,f){
  const p=open(g)
  p.weekly.push(f.net)
  g.lines.forEach((t,id)=>{
   if(t.lead===-1||!t.lv&&!t.run)return
   const records=p.lines[id].leaders
   let person=records.find(a=>a.k===t.lead&&(t.lead<0||personKey.matches(g,t.lead,a)))
   if(!person){
    person=t.lead===-2?{name:g.name,k:-2,weeks:0}:{...identity(g,t.lead),weeks:0}
    records.push(person)
   }
   person.weeks++
  })
 }
 function recordReputation(g,k,before,after,event){
  const people=open(g).people
  let person=people.find(a=>a.k===k&&personKey.matches(g,k,a))
  if(!person){person={...identity(g,k),before,events:[]};people.push(person)}
  person.after=after
  person.events.push(event)
 }
 function close(g,onProfitLeader){
  const {since,start,lines,people,weekly}=g.period
  const prev=g.reports?.[0]
  const full=since===g.week-12
  const active=[]
  for(const [id,t] of g.lines.entries()){
   if(nonCommercial(id))continue
   const {level,base,leaders}=lines[id]
   const end=totals(g.books.lines[productJob(id)])
   const income=cents(end[0]-base[0]),cost=cents(end[1]-base[1]),net=cents(income-cost)
   if(!t.lv&&!t.run&&!cost&&!income)continue
   const owner=leaders.sort((a,b)=>b.weeks-a.weeks)[0]
   const old=prev?.full&&full?prev.lines.find(x=>x.id===id):null
   // Older saves can only prove a first profit for a newly launched product.
   if(t.profitable==null&&(since===1||level===0))t.profitable=false
   const firstProfit=full&&net>0&&t.profitable===false
   if(full&&net>0)t.profitable=true
   const losses=full&&net<0?(old?.losses||0)+1:0
   const badge=firstProfit?'首次盈利':losses>=2?'连续 '+losses+' 季亏损':
    old?.net>0&&net<0?'转亏':old?.net<0&&net>0?'扭亏为盈':level===0&&t.lv?'新上线':''
   active.push({id,income,cost,net,losses,badge,level,end:t.lv,owner:owner||null})
  }
  const top=active.filter(t=>t.net>0).sort((a,b)=>b.net-a.net)[0]
  if(top&&full){
   top.top=true
   onProfitLeader(g,top)
  }
  const report={week:g.week,since,full,income:round(g.rev),cost:round(g.spent),cash:g.cash,
   count:dominates(g),stage:g.stage,tier:g.company.tier,name:g.name,
   start,...snapshot(g),weekly,lines:active,people}
  if(g.period.launches)report.launches=g.period.launches
  delete g.period
  return report
 }
 return {open,week,recordReputation,close}
}
if(typeof module!=='undefined')module.exports=Quarterly
