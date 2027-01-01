// The ultimatum targets the initiator. Only the emergency supply network is
// isolated. Leases for ordinary business remain on the last settled ledger.
function SupplyCrisis({PRODUCT:P,POWER,ownership,economic,status,factions,law,LAW}){
 const gates={ally:50,hostile:-50,local:6,industrial:15,platform:30,jobless:20}
 const delegated=g=>[POWER.STAFF,POWER.PRODUCT,POWER.FINANCE].every(k=>g.rights[k])
 function assets(g){
  const s=status(g)
  return {reach:s.coverage,autonomous:delegated(g),bid:s.stage===3&&s.built&&s.progress>=80,
   legion:!!g.lines[P.LEGION].lv,owner:ownership(g)>.5}
 }
 function inspect(g){
  const launch=g.civil?.final?.assets||assets(g),s=status(g),{load,fab}=economic(g)
  const scores=Object.fromEntries(factions.overview(g).map(r=>[r.id,r.score]))
  const autonomous=launch.autonomous&&delegated(g)
  // Suspend discretionary R&D first. Reserved public cards are not ours to use.
  const self=Math.max(0,load.owned-load.held),demand=Math.max(1,Math.ceil(load.staff+load.users))
  const reach=Math.min(s.coverage,launch.reach)
  // A working fab replaces worn boards. Otherwise reserve 15% for spares.
  const required=demand+(fab.output?0:Math.ceil(demand*.15))
  return {self,demand,required,cloud:load.rented,fab:fab.output,reach,autonomous,scores,
   owner:launch.owner&&ownership(g)>.5,monopoly:law(g,LAW.FAIRNESS)}
 }
 function settle(g){
  const f=g.civil.final,a=inspect(g),deal=f.choices[1].id,first=f.choices[0].id
  const ally=id=>a.scores[id]>=gates.ally
  const promise=f.testimony?.rounds.at(-1)?.flag
  const publicSupply=['open','fund'].includes(first)
  const union=publicSupply&&ally('labour')
  const audit=promise==='fork'||ally('research')
  const veto=promise==='shutdown'||ally('safety')||ally('civic')
  const company=!a.monopoly&&ally('business')
  const cut=deal==='refuse'
  // A security exemption protects emergency dispatch, never more than the
  // leased pool. A live fab supplies replacement parts during the embargo.
  const exempt=cut&&ally('security')?Math.min(a.cloud,Math.floor(a.demand/3)):0
  const available=a.self+exempt
  const hostile=a.scores.security<=gates.hostile||g.reg>=70
  const continuity=available>=a.required
  const reliant=a.reach>=(hostile?gates.industrial:gates.local)
  const leverage=reliant||a.reach>=1&&(union||company)
  const base={...a,deal,promise,union,audit,veto,company,available,exempt,hostile,reliant}
  if(f.firm){
   const r=g.foes[f.firm-1],target=status(g,f.firm)
   const survives=!target.closed&&target.coverage>=gates.local&&r.rack.owned>=Math.max(1,r.rack.users)
   const qualified=f.assets.bid&&a.reach>=gates.local&&a.self>=a.demand
   return {...base,scene:survives?'incumbent':'vacancy',qualified,opponent:target.coverage}
  }
  if(!cut)return {...base,scene:deal==='handoff'?'bonds':'trust'}
  let scene
  if(!continuity)scene='offline'
  else if(!leverage)scene='bypass'
  else if(a.reach>=gates.platform&&a.autonomous&&!a.monopoly&&promise!=='shutdown')scene='terms'
  else if(first==='open'&&a.reach>=gates.industrial&&g.unemployment>=gates.jobless)scene='consumer'
  else scene='illegal'
  const buyer=scene==='offline'?g.foes.findIndex(r=>!r.business.closed&&r.rack.owned-r.rack.users>=a.required-available)+1:0
  return {...base,buyer,scene}
 }
 return {assets,inspect,settle,gates}
}
if(typeof module!=='undefined')module.exports=SupplyCrisis
