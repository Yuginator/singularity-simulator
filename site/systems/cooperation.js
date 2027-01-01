// Bilateral agreements live on the counterparty. No extra currency or turn.
function Cooperation({gov,products,nonCommercial,tree,pricing,round,sum,log,recordMove,economic}){
 const {IDEA}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 const term=26,rate=.2
 // Use the existing research/product and open/closed branches of the value tree.
 const axes=[[0,1],[2,3],[4,5],...tree.issues.map(q=>q.choices)]
 const active=(r,kind,id)=>r.deal?.kind===kind&&r.deal.id===id
 const rules=typeof module!=='undefined'?require('./model.js'):ModelRules
 const strength=rules.quality
 const level=(g,r,id,sell)=>sell?r.portfolio.find(t=>t.id===id)?.lv:g.lines[id].lv
 function model(g,firm,id,native){
  const r=firm?g.foes[firm-1]:g.foes.find(f=>active(f,'buy',id))
  if(!r||!active(r,firm?'sell':'buy',id))return native
  const lv=level(g,r,id,!!firm)
  return strength(r.deal.model,id,lv)>strength(native,id,lv)?r.deal.model:native
 }
 // Opinions derive from current market interests, not permanent friendship points.
 function relations(g,i,outputs,a){
  const r=g.foes[i],reasons=[]
  if(r.business.closed)return a
  const match=[],conflict=[]
  for(const axis of axes){
   const ours=axis.find(id=>tree.has(g,id)),theirs=axis.find(id=>tree.has(r,id))
   if(ours!=null&&theirs!=null)(ours===theirs?match:conflict).push(tree.nodes[theirs].name)
  }
  let leader,complement
  for(const {m} of a.shared){
   const rows=outputs[m].board
   leader=rows.slice(1,-1).find(p=>p.firm!==i+1&&p.items.length&&p.share>=40&&p.share>Math.max(rows[0].share,rows[i+1].share))
   if(leader)break
  }
  for(const {board} of outputs){
   const x=board[0],y=board[i+1]
   const stronger=(source,target)=>p=>strength(source,p.id,p.lv)>=strength(target,p.id,p.lv)+5
   const theirs=!x.items.length&&y.items.find(stronger(g.skills,r.skills))
   const ours=!y.items.length&&x.items.find(stronger(r.skills,g.skills))
   if(theirs||ours){
    complement=theirs?'你的模型能提升对方的'+products[theirs.id][0]:'对方的模型能提升你的'+products[ours.id][0]
    break
   }
  }
  const cooling=r.breachUntil>g.week
  const trusted=r.fulfilledUntil>g.week
  if(leader)reasons.push('你们都在追赶'+g.foes[leader.firm-1].profile.brand[0])
  if(complement)reasons.push(complement)
  if(match.length)reasons.push('双方都支持'+match.join('、'))
  if(trusted)reasons.push('上次按约完成合作')
  if(r.deal)reasons.push('正在合作')
  const goodwill=reasons.length+Number(match.length>1)-Math.min(2,conflict.length)
  if(conflict.length)reasons.push('对方偏好'+conflict.join('、')+'，与你理念不同')
  if(cooling)reasons.push('你提前解约，对方要到第 '+r.breachUntil+' 周才愿意再谈')
  const hostile=a.mood==='敌对'
  const friendly=!cooling&&!hostile&&goodwill>=(a.mood==='忌惮'?3:a.mood==='竞争'&&!leader?2:1)
  return {...a,reasons,mood:friendly?'友好':a.mood,
   refusal:cooling?'第 '+r.breachUntil+' 周后再谈':hostile?'对方正在与你争夺主要客户':!friendly&&a.mood==='忌惮'?'对方担心你进一步扩张':''}
 }
 function opinion(g,i){return pricing.stance(g,i,economic(g).outputs)}
 function options(g,i){
  const r=g.foes[i]
  if(!r||r.business.closed||r.deal||!tree.progress(g).industry)return []
  const attitude=opinion(g,i)
  if(attitude.refusal)return []
  const list=[]
  function offer(kind,id){
   const sell=kind==='sell',source=sell?g.skills:r.skills,target=sell?r.skills:g.skills
   const lv=level(g,r,id,sell)
   if(sell&&gov.binding(g,'sell')||tree.has(sell?g:r,IDEA.PRIVATE))return
   if(!sell&&g.foes.some(f=>f.deal?.kind==='buy'))return
   const before=strength(target,id,lv),after=strength(source,id,lv)
   if(after<=before)return
   list.push({kind,id,before,after})
  }
  for(const t of r.portfolio)if(pricing.tier(t)>0)offer('sell',t.id)
  g.lines.forEach((t,id)=>{if(!nonCommercial(id)&&t.lv&&pricing.tier(t)>0&&!t.pilotLeft)offer('buy',id)})
  return list
 }
 function announce(g,i,kind,id,message){
  recordMove(g,i,kind,id)
  log(g,'合作',g.foes[i].profile.brand[0]+' · '+message)
 }
 const subject=d=>products[d.id][0]+'授权'
 const ready=(g,i)=>Number.isInteger(i)&&g.foes[i]&&!g.foes[i].business.closed&&!g.end&&!g.queue.length
 function sign(g,i,kind,id){
  if(!ready(g,i))return false
  const q=options(g,i).find(x=>x.kind===kind&&x.id===id)
  if(!q)return false
  const r=g.foes[i]
  r.deal={kind,id,since:g.week,total:0,model:(kind==='sell'?g:r).skills.slice(0,4),until:g.week+term}
  announce(g,i,kind,id,({buy:'买入',sell:'售出'})[kind]+subject(r.deal))
  return true
 }
 function finish(g,i,reason){
  const r=g.foes[i],d=r.deal
  if(!d)return
  if(reason==='broken')r.breachUntil=g.week+13
  else if(reason!=='closed')r.fulfilledUntil=g.week+term
  const text={expired:'到期',broken:'提前解约',closed:'因对方停运而终止'}[reason]
  announce(g,i,'ended',reason,subject(d)+text)
  delete r.deal
 }
 function cancel(g,i){
  if(!ready(g,i)||!g.foes[i].deal)return false
  finish(g,i,'broken');return true
 }
 function renewal(g,i){
  const r=g.foes[i],d=r?.deal
  if(!d||d.until-g.week>4)return '尚未到续约期'
  if(d.kind==='buy'&&tree.has(r,IDEA.PRIVATE))return '对方已停止对外授权'
  if(d.kind==='sell'&&gov.binding(g,'sell'))return gov.binding(g,'sell')
  if(d.kind==='sell'&&tree.has(g,IDEA.PRIVATE))return '公司已停止对外授权'
  const a=opinion(g,i)
  if(a.refusal)return a.refusal
  const seller=d.kind==='buy'?r:g,buyer=d.kind==='buy'?g:r
  const lv=level(g,r,d.id,d.kind==='sell')
  if(strength(seller.skills,d.id,lv)<=strength(buyer.skills,d.id,lv))return '买方的自研模型已追上'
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
   const m=products[id][1],o=outputs[m],row=o.board[kind==='sell'?i+1:0]
   const item=row.items.find(t=>t.id===id)
   const sales=kind==='sell'?pricing.sectorSale(g,i,m,o):o.sales
   const fraction=row.paidInterest&&item?item.paid/row.paidInterest:0
   const amount=round(rate*sales*fraction)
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
 return {term,rate,strength,model,relations,opinion,options,sign,cancel,renewal,renew,transfers,settle}
}
if(typeof module!=='undefined')module.exports=Cooperation
