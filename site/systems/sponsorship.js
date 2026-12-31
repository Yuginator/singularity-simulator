// Donations only affect company relations. A week is billed by the normal
// ledger, then settle() accrues the benefit. Quotes and toggles never spend.
// Money uses $10K units and the same $1K precision as the weekly cash book.
// factions.overview includes only the current bonus, never permanent records.
// See tests/sponsorship.cjs for the cost, cap and cancellation invariants.
function Sponsorship({groups,state,visible,log}){
 const rules={salesPct:2,cashPct:.05,minimum:.5,limit:20,gain:1,decay:2}
 const fee=(g,sales)=>Math.round(10*Math.max(rules.minimum,sales*rules.salesPct/100,g.cash*rules.cashPct/100))/10
 const account=(g,id)=>g.factions?.sponsorship?.[id]
 function cost(g,sales){
  if(!g.factions?.sponsorship)return 0
  return Math.round(fee(g,sales)*groups.filter(r=>account(g,r.id)?.active).length*10)/10
 }
 function toggle(g,id){
  const group=groups.find(r=>r.id===id)
  if(!group||!visible(g)||g.end||g.queue.length)return false
  const book=state(g).sponsorship??={}
  const entry=book[id]??={active:false,bonus:0}
  entry.active=!entry.active
  log(g,'派系',(entry.active?'开始资助':'停止资助')+group.name)
  return true
 }
 function settle(g){
  const book=g.factions?.sponsorship
  if(!book)return
  for(const [id,row] of Object.entries(book)){
   row.bonus=row.active?Math.min(rules.limit,row.bonus+rules.gain):Math.max(0,row.bonus-rules.decay)
   if(!row.active&&!row.bonus)delete book[id]
  }
 }
 return {rules,fee,cost,account,toggle,settle}
}
if(typeof module!=='undefined')module.exports=Sponsorship
