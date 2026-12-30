function Ledger({
  sum, cents, economic, workload, allocation, all, labCount, products, productId, leadCards,
  researchBill, directors, selfCards, reports, spend
}) {
  // Attribute the existing company settlement, without charging anything twice.
  // Use cumulative cents so the displayed parts always add up to the actual bill.
  function apportion(total,weights){
   const denominator=sum(weights)
   let weight=0,previous=0
   return weights.map(w=>{
    weight+=w
    const next=denominator?Math.round(100*total*weight/denominator):0
    const value=(next-previous)/100
    previous=next
    return value
   })
  }
  function operations(g,f=economic(g)){
   const a=allocation(g),jobs=all(g)
   const lines=jobs.map((t,i)=>{
    const used=a.used[i],market=i<labCount?-1:products[productId(i)][1]
    const fraction=i<labCount||!f.outputs[market].growth?0:f.growth[productId(i)]/f.outputs[market].growth
    const row=market<0?null:f.outputs[market].board[0]
    const traffic=row?sum(row.items.map(p=>p.interest*workload(p))):0
    const item=row?.items.find(p=>p.id===productId(i))
    const salesShare=item&&row?.paidInterest?item.paid/row.paidInterest:0
    return {i,...used,pressure:item?.pressure,cards:used.cards+leadCards(t,i),fraction,
     sales:salesShare? salesShare*f.outputs[market].sales:0,
     salary:used.human*.46+(g.partners[t.lead]?.[2]||0),
     usage:item&&traffic?item.interest*workload(item)/traffic*f.outputs[market].inference:f.load.worldFees[productId(i)]||0,
     research:researchBill(g,i,f.load.pace)}
   })
   const income=lines.map(()=>0)
   for(const [m,o] of f.outputs.entries()){
    const ids=o.board[0].items.map(p=>labCount+p.id)
    const parts=apportion(o.sales,ids.map(i=>lines[i].sales))
    ids.forEach((i,j)=>income[i]=parts[j])
   }
   const idlePay=Math.max(0,a.people)*.46+sum(directors(g).map(k=>g.partners[k][2]))
   const wages=apportion(f.wage,[...lines.map(l=>l.salary),idlePay])
   const dev=apportion(f.dev,lines.map(l=>l.research))
   // Price physical capacity by actual service. Charge the temporary burst
   // to the products whose customers generated it, never to idle cards.
   const load=f.load,unit=.135,discount=(f.power-load.fee)/(g.cards*unit+sum(lines.map(l=>l.usage))||1)
   const demand=sum(load.inference)
   const weights=lines.map(l=>{
    const def=load.fixed[l.i],served=l.cards-def+def*load.pace
    const share=l.i<labCount||!demand?0:load.inference[productId(l.i)]/demand
    return discount*((served+share*(load.users*load.service-load.rented))*unit+l.usage)+share*load.fee
   })
   const power=apportion(f.power,[...weights,(load.free+selfCards(g)*load.pace)*unit*discount])
   for(const l of lines){
    const i=l.i
    l.income=income[i];l.wage=wages[i];l.dev=dev[i];l.power=power[i]
    l.license=f.flows.find(x=>x.kind==='buy'&&productId(i)===x.id)?.amount||0
    l.cost=cents(l.wage+l.power+l.dev+l.license)
    l.net=cents(l.income-l.cost)
   }
   const overhead=cents(f.expense-sum(lines.map(l=>l.cost)))
   return {f,lines,overhead,idleWage:wages.at(-1),sharedPower:power.at(-1)}
  }
  // Start the ledger at the first recorded transaction on older saves.
  function books(g){
   reports.open(g)
   return g.books??={since:g.week,trend:[],lines:all(g).map(()=>({income:0,cost:0,opening:0,releaseFees:0}))}
  }
  function recordWeek(g,f){
   const book=books(g)
   reports.week(g,f)
   g.capital.sales.push(f.income)
   if(g.capital.sales.length>13)g.capital.sales.shift()
   for(const l of operations(g,f).lines){
    const item=book.lines[l.i]
    item.cost=cents(item.cost+l.cost)
    item.income=cents(item.income+l.income)
    if(l.i>=labCount&&g.lines[productId(l.i)].lv){
     const recent=item.recentIncome??=[]
     recent.push(l.income)
     if(recent.length>5)recent.shift()
    }
   }
   book.trend.push(f.net)
   if(book.trend.length>13)book.trend.shift()
  }

  function settleOperations(g) {
    const f = economic(g)
    recordWeek(g, f)
    spend(g, f.expense)
    spend(g, -f.income)
    g.cards+=f.fab.output
    return f
  }

  return {
    books, operations, settleOperations
  }
}
if (typeof module !== 'undefined') module.exports = Ledger
