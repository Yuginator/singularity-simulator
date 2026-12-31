function MarketCompetition({
  audience,
  PRODUCT, MARKET, rivalCount, markets, products, maxLevel, maturity, nonCommercial, round, sum, cap, log,
  labour, pricing, cooperation, commercial, acquisitionBonus, monopoly, garrisoned, unlocked, teaching, referrals,
  linked, traitBonus, mod, echoes, law, leadWeeks, halted, faithful, govSales, promotion
}) {
 const {LAW}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
  // Index 0 is our firm, 1–6 are the labs, and the final bucket is older specialist software.
  const otherFirm=rivalCount+1
  const acquisitionNames=['模型能力','产品等级','性价比','公众信任','商业能力']
  const weights=[.4,.25,.15,.1,.1]
  const firmName=(g,firm)=>firm===0?'你的公司':firm===otherFirm?'其他厂商':g.foes[firm-1].profile.brand[0]
  function initShares(g){
   g.markets.forEach((m,i)=>{
    if(m.others){
     m.others=splitShare(100-m.share,m.others)
     // Earlier saves only recorded the latest weekly change for each firm.
     const changes=m.flow?.changes
     if(!m.shareHistory&&g.week>1&&changes?.length===otherFirm+1){
      const prior=[m.share,...m.others].map((v,k)=>round(v-changes[k]))
      if(prior.every(v=>v>=0&&v<=100)&&round(sum(prior))===100)m.shareHistory=[[g.week-1,...prior]]
     }
     return
    }
    // Historical saves know only our position. Preserve it and split the rest across incumbents.
    const mix=g.foes.map(r=>r.portfolio.some(p=>products[p.id][1]===i)?1+r.profile.tier*.5:0)
    m.others=splitShare(100-m.share,[...mix,.5])
   })
  }
  // Allocate tenths cumulatively so all displayed shares add to exactly 100%.
  function splitShare(total,mix){
   const denominator=sum(mix)
   let running=0,last=0
   return mix.map((v,i)=>{
    running+=v
    const end=i===mix.length-1?round(total):denominator?round(total*running/denominator):0
    const part=round(end-last)
    last=end
    return part
   })
  }
  function transfer(m,n,i){
   const old=audience.count(m,i)
   const before=m.share
   m.share=round(cap(before+n))
   const prev=m.others
   m.delta=round(m.delta+m.share-before)
   m.others=splitShare(100-m.share,prev)
   const total=audience.total(i,m.use),own=audience.people(i,m.share*m.use)
   m.accounts=[own,...audience.split(total-own,m.others)]
   if(m.flow){
    const shift=own-old
    m.flow.event=(m.flow.event||0)+shift
    m.flow.net+=shift
    m.flow.changes[0]=m.delta
    prev.forEach((v,i)=>m.flow.changes[i+1]=round(m.flow.changes[i+1]+m.others[i]-v))
   }
  }
  function offer(g,firm,id,t,model,economy){
   const [,m,key]=products[id]
   model=cooperation.model(g,firm,id,model)
   const strength=cooperation.strength(model,key)
   let [trust,business]=firm?g.foes[firm-1].profile.market:[g.support,commercial(g,id)]
   if(firm){
    const ideas=g.foes[firm-1].ethos.active
    trust=cap(trust+(ideas.includes(21)?13:ideas.includes(20)?-6:0)+(ideas.includes(0)?6:0))
    if(ideas.includes(18))business=cap(business+8)
   }
   const price=pricing.tier(t),terms=pricing.tiers[price]
   const sensitivity=pricing.sensitivity[id]
   const value=cap(model[3]+terms[2]*sensitivity)
   const parts=[strength,round(maturity(id,t.lv)*100/maxLevel),value,trust,business]
   const score=round(sum(parts.map((n,k)=>n*weights[k])))
   // The government pilot and launch exposure affect reach, not product scores.
   let reach=t.pilotLeft?4:1
   if(!firm&&id===PRODUCT.GOVERNMENT&&t.pilot==='civil')reach*=1.5
   if(leadWeeks(g,id))reach*=g.lines[id].debut.rival===firm-1?1.5:.75
   if(!firm&&t.referral?.through>=g.week)reach*=1+t.referral.boost/100
   if(!firm)reach=promotion(g,id,reach,score)
   let interest=Math.exp((score-50)/12)*reach*acquisitionBonus(id,t.lv)*terms[3]**sensitivity
   if((id===PRODUCT.TRAINING_SCHOOL||id===PRODUCT.RESCUE)&&linked(g,'drill',firm))interest*=1.15
   if(id===PRODUCT.COMPANION&&linked(g,'drama',firm))interest*=1.25
   if(id===PRODUCT.TUTOR&&linked(g,'lesson',firm))interest*=1.25
   if(id===PRODUCT.CHAT&&linked(g,'feed',firm))interest*=1.2
   if(firm&&monopoly(g))interest*=.7
   if(firm){
    interest*=cap(1-(g.foes[firm-1].reg-25)*.009,.22,1)
    if(law(g,LAW.FAIRNESS)&&g.markets[m].others[firm-1]>50)interest*=.5
   }else{
    const sell=garrisoned(g,m)||m===MARKET.HEALTH&&unlocked(g,'X13')?1:cap(1-(g.reg-25)*.009,.22,1)
    interest*=(1+teaching(g,2)/100)*(m===MARKET.INFORMATION?1:1+referrals(g)/100)
    interest*=sell*(1+traitBonus(g,t.lead,'sales'))*(1+(mod(g,'reach')+echoes(g)*mod(g,'inherit'))/100)
    if(!garrisoned(g,m)&&law(g,LAW.FAIRNESS)&&g.markets[m].share>50)interest*=.5
   }
   const {volume,appeal}=labour.terms(economy,m,price)
   interest*=appeal
   const from=t.renewal?.week===g.week?t.renewal.from:price
   return {firm,id,key,price,volume,appeal,from,lv:t.lv,depth:maturity(id,t.lv),pilotLeft:t.pilotLeft,strength,parts,score,interest}
  }
  // Buyers negotiate against a deployed substitute, not an unrelated product in
  // the same sector. A discount can close the gap. Only the strongest offer counts.
  function comparison(p,offers,board){
   let pressure=null
   for(const q of offers){
    if(q.id!==p.id||q.firm===p.firm||!board[q.firm].users)continue
    const advantage=(q.depth-p.depth)*11+(q.strength-p.strength)*.65
    if(advantage<=4)continue
    const coverage=Math.min(1,board[q.firm].share/15)
    const priceGap=(p.pilotLeft?0:pricing.tiers[p.price][1])-(q.pilotLeft?0:pricing.tiers[q.price][1])
    const gap=Math.round(cap((advantage-4+priceGap*22*pricing.sensitivity[p.id])*coverage,0,38))
    if(gap>(pressure?.gap||0))pressure={firm:q.firm,lv:q.lv,gap}
   }
   return pressure
  }
  function compareOffer(p,offers,board){
   const bestOther=Math.max(0,...offers.filter(x=>x.id===p.id&&x.firm!==p.firm&&board[x.firm].users).map(x=>x.strength))
   const lead=bestOther?p.strength-bestOther:0
   if(p.price===4)p.interest*=Math.exp(cap(lead/22,-1.6,.55))
   const pressure=comparison(p,offers,board)
   if(pressure){
    p.pressure=pressure
    p.interest*=1-pressure.gap/100
   }
   return lead
  }
  function demand(g,i,ours,economy){
   const m=g.markets[i],offers=ours.slice()
   g.foes.forEach((r,k)=>{
    for(const t of r.portfolio)if(products[t.id][1]===i)offers.push(offer(g,k+1,t.id,t,r.skills,economy))
   })
   const shares=[m.share,...splitShare(100-m.share,m.others)]
   const totalUsers=audience.total(i,m.use)
   const accounts=audience.exact(m,i)?m.accounts:audience.split(totalUsers,shares)
   const board=shares.map((share,firm)=>({firm,share,users:accounts[firm],items:[],interest:0,score:0}))
   // A premium plan needs a competitive model. Compare to other firms only.
   for(const p of offers){
    const row=board[p.firm]
    const lead=compareOffer(p,offers,board)
    if(p.from<p.price)p.cancel=pricing.cancellations(p.id,p.from,p.price,p.depth,lead)
    row.items.push(p)
    row.interest+=p.interest
    // Mature products sell broader contracts at the same relative price.
    p.paid=p.interest*pricing.tiers[p.price][1]*p.volume*[0,1,1.1,1.3,1.7,2.4,3.2,4][p.depth]
    // Only this product's paying users buy its higher-tier features.
    p.paid*= (1+p.depth*.085)*(1-(p.pressure?.gap||0)/100)
    // A pilot changes one contract, even if another product serves this same sector.
    if(p.id===PRODUCT.VIDEO&&linked(g,'idol',p.firm))p.paid*=1.2
    if(!p.firm&&p.id===PRODUCT.GOVERNMENT)p.paid*=govSales(g)
    row.paidInterest=(row.paidInterest||0)+p.paid
    row.churn=(row.churn||0)+p.interest*Math.max(0,1-p.volume)*.12
    if(p.score>row.score){row.score=p.score;row.best=p}
   }
   const legacy=board[otherFirm]
   legacy.score=16
   legacy.interest=Math.exp((legacy.score-50)/12)
   const total=sum(board.map(row=>row.interest))
   for(const row of board){
    row.choice=row.interest/total
    row.billable=totalUsers?row.users*100/totalUsers:0
    if(!row.users||!row.items.some(p=>p.cancel))continue
    // Split existing subscribers using the old offer, not the new, less attractive price.
    const weights=row.items.map(p=>{
     if(!p.cancel)return p.interest
     const t=row.firm?g.foes[row.firm-1].portfolio.find(t=>t.id===p.id):g.lines[p.id]
     const model=row.firm?g.foes[row.firm-1].skills:g.skills
     const previous=offer(g,row.firm,p.id,{...t,price:p.from},model,economy)
     compareOffer(previous,offers,board)
     return previous.interest
    })
    if(!sum(weights))continue
    const lost=sum(row.items.map((p,j)=>weights[j]*(p.cancel||0)))/sum(weights)
    const loyal=!row.firm&&i===MARKET.INFORMATION&&m.use?faithful(g)/m.use:0
    const protection=!row.firm&&i===MARKET.HEALTH&&unlocked(g,'X13')
    if(!protection)row.billable-=Math.max(0,row.billable-loyal)*lost
   }
   const rivalsHere=offers.filter(p=>p.firm)
   const power=Math.max(0,...rivalsHere.map(p=>p.strength))
   const frontier=Math.max(power,...ours.map(p=>p.strength))
   const potential=100*Math.pow(frontier/100,1.38)
   const gap=Math.max(0,potential-m.use)
   const adoption=Math.min(round(gap),Math.max(.1,round(gap*audience.sectors[i].adoption)))
   const rivalsWithProducts=board.slice(1).filter(r=>r.items.length)
   const leader=rivalsWithProducts.length?rivalsWithProducts.reduce((a,b)=>a.share>=b.share?a:b):legacy
   return {growth:board[0].interest,board,leader,frontier,power,adoption,sales:0}
  }
  function forecastMarkets(g){
   const economy=labour.outlook(g)
   const growth=g.lines.map(()=>0),ours=markets.map(()=>[])
   g.lines.forEach((t,id)=>{
    if(!t.lv||nonCommercial(id))return
    const p=offer(g,0,id,t,g.skills,economy)
    ours[products[id][1]].push(p)
   })
   const outputs=ours.map((items,m)=>demand(g,m,items,economy))
   for(const o of outputs)for(const p of o.board[0].items)growth[p.id]=p.interest
   return {growth,outputs,economy}
  }
  // Only people adopting AI or reconsidering their supplier can move.
  // A firm can onboard a seed cohort plus referrals from its installed base.
  // Unserved switchers stay put. New adopters can use incumbent software.
  function settleMarket(g,i,o){
   const m=g.markets[i],before=m.share,rows=o.board,sector=audience.sectors[i]
   m.shareHistory??=[]
   m.shareHistory.push([g.week,...rows.map(r=>r.share)])
   const best=Math.max(...rows.map(r=>r.score))
   const releasing=halted(g)?[]:rows.filter(r=>r.items.length&&r.firm>0&&g.foes[r.firm-1].next<=g.week)
   const total=audience.total(i,m.use)
   const exits=rows.map(r=>Math.max(0,r.users-Math.round(total*r.billable/100)))
   const moving=rows.map((row,k)=>{
    const active=row.users-exits[k]
    if(k&&g.foes[k-1]?.business.closed)return active
    const loyalty=(row.best?.depth||0)*.04+(row.best?.parts[3]||0)*.002
    const shield=k?1:unlocked(g,'W3')?0:i===MARKET.INFORMATION&&unlocked(g,'C2')?.5:1
    const launch=releasing.some(r=>r.firm!==k)
    const churn=row.interest?(row.churn||0)/row.interest:0
    let rate=sector.switching*(1+cap((best-row.score)/30,0,1.5)-loyalty+(launch?.5*shield:0))+churn
    if(!k){
     rate=rate*Math.max(0,1-mod(g,'guard')/100)+(1-o.service)*.1
     if(i===MARKET.HEALTH&&unlocked(g,'X7'))rate*=unlocked(g,'X13')?0:.5
     if(i===MARKET.INFORMATION)rate*=unlocked(g,'X3')?.75:unlocked(g,'C3')?.85:1
    }
    const loyal=!k&&i===MARKET.INFORMATION?audience.people(i,faithful(g)):0
    return Math.round(Math.max(0,active-loyal)*cap(rate,0,1))
   })
   m.use=round(m.use+o.adoption)
   const newUsers=audience.total(i,m.use)-total
   const pool=newUsers+sum(moving)+sum(exits)
   const choices=rows.map((r,k)=>{
    if(k===otherFirm)return r.choice
    if(!r.interest)return 0
    const closed=k&&g.foes[k-1].business.closed
    const appeal=cap(Math.pow(r.interest,.32),.22,2.05)
    const reach=(sector.seed+r.users*sector.growth)*appeal*(k?1:o.service)
    return closed?0:Math.min(r.choice,reach/Math.max(1,pool))
   })
   // Cap distribution, not product quality. Apply the same rollout constraint
   // to new and returning firms, including after a large price cut.
   const incoming=rows.map(()=>0),outgoing=rows.map(()=>0)
   const exchanges=rows.slice(1).map(()=>0)
   function distribute(n,source,forced){
    if(!n)return
    const weights=choices.slice()
    if(source>=0)weights[source]=0
    const fallback=forced?otherFirm:source
    weights[fallback]+=Math.max(0,1-sum(weights))
    const parts=audience.split(n,weights)
    for(const [dest,v] of parts.entries()){
     if(!v||dest===source)continue
     incoming[dest]+=v
     if(source<0)continue
     outgoing[source]+=v
     if(!dest)exchanges[source-1]+=v
     if(!source)exchanges[dest-1]-=v
    }
   }
   distribute(newUsers,-1,true)
   const fresh=incoming[0]
   for(let k=0;k<rows.length;k++){
    distribute(moving[k],k,k>0&&g.foes[k-1]?.business.closed)
    distribute(exits[k],k,true)
   }
   m.accounts=rows.map((r,k)=>r.users+incoming[k]-outgoing[k])
   if(m.accounts[0]>0)m.firstUserWeek??=g.week
   const next=sum(m.accounts)?audience.split(1000,m.accounts).map(x=>x/10):rows.map(r=>r.share)
   m.share=next[0];m.others=next.slice(1)
   m.delta=round(m.share-before)
   m.flow={fresh,incoming:incoming[0]-fresh,outgoing:outgoing[0],exchanges,
    changes:rows.map((r,k)=>round(next[k]-r.share)),net:incoming[0]-outgoing[0]}
   if(exits[0])m.flow.cancelled=exits[0]
   if(m.share>50&&before<=50)log(g,'主导',markets[i][0]+' · '+markets[i][2])
   if(m.share<=50&&before>50)log(g,'市场',markets[i][0]+'份额跌至 '+m.share+'%，行业奖励暂停。')
  }

  return {firmName, acquisitionNames, weights, initShares, transfer, forecastMarkets, settleMarket}
}
if (typeof module !== 'undefined') module.exports = MarketCompetition
