function Finance({
  economic, dominates, modelRank, investor, sum, cap, round, researchScore, quarter,
  rng, prospect, specialties, log, react, post, project, releaseStalled
}) {
  // Equity is independent of the AI's willingness to obey. Cash moves on the
  // balance sheet only, never through product sales or quarterly operating profit.
  const funds=[
   // Fund, specialty, motive, second trait, premium, voting condition
   ['云帆创投',2,2,'野心勃勃',20,'本周不亏损',g=>economic(g).net>=0],
   ['天穹科技',0,0,'技术加速主义者',30,'支持两项授权',()=>true],
   ['明日基金',4,1,'AI 安全主义者',10,'对齐度达到 85%',g=>g.skills[4]>=85],
   ['远山工业',1,2,'野心勃勃',25,'主导至少一个市场',g=>dominates(g)>0],
   ['灯塔公益',4,1,'人道主义者',10,'失业率不超过 5%',g=>g.unemployment<=5],
   ['银河研究社',0,0,'开源支持者',15,'模型进入全球前三',g=>modelRank(g)<=3],
   ['临海资本',3,2,'完美主义者',20,'公众支持达到 70%',g=>g.support>=70]
  ]
  const newCapital=g=>({seed:(g.seed^0x21a9b21)>>>0,round:0,stakes:[],sales:[]})
  const ownership=g=>1-sum(g.capital.stakes.map(s=>s.share))
  const majority=x=>x>.5+1e-10
  function valuation(g){
   const {sales,seed}=g.capital
   const mean=a=>sum(a)/Math.max(1,a.length)
   const recent=mean(sales.slice(-4)),early=mean(sales.slice(0,4))
   const growth=sales.length<8?0:cap((recent-early)/Math.max(10,early),-.4,.4)
   const rank=modelRank(g)
   const tech=round(200+researchScore(g)**2*.52+(7-rank)*32+[0,550,1600,4000][g.stage])
   const reach=round(sum(g.markets.map(m=>m.share*m.use/100))*5)
   const business=round(recent*24*(1+growth))
   const climate=[.9,1,1.1][Math.floor(rng({seed:(seed^Math.imul(quarter(g)+1,0x9e3779b9))>>>0})*3)]
   const value=round(Math.max(100,(tech+reach+business)*climate+g.cash))
   return {value,tech,reach,business,rank,climate}
  }
  // Reopening the offers or reloading must not reroll terms or consume world RNG.
  function offers(g){
   const {stakes,seed,round:series}=g.capital
   if(stakes.length>=3||g.end)return []
   const draw={seed:(seed^Math.imul(quarter(g)+1,0x8545a411)^Math.imul(series+1,0x9e3779b9))>>>0}
   const pool=funds.map((_,i)=>i).filter(i=>!stakes.some(s=>s.firm===i))
   const scratch={...g,candidates:g.candidates.slice(),partners:g.partners.slice(),pool:g.pool.slice(),talentSeed:draw.seed}
   const {value}=valuation(g)
   return [25,18,11].map(base=>{
    const firm=pool.splice(Math.floor(rng(draw)*pool.length),1)[0]
    const [,specialty,aim,trait,premium]=funds[firm]
    const share=(base+Math.floor(rng(draw)*4))/100
    const bid=round(value*(.9+Math.floor(rng(draw)*21)/100)*(g.cash<0?.8:1))
    const amount=round(bid*share/(1-share))
    prospect(scratch,specialty)
    const k=scratch.pool.at(-1),person=scratch.candidates[k],terms=scratch.partners[k]
    return {firm,amount,share,premium,bid,person,terms:[aim,terms[1],terms[2],[specialties[specialty][0],trait]]}
   })
  }
  function seatInvestor(g,offer,legacy=false){
   const {firm,share,premium,amount,person,terms}=offer
   const k=g.candidates.length
   g.candidates.push(person)
   g.partners.push([terms[0],0,0,terms[3]])
   g.team.push(k)
   g.morale[k]={value:75,history:[],joined:g.week}
   g.capital.stakes.push({firm,k,share,premium,amount,week:legacy?null:g.week,fee:terms[1],salary:terms[2]})
   g.capital.round++
  }
  function migrateCapital(g){
   if(g.capital)return
   g.capital=newCapital(g)
   // No dates survive from the revenue-share era. Preserve each 10% stake
   // without inventing an extra cash deposit or a new lockup.
   for(let i=0;i<Math.min(g.loan||0,3);i++)seatInvestor(g,{...offers({...g,end:''})[0],amount:100,share:.1},true)
   if(g.loan)log(g,'股权','旧融资已转为持股，产品收入不再分成。原股东可立即回购。')
   delete g.loan
  }
  function raise(g,firm){
   if(g.end||g.queue.length)return false
   return signOffer(g,offers(g).find(o=>o.firm===firm))
  }
  function signOffer(g,offer){
   if(!offer)return false
   for(const s of g.capital.stakes)s.share*=1-offer.share
   g.cash=round(g.cash+offer.amount)
   react(g,'fund')
   seatInvestor(g,offer)
   log(g,'融资',funds[offer.firm][0]+' 投资 '+offer.amount+' 万，持股 '+Math.round(offer.share*100)+'%。'+offer.person[0]+' 加入董事会。')
   return true
  }
  function repurchase(g,k){
   const stake=investor(g,k)
   if(!stake)return null
   const {value}=valuation(g)
   const price=round(value*stake.share*(1+stake.premium/100))
   const left=stake.week===null?0:Math.max(0,stake.week+13-g.week)
   const why=left?'还需 '+left+' 周':price>g.cash?'资金不足':''
   return {value,price,left,why,after:ownership(g)/(1-stake.share)}
  }
  function buyback(g,k){
   if(g.end||g.queue.length)return false
   const quote=repurchase(g,k)
   if(!quote||quote.why)return false
   const stake=investor(g,k)
   g.cash=round(g.cash-quote.price)
   g.capital.stakes=g.capital.stakes.filter(s=>s.k!==k)
   for(const s of g.capital.stakes)s.share/=1-stake.share
   const i=post(g,k)
   if(i>=0){
    const t=project(g,i)
    t.lead=-1
    delete t.autoLead
   }
   g.team=g.team.filter(n=>n!==k)
   g.boardOnly=g.boardOnly.filter(n=>n!==k)
   delete g.morale[k]
   g.partners[k][1]=stake.fee;g.partners[k][2]=stake.salary
   g.ban[k]=g.week
   releaseStalled(g)
   log(g,'回购','支付 '+quote.price+' 万，回购'+funds[stake.firm][0]+'全部股份。'+g.candidates[k][0]+' 离任，可在 13 周内回聘。')
   return true
  }
  function shareholderVote(g){
   const votes=g.capital.stakes.map(s=>{
    const [name,,,,,rule,test]=funds[s.firm]
    const happy=g.morale[s.k].value>=50
    return {name,rule,share:s.share,yes:happy&&test(g),happy}
   })
   const support=ownership(g)+sum(votes.filter(v=>v.yes).map(v=>v.share))
   return {votes,support,passed:majority(support)}
  }

  return {
    funds, newCapital, migrateCapital, ownership, valuation, offers, raise, signOffer,
    repurchase, buyback, shareholderVote
  }
}
if (typeof module !== 'undefined') module.exports = Finance
