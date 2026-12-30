// A single national hearing. Keep the invitation and adopted text on the
// save, but re-evaluate eligibility for relief from actual operations.
function ComputeHearing({PRODUCT,products,unlocked,audience,tree,log,cap,lobbyPower}){
 const names=['政府原案','否决法案','公共服务豁免','芯片换算力']
 const sectors=[PRODUCT.TUTOR,PRODUCT.MEDICINE]
 const groups=['民生派','产业派','科技派','劳工派','安全派']
 const seats=[24,23,15,20,18]
 const active=g=>g.hearing?.left>0
 const law=g=>g.hearing?.due<=g.week?g.hearing.result:null
 const rent=g=>law(g)!=null ? .2 : .3
 const owned=g=>Math.max(0,g.cards-(g.cloud||0))
 const quota=g=>Math.floor(Math.max(0,owned(g)-100)/5)
 const keyPlayer=g=>g.company.tier>=2||g.race?.[2]?.firms?.includes(0)||owned(g)>=500||unlocked(g,'H4')
 function publicLine(g,i=-1,free=true){
  const r=g.foes[i]
  return sectors.find(id=>{
   const t=r?r.portfolio.find(p=>p.id===id):g.lines[id]
   const m=products[id][1]
   return t?.lv&&(!free||t.price===0)&&audience.count(g.markets[m],m,i+1)>=1e6
  })
 }
 const fab=g=>unlocked(g,'H4')&&!g.fabPaused&&g.cash>=Math.round(48*(1+(g.expansions||0)))/10
 function exempt(g){
  const rule=law(g)
  return rule===2&&publicLine(g)!=null||rule===3&&fab(g)
 }
 const held=g=>law(g)==null||exempt(g)?0:quota(g)
 const total=g=>g.cards-held(g)
 const permit=g=>law(g)!=null&&!(g.hearing.fast&&exempt(g))
 function delivery(g,n){
  return law(g)===3&&n?n*(g.hearing.extra ? .5 : .25):0
 }
 // Rivals model hardware via the supplier portion of their inference bill.
 // Cloud customers benefit from the price ceiling. Operators lose a share
 // of their in-house savings when subject to public dispatch or deliveries.
 function rivalFactor(g,i){
  const rule=law(g),r=g.foes[i]
  if(rule==null)return 1
  if(!r.hardware?.H4)return 1-.08/3
  if(rule===2&&publicLine(g,i)!=null)return 1
  return 1+.08*(rule===3?(g.hearing.extra ? .5 : .25):.2)
 }
 function ready(g){
  const first=g.race?.[2]?.week
  return !g.hearing&&!g.bill&&first>0&&g.week>=first+4&&g.week>=g.nextBill
 }
 function open(g){
  if(g.hearing||g.bill||g.end)return false
  const tier=Math.max(g.company.tier,keyPlayer(g)?2:0)
  g.hearing={tier,left:12,plan:0,signed:false,ally:-1,fast:false,extra:false,work:0,lobby:false}
  if(tier>=2)g.queue.push({kind:'summons'})
  log(g,'议会','首个 ASI 问世后，医院和大学排不上机时。《国家算力保障法》进入审议。')
  return true
 }
 function options(g){
  const h=g.hearing,choices=[0,1]
  const providers=publicLine(g,-1,false)!=null||g.foes.some((r,i)=>!r.business.closed&&publicLine(g,i,false)!=null)
  if(h.tier>=1&&(providers||h.plan===2))choices.push(2)
  if(h.tier>=2&&unlocked(g,'H4'))choices.push(3)
  return choices
 }
 function peers(g,plan=g.hearing.plan){
  return g.foes.flatMap((r,i)=>{
   if(r.business.closed)return []
   const large=r.size.tier>=2,publicWork=publicLine(g,i,false)!=null
   const factory=!!r.hardware?.H4
   const open=tree.has(r,2)||tree.has(r,18)
   const stance=factory?3:publicWork?2:large&&!open?1:0
   const reason=['依赖云卡','计划扩建机房','经营教育或医疗','自有晶圆厂'][stance]
   const loan=plan===3&&!g.hearing.licensed&&unlocked(g,'H2')&&!r.hardware?.H2&&!(r.chipUntil>g.week)
   const offer=g.hearing.tier<2||r.breachUntil>g.week?'':r.deal?'合作联署':stance===plan?'共同提案':loan?'授权芯片':''
   return [{i,name:r.profile.brand[0],stance,reason,offer,weight:large?2:1}]
  })
 }
 function select(g,p){
  const h=g.hearing
  if(!options(g).includes(p)||h.signed&&h.plan===p)return false
  Object.assign(h,{plan:p,signed:true,ally:-1,fast:false,extra:false,lobby:false,points:0})
  log(g,'议会','我方立场 · '+names[p])
  return true
 }
 function action(g,op,i){
  const h=g.hearing
  if(!active(g)||g.end||g.queue.length)return false
  if(op==='position')return select(g,i)
  if(h.tier<2||!h.signed)return false
  if(op==='fast'&&h.plan>=2)h.fast=!h.fast
  else if(op==='extra'&&h.plan===3)h.extra=!h.extra
  else if(op==='campaign'&&h.work<8)h.lobby=!h.lobby
  else if(op==='join'&&h.ally<0){
   const peer=peers(g).find(p=>p.i===i)
   if(!peer?.offer)return false
   if(peer.offer==='授权芯片'){g.foes[i].chipUntil=g.week+52;h.licensed=true}
   h.ally=i
   log(g,'议会',peer.name+'与我们联署「'+names[h.plan]+'」'+(peer.offer==='授权芯片'?'，获得 52 周推理芯片许可。':'。'))
  }else return false
  return true
 }
 // One recorded vote, 100 seats. A failed amendment leaves the original
 // text in force. Without an amendment parliament votes on the bill itself.
 function ballot(g){
  const h=g.hearing,p=h.plan,list=peers(g)
  const seatsFor=[[17,8,11,12,10],[7,15,4,8,8],[18,8,7,8,4],[6,18,11,4,5]][p].slice()
  const reasons=[
   ['医院先拿卡','扩建要等更久','大学可用公共机房','保障公共服务','统一调度'],
   ['医院无优先权','保留自有卡','研究机构仍要排队','云卡价格不降','缺少应急储备'],
   ['保留免费服务','豁免门槛高','大学仍需排队','希望看到免费课程','担心企业临时改价'],
   ['交付还要时间','保留现有设备','支持国产芯片','关注本地生产','担心供应商停产']
  ][p].slice()
  const peer=list.find(r=>r.i===h.ally)
  const trust=h.signed?Math.round(cap((g.support-50)/10,-3,3)):0
  const pressure=list.reduce((v,r)=>v+(r===peer?0:r.stance===p?r.weight:r.stance===(p===0?1:0)?-r.weight:0),0)
  seatsFor[1]+=Math.round(pressure/2)
  seatsFor[0]+=trust
  if(h.signed)seatsFor[2]+=Math.min(3,h.tier+1)
  if(peer){
   const partner=g.foes[peer.i]
   const strong=partner.deal||partner.chipUntil>g.week
   seatsFor[4]+=strong?5:2
   seatsFor[1]+=strong?3:1
   reasons[4]=peer.name+'共同担保'
  }
  if(h.fast){seatsFor[3]-=3;seatsFor[4]-=3;reasons[3]='反对跳过审批'}
  if(h.extra){seatsFor[0]+=4;seatsFor[4]+=4;reasons[0]='供货量翻倍'}
  if(p===2&&publicLine(g)!=null){seatsFor[3]+=6;reasons[3]='已有百万用户免费使用'}
  if(p===3&&!fab(g)){seatsFor[4]-=8;reasons[4]='晶圆厂未供货'}
  seatsFor[3]+=Math.min(7,Math.floor((h.points||0)/3.6))
  const rows=groups.map((name,i)=>({name,yes:cap(seatsFor[i],0,seats[i]),total:seats[i],reason:reasons[i]}))
  const yes=rows.reduce((n,r)=>n+r.yes,0)
  const result=yes>50?(p===1?null:p):(p===0?null:0)
  return {rows,yes,result}
 }
 function weekly(g){
  const h=g.hearing
  if(!active(g))return
  if(h.lobby){
   h.points=Math.round(((h.points||0)+lobbyPower(g))*10)/10
   if(++h.work>=8)h.lobby=false
  }
  if(--h.left)return
  const {yes,result,rows}=ballot(g)
  Object.assign(h,{yes,result,rows,lobby:false})
  if(result!=null){
   h.due=g.week+9
   if(result!==h.plan)h.fast=h.extra=false
  }
  g.nextBill=g.week+11
  const text=result==null?'《国家算力保障法》未通过':'《国家算力保障法》通过 · '+names[result]+'，第 '+h.due+' 周生效'
  log(g,'议会',text)
  if(h.tier>=2||h.signed)g.queue.push({kind:'hearingResult'})
 }
 function confirm(g,k){
  if(g.queue[0]?.kind==='summons'){
   if(!active(g)||!select(g,k))return false
  }else if(g.queue[0]?.kind!=='hearingResult'||k!==0)return false
  g.queue.shift()
  return true
 }
 return {names,active,law,rent,quota,held,total,permit,delivery,rivalFactor,exempt,ready,open,publicLine,fab,options,peers,action,ballot,weekly,confirm}
}
if(typeof module!=='undefined')module.exports=ComputeHearing
