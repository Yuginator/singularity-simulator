'use strict'
// Keep lookup by stable ID here. The UI uses indexes only for button dispatch.
const partyIndex=id=>D.factions.groups.findIndex(r=>r.id===id)
const partyById=id=>D.factions.groups[partyIndex(id)]
const partyName=id=>partyById(id)?.name
const factionMark=(id,size=22)=>art(partyById(id).icon,size)
let societyView=0,groupIndex
function societyTabs(){
 if(!D.factions.visible(g))return ''
 const deal=D.factions.contract(g)
 return '<div class="fcTabs" role="group" aria-label="社会与议会">'+
  ['民生与立法','派系关系'].map((label,i)=>'<button data-do="page 6 '+i+'" aria-pressed="'+(societyView===i)+'">'+
   art(i?'people':'hall',22)+label+(i&&deal?' · '+deal.left+' 周':'')+'</button>').join('')+'</div>'
}
// A miniature city at dusk. Each organisation has a different silhouette.
function factionSky(id,color){
 const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
 const ink='#121935',stone='#414976'
 let s='<svg class="fcSky" aria-hidden="true" viewBox="0 0 240 48" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges">'
 s+=rect(0,0,240,48,'#242c55')+rect(0,18,240,30,'#474472')+rect(0,28,240,20,'#8e6584')+rect(0,34,240,14,'#e79385')
 for(let i=0;i<32;i++)s+=rect((i*67)%240,(i*43)%21,1,1,color)
 s+=rect(214,7,8,12,'#ffe6ac')+rect(212,9,12,8,'#ffe6ac')
 for(let i=0;i<40;i++){
  const y=22+(i*37)%16
  s+=rect(6*i,y,6,27,stone)+rect(6*i+1,y+2,2,1,color)+rect(6*i+4,y+4,1,1,color)
 }
 if(id==='labour'){
  for(let i=0;i<4;i++)s+=rect(143+i*19,29,15,16,ink)+rect(144+i*19,24,6,9,ink)+rect(145+i*19,33,11,2,color)
  s+=rect(128,10,7,36,ink)+rect(129,12,5,2,color)+rect(116,19,6,24,ink)
 }else if(id==='business'){
  for(let i=0;i<5;i++){
   const y=7+Math.abs(i-2)*8
   s+=rect(128+i*17,y,15,42,ink)
   for(let j=y+3;j<42;j+=4)s+=rect(131+i*17,j,9,1,j%3?stone:color)
  }
 }else{
  if(id==='research'||id==='safety'){
   s+='<circle cx="169" cy="30" r="19" fill="'+ink+'"/>'+rect(166,10,5,16,color)
   s+=rect(182,5,3,17,ink)+rect(179,5,9,2,color)
  }else{
   for(let i=0;i<10;i++)s+=rect(167-4*i,13+i,8+8*i,2,ink)
   s+=rect(170,3,1,12,ink)+rect(171,3,10,5,color)
  }
  s+=rect(129,23,84,3,color)+rect(133,26,76,16,ink)
  for(let i=0;i<9;i++)s+=rect(136+8*i,27,4,13,stone)+rect(136+8*i,27,1,13,color)
  s+=rect(129,41,84,2,color)
 }
 return s+rect(0,43,240,5,ink)+'</svg>'
}
const factionSigned=n=>(n>0?'+':n<0?'−':'')+Math.abs(n)
const factionTone=n=>n>0?'green':n<0?'red':'muted'
function dealSummary(deal){
 return '<div class="fcDeal">'+pair(art('project10',24)+'<b>'+D.factions.contractTitle(deal)+'</b>','剩 '+deal.left+' 周')+
  pair('<strong class="green">'+dollars(deal.pay,true)+' / 周</strong>',deal.cards+' 卡 · 已收 '+dollars(deal.received))+'</div>'
}
// Shared by hearings and faction events. Compare the real, capped scores.
function relationShift(group,delta){
 const next=D.factions.relation(group.records,delta)
 const display=r=>r.stance+' '+factionSigned(r.score)
 return '<span class="fcShift"><span>'+display(group)+'</span> → <b class="'+factionTone(next.score-group.score)+'">'+display(next)+'</b></span>'
}
function sponsorshipControl(group){
 const S=D.factions.sponsorship,r=S.rules,grant=S.account(g,group.id)
 const fee=S.fee(g,D.economic(g).income)
 const enabled=grant?.active
 const why=g.end?'本局已结束':g.queue.length?'请先处理当前事件':inspectReason()
 const tip='每周按收入的 '+r.salesPct+'% 或现金的 '+r.cashPct+'% 取较高者，最低 '+dollars(r.minimum)+'。只影响关系，不改变政策立场。'
 const change=enabled?'停止资助':'开始资助'
 return '<div class="fcSponsor">'+pair('<b class="term" tabindex="0" data-tip="'+tip+'">'+(enabled?'资助中':'派系资助')+'</b>',dollars(fee)+' / 周')+
  '<div class="fcGrant">'+B('sponsor '+partyIndex(group.id),change,enabled?'btn compact':'primary compact',why)+
  '<span>关系 +'+(grant?.bonus||0)+' / '+r.limit+'<small>每周 +'+r.gain+' · 停资后每周 −'+r.decay+'</small></span></div></div>'
}
function factionPage(){
 const allGroups=D.factions.overview(g),active=allGroups[groupIndex]
 const deal=D.factions.contract(g)
 const menu=allGroups.map((r,i)=>'<button class="fcGroup" data-do="faction '+i+'" aria-pressed="'+(i===groupIndex)+'" style="--tint:'+r.color+'">'+
  '<span>'+art(r.icon,32)+r.name+(D.factions.sponsorship.account(g,r.id)?.active?'<small class="fcPaid" aria-label="资助中" data-tip="正在资助">$</small>':'')+'</span><span class="fcMeter"><i style="width:'+r.weight+'%"></i></span><b>'+r.weight+'%</b>'+
  '<strong class="'+factionTone(r.score)+'">'+r.stance+'　'+factionSigned(r.score)+'</strong></button>').join('')
 const history=active.records.map(r=>{
  if(r.type==='funding')return '<li><span>'+r.label+'</span><b class="green">'+factionSigned(r.value)+'</b></li>'
  const age=g.week-r.week
  const when=r.end?'第 '+r.week+'–'+(r.end-1)+' 周':r.type==='position'?'当前立场':r.type==='lasting'?'长期':age>=104?'已淡化':'将在 '+(104-age)+' 周后淡出'
  return '<li><span>'+r.label+'<small>'+(r.end?'':'第 '+r.week+' 周 · ')+when+'</small></span><b class="'+factionTone(r.value)+'">'+
   (r.original!==r.value?'<small>'+factionSigned(r.original)+' → </small>':'')+factionSigned(r.value)+'</b></li>'
 }).join('')
 const news=g.factions?.journal.filter(entry=>entry.group===active.id||entry.partner===active.id)||[]
 const card='<div class="fcDetail" style="--tint:'+active.color+'"><div class="fcBanner">'+factionSky(active.id,active.color)+
  '<div>'+art(active.icon,40)+'<strong>'+active.name+'</strong></div></div>'+
  '<div class="fcBody">'+pair('<b>'+active.goal+'</b>','')+
  '<small>影响力 '+active.weight+'% · '+active.reason+'</small>'+
  sponsorshipControl(active)+commitmentsView(active.id)+
  (deal&&active.id==='security'?dealSummary(deal):'')+
  (news.length?'<div class="fcNews">'+news.map(n=>'<div><small>第 '+n.week+' 周</small>'+n.label+(n.paid?' · 共收 '+dollars(n.paid):'')+'</div>').join('')+'</div>':'')+
  (history?'<h3>关系记录</h3><ul class="fcHistory">'+history+'</ul>':'')+'</div></div>'
 return '<div class="fcLayout"><section><div class="fcHead"><b>社会派系</b><span data-tip="在社会议题中的相对分量，六方合计 100%。每 1% 影响 1 席。">影响力</span><span data-tip="对公司的态度，范围 −100 至 +100。选择派系查看缘由。">对我方关系</span></div>'+menu+'</section>'+card+'</div>'
}
function outreachDialog(q){
 const {title,text,group,options,context,lots}=D.factions.describe(g,q),deal=D.factions.contract(g)
 const top='<div class="fcBanner fcLetter">'+factionSky(group.id,group.color)+'<div>'+art(group.icon,32)+group.name+'　'+group.stance+' '+factionSigned(group.score)+'</div></div>'
 const base=context?D.economic(g).net:null
 const groups=D.factions.overview(g)
 const opts=options.map((o,i)=>{
  const price=o.contract?dollars(o.contract[0],true)+' / 周　'+o.contract[1]+' 卡 · '+o.contract[2]+' 周':
   o.cancel&&deal?'周收入 '+dollars(-deal.pay)+' · 归还 '+deal.cards+' 卡':o.cash?'资金 '+dollars(o.cash):''
  let forecast=''
  if(context&&o.contract){
   const copy=structuredClone(g)
   if(D.choose(copy,i))forecast='<small>周净利 '+dollars(base,true)+' → '+dollars(D.economic(copy).net,true)+'</small>'
  }
  const impacts=[]
  const relations=Object.entries(o.relations||{}).map(([id,n])=>{
   const r=groups.find(row=>row.id===id)
   return '<span class="fcImpact">'+art(r.icon,20)+r.name+' '+relationShift(r,n)+'</span>'
  }).join('')
  if(o.support)impacts.push(['公众支持',o.support])
  if(o.reg)impacts.push(['监管压力',o.reg,true])
  if(o.morale)impacts.push(['人道主义者与 AI 安全主义者满意度',o.morale])
  return B('answer '+i,'<strong>'+o.label+'</strong>'+(o.note?'<small>'+o.note+'</small>':'')+
   (o.why?'<small class="red">'+o.why+'</small>':'')+
   (o.cash<0&&g.cash<-o.cash?'<small class="red">资金不足</small>':'')+
   (price?'<b class="'+(o.contract?'gold':'red')+'">'+price+'</b>':'')+
   (o.extra?'<small class="red">同时租用 '+o.extra+' 卡，'+dollars(-D.hearing.rent(g)*o.extra)+' / 周，到期需手动退租</small>':'')+
   forecast+relations+(impacts.length?'<div>'+impacts.map(([name,n,inverse])=>'<span class="'+factionTone(inverse?-n:n)+'">'+name+' '+factionSigned(n)+'</span>').join('')+'</div>':''),'fcOption',o.why||o.cash<0&&short(-o.cash))
 }).join('')
 popup(title,top+'<p class="fcIntro">'+text+'</p>'+(deal?dealSummary(deal):'')+
  (context?'<small>'+context+' · '+lots+' 个仓库 · 可调算力 '+allocation(g).cards+' 卡</small>':'')+
  '<div class="fcOptions">'+opts+'</div>',true)
 dialog.dataset.layer='outreach'
}
