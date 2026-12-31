// Forecast only. Ledger.settleOperations owns the debit. Inputs are supplied
// once after the market, pricing, parliament and capacity modules are wired.
function EconomyForecast({
  researchScore,forecastMarkets,capacity,labour,bonus,mod,pricing,owns,law,unlocked,
  cooperation,factions,working,traitBonus,allocation,all,researchBill,parliament,sum,round
}){
 const {MARKET,SKILL}=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
 const {LAW}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 function economic(g){
  const score=researchScore(g)
  const {growth,outputs,economy}=forecastMarkets(g)
  const load=capacity.snapshot(g,outputs)
  const social=labour.impact(g,outputs,load.service,economy)
  const premiumFor=key=>bonus(g,key,'sales')/100
  const salesPremium={[MARKET.INFORMATION]:premiumFor('C5'),[MARKET.HEALTH]:premiumFor('E2'),[MARKET.INDUSTRY]:premiumFor('B2')+premiumFor('A4')}
  let raw=sum(load.worldFees)
  outputs.forEach((o,i)=>{
   const {use}=g.markets[i]
   const base=use*o.board[0].billable/10000
   const premium=1+(salesPremium[i]||0)+mod(g,'pay')/100
   o.discount=pricing.erosion(o.power)
   // Restricted service reduces both billable usage and next week's customer choice.
   o.service=load.service
   if(load.service<1){
    const own=o.board[0],remaining=1-own.choice*(1-load.service)
    for(const row of o.board)row.choice*=row.firm?1/remaining:load.service/remaining
   }
   o.sales=round(load.service*pricing.revenue(o.board[0],i,base,o.discount)*premium*(i===MARKET.INDUSTRY&&law(g,LAW.AUTOMATION)?.75:1))
   if(i===MARKET.GOVERNMENT&&g.civil?.final?.route==='defense'&&g.civil.final.choices[0]?.id==='refuse')
    o.sales=round(o.sales*.5)
   // Larger deployments use longer contexts and more simultaneous sessions.
   o.inference=pricing.inference(o.board[0],i,base*load.service,score,g.skills[SKILL.EFFICIENCY])*(unlocked(g,'H2')?.75:1)
   if(i===MARKET.ENTERTAINMENT&&owns(g,i))o.inference*=.85
   raw+=o.inference
  })
  const flows=cooperation.transfers(g,outputs)
  const royalties=round(sum(flows.map(x=>x.kind==='sell'?x.amount:0)))
  const licenses=round(sum(flows.map(x=>x.kind==='buy'?x.amount:0)))
  const contractPay=factions.contract(g)?.pay||0
  const income=round(sum(outputs.map(o=>o.sales))+royalties+contractPay)
  const saving=Math.max(0,...g.team.map(k=>working(g,k)?traitBonus(g,k,'saving'):0))
  const power=round(((load.upkeep+raw)*(1-saving)+load.fee)*(g.powerDeal?.through>=g.week?1-g.powerDeal.discount/100:1))
  const wage=round(g.people*.46+sum(g.team.map(k=>g.partners[k][2])))
  const dev=allocation(g).cards<0?0:round(sum(all(g).map((_,i)=>researchBill(g,i,load.pace))))
  const compliance=parliament.fees(g,round(income-royalties),score,unlocked(g,'X12'))
  const lobby=g.hearing?.lobby||g.company.tier>=2&&g.bill?.lobby?parliament.fee(g):0
  const funding=factions.sponsorship.cost(g,income)
  const other=round(.4+compliance+lobby)
  const fab=capacity.production(g)
  const expense=round(power+wage+dev+other+licenses+fab.fee+funding)
  return {outputs,growth,load,fab,contractPay,income,expense,net:round(income-expense),wage,power,saving,dev,other,compliance,lobby,funding,social,flows,royalties,licenses}
 }
 // Quote the tax once at filing. Each company compares the same customer
 // base with and without the benefit, including any change in statutory fees.
 function taxPositions(g){
  const laws=g.laws.filter(id=>id!==LAW.INCOME)
  function receipts(rules){
   const state={...g,laws:rules}
   const {outputs}=forecastMarkets(state)
   return g.foes.map((r,i)=>{
    const sales=round(sum(outputs.map((o,m)=>pricing.sectorSale(state,i,m,o))))
    return sales-parliament.fees(state,sales,r.power)
   })
  }
  const before=receipts(laws)
  return receipts([...laws,LAW.INCOME]).map((n,i)=>round(n-before[i]))
 }
 return {economic,taxPositions}
}
if(typeof module!=='undefined')module.exports=EconomyForecast
