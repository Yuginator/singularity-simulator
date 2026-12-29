// Bilateral agreements live on the counterparty. No extra currency or turn.
function Cooperation({products,skills,rivals,tree,pricing,round,sum,cap,log,recordMove,
 researchScore,economic,requirements,launchCheck,start,eta,odds,fullBill}){
 const term=26,rate=.2
 // Use the existing research/product and open/closed branches of the value tree.
 const values=[3,2,5,5,4,2]
 const active=(r,kind,id)=>r.deal?.kind===kind&&r.deal.id===id
 const joint=(g,id)=>g.foes.findIndex(r=>active(r,'joint',id))
 const strength=(model,key)=>round(model[key]*.62+sum(model.slice(0,4))*.095)
 function model(g,firm,id,native){
  const r=firm?g.foes[firm-1]:g.foes.find(f=>active(f,'buy',id))
  if(!r||!active(r,firm?'sell':'buy',id))return native
  const key=products[id][2]
  return strength(r.deal.model,key)>strength(native,key)?r.deal.model:native
 }
 // Opinions derive from current market interests, not permanent friendship points.
 function relations(g,i,outputs,a){
  const r=g.foes[i],reasons=[]
  if(r.business.closed)return a
  const value=values[i]
  const aligned=tree.active(g).includes(value)
  const different=tree.active(g).includes(value^1)
  let leader,complement
  for(const {m} of a.shared){
   const rows=outputs[m].board
   leader=rows.slice(1,-1).find(p=>p.firm!==i+1&&p.items.length&&p.share>=40&&p.share>Math.max(rows[0].share,rows[i+1].share))
   if(leader)break
  }
  for(const {board} of outputs){
   const x=board[0],y=board[i+1]
   const stronger=(source,target)=>p=>strength(source,p.key)>=strength(target,p.key)+5
   const theirs=!x.items.length&&y.items.find(stronger(g.skills,r.skills))
   const ours=!y.items.length&&x.items.find(stronger(r.skills,g.skills))
   if(theirs||ours){
    complement=theirs?'你的模型能提升对方的'+products[theirs.id][0]:'对方的模型能提升你的'+products[ours.id][0]
    break
   }
  }
  const cooling=r.breachUntil>g.week
  const trusted=r.fulfilledUntil>g.week
  if(leader)reasons.push('你们都在追赶'+rivals[leader.firm-1][0])
  if(complement)reasons.push(complement)
  if(aligned)reasons.push('双方都支持'+tree.nodes[value].name)
  if(trusted)reasons.push('上次按约完成合作')
  if(r.deal)reasons.push('正在合作')
  const goodwill=reasons.length-Number(different)
  if(different)reasons.push('对方偏好'+tree.nodes[value].name+'，与你理念不同')
  if(cooling)reasons.push('你提前解约，对方要到第 '+r.breachUntil+' 周才愿意再谈')
  const hostile=a.mood==='敌对'
  const friendly=!cooling&&!hostile&&goodwill>=(a.mood==='忌惮'?3:a.mood==='竞争'&&!leader?2:1)
  return {...a,reasons,mood:friendly?'友好':a.mood,
   refusal:cooling?'第 '+r.breachUntil+' 周后再谈':hostile?'对方正在与你争夺主要客户':!friendly&&a.mood==='忌惮'?'对方担心你进一步扩张':''}
 }
 function opinion(g,i){return pricing.stance(g,i,economic(g).outputs)}
 function options(g,i){
  const r=g.foes[i]
  if(!r||r.business.closed||r.deal)return []
  const attitude=opinion(g,i)
  if(attitude.refusal)return []
  const list=[]
  function offer(kind,id){
   const sell=kind==='sell',source=sell?g.skills:r.skills,target=sell?r.skills:g.skills
   const key=products[id][2]
   if(!sell&&g.foes.some(f=>f.deal?.kind==='buy'))return
   const before=strength(target,key),after=strength(source,key)
   if(after<=before)return
   list.push({kind,id,before,after})
  }
  for(const t of r.portfolio)if(pricing.tier(t)>0)offer('sell',t.id)
  g.lines.forEach((t,id)=>{if(t.lv&&pricing.tier(t)>0&&t.ad?.id!==3)offer('buy',id)})
  if(attitude.mood==='友好')for(let id=0;id<4;id++){
   const t=g.labs[id]
   if(t.run||t.wait||r.skills[id]>=100||g.skills[id]>=100)continue
   const l=requirements(g,id),fee=round(l.fee/2)
   const shared={kind:'joint',id}
   const h=Math.max(3,l.h),c=Math.max(5,l.c)
   const draft={...g,labs:g.labs.slice(),foes:g.foes.slice()}
   draft.labs[id]={...t,h,c,humans:null}
   draft.foes[i]={...r,deal:shared}
   const reason=!r.business.pace||r.business.cash<fee+l.weekly*3?'对方研发经费不足':launchCheck(draft,id).reason
   list.push({...shared,h,c,fee,weekly:round(l.weekly-round(l.weekly/2)),weeks:eta(draft,id),odds:odds(draft,id),reason})
  }
  return list
 }
 function announce(g,i,kind,id,message){
  recordMove(g,i,kind,id)
  log(g,'合作',rivals[i][0]+' · '+message)
 }
 const subject=d=>d.kind==='joint'?skills[d.id]+'研究':products[d.id][0]+'授权'
 const ready=(g,i)=>Number.isInteger(i)&&g.foes[i]&&!g.foes[i].business.closed&&!g.end&&!g.queue.length
 function sign(g,i,kind,id){
  if(!ready(g,i))return false
  const q=options(g,i).find(x=>x.kind===kind&&x.id===id)
  if(!q||q.reason)return false
  const r=g.foes[i]
  r.deal={kind,id,since:g.week,total:0}
  if(kind==='joint'){
   if(!start(g,id,q.h,q.c)){delete r.deal;return false}
   r.business.cash=round(r.business.cash-q.fee)
   r.deal.total=q.fee
  }else{
   r.deal.model=(kind==='sell'?g:r).skills.slice(0,4)
   r.deal.until=g.week+term
  }
  announce(g,i,kind,id,({buy:'买入',sell:'售出',joint:'联合开展'})[kind]+subject(r.deal))
  return true
 }
 function finish(g,i,reason){
  const r=g.foes[i],d=r.deal
  if(!d)return
  if(reason==='broken')r.breachUntil=g.week+13
  else if(reason!=='closed')r.fulfilledUntil=g.week+term
  const text={expired:'到期',broken:'提前解约',closed:'因对方停运而终止',success:'成功，双方共享成果',failed:'未通过验证'}[reason]
  announce(g,i,'ended',reason,subject(d)+text)
  delete r.deal
 }
 function cancel(g,i){
  if(!ready(g,i)||!g.foes[i].deal||g.foes[i].deal.kind==='joint')return false
  finish(g,i,'broken');return true
 }
 function renewal(g,i){
  const r=g.foes[i],d=r?.deal
  if(!d||d.kind==='joint'||d.until-g.week>4)return '尚未到续约期'
  const a=opinion(g,i)
  if(a.refusal)return a.refusal
  const seller=d.kind==='buy'?r:g,buyer=d.kind==='buy'?g:r
  const key=products[d.id][2]
  if(strength(seller.skills,key)<=strength(buyer.skills,key))return '买方的自研模型已追上'
  return ''
 }
 function renew(g,i){
  if(!ready(g,i)||renewal(g,i))return false
  const r=g.foes[i],d=r.deal
  d.until+=term
  d.model=(d.kind==='buy'?r:g).skills.slice(0,4)
  announce(g,i,'renew',d.id,subject(d)+'续签 26 周')
  return true
 }
 // Compute transfers once, on the same pre-switch sales used by both books.
 function transfers(g,outputs){
  const flows=[]
  g.foes.forEach((r,i)=>{
   const d=r.deal
   if(!d)return
   const {kind,id}=d
   let amount
   if(kind==='joint')amount=round(fullBill(g,id)/2)
   else{
    const m=products[id][1],o=outputs[m],row=o.board[kind==='sell'?i+1:0]
    const item=row.items.find(t=>t.id===id)
    const sales=kind==='sell'?pricing.sectorSale(g,i,m,o):o.sales
    const fraction=row.paidInterest&&item?item.interest*pricing.tiers[item.price][1]/row.paidInterest:0
    amount=round(rate*sales*fraction)
   }
   flows.push({i,kind,id,amount})
  })
  return flows
 }
 function settle(g,flows){
  for(const {i,amount} of flows){
   const r=g.foes[i],d=r.deal
   d.total=round(d.total+amount)
   if(r.business.closed)finish(g,i,'closed')
   else if(d.until===g.week+1)finish(g,i,'expired')
  }
 }
 function result(g,id,gain){
  const i=joint(g,id)
  if(i<0)return
  const r=g.foes[i]
  if(gain){
   r.skills[id]=round(cap(r.skills[id]+gain))
   r.power=researchScore(r)
  }
  finish(g,i,gain?'success':'failed')
 }
 return {term,rate,joint,strength,model,relations,opinion,options,sign,cancel,renewal,renew,transfers,settle,result}
}
if(typeof module!=='undefined')module.exports=Cooperation
