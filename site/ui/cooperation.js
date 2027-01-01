'use strict'
const dealKinds=['sell','buy']
const dealNames=['授权给对方','引进模型']
const dealSubject=d=>products[d.id][0]
function dealButton(i,compact=false,friendly=false){
 if(!D.tree.progress(g).industry)return ''
 const d=g.foes[i].deal
 const name=d?'授权余 '+(d.until-g.week)+' 周':friendly?'合作提案':'谈合作'
 const text=compact?name:d?dealSubject(d)+' · '+name:'模型授权'
 return B('deals '+i,text+' ›',compact?'dealPin'+(d||friendly?' offered':''):'btn wide dealOpen')
}
function projectDealLink(job){
 if(job<D.labCount)return ''
 const i=g.foes.findIndex(r=>r.deal?.kind==='buy'&&r.deal.id===D.productId(job))
 return i<0||g.end?'':B('deals '+i,'模型来自 '+g.foes[i].profile.brand[0]+' ›','link green')
}
function renewalFlag(){
 if(g.end)return ''
 const i=g.foes.findIndex(r=>r.deal?.until-g.week<=4)
 if(i<0)return ''
 const d=g.foes[i].deal
 return '<div class="dispatchFlag gold">'+B('deals '+i,appArt(d.id,28)+'<span><b>'+dealSubject(d)+'授权</b><small class="gold">'+(d.until-g.week)+' 周后到期 ›</small></span>','resultButton')+'</div>'
}
function dealBanner(i,d,subtitle){
 const artRight=appArt(d.id,40)
 const who=art('r'+(i+1),40)
 return '<div class="quoteBanner pactBanner">'+(d.kind==='buy'?who:artRight)+
  '<div><b>'+dealSubject(d)+'</b><small>'+subtitle+'</small></div>'+(d.kind==='buy'?artRight:who)+'</div>'
}
function dealPanel(i){
 const r=g.foes[i],d=r.deal,name=g.foes[i].profile.brand[0],coop=D.cooperation
 if(d){
  const flow=D.economic(g).flows.find(x=>x.i===i)
  const out=d.kind==='buy',left=d.until-g.week
  const action=dealNames[dealKinds.indexOf(d.kind)]
  const summary='余 '+left+' 周'
  let body=dealBanner(i,d,action+' · '+summary)
  const reason=coop.renewal(g,i)
  const native=out?g.skills:r.skills,lv=out?g.lines[d.id].lv:r.portfolio.find(t=>t.id===d.id)?.lv
  const own=coop.strength(native,d.id,lv),licensed=coop.strength(d.model,d.id,lv)
  body+=row('产品使用的模型',licensed>own?(out?name:g.name)+' · '+licensed:'自研 · '+own)+
   row(out?'本周预计支付':'本周预计收入',profit((out?-1:1)*flow.amount))+
   row(out?'已支付授权费':'已收授权费',money(d.total))+noteLine('按产品收入的 20% 结算。'+(licensed<=own?'买方已追上授权版本，合同期内仍需分成。':'买方承担推理费。'))+
   (left<=4?(reason?noteLine('无法续约 · '+reason):B('renewDeal '+i,'续约 26 周 · 更新到最新模型','primary wide gap')):'')+
   B('exitDeal '+i,'提前解约','link gap')
  return popup(name+' · 合作中',body)
 }
 const a=coop.opinion(g,i),options=coop.options(g,i)
 const list=dealKinds.map((kind,k)=>{
  const rows=options.filter(o=>o.kind===kind).map(o=>{
   const pic=appArt(o.id,28)
   const detail='模型 '+o.before+' → '+o.after
   return B('terms '+i+' '+k+' '+o.id,pic+'<span class="grow">'+dealSubject(o)+'</span><small>'+detail+'</small> ›','companyQuote')
  }).join('')
  return rows?'<h3 class="gap">'+dealNames[k]+'</h3>'+rows:''
 }).join('')
 const existing=g.foes.find(f=>f.deal?.kind==='buy')
 const first=options[0]
 const line=first&&a.mood==='友好'?['「我们想让'+dealSubject(first)+'用上你们的模型。收入分你们两成，怎么样？」','「你们的'+dealSubject(first)+'，要不要试试我们的模型？」'][dealKinds.indexOf(first.kind)]:''
 popup(name+' · 商谈合作',pair(art('r'+(i+1),38),stanceBadge(a))+
  (D.gov.binding(g,'sell')?hint(D.gov.binding(g,'sell')):'')+(D.tree.has(g,D.IDEA.PRIVATE)?noteLine('你的模型仅供自用。'):'')+
  (D.tree.has(r,D.IDEA.PRIVATE)?noteLine(name+'已停止对外授权。'):'')+
  (line?noteLine(line):'')+(list||noteLine(a.refusal||'目前没有合适的授权项目。'))+
  (!a.refusal&&existing?noteLine('已为'+dealSubject(existing.deal)+'引进模型，合同结束后才能换产品。'):'')+
  (list?'<small class="dealLimit">与同一家公司同时签一份合同</small>':''))
}
function dealTerms(i,k,id){
 const coop=D.cooperation,kind=dealKinds[k],name=g.foes[i].profile.brand[0]
 const q=coop.options(g,i).find(o=>o.kind===kind&&o.id===id)
 if(!q)return dealPanel(i)
 let body=dealBanner(i,q,dealNames[k]+' · 26 周')
 const copy=structuredClone(g)
 copy.queue=[] // A minimized decision permits read-only quotes.
 if(!coop.sign(copy,i,kind,id))return dealPanel(i)
 const amount=D.economic(copy).flows.find(x=>x.i===i).amount
 const sell=kind==='sell'
 body+=row((sell?'对方':'你的')+'产品模型能力',q.before+' → '+q.after)+
  row('收入分成',sell?'收取 20%':'支付 20%')+row('本周预计',profit(sell?amount:-amount))+
  noteLine((sell?name+'承担推理费，可能与你争夺客户。':'你承担推理费。同时只能为一款产品引进模型。')+'只授权当前版本，按这款产品的实际收入结算。')
 popup(name+' · 确认合同',body+B('signDealWithFirm '+i+' '+k+' '+id,'签署授权合同','primary wide gap'))
}
function exitDeal(i){
 const r=g.foes[i]
 popup('提前解约？',noteLine(dealSubject(r.deal)+'将立即停止使用授权模型。'+g.foes[i].profile.brand[0]+'将在 13 周内拒绝合作。')+
  B('back','保留合同','primary wide gap')+B('breakDeal '+i,'确认解约','danger wide gap'))
}
