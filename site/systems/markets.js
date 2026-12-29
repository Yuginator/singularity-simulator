function MarketCompetition({
  PRODUCT, MARKET, rivals, markets, products, maxLevel, round, sum, cap, log,
  pricing, cooperation, commercial, acquisitionBonus, monopoly, garrisoned, lv, teaching, referrals,
  traitBonus, mod, echoes, law, leadWeeks, halted, faithful, promotion
}) {
  // Index 0 is our firm, 1–6 are the labs, and the final bucket is older specialist software.
  const otherFirm=rivals.length+1
  const acquisitionNames=['模型能力','产品等级','性价比','公众信任','商业能力']
  const weights=[.4,.25,.15,.1,.1]
  const profiles=[[78,56],[69,60],[60,86],[58,66],[82,46],[50,64]]
  const firmName=firm=>firm===0?'你的公司':firm===otherFirm?'其他厂商':rivals[firm-1][0]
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
    const mix=g.foes.map(r=>r.portfolio.some(p=>products[p.id][1]===i)?1:0)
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
  function transfer(m,n){
   const before=m.share
   m.share=round(cap(before+n))
   const prev=m.others
   m.delta=round(m.delta+m.share-before)
   m.others=splitShare(100-m.share,prev)
   if(m.flow){
    const shift=round(m.share-before)
    m.flow.event=round((m.flow.event||0)+shift*m.use)
    m.flow.net=round(m.flow.net+shift*m.use)
    m.flow.changes[0]=m.delta
    prev.forEach((v,i)=>m.flow.changes[i+1]=round(m.flow.changes[i+1]+m.others[i]-v))
   }
  }
  function offer(g,firm,id,t,model){
   const [,m,key]=products[id],ad=t.ad?.id
   model=cooperation.model(g,firm,id,model)
   const strength=cooperation.strength(model,key)
   const [trust,business]=firm?profiles[firm-1]:[g.support,commercial(g,id)]
   const price=pricing.tier(t),terms=pricing.tiers[price]
   const value=cap(model[3]+terms[2]+(ad===1?20:ad===2?-10:0))
   const parts=[strength,round(t.lv*100/maxLevel),value,trust,business]
   const score=round(sum(parts.map((n,k)=>n*weights[k])))
   // Campaigns change the chance of winning a customer, never the score of an existing account.
   let reach=ad===3?4:ad===0?2:ad===2?.75:1
   if(!firm&&id===PRODUCT.GOVERNMENT&&t.pilot==='civil')reach*=1.5
   if(leadWeeks(g,id))reach*=g.lines[id].debut.rival===firm-1?1.5:.75
   if(!firm&&t.referral?.through>=g.week)reach*=1+t.referral.boost/100
   if(!firm)reach=promotion(g,id,reach,score)
   let interest=Math.exp((score-50)/12)*reach*acquisitionBonus(id,t.lv)*terms[3]
   if(firm&&monopoly(g))interest*=.7
   if(!firm){
    const sell=garrisoned(g,m)||m===MARKET.HEALTH&&lv(g,PRODUCT.MEDICINE)>=6?1:cap(1-(g.reg-25)*.009,.22,1)
    interest*=(1+teaching(g,2)/100)*(m===MARKET.INFORMATION?1:1+referrals(g)/100)
    interest*=sell*(1+traitBonus(g,t.lead,'sales'))*(1+(mod(g,'reach')+echoes(g)*mod(g,'inherit'))/100)
    if(!garrisoned(g,m)&&law(g,2)&&g.markets[m].share>50)interest*=.5
   }
   return {firm,id,key,price,lv:t.lv,ad:t.ad,strength,parts,score,interest}
  }
  function demand(g,i,ours){
   const m=g.markets[i],offers=ours.slice()
   g.foes.forEach((r,k)=>{
    for(const t of r.portfolio)if(products[t.id][1]===i)offers.push(offer(g,k+1,t.id,t,r.skills))
   })
   const shares=[m.share,...splitShare(100-m.share,m.others)]
   const board=shares.map((share,firm)=>({firm,share,items:[],interest:0,score:0}))
   for(const p of offers){
    const row=board[p.firm]
    row.items.push(p)
    row.interest+=p.interest
    row.paidInterest=(row.paidInterest||0)+p.interest*pricing.tiers[p.price][1]
    if(p.score>row.score){row.score=p.score;row.best=p}
   }
   const legacy=board[otherFirm]
   legacy.score=16
   legacy.interest=Math.exp((legacy.score-50)/12)
   const total=sum(board.map(row=>row.interest))
   for(const row of board)row.choice=row.interest/total
   const rivalsHere=offers.filter(p=>p.firm)
   const power=Math.max(0,...rivalsHere.map(p=>p.strength))
   const frontier=Math.max(power,...ours.map(p=>p.strength))
   const potential=100*Math.pow(frontier/100,1.38)
   const trial=offers.some(p=>p.ad?.id===1)
   const adoption=round(Math.max(0,potential-m.use)*(trial?.2:.1))
   const rivalsWithProducts=board.slice(1).filter(r=>r.items.length)
   const leader=rivalsWithProducts.length?rivalsWithProducts.reduce((a,b)=>a.share>=b.share?a:b):legacy
   return {growth:board[0].interest,board,leader,frontier,power,adoption,sales:0,jobs:0}
  }
  function forecastMarkets(g){
   const growth=g.lines.map(()=>0),ours=markets.map(()=>[])
   g.lines.forEach((t,id)=>{
    if(!t.lv)return
    const p=offer(g,0,id,t,g.skills)
    ours[products[id][1]].push(p)
    growth[id]=p.interest
   })
   const outputs=ours.map((items,m)=>demand(g,m,items))
   return {growth,outputs}
  }
  // Only newly adopting customers and those willing to switch shop this week.
  // Work in customers per 10,000 people in the industry. Each basis point is one person.
  function settleMarket(g,i,o){
   const m=g.markets[i],before=m.share,rows=o.board
   // Only archive completed weeks. Decisions can still change this week's live board.
   m.shareHistory??=[]
   m.shareHistory.push([g.week,...rows.map(r=>r.share)])
   const best=Math.max(...rows.map(r=>r.score))
   const releasing=halted(g)?[]:rows.filter(r=>r.items.length&&r.firm>0&&g.foes[r.firm-1].next<=g.week)
   const moving=rows.map(row=>{
    if(row.firm&&!row.items.length&&g.foes[row.firm-1]?.business.closed)return row.share*m.use
    const loyalty=(row.best?.lv||0)*.004+(row.best?.parts[3]||0)*.0002
    const friction=[0,.01,.025,.018,.015,.025][i]
    const pressure=cap((best-row.score)/225,0,.13)
    const shield=row.firm?1:lv(g,PRODUCT.COMPANION)===maxLevel?0:i===MARKET.INFORMATION&&lv(g,PRODUCT.CHAT)>=4?.5:1
    const launch=releasing.some(r=>r.firm!==row.firm)
    const rate=cap(.078+pressure-loyalty-friction+(launch?.045*shield:0),.02,.28)*(row.firm?1:Math.max(0,1-mod(g,'guard')/100))
    if(!row.firm&&i===MARKET.HEALTH&&lv(g,PRODUCT.MEDICINE)>=5)return row.share*m.use*rate*(lv(g,PRODUCT.MEDICINE)>=6?0:.5)
    const loyal=!row.firm&&i===MARKET.INFORMATION?faithful(g):0
    return (row.share*m.use-loyal)*rate*(!row.firm&&i===MARKET.INFORMATION&&lv(g,PRODUCT.COMPANION)>=5?.75:1)
   })
   const pool=o.adoption*100+sum(moving)
   const customers=rows.map((r,k)=>r.share*m.use-moving[k]+pool*r.choice)
   const next=splitShare(100,customers)
   m.use=round(m.use+o.adoption)
   m.share=next[0];m.others=next.slice(1)
   m.delta=round(m.share-before)
   const fresh=o.adoption*100*rows[0].choice
   const exchanges=rows.slice(1).map((r,k)=>moving[k+1]*rows[0].choice-moving[0]*r.choice)
   m.flow={fresh:round(fresh),incoming:round((sum(moving)-moving[0])*rows[0].choice),
    outgoing:round(moving[0]*(1-rows[0].choice)),exchanges:exchanges.map(round),
    changes:rows.map((r,k)=>round(next[k]-r.share)),net:round(fresh+sum(exchanges))}
   if(m.share>50&&before<=50)log(g,'主导',markets[i][0]+' · '+markets[i][2])
   if(m.share<=50&&before>50)log(g,'市场',markets[i][0]+'份额跌至 '+m.share+'%，行业奖励暂停。')
  }

  return {firmName, acquisitionNames, weights, initShares, transfer, forecastMarkets, settleMarket}
}
if (typeof module !== 'undefined') module.exports = MarketCompetition
