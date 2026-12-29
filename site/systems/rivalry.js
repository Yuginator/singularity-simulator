// A single, six-week contest for renewing customers. Both offers use the
// live market board, including upgrades, promotions and changes of lead.
function Rivalry({products,markets,firmName,round,log,react,founders,reputation,initiative,forecastMarkets}){
 const plans=['照常经营','现场实测','限时降价','拜访客户']
 const styles=[1,2,3,1,1,3]
 const length=6
 const total=c=>round(c.rounds.reduce((n,r)=>n+r.shift,0))
 function targets(out){
  return out.board.filter(r=>r.firm&&r.best&&r.share>0).sort((a,b)=>b.share-a.share)
 }
 function quote(g,id,firm,plan,out,counter=g.contest?.counter??styles[firm-1]){
  const ours=out.board[0].items.find(p=>p.id===id),foe=out.board[firm]?.best
  if(!ours||!foe||!plans[plan])return
  const k=g.lines[id].lead,person=k>=0?g.candidates[k]:null
  if(plan===3&&!person)return
  const alumni=person?.[6]===firm
  // Closing a deal still depends on the underlying product. A star can't
  // sell a weak model forever. Only the player bears an actual price cut.
  function strength(p,move){
   const [model,level,value,trust,business]=p.parts
   let bonus=0
   if(move===1)bonus=(model+level)*.09
   if(move===2)bonus=10+value*.06
   if(move===3){
    bonus=(business+trust)*.065
    if(!p.firm){
     bonus+=(g.morale[k].value-50)*.08+person[1][4]*.04
     if(alumni)bonus+=5
    }
   }
   return Math.round(p.score+bonus+(p.ad?2:0))
  }
  const left=strength(ours,plan),right=strength(foe,counter)+(g.contest?.rallied?3:0)
  return {left,right,gap:left-right,counter,alumni,foe:foe.id}
 }
 function start(g,id,firm,plan,attack){
  if(g.contest||g.end||g.queue.length||!Number.isInteger(id)||!g.lines[id]?.lv||!Number.isInteger(firm)||
    !Number.isInteger(plan)||plan<1||plan>3)return false
  const market=products[id][1],out=forecastMarkets(g).outputs[market]
  if(!targets(out).some(r=>r.firm===firm)||!quote(g,id,firm,plan,out))return false
  const counter=styles[firm-1]
  const k=g.lines[id].lead
  const defend=attack&&founders(g).includes(k)&&g.morale[k].value>=50
  g.contest={id,market,firm,plan:attack?(defend?3:0):plan,counter,start:g.week,startShare:g.markets[market].share,rounds:[],attack}
  if(defend)initiative.remember(g,k,'主动联系了客户',firmName(firm)+'在抢我们的客户。我约了他们，先听听他们怎么说。')
  log(g,'竞争',firmName(firm)+(attack?'来抢':'与我们争夺')+markets[market][0]+'市场的客户，主打'+plans[counter]+'。')
  return true
 }
 // An actual rival campaign triggers a challenge. No new RNG
 // draws, blocking prompts or automatic spending by the player.
 function challenge(g){
  if(g.contest||g.week<10||g.queue.length||g.end)return
  if(g.lastContest&&g.week<g.lastContest.week+26)return
  const offers=[]
  for(const [j,r] of g.foes.entries())for(const t of r.portfolio){
   if(t.ad?.left!==8)continue
   const market=products[t.id][1],m=g.markets[market]
   if(m.share<8||!m.use||!m.others[j])continue
   for(const [id,line] of g.lines.entries()){
    if(line.lv&&products[id][1]===market)
     offers.push({id,firm:j+1,priority:m.use*m.share*(t.id===id?2:1)*(g.lastContest?.firm===j+1 ? .5 : 1)})
   }
  }
  const pick=offers.sort((a,b)=>b.priority-a.priority)[0]
  if(pick)start(g,pick.id,pick.firm,1,true)
 }
 function switchPlan(g,plan){
  const c=g.contest
  if(!c||g.end||g.queue.length||!Number.isInteger(plan)||plan<1||plan===c.plan||c.changed)return false
  if(!quote(g,c.id,c.firm,plan,forecastMarkets(g).outputs[c.market]))return false
  if(c.plan&&c.rounds.length)c.changed=true
  c.plan=plan
  return true
 }
 function discount(g,i){return g.contest?.market===i&&g.contest.plan===2 ? .75 : 1}
 function settle(g,i,out,moving,customers){
  const c=g.contest
  if(!c||c.market!==i)return 0
  const {firm,id}=c,k=g.lines[id].lead
  const plan=c.plan===3&&k<0?0:c.plan
  const q=quote(g,id,firm,plan,out)
  const loser=q.gap>0?firm:0
  // Approach renewing accounts in proportion to normal churn. At most 28%
  // of unprotected accounts already switched, so this second cohort fits
  // inside the remaining renewals, without touching protected customers.
  const available=Math.min(customers[loser],moving[loser])
  const won=Math.min(available*Math.min(.9,.24+Math.abs(q.gap)*.04),g.markets[i].use*1.5)
  const shift=Math.sign(q.gap)*won
  customers[0]+=shift
  customers[firm]-=shift
  c.rounds.push({...q,plan,shift:round(shift),k,face:g.candidates[k]?.[4]??null})
  const net=total(c)
  if(c.rounds.length===3&&net>0){
   // A firm losing renewals changes pitch once, according to its strengths.
   const best=[1,2,3].map(move=>quote(g,id,firm,plan,out,move)).reduce((a,b)=>a.right>=b.right?a:b,q)
   c.counter=best.counter
   c.rallied=true
   log(g,'竞争',firmName(firm)+'加派销售团队，靠'+plans[c.counter]+'挽留客户。')
  }
  return shift
 }
 function finish(g){
  const c=g.contest
  if(c?.rounds.length!==length)return
  const {market:i,id,firm}=c,k=g.lines[id].lead,net=total(c)
  const result={...c,net,week:g.week,endShare:g.markets[i].share}
  g.lastContest=result
  delete g.contest
  log(g,'竞争','与'+firmName(firm)+'争夺客户结束，'+markets[i][0]+'市场每 10 万人'+(net>=0?'净转入':'净转出')+Math.abs(Math.round(net*10))+' 人。')
  if(net>0&&k>=0&&c.rounds.filter(r=>r.k===k&&r.face===g.candidates[k][4]).length>=4){
   result.winner=g.candidates[k][0]
   result.face=g.candidates[k][4]
   react(g,'wonClients',[k],8)
   reputation.review(g,k,id,3,'赢下与'+firmName(firm)+'的较量')
   initiative.remember(g,k,'赢过了'+firmName(firm),products[id][0]+'每 10 万人额外赢得 '+Math.round(net*10)+' 位客户。')
  }
 }
 const begin=(g,id,firm,plan)=>start(g,id,firm,plan,false)
 return {plans,length,total,targets,quote,begin,switchPlan,discount,settle,finish,challenge}
}
if(typeof module!=='undefined')module.exports=Rivalry
