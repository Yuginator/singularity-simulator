'use strict'
const priceName=t=>D.pricing.tiers[D.pricing.tier(t)][0]
function priceLink(id,compact=false){
 const t=g.lines[id]
 return t.lv?B('pricing '+id,'定价 · '+(t.ad?.id===3?'试点':priceName(t)),compact?'btn compact':'btn'):''
}
function priceFlag(){
 const n=g.priceNews
 if(!n||n.read||n.week+3<g.week||g.foes[n.firm].business.closed)return ''
 return '<div class="dispatchFlag gold">'+B('pricing '+n.id,art('r'+(n.firm+1),32)+
  '<span><b>'+rivals[n.firm][0]+'降价</b><small class="gold">'+products[n.product][0]+' · '+D.pricing.tiers[n.price][0]+' ›</small></span>','resultButton')+'</div>'
}
function pricePanel(id){
 const t=g.lines[id],m=products[id][1],price=D.pricing
 if(!t.lv)return
 const selected=price.tier(t),wait=price.wait(g,t),pilot=t.ad?.id===3
 const report=D.operations(g),line=report.lines[D.productJob(id)],out=report.f.outputs[m]
 const news=g.priceNews
 if(news?.id===id&&!news.read&&!inspecting){
  news.read=true;save();showBulletins()
 }
 const competitors=out.board.slice(1).flatMap(r=>r.items.map(p=>({...p,share:r.share}))).sort((a,b)=>a.price-b.price||b.share-a.share)
 const peers=competitors.map(p=>B('rivalBook '+(p.firm-1),firmArt(p)+'<span>'+D.firmName(p.firm)+'</span>'+
  '<small>'+products[p.id][0]+'</small>'+label(price.tiers[p.price][0]+' ›',p.price<selected?'gold':''),'pricePeer')).join('')
 const options=price.tiers.map(([name,factor],j)=>{
  const active=selected===j
  const copy={...g,lines:g.lines.slice()}
  copy.lines[id]={...t,price:j}
  const projected=active?line:D.operations(copy).lines[line.i]
  const rate=factor?Math.round(factor*100)+'%':'$0'
  const appeal=j<selected?'<small class="green">更易获客</small>':j>selected?'<small class="red">更难获客</small>':'<small>当前售价</small>'
  return B('setPrice '+id+' '+j,'<span class="quoteName">'+(active?'◆':'◇')+' '+name+'</span>'+
   '<span>'+rate+'</span>'+appeal+
   '<b>'+shortProfit(projected.net)+'</b>', 'tariff'+(active?' current':''),active||wait>0||pilot)
 }).join('')
 const message=pilot?'一美元试点 · 余 '+t.ad.left+' 周':wait?wait+' 周后可调价':'调价后维持 4 周'
 popup(products[id][0]+' · 定价',
  '<div class="quoteBanner">'+appArt(id,42)+'<div><small>'+markets[m][0]+'市场份额</small><b>'+g.markets[m].share+'%</b></div>'+
  '<div><small>产品周收入</small><b>'+money(line.income)+'</b></div><div><small>周成本</small><b>'+money(line.cost)+'</b></div></div>'+
  (peers?'<div class="pricePeers">'+peers+'</div>':'')+
  (pilot?'':pair('<small>售价 · 相对标准价</small>','<small data-tip="按现有市场份额估算。调价会改变新客户的选择，下周起影响份额。免费仍要支付推理费。">按当前份额估算周净利 ⓘ</small>','gap')+options)+
  pair(label(message,'gold'),B('sector '+m,'市场详情 ›','link'),'gap'))
}
const paceLabel=b=>b.closed?'已停运':b.pace===0?'暂停研发':b.pace<1?'缩减研发':b.pace>1?'加大研发':'正常研发'
function rivalEstimate(n){
 if(devMode||!n)return n
 const step=10**(Math.floor(Math.log10(Math.abs(n)))-1)
 return Math.round(n/step)*step
}
function companyList(){
 const rows=g.foes.map((r,i)=>{
  const b=r.business
  const flow=b.closed?'':b.last?shortProfit(rivalEstimate(b.last.net)):'首周'
  return B('rivalBook '+i,art('r'+(i+1),36)+'<span class="grow"><b>'+rivals[i][0]+'</b><small>'+rivals[i][2]+' · '+paceLabel(b)+'</small></span>'+
   '<span>'+flow+'</span> ›','companyQuote')
 }).join('')
 popup('竞争公司',pair('<small>公司</small>','<small>上周净现金流 · 估算</small>')+rows)
}
function rivalBook(i){
 const r=g.foes[i],b=r.business,f=b.last,[name,,style]=rivals[i]
 const value=n=>money(rivalEstimate(n))
 const runway=f?.net<0&&!b.closed?Math.ceil(b.cash/-f.net):0
 const details=f?'<details class="firmCosts"><summary>每周成本　'+value(f.cost)+'</summary>'+
  row('研发',value(f.research))+row('薪酬与运营',value(f.payroll))+row('推理',value(f.usage))+row('营销',value(f.marketing))+'</details>':''
 const productsHere=r.portfolio.map(t=>{
  const m=products[t.id][1]
  return B('sector '+m,appArt(t.id,24)+'<span class="grow">'+products[t.id][0]+'</span>'+label(priceName(t),D.pricing.tier(t)<3?'gold':'')+
   '<small>'+markets[m][0]+' '+g.markets[m].others[i]+'% ›</small>','companyQuote')
 }).join('')
 popup(name+' · '+style,
  '<div class="quoteBanner">'+art('r'+(i+1),44)+'<div><small>现金储备</small><b>'+value(Math.max(0,b.cash))+'</b></div>'+
  '<div><small>研发投入</small><b>'+paceLabel(b)+'</b></div></div>'+
  (b.closed?noteLine('第 '+b.closed+' 周资金耗尽，全部产品停运。'):'')+
  (f?'<div class="gap">'+pair('<small>上周财务 · '+(devMode?'实际':'估算')+'</small>',runway?label('现金约够 '+runway+' 周',runway<=13?'red':'muted'):'')+
   row('产品收入',value(f.sales))+(f.backing?row('外部资助',value(f.backing)):'')+details+
   row('经营净现金流',profit(rivalEstimate(f.net)))+'</div>':'')+
  (b.raised?noteLine('第 '+b.raised+' 周获得过桥融资。'):'')+
  (productsHere?'<div class="gap">'+productsHere+'</div>':'')+B('companies','全部竞争公司 ›','link gap'))
}
