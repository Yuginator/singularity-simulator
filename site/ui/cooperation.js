'use strict'
const dealKinds=['sell','buy','joint']
const dealNames=['授权给对方','引进模型','联合研发']
const dealSubject=d=>d.kind==='joint'?skills[d.id]+'研究':products[d.id][0]
function dealButton(i,compact=false,friendly=false){
 const d=g.foes[i].deal
 const name=d?d.kind==='joint'?'联研中':'授权余 '+(d.until-g.week)+' 周':friendly?'合作提案':'谈合作'
 const text=compact?name:d?dealSubject(d)+' · '+name:'模型授权与联合研发'
 return B('deals '+i,text+' ›',compact?'dealPin'+(d||friendly?' offered':''):'btn wide dealOpen')
}
function projectDealLink(job){
 const lab=job<4
 const i=lab?D.cooperation.joint(g,job):g.foes.findIndex(r=>r.deal?.kind==='buy'&&r.deal.id===D.productId(job))
 return i<0||g.end?'':B('deals '+i,(lab?'联合研发 · ':'模型来自 ')+rivals[i][0]+' ›','link green')
}
function renewalFlag(){
 if(g.end)return ''
 const i=g.foes.findIndex(r=>r.deal?.until-g.week<=4)
 if(i<0)return ''
 const d=g.foes[i].deal
 return '<div class="dispatchFlag gold">'+B('deals '+i,appArt(d.id,28)+'<span><b>'+dealSubject(d)+'授权</b><small class="gold">'+(d.until-g.week)+' 周后到期 ›</small></span>','resultButton')+'</div>'
}
function dealBanner(i,d,subtitle){
 const artRight=d.kind==='joint'?projectIcon(d.id,40):appArt(d.id,40)
 const who=art('r'+(i+1),40)
 return '<div class="quoteBanner pactBanner">'+(d.kind==='buy'?who:artRight)+
  '<div><b>'+dealSubject(d)+'</b><small>'+subtitle+'</small></div>'+(d.kind==='buy'?artRight:who)+'</div>'
}
function dealPanel(i){
 const r=g.foes[i],d=r.deal,name=rivals[i][0],coop=D.cooperation
 if(d){
  const flow=D.economic(g).flows.find(x=>x.i===i)
  const joint=d.kind==='joint',out=d.kind==='buy',left=d.until-g.week,t=joint?g.labs[d.id]:null
  const action=dealNames[dealKinds.indexOf(d.kind)]
  const summary=joint?(t.run?'还需 '+D.eta(g,d.id)+' 周':'暂停中'):'余 '+left+' 周'
  let body=dealBanner(i,d,action+' · '+summary)
  if(joint){
   body+=bar(100*t.p)+row('对方本周出资',money(flow.amount))+row('对方累计出资',money(d.total))+
    noteLine('首次验证后结束合作。成功时双方提升同一项能力。')+B('project '+d.id,'查看研究 ›','primary wide gap')
  }else{
   const reason=coop.renewal(g,i)
   const native=out?g.skills:r.skills,key=products[d.id][2]
   const own=coop.strength(native,key),licensed=coop.strength(d.model,key)
   body+=row('产品使用的模型',licensed>own?(out?name:g.name)+' · '+licensed:'自研 · '+own)+
    row(out?'本周预计支付':'本周预计收入',profit((out?-1:1)*flow.amount))+
    row(out?'已支付授权费':'已收授权费',money(d.total))+noteLine('按产品收入的 20% 结算。'+(licensed<=own?'买方已追上授权版本，合同期内仍需分成。':'买方承担推理费。'))+
    (left<=4?(reason?noteLine('无法续约 · '+reason):B('renewDeal '+i,'续约 26 周 · 更新到最新模型','primary wide gap')):'')+
    B('exitDeal '+i,'提前解约','link gap')
  }
  return popup(name+' · 合作中',body)
 }
 const a=coop.opinion(g,i),options=coop.options(g,i)
 const list=dealKinds.map((kind,k)=>{
  const rows=options.filter(o=>o.kind===kind).map(o=>{
   const pic=k===2?projectIcon(o.id,28):appArt(o.id,28)
   const detail=k===2?o.weeks+' 周 · 开工 '+dollars(o.fee):'模型 '+o.before+' → '+o.after
   return B('terms '+i+' '+k+' '+o.id,pic+'<span class="grow">'+dealSubject(o)+'</span><small>'+(o.reason||detail)+'</small> ›','companyQuote')
  }).join('')
  return rows?'<h3 class="gap">'+dealNames[k]+'</h3>'+rows:''
 }).join('')
 const existing=g.foes.find(f=>f.deal?.kind==='buy')
 const first=options.find(q=>!q.reason)
 const line=first&&a.mood==='友好'?['「我们想让'+dealSubject(first)+'用上你们的模型。收入分你们两成，怎么样？」','「你们的'+dealSubject(first)+'，要不要试试我们的模型？」','「一起做'+dealSubject(first)+'吧，费用我们出一半。」'][dealKinds.indexOf(first.kind)]:''
 popup(name+' · 商谈合作',pair(art('r'+(i+1),38),stanceBadge(a))+
  (line?noteLine(line):'')+(list||noteLine(a.refusal||'暂时没有能从授权中受益的在售产品。'))+
  (!a.refusal&&a.mood!=='友好'?noteLine('对方愿意谈授权。关系友好后可联合研发。'):'')+
  (!a.refusal&&existing?noteLine('已为'+dealSubject(existing.deal)+'引进模型，合同结束后才能换产品。'):'')+
  (list?'<small class="dealLimit">与同一家公司同时签一份合同</small>':''))
}
function dealTerms(i,k,id){
 const coop=D.cooperation,kind=dealKinds[k],name=rivals[i][0]
 const q=coop.options(g,i).find(o=>o.kind===kind&&o.id===id)
 if(!q)return dealPanel(i)
 let body=dealBanner(i,q,dealNames[k]+(k===2?' · '+q.weeks+' 周':' · 26 周'))
 if(k===2){
  body+=row('你提供',q.h+' 个岗位 · '+q.c+' 张卡')+row('成功率',q.odds+'%')+
   row('你付开工费',money(-q.fee))+row('你付研发费',money(-q.weekly)+' / 周')+
   noteLine('双方平分开工费和研发费。成功后，对方也会提升'+skills[id]+'。首次验证失败，双方都拿不到成果。')
 }else{
  const copy=structuredClone(g)
  copy.queue=[] // A minimized decision permits read-only quotes.
  if(!coop.sign(copy,i,kind,id))return dealPanel(i)
  const amount=D.economic(copy).flows.find(x=>x.i===i).amount
  const sell=kind==='sell'
  body+=row((sell?'对方':'你的')+'产品模型能力',q.before+' → '+q.after)+
   row('收入分成',sell?'收取 20%':'支付 20%')+row('本周预计',profit(sell?amount:-amount))+
   noteLine((sell?name+'承担推理费，可能与你争夺客户。':'你承担推理费。同时只能为一款产品引进模型。')+'只授权当前版本，按这款产品的实际收入结算。')
 }
 popup(name+' · 确认合同',body+B('signDealWithFirm '+i+' '+k+' '+id,q.reason||(k===2?'签约并开工':'签署授权合同'),'primary wide gap',!!q.reason))
}
function exitDeal(i){
 const r=g.foes[i]
 popup('提前解约？',noteLine(dealSubject(r.deal)+'将立即停止使用授权模型。'+rivals[i][0]+'将在 13 周内拒绝合作。')+
  B('back','保留合同','primary wide gap')+B('breakDeal '+i,'确认解约','danger wide gap'))
}
