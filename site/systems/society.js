// Shared by all firms. Purchasing power is derived from the current labour
// market, never saved as a currency or advanced by a separate timer.
function SocialEconomy({PRODUCT,MARKET,products,cap,law,mod,graduates,teaching}){
 const {LAW}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 const curve=[[5,100],[10,95],[15,87],[20,75],[30,50],[40,30],[50,15],[85,5]]
 function purchasingPower(g){
  const u=cap(g.unemployment,5,85)
  for(let i=1;i<curve.length;i++){
   const [x,y]=curve[i], [prev,base]=curve[i-1]
   if(u<=x){
    const loss=100-base+(base-y)*(u-prev)/(x-prev)
    return 100-loss*(law(g,LAW.RETRAINING)?.8:1)*(law(g,LAW.INCOME)?.6:1)
   }
  }
 }
 // Volume per existing subscription and propensity to switch are distinct.
 // Firms initially invest in automation, then lose orders as customers cut back.
 function outlook(g){
  const power=purchasingPower(g),loss=1-power/100
  const demand=[-loss,-.85*loss,-.24*loss,
   Math.min(.18,loss*.95)-Math.max(0,loss-.25)*1.15,-.52*loss,.12*loss,-1.2*loss]
  const phase=['就业平稳','招工放缓','就业承压','消费低迷','经济衰退','经济危机','大规模失业','就业危机'][curve.filter(([x])=>g.unemployment>x).length]
  return {power,loss,demand,phase}
 }
 function terms(economy,m,price){
  const shift=economy.demand[m]
  const exposure=price===4?1.5:price===2?.45:1
  const volume=price===0?1:cap(1+shift*(shift<0?exposure:1),.08,1.2)
  const appeal=price===0?1+Math.max(0,-shift)*1.6:
    volume*(1+Math.max(0,-shift)*(price===2?.98:0))
  return {volume,appeal}
 }
 // Fixed deployment eventually reaches a balance. Each company has one
 // customer pool per market. Divide it among its products exactly once.
 const scale=[0,.04,.09,.19,.35,.57,.81,1]
 // Share of unmet needs covered by actual service, not by announcing a price.
 // Income and in-kind provision are distinct: free care cannot pay a subscription.
 const essentials={
  [PRODUCT.TRAINING_SCHOOL]:.42,[PRODUCT.RESCUE]:.26,[PRODUCT.CHAT]:.12,[PRODUCT.TUTOR]:.38,[PRODUCT.MEDICINE]:.48,
  [PRODUCT.ROBOTICS]:.48,[PRODUCT.CODE]:.16,[PRODUCT.COMPANION]:.08,
  [PRODUCT.GOVERNMENT]:.14,[PRODUCT.SCIENCE]:0,[PRODUCT.PARTNER]:.08,[PRODUCT.NEURAL]:.2,[PRODUCT.FACTORY]:.4
 }
 function impact(g,outputs,service,economy){
  let own=0,others=0,retraining=0,care=0,access=0
  const coverage=products.map(()=>0),benefits=products.map(()=>0)
  let provision=0,science=0,medicalFloor=0
  const bySector=[],byFirm=Array(g.foes.length+1).fill(0)
  for(const [m,o] of outputs.entries()){
   let displaced=0
   for(const row of o.board){
    if(!row.interest||!row.billable)continue
    const reach=g.markets[m].use*row.billable/10000*(row.firm?1:service)
    for(const p of row.items){
     const users=reach*p.interest/row.interest
     const open=p.pilotLeft?0:p.price===0?1:p.price===2?.4:0
     const available=users*Math.min(1,p.volume)
     const publicUse=available*open*(.25+.75*scale[p.depth??p.lv])
     const aid=publicUse*(essentials[p.id]??0)*(row.firm?1:1+mod(g,'provision')/100)
     provision+=aid
     if(p.id===PRODUCT.SCIENCE)science+=publicUse
     const automation=p.id===PRODUCT.CODE||p.id===PRODUCT.ROBOTICS||p.id===PRODUCT.FACTORY
     const jobs=users*products[p.id][4]*scale[p.depth??p.lv]*29*(automation?1+open*.45:1)*(!row.firm&&automation?1+mod(g,'displace')/100:1)
     displaced+=jobs
     byFirm[row.firm]+=jobs
     if(row.firm)others+=jobs
     else own+=jobs
     // As vacancies disappear, even excellent training stops guaranteeing a job.
     if(p.id===PRODUCT.TUTOR&&p.lv>=1)
      retraining+=available*(p.lv>=2?.32:.12)*(1+open*3)*cap((55-g.unemployment)/35,.1,1)
     if(p.id===PRODUCT.TRAINING_SCHOOL)
      retraining+=available*[0,.28,.48,.7][Math.min(p.lv,3)]*(1+open*3)*cap((55-g.unemployment)/35,.1,1)
     if(p.id===PRODUCT.MEDICINE&&p.lv>=5)retraining+=available*.1
     if(row.firm)continue
     coverage[p.id]=available
     benefits[p.id]=aid
     if(p.id===PRODUCT.MEDICINE&&p.lv>=2){
      care+=available*1.7
      if(p.lv>=5)medicalFloor=Math.min(60,240*available)*(p.price===4?.3:1)*(1-economy.loss*(1-open))
     }
     if(p.id===PRODUCT.TUTOR&&p.lv>=1)care+=available*(p.lv>=2?1.8:1)
     if(p.id===PRODUCT.COMPANION&&p.lv>=1)care+=available*1.1
     // People see posted prices even if they use another product. Split the
     // firm's reach equally for this signal only, so pricing one service out
     // of reach can't erase the backlash by making its customer count tiny.
     if(m===MARKET.INFORMATION||m===MARKET.ENTERTAINMENT||m===MARKET.EDUCATION||m===MARKET.HEALTH)
      access+=reach/row.items.length*({0:1.8,2:.55,3:0,4:-.9}[p.price])
    }
   }
   bySector.push(displaced)
  }
  const pressure=own+others
  const target=cap(4+pressure*(law(g,LAW.AUTOMATION)?.5:1),4,85)
  const change=(target-g.unemployment)*.045-retraining-(law(g,LAW.RETRAINING)?.2:0)+mod(g,'jobRate')
  // The public distinguishes economy-wide hardship from our firm's role in it.
  const rebuilding=g.markets.filter(m=>m.relief).length*.05
  const covered=cap(provision+rebuilding,0,1)
  const living=economy.power+(100-economy.power)*covered
  const relief=benefits.map(aid=>aid*(100-economy.power)/Math.max(1,provision+rebuilding))
  const hardship=Math.max(0,g.unemployment-5)*(1-covered)*(law(g,LAW.RETRAINING)?.8:1)*(law(g,LAW.INCOME)?.6:1)
  const backlash=hardship*(.026+.16*own/Math.max(pressure,1))*(1-graduates(g)*.5-teaching(g,1)/100)
  const approval=care+access*economy.loss*4-backlash
  return {...economy,own,others,byFirm,bySector,retraining,change,approval,backlash,
   living,covered,rebuilding,relief,benefits,coverage,science,medicalFloor,government:benefits[PRODUCT.GOVERNMENT]}
 }
 return {outlook,terms,impact}
}
if(typeof module!=='undefined')module.exports=SocialEconomy
