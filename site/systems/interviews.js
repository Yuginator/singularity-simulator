// Negotiations are saved per candidate. Changing tabs or returning from
// a project does not reroll their expectations or restore a spent counteroffer.
function Interviews({gov,valuation,labCount,project,gate,hireBlock,hire,assign,log,portfolio,careers,commitments,tree,available}){
 const personKey=typeof module!=='undefined'?require('../core/people.js'):People
 const current=(g,k)=>{
  const d=g.talks?.[k]
  return personKey.matches(g,k,d)?d:null
 }
 function range(g,k){
  const salary=g.partners[k][2]
  return {low:Math.max(3,Math.round(salary*7)),high:Math.max(9,Math.round(salary*16.5))}
 }
 function fit(g,k){
  const id=careers.record(g,k)?.key||careers.identity(g,k).key
  const [,,roots]=careers.goals[id]
  const values=tree.active(g)
  const shared=roots.filter(n=>values.includes(n))
  const clashes=roots.filter(n=>values.includes(n^1))
  return {shared,clashes,score:Math.sign(shared.length-clashes.length)}
 }
 function offer(g,k){
  if(!g.candidates[k]||g.team.includes(k)||!available(g).includes(k))return null
  const {personId,style,key:preferred}=careers.identity(g,k)
  const [,fee,,traits]=g.partners[k]
  const prior=Object.entries(portfolio(g,k)?.works||{}).filter(([id])=>!gate(g,labCount+Number(id)))
   .sort((a,b)=>b[1]-a[1])[0]
  const deal={personId,fee,style,returning:!!prior,...range(g,k)}
  // A returning lead, a star or an ambitious hire may ask for a team.
  if(prior)return {...deal,job:labCount+Number(prior[0])}
  if(g.candidates[k][1][4]<70&&!traits.includes('野心勃勃'))return {...deal,job:-1}
  const key=careers.record(g,k)?.key||preferred
  const lab=['model','weak','safe','open'].includes(key)
  const jobs=[...g.labs,...g.lines].map((_,i)=>i).filter(i=>!gate(g,i))
  const choices=jobs.filter(i=>(i<labCount)===lab)
  const pool=choices.length?choices:jobs
  const favorite=key==='safe'?4:g.candidates[k][5]===3&&lab?3:null
  const goal=careers.record(g,k)?.job??careers.target(g,k,key)
  const job=jobs.includes(goal)?goal:pool.includes(favorite)?favorite:pool[personId%pool.length]??-1
  return {...deal,job}
 }
 function quote(d,role){
  const discount=role<0 ? 0 : role===d.job ? .30 : .15
  const fraction=.60-.18*d.fit.score-discount
  return Math.max(d.low,d.low+Math.round((d.high-d.low)*fraction))
 }
 function setRole(d,role){
  d.role=role
  d.ask=quote(d,role)
  d.step='pay'
 }
 function begin(g,k){
  if(g.queue.length||g.end)return false
  if(!available(g).includes(k))return false
  const saved=current(g,k)
  // Keep pending quotes and spent bids from the former four-step interview.
  if(saved&&['pay','agreed','counter','declined'].includes(saved.step))return true
  const offerNow=offer(g,k)
  if(!offerNow)return false
  if(offerNow.style==='direct')careers.disclose(g,k,careers.identity(g,k).key,'面试',offerNow.job)
  const d={...offerNow,step:'role',fit:fit(g,k)}
  if(d.job<0)setRole(d,-1)
  g.talks??={}
  g.talks[k]=d
  return true
 }
 function revisitRole(g,k){
  const d=current(g,k)
  if(!d||d.step!=='pay'||d.job<0||g.queue.length||g.end)return false
  d.step='role'
  return begin(g,k)
 }
 function roleOptions(g,k,entry){
  const deal=current(g,k),job=deal.job,personId=personKey.ref(deal)
  const choices=[...g.labs,...g.lines].map((_,i)=>i).filter(i=>i!==job&&!gate(g,i)&&(i<labCount)===(job<labCount))
  const alternative=entry>=0&&entry!==job?entry:choices[personId%choices.length]
  return [job,alternative,-1]
 }
 function blocked(g,k,i){
  if(i===-1)return ''
  if(!project(g,i)||gate(g,i))return '暂时无法开工'
  const other=commitments.owner(g,i)
  return other==null?'':'已答应'+g.candidates[other][0]
 }
 function answer(g,k,step,value,entry=-1){
  const d=current(g,k)
  if(g.end||g.queue.length||!d||d.step!==step||!Number.isInteger(value)||!available(g).includes(k))return false
  if(step==='role'){
   if(!roleOptions(g,k,entry).includes(value)||blocked(g,k,value))return false
   setRole(d,value)
  }else if(step==='pay'){
   if(value<d.low||value>d.high)return false
   const leeway=(d.role>=0&&d.role===d.job?1:0)+(d.fit.score>0?1:0)
   const floor=Math.max(d.low,d.ask-leeway)
   d.bid=value
   if(value>=floor){
    d.pay=value
    d.step='agreed'
   }else if(value<floor-Math.ceil((d.high-d.low)*.44)){
    d.step='declined'
   }else{
    d.pay=Math.max(floor,d.ask-1)
    d.step='counter'
   }
  }else return false
  return true
 }
 function placement(g,d,entry){
  if(entry>=0)return entry
  return d.role>=0&&project(g,d.role).lead===-1?d.role:-1
 }
 function reason(g,k,entry){
  const d=current(g,k)
  if(!d||!['pay','agreed','counter'].includes(d.step)||g.queue.length||g.end)return '尚未谈妥'
  if(!Number.isInteger(entry)||entry< -1||entry>=labCount+g.lines.length)return '岗位不可用'
  return hireBlock(g,k)||blocked(g,k,d.role)
 }
 function packages(g,k){
  const d=current(g,k)
  if(!d)return []
  const ask=d.pay??d.ask
  const out=[{pay:ask,share:0}]
  if(gov.grants(g).some(s=>s.k===k)||g.capital.pending)return out
  const tags=g.partners[k][3],star=g.candidates[k][1][4]
  const appetite=(tags.includes('野心勃勃') ? .10 : 0)+d.fit.score*.06+(d.role>=0&&d.role===d.job ? .05 : 0)
  const value=valuation(g).value
  for(const cut of [.25+appetite/2,.5+appetite]){
   const pay=Math.max(2,Math.round(ask*(1-cut)))
   const share=Math.ceil(Math.min(.08,(ask-pay)*.1*(54+star*.4)/value)*1000000)/1000000
   if(pay>=out.at(-1).pay||share<=out.at(-1).share||gov.ownership(g)-gov.reservedEquity(g)<share)break
   out.push({pay,share})
  }
  return out
 }
 function sign(g,k,entry,plan=0){
  if(reason(g,k,entry)||!Number.isInteger(plan))return false
  const pack=packages(g,k)[plan]
  if(!pack)return false
  const d=current(g,k),job=placement(g,d,entry),pay=d.pay??d.ask
  if(!(job>=0?assign(g,job,k):hire(g,k)))return false
  const m=g.morale[k]
  m.marketPay=g.partners[k][2]
  g.partners[k][2]=pack.pay/10
  gov.grant(g,k,pack.share)
  const goodwill=3*d.fit.score+(pay>d.ask?8:pay<d.ask?-3:0)
  m.value=75+goodwill
  if(goodwill)m.history.push([g.week,goodwill,'面试与薪资'])
  if(d.role>=0)commitments.issue(g,k,d.role)
  delete g.talks[k]
  log(g,'签约',g.candidates[k][0]+' · 周薪 '+g.partners[k][2]+' 万')
  return true
 }
 return {packages,range,current,fit,offer,quote,begin,revisitRole,roleOptions,blocked,answer,placement,reason,sign}
}
if(typeof module!=='undefined')module.exports=Interviews
