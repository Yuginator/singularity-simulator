// Each column describes a policy, not a relationship. New groups without a
// recorded position start neutral. Seats are apportioned by SocialFactions.
function Legislation({resolve,factions,cap,log,PRODUCT:P,products,POWER,hearing,allocation,unlocked,permit,pricing}){
 const lean={
  business:[-2,1,-2,-1,-1,-2,1],
  research:[-1,2,1,0,-1,0,-2],
  safety:[1,0,0,0,2,0,2],
  labour:[2,-1,1,2,1,2,0],
  civic:[1,1,2,1,1,2,-1],
  security:[-1,0,-1,-1,1,-1,2]
 }
 const labels=['坚决反对','倾向反对','中立','倾向支持','坚决支持']
 const opinion=(group,b)=>b.positions?b.positions[group.id]||0:b.plan!=null?hearing.views(b.plan)[group.id]?.[0]||0:
  (lean[group.id]?.[b.id]||0)*(b.repeal?-1:1)
 // Allocate swing votes only where persuasion is possible. Core opponents
 // cannot sell a vote. Previews never advance the game RNG.
 function tally(g,b,swing){
  const rows=factions.overview(g).map(group=>{
   const {name,id,weight:total,score}=group,dir=opinion(group,b)
   const deal=b.deals?.find(d=>d.group===id)
   const base=Math.round(total*(.5+.18*dir))
   const extra=deal?deal.votes:0
   const yes=cap(base+extra,0,total)
   return {id,name,score,dir,stance:labels[2+dir],total,yes,reason:b.views?.[id]?.[1]||labels[2+dir]}
  })
  const direction=Math.sign(swing)
  const pool=rows.filter(r=>Math.abs(r.dir)<2)
  for(let n=0;n<Math.abs(Math.round(swing));n++){
   const r=pool.filter(r=>direction>0?r.yes<r.total:r.yes>0)
    .sort((a,b)=>direction*((a.yes/a.total-.18*a.dir)-(b.yes/b.total-.18*b.dir)))[0]
   if(!r)break
   r.yes+=direction
  }
  return {rows,yes:rows.reduce((n,r)=>n+r.yes,0)}
 }
 const session=g=>g.bill||(g.hearing?.left?g.hearing:null)
 const active=g=>g.pledges?.filter(d=>d.status==='active')||[]
 function remember(g,label,changes,lasting=false){
  factions.record(g,{week:g.week,type:lasting?'lasting':'memory',label,changes})
  log(g,'议会',label)
 }
 function position(g,b,label){
  if(!b.side)return
  const changes={}
  for(const group of factions.groups){
   const n=opinion(group,b)*b.side
   if(n)changes[group.id]=n*3
  }
  remember(g,label,changes)
 }
 function available(g,d){
  switch(d.kind){
   case 'capacity':return allocation(g).cards>=d.cards
   case 'service':{
    const t=g.lines[d.product]
    return t.lv&&!t.pilotLeft&&(t.price===0||!(t.reprice>g.week))&&!g.premieres?.some(p=>p.id===d.product&&p.level===1)
   }
   case 'rights':return !g.rights[POWER.SELF]||g.stage<2||g.skills[4]>=60
   case 'chips':return unlocked(g,'H4')&&!g.fabPaused&&g.cash>=4.8*(1+(g.expansions||0))
   case 'license':return unlocked(g,'H2')&&!g.foes[d.firm].business.closed&&!g.foes[d.firm].hardware?.H2&&!(g.foes[d.firm].chipUntil>g.week)
  }
 }
 function offer(g,row){
  const b=session(g)
  if(!b||b.side<0||!factions.visible(g)||row.dir===-2||row.score<=-50||b.plan!=null&&(!b.signed||b.plan===1))return
  const taken=(b.deals||[]).concat(active(g))
  if(taken.some(d=>d.group===row.id))return
  const duration=row.score>=50?8:row.score>=20?12:row.score<0?24:16
  const votes=Math.max(1,Math.round(row.total*(row.dir===2?.09:.25)))
  const candidates=[]
  const add=(kind,label,data={})=>candidates.push({kind,label,...data,group:row.id,votes,duration})
  const cards=Math.max(1,Math.ceil(g.cards*(row.score>=20?.05:.1)))
  const give=()=>add('capacity','提供公共算力 '+cards+' 卡',{cards})
  const free=id=>{
   if(g.lines[id].lv&&pricing().tier(g.lines[id])!==0)add('service','免费开放'+products[id][0],{product:id})
  }
  const limit=()=>{if(g.rights[POWER.SELF])add('rights','收回自我改进权限')}
  const supply=()=>{if(b.plan!==3&&g.hearing?.result!==3)add('chips','供应晶圆厂产量的 25%')}
  const license=()=>{
   const firm=g.foes.findIndex(r=>!r.business.closed&&!r.hardware?.H2&&!(r.chipUntil>g.week))
   if(firm>=0)add('license','向'+g.foes[firm].profile.brand[0]+'授权推理芯片',{firm})
  }
  switch(row.id){
   case 'research':if(b.id!==1)license();give();break
   case 'safety':limit();break
   case 'labour':free(P.TRAINING_SCHOOL);free(P.TUTOR);free(P.CODE);break
   case 'civic':free(P.MEDICINE);free(P.RESCUE);if(b.id===5||b.id===2)free(P.CHAT);break
   case 'business':license();if(b.id===1||b.id===6)free(P.CODE);break
   case 'security':supply();give();break
  }
  return candidates.find(d=>!taken.some(t=>t.kind===d.kind&&(d.kind!=='service'||t.product===d.product))&&available(g,d))
 }
 function sign(g,i){
  const b=session(g)
  if(!b||g.end||g.queue.length||!Number.isInteger(i))return false
  const row=factions.overview(g)[i]
  if(!row)return false
  const d=offer(g,{...row,total:row.weight,dir:opinion(row,b)})
  if(!d)return false
  if(b.source==='faction'&&!b.spoken){b.spoken=true;b.side=1}
  ;(b.deals??=[]).push(d)
  log(g,'议会',row.name+'同意支持 · 通过后'+d.label+' '+d.duration+' 周')
  return true
 }
 function finish(g,d,kept){
  if(!resolve(d,kept))return
  if(d.kind==='service'&&g.lines[d.product].price===0&&d.previous)
   pricing().set(g.lines[d.product],d.previous,g.week+1,4)
  const name=factions.groups.find(r=>r.id===d.group).name
  remember(g,name+' · '+d.label+(kept?'已兑现':'失约'),{[d.group]:kept?12:-35},!kept)
 }
 function settle(g,b,passed){
  for(const d of b.deals||[]){
   if(d.status)continue
   if(!passed){d.status='void';log(g,'议会','未获通过，解除承诺 · '+d.label);continue}
   if(d.kind==='license'&&(g.foes[d.firm].business.closed||g.foes[d.firm].hardware?.H2)){
    d.status='void'
    log(g,'议会','对方已不需要授权，解除承诺 · '+d.label)
    continue
   }
   const ok=available(g,d)
   Object.assign(d,{status:'active',started:g.week+1,due:g.week+d.duration})
   ;(g.pledges??=[]).push(d)
   if(!ok){finish(g,d,false);continue}
   if(d.kind==='service'){
    const t=g.lines[d.product]
    d.previous=pricing().tier(t)
    pricing().set(t,0,g.week+1,4)
   }
   if(d.kind==='license')g.foes[d.firm].chipUntil=d.due+1
   if(d.kind==='rights'&&g.rights[POWER.SELF]){
    permit(g,POWER.SELF)
    if(g.rights[POWER.SELF]){finish(g,d,false);continue}
   }
   log(g,'承诺',d.label+' · 至第 '+d.due+' 周')
  }
 }
 function weekly(g,f){
  for(const d of active(g)){
   const broken=d.kind==='rights'&&g.rights[POWER.SELF]||
    d.kind==='service'&&g.lines[d.product].price!==0||
    d.kind==='chips'&&!f.fab.delivered
   if(broken||g.week>=d.due)finish(g,d,!broken)
  }
 }
 return {available,tally,opinion,offer,sign,settle,weekly,active,position}
}
if(typeof module!=='undefined')module.exports=Legislation
