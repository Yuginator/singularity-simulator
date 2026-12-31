// Parliament shows a projected majority. The relationship page owns the history.
const partyIndex=id=>D.factions.groups.findIndex(r=>r.id===id)
const partyName=id=>D.factions.groups[partyIndex(id)]?.name
function chamberSource(b){
 if(b.source==='player')return '我方提案 · '+partyName(b.sponsor)+'牵头'
 if(b.source==='world')return '紧急审议'
 return b.sponsor?partyName(b.sponsor)+'邀你联署':'议会审议'
}
function statementPanel(){
 const b=g.bill
 const groups=D.parliament.ballot(g).rows
 const names=dir=>groups.filter(r=>r.dir===dir).map(r=>r.name).join('、')
 return popup('国会质询 · '+bills[b.id][0],chamber()+'<p>'+b.reason+'</p>'+
  effects(lawEffects(b.id),true)+lawImpact(b.id,D.economic(g))+
  (names(2)?pair('坚决支持',names(2)):'')+(names(-2)?pair('坚决反对',names(-2)):'')+
  noteLine('代表公司公开表态。派系会记住你的选择，议会将在 12 周后表决。')+
  '<div class="billButtons">'+B('answer 1','支持','btn')+B('answer 2','反对','btn')+B('answer 0','不站队','btn')+'</div>',true)
}
function floorRows(b,rows){
 const visible=D.factions.visible(g)
 const list=rows.map((r,i)=>{
  const deal=b.deals?.find(d=>d.group===r.id)
  const offer=!deal&&D.council.offer(g,r)
  const status=deal&&(D.council.available(g,deal)?'已签':deal.kind==='license'?'无需授权':'履约有风险')
  const name=visible?B('party '+i,r.name,'link'):r.name
  return '<div class="floorParty"><div>'+name+'<span class="'+factionTone(r.dir)+'" data-tip="'+r.reason+'">'+r.stance+'</span>'+
   '<b>'+r.yes+' / '+r.total+'</b></div>'+
   (deal?'<small class="'+(status==='履约有风险'?'red':'gold')+'">'+status+' · '+deal.label+' '+deal.duration+' 周</small>':
    offer?B('billTerms '+i,offer.label+' ›','link floorOffer'):'')+'</div>'
 }).join('')
 return '<div class="floorRows"><div class="floorKey"><small>派系</small><small>政策立场</small><small>赞成 / 席位</small></div>'+list+'</div>'
}
function termsPanel(i){
 const b=g.bill||g.hearing
 const r=(g.bill?D.parliament:D.hearing).ballot(g).rows[i]
 const d=r&&D.council.offer(g,r)
 if(!d)return
 const tips={
  service:'表决时须能调价。到期恢复原价，提前收费视为违约。',
  rights:'期满后可以重新授权。提前授权视为违约。',
  chips:'供货从每周产量中扣除。停产视为违约。',
  capacity:'优先保留这批卡，到期归还。表决时可调算力不足会失约。',
  license:'授权期间，对方的推理支出降低 25%。'
 }
 const preview=structuredClone(g)
 if(!D.council.sign(preview,i))return
 const after=(g.bill?D.parliament:D.hearing).ballot(preview).yes
 const before=(g.bill?D.parliament:D.hearing).ballot(g).yes
 popup(r.name+' · 合作条件',pair('对我方关系',factionSigned(r.score))+
  pair('议会预计赞成票',before+' → '+after)+
  '<h3 class="gold gap">'+d.label+' · '+d.duration+' 周</h3>'+
  (d.kind==='service'?pair('当前产品周收入',money(D.operations(g).lines[D.productJob(d.product)].income)):'')+
  (b.source==='faction'&&!b.spoken?noteLine('签署后将公开支持这项法案。'):'')+
  noteLine('提案通过后自动执行，未通过则作废。'+tips[d.kind])+
  noteLine('兑现会改善关系，违约会留下长期记录。')+
  B('billPledge '+i,'签署承诺','primary wide gap'))
}
function commitmentsView(id){
 const active=D.council.active(g).filter(d=>!id||d.group===id)
 return active.length?'<section class="hArchive">'+active.map(d=>pair('<b>'+partyName(d.group)+'</b>',d.label+' · 余 '+(d.due-g.week+1)+' 周')).join('')+'</section>':''
}
function fileBills(ledger){
 if(!D.factions.visible(g))return ''
 const choices=D.parliament.proposals(g)
 if(g.week>=g.nextBill-8&&D.parliament.alerts(g).some(([,id])=>g.week>=(g.revisit?.[id]||0)))return noteLine('紧急议题将优先审议。')
 if(!choices.length)return noteLine(g.week<g.nextBill-8?(g.nextBill-8-g.week)+' 周后可提案':'有共同诉求的友好派系可以帮你提案。')
 return '<h3 class="gap gold">主动提案</h3>'+[...new Set(choices.map(x=>x.id))].map(id=>{
  const list=choices.filter(x=>x.id===id),repeal=list[0].repeal
  return fold('submit'+id,(repeal?'废止':'')+bills[id][0],effects(lawEffects(id,repeal),true)+lawImpact(id,ledger,repeal)+
   list.map(x=>B('propose '+id+' '+partyIndex(x.sponsor),'与'+x.name+'联合提案','btn wide gap')).join(''),choices.length===1)
 }).join('')
}
function projected(b){
 const {rows,yes}=D.parliament.ballot(g)
 const decision=b.side?label('我方'+(b.side>0?'支持':'反对'),factionTone(b.side)):b.spoken?label('我方不站队','muted'):
  '<div class="billButtons">'+B('speak 1','联署支持','btn compact')+B('speak -1','公开反对','btn compact')+'</div>'
 return '<div class="voteForecast">'+seating(rows)+'<div>'+term('预计赞成票')+
  '<h3 class="'+(yes>=51?'green':'gold')+'">'+(yes>=51?'已过半':'还差 '+(51-yes)+' 票')+'</h3><small>51 票通过 · 表决时 ±4 票</small></div></div>'+
  decision+floorRows(b,rows)
}
