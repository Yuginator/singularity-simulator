// Prices are relative to each industry's going rate. Existing products and
// pre-pricing saves start at standard rates; reading a quote never edits a save.
function Pricing({products,markets,rivals,cap,round,sum,log,law,halted}){
 const tiers=[
  ['免费',0,40,1.65],['补贴',.25,26,1.37],['低价',.6,15,1.16],
  ['标准',1,0,1],['高端',1.6,-25,.68]
 ]
 const standard=3
 const tier=t=>t.price??standard
 const lock=t=>t.reprice??0
 const wait=(g,t)=>Math.max(0,lock(t)-g.week)
 function change(g,id,p){
  const t=g.lines[id]
  if(!Number.isInteger(id)||!t?.lv||g.end||g.queue.length||t.ad?.id===3||
     !Number.isInteger(p)||!tiers[p]||p===tier(t)||wait(g,t))return false
  t.price=p;t.reprice=g.week+4
  log(g,'定价',products[id][0]+'改为'+tiers[p][0]+'。')
  return true
 }
 // One cohort per company per sector. An offer's customer weight is also
 // used for inference, but a free offer has zero weight on the revenue side.
 function revenue(row,m,base,discount){
  if(!row.interest||!base)return 0
  const unit=80*markets[m][3]*(1-discount/100)*base
  return unit*(row.paidInterest/row.interest)
 }
 const inference=(base,score,efficiency)=>base*(8+base*45+score*.22)*(1-.007*efficiency)
 const erosion=power=>Math.round(cap((power-40)*.78,0,42))
 // Opening funds, fixed payroll, research, outside weekly backing, financing limit.
 // Money uses the same $10k unit as the player. Backing ends after two years.
 const profiles=[
  [3000,5,13,0,500],[800,2,5,0,320],[10000,8,11,10,0],
  [1200,3,6,0,350],[1500,4,9,5,350],[200,1,2,0,120]
 ]
 function init(r,i){
  r.business??={cash:profiles[i][0],pace:1}
 }
 // Combine this week's settled accounts before deciding next week's moves.
 function statement(g,i,outputs){
  const r=g.foes[i],b=r.business,[,fixed,budget,grant]=profiles[i]
  let sales=0,usage=0,marketing=0
  for(const [m,o] of outputs.entries()){
   const row=o.board[i+1]
   if(!row.items.length)continue
   const base=g.markets[m].use*row.share/10000
   const best=Math.max(0,...o.board.filter(x=>x!==row).map(x=>x.best?.strength||0))
   const promo=row.items.reduce((v,p)=>v*[1,.7,1.65][p.ad?.id??0],1)
   sales+=revenue(row,m,base,erosion(best))*(1+Math.max(...row.items.map(p=>p.lv))*.085)*promo*(m===3&&law(g,0)?.75:1)
   usage+=inference(base,r.power,r.skills[3])
   marketing+=sum(row.items.map(p=>p.ad?[1.5,.75,1.125][p.ad.id]:0))
  }
  const payroll=round(fixed+r.portfolio.length*.5)
  const research=round((budget*(1+r.power/100)+r.portfolio.length*.65)*b.pace*(halted(g) ? .35 : 1))
  const backing=g.week<=104?grant:0
  sales=round(sales);usage=round(usage);marketing=round(marketing)
  const cost=round(payroll+research+usage+marketing)
  const net=round(sales+backing-cost)
  return {sales,usage,marketing,payroll,research,backing,cost,net}
 }
 function reprice(g,i,t,out,urgent){
  if(wait(g,t)>1)return
  const r=g.foes[i],b=r.business,m=products[t.id][1],row=out.board[i+1]
  const peers=out.board.filter(x=>x!==row&&x.items.length)
  const cheap=peers.some(x=>x.items.some(p=>p.price<standard))
  const ahead=row.score>=Math.max(0,...peers.map(x=>x.score))+6
  const falling=row.choice*100<row.share-3
  const old=tier(t)
  let p=standard
  if(!urgent&&peers.length){
   // A subsidy is a campaign, never an endless default. Recovery is funded
   // by cash or by paying products; the firm cannot count its next raise.
   const runway=b.cash/Math.max(1,b.last.cost-b.last.backing)
   const push=(falling||row.share<20)&&runway>14&&g.markets[m].use>=18
   if(old<=1||old===2&&b.last.net<0&&!falling)p=standard
   else if(ahead&&row.share>38&&!falling)p=4
   else if(push&&!r.portfolio.some(line=>tier(line)<=1)&&g.week>=(t.nextSubsidy||0)&&[1,2,5].includes(i)){
    p=runway>25&&(i===2||cheap)?0:1
    t.nextSubsidy=g.week+48
   }else if((push||cheap&&row.share<28)&&runway>10&&[1,2,3,5].includes(i))p=2
  }else if(!urgent&&row.share>50)p=4
  if(old===p)return
  t.price=p;t.reprice=g.week+1+(p<=1?8:4)
  if(g.lines.some((l,j)=>(l.lv||l.run)&&products[j][1]===m)){
   const name=rivals[i][0],text=name+'的'+products[t.id][0]+'改为'+tiers[p][0]+'。'
   log(g,'定价',text)
   if(p<old&&(!g.priceNews||g.priceNews.week!==g.week+1||g.priceNews.price>p)){
    const id=g.lines[t.id].lv?t.id:g.lines.findIndex((l,j)=>l.lv&&products[j][1]===m)
    if(id>=0)g.priceNews={week:g.week+1,id,product:t.id,firm:i,price:p}
   }
  }
 }
 function settle(g,outputs){
  // All firms use the same pre-switch market snapshot.
  for(const [i,r] of g.foes.entries()){
   const b=r.business
   if(b.closed)continue
   const f=statement(g,i,outputs)
   const name=rivals[i][0]
   b.last=f
   b.cash=round(b.cash+f.net)
   const bridge=profiles[i][4]
   if(bridge&&!b.raised&&b.cash<Math.max(0,-f.net*6)&&r.portfolio.length&&f.sales>0){
    b.raised=g.week;b.cash=round(b.cash+bridge)
    log(g,'竞争',name+'获得过桥融资。')
   }
   if(b.cash<=0){
    b.closed=g.week;b.pace=0
    r.portfolio=[];delete r.build;delete r.inherited
    log(g,'竞争',name+'资金耗尽，产品全部停运。')
    continue
   }
   const runway=f.net<0?b.cash/-f.net:Infinity
   if(g.week%13===0||runway<10){
    const pace=runway<5?0:runway<14 ? .5 : f.net>f.cost*.3&&b.cash>f.cost*26?1.08:1
    if(pace!==b.pace)log(g,'竞争',name+(pace===0?'暂停研发。':pace<1?'削减研发预算。':pace>1?'增加研发预算。':'恢复常规研发。'))
    b.pace=pace
   }
   if((g.week+i)%4===0||runway<10){
    for(const t of r.portfolio)reprice(g,i,t,outputs[products[t.id][1]],runway<10||b.pace<1)
   }
  }
 }
 return {tiers,tier,wait,change,revenue,inference,erosion,init,settle}
}
if(typeof module!=='undefined')module.exports=Pricing
