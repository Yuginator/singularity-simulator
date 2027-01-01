function Finance({
  economic, dominates, modelRank, investor, sum, cap, round, researchScore, quarter,
  relations,unlocked,PRODUCT,tree,rng, prospect, specialties, log, react, post, project, releaseStalled
}) {
 const personKey=typeof module!=='undefined'?require('../core/people.js'):People
  // Equity is independent of the AI's willingness to obey. Cash moves on the
  // balance sheet only, never through product sales or quarterly operating profit.
  const funds=[
   // Fund, specialty, motive, second trait, premium, voting condition
   ['云帆创投',2,2,'野心勃勃',20,'本周不亏损',g=>economic(g).net>=0],
   ['天穹科技',0,0,'技术加速主义者',30,'支持 AI 授权',()=>true],
   ['明日基金',4,1,'AI 安全主义者',10,'对齐度 ≥85%',g=>g.skills[4]>=85],
   ['远山工业',1,2,'野心勃勃',25,'主导至少一个市场',g=>dominates(g)>0],
   ['灯塔公益',4,1,'人道主义者',10,'失业率 ≤5%',g=>g.unemployment<=5],
   ['银河研究社',0,0,'开源支持者',15,'模型进入全球前三',g=>modelRank(g)<=3],
   ['临海资本',3,2,'完美主义者',20,'公司支持率 ≥70%',g=>g.support>=70]
  ]
  const stateFund=funds.push(['国家战略投资基金',4,1,'公共事务专家',25,'人类控制权 ≥65%',g=>g.control>=65])-1
  const gov=(typeof module!=='undefined'?require('./governance.js'):Governance)({funds,investor,tree,log,sum})
  const {ownership,grants,shareholderVote,boardVote}=gov
  const newCapital=g=>({seed:(g.seed^0x21a9b21)>>>0,round:0,stakes:[],sales:[]})
  function valuation(g){
   const {sales,seed}=g.capital
   const mean=a=>sum(a)/Math.max(1,a.length)
   const recent=mean(sales.slice(-4)),early=mean(sales.slice(-8,-4))
   const growth=sales.length<8?0:cap((recent-early)/Math.max(10,early),-.4,.4)
   const rank=modelRank(g)
   const tech=round((200+researchScore(g)**2*.52+[0,550,1600,4000][g.stage])*(1+(4-rank)*.06))
   const reach=round(sum(g.markets.map(m=>m.share*m.use/100))*5)
   const net=mean(g.books?.trend.slice(-4)||[])
   const multiple=cap(5+net/Math.max(1,recent)*3,3.6,7)
   const business=round(recent*52*multiple*(1+growth))
   const climate=[.9,1,1.1][Math.floor(rng({seed:(seed^Math.imul(quarter(g)+1,0x9e3779b9))>>>0})*3)]
   const value=round(Math.max(100,(tech+reach+business)*climate+g.cash))
   return {value,tech,reach,business,rank,climate}
  }
  function market(g){
   const urgent=g.cash<0,net=economic(g).net
   const runway=net<0?g.cash/-net:Infinity
   const rescues=g.capital.rescues||0
   const shut=urgent&&rescues>=2&&net<0&&g.stage===0&&modelRank(g)>3&&
    sum(g.capital.sales.slice(-4))<-net
   const factor=urgent ? .58*.8**rescues : runway<4 ? .7 : runway<8 ? .92 : runway>=12&&net>0?1.1:1
   return {urgent,net,runway,shut,factor}
  }
  // Keep slots stable within a quarter. Quotes follow current solvency.
  function offers(g){
   const {stakes,seed,round:series,pending,invite}=g.capital
   if(stakes.length>=3||pending||g.end)return []
   const {urgent,runway,shut,factor}=market(g)
   if(shut)return []
   const draw={seed:(seed^Math.imul(quarter(g)+1,0x8545a411)^Math.imul(series+1,0x9e3779b9))>>>0}
   const pool=funds.map((_,i)=>i).filter(i=>i!==stateFund&&!stakes.some(s=>s.firm===i))
   const scratch={...g,candidates:g.candidates.slice(),partners:g.partners.slice(),pool:g.pool.slice(),talentSeed:draw.seed}
   const {value}=valuation(g)
   const starting=g.queue[0]?.kind==='founding'
   return [25,18,11].map((base,i)=>{
    const state=!!invite&&!invite.accepted&&i===1&&!urgent&&invite.until>=g.week&&!stakes.some(s=>s.firm===stateFund)
    const firm=state?stateFund:pool.splice(Math.floor(rng(draw)*pool.length),1)[0]
    const [,specialty,aim,trait,premium]=funds[firm]
    const extra=urgent?6:(runway<4?3:0)+(i===2?2:0)
    const share=state ? .12 : (base+Math.floor(rng(draw)*4)+extra)/100
    let term=state?'strategic':i===2||(!urgent&&runway>=8&&i===1)?'':['private','private','safety','private','jobs','public','human'][firm]
    if(gov.conflict(g,term)||stakes.some(s=>s.term===term))term=''
    const bid=round(value*(state?2.35:(.9+Math.floor(rng(draw)*21)/100)*factor))
    const amount=round(bid*share/(1-share))
    const delay=urgent||starting?0:Math.min(4-i,runway<6?2:4)
    const block=term?boardVote(g,'fund',term).block:''
    prospect(scratch,specialty)
    const k=scratch.pool.at(-1),person=scratch.candidates[k],terms=scratch.partners[k]
    return {firm,amount,share,premium,bid,person,term,block,delay,terms:[aim,terms[1],terms[2],[specialties[specialty][0],trait]]}
   })
  }
  function seatInvestor(g,offer,legacy=false,existing=null){
   const {firm,share,premium,amount,person,terms,term}=offer
   const k=g.candidates.length
   g.candidates.push(personKey.upgrade(person))
   g.partners.push([terms[0],0,0,terms[3]])
   g.team.push(k)
   g.morale[k]={value:75,history:[],joined:g.week}
   if(existing){Object.assign(existing,{k,fee:terms[1],salary:terms[2]});return}
   g.capital.stakes.push({firm,k,share,premium,amount,term,week:legacy?null:g.week,fee:terms[1],salary:terms[2]})
   g.capital.round++
  }
  function replace(g,s){
   const [,focus,aim,trait]=funds[s.firm]
   const scratch={...g,candidates:g.candidates.slice(),partners:g.partners.slice(),pool:g.pool.slice()}
   prospect(scratch,focus)
   const id=scratch.pool.at(-1),person=scratch.candidates[id],p=scratch.partners[id]
   g.talentSeed=scratch.talentSeed
   seatInvestor(g,{person,terms:[aim,p[1],p[2],[specialties[focus][0],trait]]},false,s)
   log(g,'董事会',funds[s.firm][0]+' 改派'+person[0]+'担任董事，原持股和条款不变。')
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
  function signOffer(g,o){
   if(!o||o.block||g.capital.pending)return false
   if(o.delay){
    g.capital.pending={...o,due:g.week+o.delay}
    log(g,'融资',funds[o.firm][0]+' 已签约，第 '+g.capital.pending.due+' 周到账。')
    return true
   }
   if(g.cash<0)g.capital.rescues=(g.capital.rescues||0)+1
   return close(g,o)
  }
  function scale(g,factor){
   for(const s of g.capital.stakes)s.share*=factor
   for(const s of grants(g)){s.share*=factor;s.total*=factor}
  }
  function close(g,offer){
   // Capture the signed terms once. Later dilution and exits change the live cap table.
   if(!g.capital.round){
    const {firm,amount,share}=offer
    g.capital.firstRound={firm,amount,share,week:g.week}
   }
   scale(g,1-offer.share)
   g.cash=round(g.cash+offer.amount)
   react(g,'fund')
   seatInvestor(g,offer)
   if(offer.firm===stateFund)g.capital.invite.accepted=true
   log(g,'融资',funds[offer.firm][0]+' 投资 '+offer.amount+' 万，持股 '+Math.round(offer.share*100)+'%。'+offer.person[0]+' 加入董事会。')
   return true
  }
  function capitalWeek(g){
   gov.vest(g)
   const {pending,stakes}=g.capital
   if(pending&&g.week>=pending.due){
    delete g.capital.pending
    close(g,pending)
   }
   if(!g.capital.invite&&stakes.length<3&&(g.stage||unlocked(g,'H1')||g.lines[PRODUCT.DEFENSE].lv)){
    const first=g.race?.[1]?.firms.includes(0)
    const reason=first?'率先实现 AGI':unlocked(g,'H4')?'建成晶圆厂':unlocked(g,'H3')?'推出训练芯片':
     g.lines[PRODUCT.DEFENSE].lv?'进入国防领域':relations(g)>=20?'国家安全集团推荐':''
    if(!reason)return
    g.capital.invite={week:g.week,until:g.week+26,reason}
    log(g,'融资',reason+'，国家战略投资基金发来投资意向。可在公司资金中查看。')
   }
  }
  const holder=(g,k)=>investor(g,k)||grants(g).find(s=>s.k===k&&s.share>0)
  function repurchase(g,k){
   const stake=holder(g,k)
   if(!stake)return null
   const {value}=valuation(g)
   const price=round(value*stake.share*(1+stake.premium/100))
   const left=stake.week===null?0:Math.max(0,stake.week+13-g.week)
   const why=g.capital.pending?'等待融资到账':stake.total>stake.share?'股份尚未全部归属':left?'还需 '+left+' 周':price>g.cash?'资金不足':''
   return {value,price,left,why,after:ownership(g)/(1-stake.share)}
  }
  function buyback(g,k){
   if(g.end||g.queue.length)return false
   const quote=repurchase(g,k)
   if(!quote||quote.why)return false
   const stake=holder(g,k)
   g.cash=round(g.cash-quote.price)
   if(stake.firm==null){
    g.capital.grants=grants(g).filter(s=>s!==stake)
    scale(g,1/(1-stake.share))
    log(g,'回购','回购了'+g.candidates[k][0]+'的全部股份。')
    return true
   }
   const first=g.capital.firstRound
   if(first?.firm===stake.firm&&first.week===stake.week)first.exit={week:g.week,price:quote.price}
   g.capital.stakes=g.capital.stakes.filter(s=>s!==stake)
   scale(g,1/(1-stake.share))
   const i=post(g,k)
   if(i>=0){
    const t=project(g,i)
    delete t.tenure; t.lead=-1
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
  return {funds, newCapital, migrateCapital, ownership, valuation, offers, raise, signOffer,
    repurchase, buyback, shareholderVote, boardVote, gov, replace, capitalWeek, market}
}
if(typeof module!=='undefined')module.exports=Finance
