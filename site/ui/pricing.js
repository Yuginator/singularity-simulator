'use strict'
const priceName=t=>D.pricing.tiers[D.pricing.tier(t)][0]
function priceLink(id){
 const t=g.lines[id]
 return t.lv?B('pricing '+id,'定价 · '+(t.pilotLeft?'试点':priceName(t)),'btn compact'):''
}
function priceFlag(){
 const n=g.priceNews
 if(!n||n.read||n.week+3<g.week||g.foes[n.firm].business.closed)return ''
 return '<div class="dispatchFlag gold">'+B('pricing '+n.id,art('r'+(n.firm+1),32)+
  '<span><b>'+rivals[n.firm][0]+'降价</b><small class="gold">'+products[n.product][0]+' · '+D.pricing.tiers[n.price][0]+' ›</small></span>','resultButton')+'</div>'
}
const priceRate=k=>['$0',null,'六折','标准价','1.6 倍'][k]
const businessNote=k=>[
 '更容易吸引新用户。没有订阅收入，仍要付算力费。',null,
 '每位用户少收四成，更容易吸引新用户。','按行业标准价收费，兼顾收入和用户增长。','模型领先时，更容易让用户接受高价。'
][k]
function rivalPricing(competitors,news){
 const rows=competitors.map(p=>B('rivalBook '+(p.firm-1),firmArt(p)+'<span>'+D.firmName(p.firm)+'</span>'+
  '<small>'+products[p.id][0]+'</small>'+label(D.pricing.tiers[p.price][0]+' ›',p.price<3?'gold':''),'pricePeer'))
 const focus=competitors.findIndex(p=>news&&news.firm===p.firm-1&&news.product===p.id&&news.price===p.price)
 let banner=''
 if(focus>=0){
  const p=competitors[focus],b=g.foes[news.firm].business
  const left=b.last?.net<0?Math.ceil(b.cash/-b.last.net):0
  banner='<div class="cutNews">'+pair('<b class="gold">对手降价</b>',left?'<small>按上周亏损，现金约够 '+left+' 周</small>':'')+rows.splice(focus,1)[0]+'</div>'
 }
 return banner+(rows.length?'<details class="pricePeers"><summary>同一市场的其他产品 · '+rows.length+'</summary>'+rows.join('')+'</details>':'')
}
function pricePanel(id){
 const t=g.lines[id],m=products[id][1],price=D.pricing
 if(!t.lv)return
 const selected=price.tier(t),wait=price.wait(g,t),pilot=t.pilotLeft
 const report=D.operations(g),line=report.lines[D.productJob(id)],out=report.f.outputs[m]
 const news=g.priceNews?.id===id&&g.week-g.priceNews.week<4?g.priceNews:null
 if(news&&!news.read&&!inspecting){
  news.read=true;save();showBulletins()
 }
 const competitors=out.board.slice(1).flatMap(r=>r.items).sort((a,b)=>a.price-b.price||a.id-b.id)
 const market=g.markets[m],history=market.shareHistory||[],recent=g.books?.lines[line.i].recentIncome||[]
 const diff=(delta,amount)=>delta?label(amount,delta>0?'green':'red'):'持平'
 const shareChange=round(market.share-history.at(-4)?.[1])
 const incomeChange=recent.at(-1)-recent.at(-5)
 const metric=(name,value,change)=>'<div><small>'+name+'</small><b>'+value+'</b>'+(change?'<small>较 4 周前 '+change+'</small>':'')+'</div>'
 const stats='<div class="quoteBanner">'+appArt(id,40)+
  metric('公司 · '+markets[m][0]+'市场份额',market.share+'%',history.length>=4&&diff(shareChange,signed(shareChange)+' 点'))+
  metric('产品 · 上周收入',recent.length?money(recent.at(-1)):'—',recent.length>=5&&diff(incomeChange,money(incomeChange,true)))+'</div>'
 const sensitivity=price.sensitivity[id]
 const sensitive=sensitivity>1?'用户很在意价格':sensitivity<.7?'用户不太在意价格':'用户会权衡价格和性能'
 const locked=wait>0||inspecting||g.end
 const modes=price.modes.map(k=>{
  const current=selected===k
  return B('previewPrice '+id+' '+k,'<b>'+price.tiers[k][0]+'</b><small>'+priceRate(k)+'</small>'+
   (current?'<span>当前</span>':''),'tariff'+(current?' current':''),locked)
 }).join('')
 const panel=pilot?hint('一美元试点 · 余 '+t.pilotLeft+' 周'):
  pair('<b>商业模式</b>','<small>'+sensitive+'</small>','gap')+
  '<div class="planGrid">'+modes+'</div><div id="priceQuote" aria-live="polite"></div>'
 popup(products[id][0]+' · 定价',stats+rivalPricing(competitors,news)+panel+
  pair(label(pilot?'':wait?wait+' 周后可调价':locked?'':'调价后锁定 4 周','muted'),B('sector '+m,'市场详情 ›','link'),'gap'))
 if(!pilot)previewPrice(id,selected)
}
function previewPrice(id,k){
 const price=D.pricing,t=g.lines[id],current=price.tier(t)
 const quote=$('priceQuote')
 if(!quote)return
 const copy={...g,lines:g.lines.slice(),log:g.log.slice()}
 copy.lines[id]={...t}
 if(k!==current&&!price.change(copy,id,k))return
 for(const b of dialog.querySelectorAll('.tariff'))b.setAttribute('aria-pressed',b.dataset.do==='previewPrice '+id+' '+k)
 const report=D.operations(copy),line=report.lines[D.productJob(id)]
 const m=products[id][1],row=report.f.outputs[m].board[0]
 const affected=row.items.find(p=>p.id===id)
 const risk=affected?.cancel&&row.billable<row.share
 const warning=risk?label(affected.cancel>=.45?'大量老用户会离开':affected.cancel>=.2?'部分老用户会离开':'少量老用户会离开','red'):''
 const load=report.f.load
 const shock=affected&&demandLabel(affected)
 const cost=pair('推理需求','<b>'+load.inference[id]+' 卡</b>')+(load.short?pair('用户服务率',label(utilization(load.service),'red')):'')+pair('本周收入',money(line.income))+pair('本周成本',money(-line.cost,true))
 const profit=pair('<b>预计周净利</b>',shortProfit(line.net))
 const delta=k===current?0:line.net-D.operations(g).lines[line.i].net
 const comparison=k===current?'':pair('<small>相比当前定价，周净利</small>',Math.abs(delta)<.005?'持平':shortProfit(delta),'priceDelta')
 const action=k===current?'':B('setPrice '+id+' '+k,'改为'+price.tiers[k][0],'primary wide')
 quote.innerHTML='<div class="priceAdvice">'+(warning||businessNote(k))+'</div>'+
  (shock?pair(term('经济影响'),shock,'socialQuote'):'')+'<div class="priceBill">'+cost+profit+'</div>'+comparison+action
}
const paceLabel=b=>b.closed?'已停运':b.pace===0?'暂停研发':b.pace<1?'缩减研发':b.pace>1?'加大研发':'正常研发'
function rivalEstimate(n){
 if(devMode||!n)return n
 const step=10**(Math.floor(Math.log10(Math.abs(n)))-1)
 return Math.round(n/step)*step
}
function rivalBook(i){
 const r=g.foes[i],b=r.business,f=b.last,[name,,style]=rivals[i]
 const value=n=>money(rivalEstimate(n))
 const delegate=g.bill?.delegates?.find(d=>d.i===i)
 const action=delegate&&D.parliament.campaign(g,delegate)
 const position=delegate&&(action||delegate.work)?row((delegate.dir>0?'支持':'反对')+(g.bill.repeal?'废止':'')+'《'+bills[g.bill.id][0]+'》',
  action?'游说中':delegate.work===8?'游说结束':'暂停游说')+noteLine(delegate.why):''
 const runway=f?.net<0&&!b.closed?Math.ceil(b.cash/-f.net):0
 const details=f?'<details class="firmCosts"><summary>每周成本　'+value(f.cost)+'</summary>'+
  row('研发',value(f.research))+row('薪酬与运营',value(f.payroll))+row('推理',value(f.usage))+
  (f.compliance?row('法定缴费',value(f.compliance)):'')+(f.lobby?row('游说经费',money(f.lobby)):'')+
  (f.cooperation?.transfer<0?row('支付授权费',value(-f.cooperation.transfer)):'')+'</details>':''
 const productsHere=r.portfolio.map(t=>{
  const m=products[t.id][1]
  return B('sector '+m,appArt(t.id,24)+'<span class="grow">'+products[t.id][0]+'</span>'+label(priceName(t),D.pricing.tier(t)<3?'gold':'')+
   '<small>'+markets[m][0]+' '+g.markets[m].others[i]+'% ›</small>','companyQuote')
 }).join('')
 popup(name+' · '+style,
  '<div class="quoteBanner">'+art('r'+(i+1),44)+'<div><small>现金储备</small><b>'+value(Math.max(0,b.cash))+'</b></div>'+
  '<div><small>企业规模</small>'+sizeBadge(r)+'</div>'+
  '<div><small>研发投入</small><b>'+paceLabel(b)+'</b></div></div>'+
  (!b.closed?row('监管压力',round(r.reg)+' / 100'):'')+position+
  (!b.closed&&!g.end?dealButton(i):'')+
  (b.closed?noteLine('第 '+b.closed+' 周资金耗尽，全部产品停运。'):'')+
  (f?'<div class="gap">'+pair('<small>上周财务 · '+(devMode?'实际':'估算')+'</small>',runway?label('现金约够 '+runway+' 周',runway<=13?'red':'muted'):'')+
   row('产品收入',value(f.sales))+(f.cooperation?.transfer>0?row('模型授权收入',value(f.cooperation.transfer)):'')+(f.backing?row('外部资助',value(f.backing)):'')+details+
   row('经营净现金流',profit(rivalEstimate(f.net)))+'</div>':'')+
  (b.raised?noteLine('第 '+b.raised+' 周获得过桥融资。'):'')+
  firmHistory(i)+
  (productsHere?'<div class="gap">'+productsHere+'</div>':'')+(page===3&&industryView===0?'':B('page 3','全部对手 ›','link gap')))
}
