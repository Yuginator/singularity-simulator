// Positive actions live on the person who earned them. A signed agreement
// survives a handover, but time spent building relationships does not transfer.
function PartnerInitiative({founders,post,products,nonCommercial,productId,labCount,title,log,react}){
 const personKey=typeof module!=='undefined'?require('../core/people.js'):People
 function remember(g,k,headline,detail){
  const m=g.morale[k],name=g.candidates[k][0]
  const note={week:g.week,headline,detail}
  m.contributions=[note,...(m.contributions||[])].slice(0,3)
  g.teamNews={k,personId:personKey.id(g,k),...note}
  log(g,'团队',name+' · '+headline+'。'+detail)
 }
 function rescue(g,i,t){
  const k=t.lead
  if(t.retry||k<0||(t.reviewWeeks||0)<3||!founders(g).includes(k))return false
  const m=g.morale[k]
  if(m.value<50||m.retryAfter>g.week)return false
  m.retryAfter=g.week+13
  remember(g,k,'救回了'+title(i),'前面的结果还能用。我让大家从最后一轮重跑，保住了 75% 的进度。')
  return true
 }
 function introductions(g){
  for(const k of founders(g)){
   const m=g.morale[k],i=post(g,k)
   if(i<labCount)continue
   const id=productId(i),t=g.lines[id]
   if(nonCommercial(id)||!t.lv||m.value<50)continue
   m.clientWeeks=(m.clientWeeks||0)+1
   if(m.clientWeeks<4||m.referAfter>g.week)continue
   const [name,stats]=g.candidates[k]
   const boost=Math.round((stats[2]+stats[4])/3)+(m.value>=90?15:0)
   t.referral={name,through:g.week+4,boost}
   m.referAfter=g.week+13
   remember(g,k,'介绍了新客户','我请以前合作过的客户试了试'+products[id][0]+'。接下来 4 周获客能力 +'+boost+'%。')
   react(g,'referral',[k],4)
  }
 }
 function relief(g,q){
  if(q.income>=q.cost||!g.cards)return
  const eligible=founders(g).filter(k=>post(g,k)<0&&g.morale[k].value>=50&&g.week-g.morale[k].joined>=4)
  if(!eligible.length)return
  const skill=k=>g.candidates[k][1][3]
  const k=eligible.sort((a,b)=>skill(b)-skill(a))[0]
  const discount=Math.round(20+skill(k)/5)
  g.powerDeal={through:g.week+4,discount}
  remember(g,k,'谈下了机房折扣','我跟供应商谈妥了。接下来 4 周，公司算力费 −'+discount+'%。')
 }
 return {remember,rescue,introductions,relief}
}
if(typeof module!=='undefined')module.exports=PartnerInitiative
