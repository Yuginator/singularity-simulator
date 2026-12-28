// A report is a historical snapshot. Never dereference a past employee slot
// when displaying it: those slots can be recycled after a departure.
function Quarterly({round,cents,cap,products,stages,skills,maxLevel,researchScore,modelRank,stage,dominates}){
 function snapshot(g){
  const score=researchScore(g),powers=g.foes.map(r=>r.power),best=Math.max(...powers)
  return {score,rank:modelRank(g),best,leader:powers.indexOf(best),
   society:[round(g.unemployment),round(cap(g.support)),round(cap(g.reg)),round(cap(g.control))]}
 }
 function totals(row){
  return [row.income,cents(row.cost+row.opening+row.marketing)]
 }
 // Open before the first debit, including a launch between weekly ticks.
 function open(g){
  return g.period??={since:g.week,start:snapshot(g),people:[],weekly:[],
   lines:g.lines.map((t,id)=>({level:t.lv,base:g.books?totals(g.books.lines[id+5]):[0,0],leaders:[]}))}
 }
 function identity(g,k){
  const [name,,,,face]=g.candidates[k]
  return {name,face,k}
 }
 function week(g,f){
  const p=open(g)
  p.weekly.push(f.net)
  g.lines.forEach((t,id)=>{
   if(t.lead===-1||!t.lv&&!t.run)return
   const records=p.lines[id].leaders
   let person=records.find(a=>a.k===t.lead)
   if(!person){
    person=t.lead===-2?{name:g.name,k:-2,weeks:0}:{...identity(g,t.lead),weeks:0}
    records.push(person)
   }
   person.weeks++
  })
 }
 function credit(g,k,project,change,reason){
  if(k<0||!g.team.includes(k))return
  const stats=g.candidates[k][1],before=stats[4],after=cap(before+change)
  if(after===before)return
  stats[4]=after
  const who=identity(g,k),people=open(g).people
  let person=people.find(a=>a.k===k)
  if(!person){person={...who,before,events:[]};people.push(person)}
  person.after=after
  const event={week:g.week,project,reason,delta:after-before}
  person.events.push(event)
  const history=g.reputation??={}
  if(history[k]?.face!==who.face)history[k]={face:who.face,events:[]}
  history[k].events.unshift(event)
  history[k].events.length=Math.min(5,history[k].events.length)
 }
 function experiment(g,i,t,oldStage,oldRank){
  const next=stage(g)
  const first=oldRank>1&&modelRank(g)===1&&!g.firstModelLead
  if(first)g.firstModelLead=true
  if(next>oldStage)credit(g,t.lead,i,10,'突破至'+stages[next])
  else if(first)credit(g,t.lead,i,6,'模型登顶全球榜首')
  else credit(g,t.lead,i,2,skills[i]+'研究成功')
 }
 function release(g,id,t){
  const first=t.lv===1&&t.debut?.rival===-1
  const points=first?6:t.lv===maxLevel?5:t.lv===1?3:1
  const name=products[id][0]
  credit(g,t.lead,id+5,points,first?name+'全球首发':t.lv===1?name+'上线':name+' · '+products[id][5][t.lv-1][0])
 }
 function close(g){
  const {since,start,lines,people,weekly}=g.period
  const prev=g.reports?.[0]
  const full=since===g.week-12
  const active=[]
  for(const [id,t] of g.lines.entries()){
   const {level,base,leaders}=lines[id]
   const end=totals(g.books.lines[id+5])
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
   if(top.owner?.weeks>=7&&top.owner.k>=0&&g.team.includes(top.owner.k)&&g.candidates[top.owner.k][4]===top.owner.face)
    credit(g,top.owner.k,top.id+5,2,products[top.id][0]+'季度利润第一')
  }
  const report={week:g.week,since,full,income:round(g.rev),cost:round(g.spent),cash:g.cash,
   count:dominates(g),stage:g.stage,tier:g.company.tier,name:g.name,
   start,...snapshot(g),weekly,lines:active,people}
  delete g.period
  return report
 }
 return {open,week,credit,experiment,release,close}
}
if(typeof module!=='undefined')module.exports=Quarterly
