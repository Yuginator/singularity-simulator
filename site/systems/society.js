// Shared by all firms. Purchasing power is derived from the current labour
// market, never saved as a currency or advanced by a separate timer.
function SocialEconomy({PRODUCT,MARKET,products,cap,law,mod,graduates,teaching}){
 const curve=[[5,100],[10,95],[15,87],[20,75],[30,50],[40,30],[50,15]]
 function purchasingPower(g){
  const u=cap(g.unemployment,5,50)
  for(let i=1;i<curve.length;i++){
   const [x,y]=curve[i], [prev,base]=curve[i-1]
   if(u<=x){
    const loss=100-base+(base-y)*(u-prev)/(x-prev)
    return 100-loss*(law(g,3)?.8:1)*(law(g,5)?.6:1)
   }
  }
 }
 // Volume per existing subscription and propensity to switch are distinct.
 // Firms initially invest in automation, then lose orders as customers cut back.
 function outlook(g){
  const power=purchasingPower(g),loss=1-power/100
  const demand=[-loss,-.85*loss,-.24*loss,
   Math.min(.18,loss*.95)-Math.max(0,loss-.25)*1.15,-.52*loss,.12*loss]
  const phase=['就业平稳','招工放缓','就业承压','消费低迷','经济衰退','经济危机'][curve.filter(([x])=>g.unemployment>x).length]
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
 function impact(g,outputs,service,economy){
  let own=0,others=0,retraining=0,care=0,access=0
  const bySector=[],byFirm=Array(g.foes.length+1).fill(0)
  for(const [m,o] of outputs.entries()){
   let displaced=0
   for(const row of o.board){
    if(!row.interest||!row.billable)continue
    const reach=g.markets[m].use*row.billable/10000*(row.firm?1:service)
    for(const p of row.items){
     const users=reach*p.interest/row.interest
     const jobs=users*products[p.id][4]*scale[p.lv]*29
     const pressure=jobs*(row.firm?1:1+mod(g,'jobs')/100)
     displaced+=pressure
     byFirm[row.firm]+=pressure
     if(row.firm)others+=pressure
     else own+=pressure
     if(p.id===PRODUCT.TUTOR&&p.lv>=5)retraining+=users*(p.lv>=6?.32:.12)
     if(p.id===PRODUCT.MEDICINE&&p.lv>=7)retraining+=users*.1
     if(row.firm)continue
     if(p.id===PRODUCT.MEDICINE&&p.lv>=4)care+=users*1.7
     if(p.id===PRODUCT.TUTOR&&p.lv>=3)care+=users*(p.lv>=5?1.8:1)
     if(p.id===PRODUCT.COMPANION&&p.lv>=3)care+=users*1.1
     // People see posted prices even if they use another product. Split the
     // firm's reach equally for this signal only, so pricing one service out
     // of reach can't erase the backlash by making its customer count tiny.
     if(m===MARKET.INFORMATION||m===MARKET.EDUCATION||m===MARKET.HEALTH)
      access+=reach/row.items.length*({0:1.8,2:.55,3:0,4:-.9}[p.price])
    }
   }
   bySector.push(displaced)
  }
  const pressure=own+others
  const target=cap(4+pressure*(law(g,0)?.5:1),4,50)
  const change=(target-g.unemployment)*.045-retraining-(law(g,3)?.2:0)+mod(g,'jobRate')
  // The public distinguishes economy-wide hardship from our firm's role in it.
  const hardship=Math.max(0,g.unemployment-5)
  const backlash=hardship*(.026+.16*own/Math.max(pressure,1))*(1-graduates(g)*.5-teaching(g,1)/100)
  const approval=care+access*economy.loss*4-backlash
  return {...economy,own,others,byFirm,bySector,retraining,change,approval,backlash}
 }
 return {outlook,terms,impact}
}
if(typeof module!=='undefined')module.exports=SocialEconomy
