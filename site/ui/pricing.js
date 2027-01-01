'use strict'
const priceName=t=>D.pricing.tiers[D.pricing.tier(t)][0]
function priceLink(id,pressure){
 const t=g.lines[id]
 return t.lv&&!D.nonCommercial(id)?B('pricing '+id,(pressure?label('竞品领先 · ','gold'):'')+'定价 · '+(t.pilotLeft?'试点':priceName(t)),'btn compact'):''
}
function priceFlag(){
 const n=g.priceNews
 if(!n||n.read||n.week+3<g.week||g.foes[n.firm].business.closed)return ''
 return '<div class="dispatchFlag gold">'+B('pricing '+n.id,art('r'+(n.firm+1),32)+
  '<span><b>'+g.foes[n.firm].profile.brand[0]+'降价</b><small class="gold">'+products[n.product][0]+' · '+D.pricing.tiers[n.price][0]+' ›</small></span>','resultButton')+'</div>'
}
const priceRate=k=>['$0',null,'六折','标准价','1.6 倍'][k]
const businessNote=k=>[
 '更容易吸引新用户。没有订阅收入，仍要付算力费。',null,
 '每位用户少收四成，更容易吸引新用户。','按行业标准价收费，兼顾收入和用户增长。','模型领先时，更容易让用户接受高价。'
][k]
function serviceNote(id,lv,k){
 if(k>=3)return k===4&&[0,2,3,6,D.PRODUCT.TRAINING_SCHOOL].includes(id)?'失业潮中，高价会让更多人放弃订阅。':businessNote(k)
 const programs={
  [D.PRODUCT.TRAINING_SCHOOL]:'更多失业者能参加培训。岗位越少，转岗越难。',
  [D.PRODUCT.RESCUE]:'更多地区能负担应急服务，减轻失业对生活的冲击。',
  [D.PRODUCT.SECURITY]:'更容易获得政府客户，隐私争议仍在。',
  [D.PRODUCT.ENERGY]:'更多实验室能使用能源研究工具。'
 }
 const reason=programs[id]||[
  '更多人用得起信息服务。','企业省下人力成本，更多岗位会消失。',
  lv>=1?'帮失业者转岗。岗位越少，培训越难奏效。':'减轻家庭的教育负担。',
  lv>=5?'更多家庭用得起延寿治疗。':'减轻家庭的医疗负担。',
  '研究成果公开，下一周所有公司的模型研发都能提速。',
  '公共服务更普及，能减轻公司监管压力。',
  D.faithful(g)?'陪伴更多人，信徒增长更快。':'更多人能负担长期陪伴。',
  '日用品更便宜，工厂会裁掉更多工人。',
  '让更多人用得起虚拟现实设备。','让更多家庭用得起 AI 伴侣。',
  '日用品更便宜，更多岗位将被自动化取代。','降低脑机接口的使用门槛。'
 ][id]||'让更多用户用得起这款产品。'
 return (k===0?'免订阅费，仍要付算力费。':'按六折收费。')+reason
}
function rivalPricing(competitors,news){
 const rows=competitors.map(p=>B('rivalBook '+(p.firm-1),firmArt(p)+'<span>'+D.firmName(g,p.firm)+'</span>'+
  '<small>'+rivalProduct(p.id,p.lv-1)+'</small>'+label(D.pricing.tiers[p.price][0]+' ›',p.price<3?'gold':''),'pricePeer'))
 const focus=competitors.findIndex(p=>news&&news.firm===p.firm-1&&news.product===p.id&&news.price===p.price)
 let banner=''
 if(focus>=0){
  const p=competitors[focus],b=g.foes[news.firm].business
  const left=access().reserves&&D.model.recurring(b.last)<0?Math.ceil(b.cash/-D.model.recurring(b.last)):0
  banner='<div class="cutNews">'+pair('<b class="gold">对手降价</b>',left?'<small>按上周亏损，现金约够 '+left+' 周</small>':'')+rows.splice(focus,1)[0]+'</div>'
 }
 return banner+(rows.length?'<details class="pricePeers"><summary>同一市场的其他产品 · '+rows.length+'</summary>'+rows.join('')+'</details>':'')
}
function pricePanel(id){
 const t=g.lines[id],m=products[id][1],price=D.pricing
 if(!t.lv||D.nonCommercial(id))return
 const selected=price.tier(t),wait=price.wait(g,t),pilot=t.pilotLeft
 const report=D.operations(g),line=report.lines[D.productJob(id)],out=report.f.outputs[m]
 const news=g.priceNews?.id===id&&g.week-g.priceNews.week<4?g.priceNews:null
 if(news&&!news.read&&!inspecting){
  news.read=true;save();showBulletins()
 }
 const competitors=out.board.slice(1).flatMap(r=>r.items).sort((a,b)=>(b.id===id)-(a.id===id)||a.price-b.price||a.id-b.id)
 const market=g.markets[m],history=market.shareHistory||[],recent=g.books?.lines[line.i].recentIncome||[]
 const diff=(delta,amount)=>delta?label(amount,delta>0?'green':'red'):'持平'
 const shareChange=round(market.share-history.at(-4)?.[1])
 const incomeChange=recent.at(-1)-recent.at(-5)
 const metric=(name,value,change)=>'<div><small>'+name+'</small><b>'+value+'</b>'+(change?'<small>较 4 周前 '+change+'</small>':'')+'</div>'
 const stats='<div class="quoteBanner">'+appArt(id,40)+
  metric(markets[m][0]+'市场份额',shareText(market,m),history.length>=4&&(shareDelta(market.share,shareChange)||'持平'))+
  metric('产品上周收入',recent.length?money(recent.at(-1)):'—',recent.length>=5&&diff(incomeChange,money(incomeChange,true)))+'</div>'
 const sensitivity=price.sensitivity[id]
 const sensitive=sensitivity>1?'用户很在意价格':sensitivity<.7?'用户不太在意价格':'用户会权衡价格和性能'
 const locked=inspectReason()||(g.end?'本局已结束':wait>0?'还需 '+wait+' 周才能调价':'')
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
 // Losing a public-service exemption can suspend any lab or product.
 const copy=structuredClone(g)
 if(k!==current&&!price.change(copy,id,k))return
 for(const b of dialog.querySelectorAll('.tariff'))b.setAttribute('aria-pressed',b.dataset.do==='previewPrice '+id+' '+k)
 const report=D.operations(copy),line=report.lines[D.productJob(id)]
 const m=products[id][1],row=report.f.outputs[m].board[0]
 const affected=row.items.find(p=>p.id===id)
 const risk=affected?.cancel&&row.users>Math.round(D.audience.total(m,g.markets[m].use)*row.billable/100)
 const warning=risk?label(affected.cancel>=.45?'大量老用户会离开':affected.cancel>=.2?'部分老用户会离开':'少量老用户会离开','red'):''
 const load=report.f.load
 const shock=affected&&demandLabel(affected)
 const old=k===current?report:D.operations(g)
 const sample=(n,previous,unit,lower=false)=>{
  const to=round(n),from=round(previous)
  if(to===from)return '<b>'+to+unit+'</b>'
  return '<span>'+from+(unit==='%'?'%':'')+' → '+label(to+unit,(to>from)!==lower?'green':'red')+'</span>'
 }
 const rival=affected?.pressure
 const competition=rival?pair(D.firmName(g,rival.firm)+' · '+rivalProduct(id,rival.lv-1),
  label((k?'单客收入、获客吸引力':'获客吸引力')+' −'+rival.gap+'%','gold'),'socialQuote'):
  old.lines[line.i].pressure?pair('同类竞品',label('已抵消领先优势','green')):''
 const cost=pair('推理需求',sample(load.inference[id],old.f.load.inference[id],' 卡',true))+
  pair('本周收入',money(line.income))+pair('本周成本',money(-line.cost,true))
 const service=load.short?pair('全公司算力',label('缺 '+load.short+' 卡','red'))+pair('用户服务率',label(utilization(load.service),'red')):''
 const welfare=report.f.social
 const jobs=D.sum(g.team.map(k=>D.working(g,k)?D.traitBonus(g,k,'jobs'):0))
 const unemployment=s=>cap(g.unemployment+s.change-jobs,2,85)
 const impact=!access().social?'':pair(term('生活水平'),sample(welfare.living,old.f.social.living,'%'))+
  (id===D.PRODUCT.TUTOR&&t.lv>=1||id===D.PRODUCT.ROBOTICS||id===D.PRODUCT.CODE?
   pair('预计失业率',sample(unemployment(welfare),unemployment(old.f.social),'%',true)):'')
 const before=k===current?'':money(old.f.net,true)+' → '
 const profit=pair('产品周净利',shortProfit(line.net))+pair('<b>公司周净利</b>','<span>'+before+shortProfit(report.f.net)+'</span>','companyProfit')
 const breach=k!==current&&D.council.active(g).some(d=>d.product===id)
 const action=k===current?'':(breach?noteLine('恢复收费会违反免费开放承诺。'):'')+B('setPrice '+id+' '+k,'改为'+price.tiers[k][0],'primary wide')
 quote.innerHTML='<div class="priceAdvice">'+(warning||serviceNote(id,t.lv,k))+'</div>'+
  competition+(shock?pair(term('经济影响'),shock,'socialQuote'):'')+'<div class="priceBill">'+cost+'</div>'+
  '<div class="serviceQuote">'+impact+service+profit+'</div>'+action
}
const paceLabel=b=>b.closed?'已停运':b.pace===0?'暂停研发':b.pace<1?'缩减研发':b.pace>1?'加大研发':'正常研发'
function rivalEstimate(n){
 if(devMode||!n)return n
 const step=10**(Math.floor(Math.log10(Math.abs(n)))-1)
 return Math.round(n/step)*step
}
function rivalBook(i){
 const r=g.foes[i],b=r.business,f=b.last,[name,,style]=g.foes[i].profile.brand
 const p=access()
 const value=n=>money(rivalEstimate(n))
 const delegate=g.bill?.delegates?.find(d=>d.i===i)
 const action=delegate&&D.parliament.campaign(g,delegate)
 const position=delegate&&(action||delegate.work)?row((delegate.dir>0?'支持':'反对')+(g.bill.repeal?'废止':'')+'《'+bills[g.bill.id][0]+'》',
  action?'游说中':delegate.work===8?'游说结束':'暂停游说')+noteLine(delegate.why):''
 const runway=p.reserves&&D.model.recurring(f)<0&&!b.closed?Math.ceil(b.cash/-D.model.recurring(f)):0
 const details=f?'<details class="firmCosts"><summary>每周成本　'+value(f.cost)+'</summary>'+
  (r.chipUntil>g.week?row('推理芯片授权','余 '+(r.chipUntil-g.week)+' 周'):'')+
  (f.ai?row('AI 算力',value(f.ai.compute)):'')+row('研发',value(f.research))+
  (f.training?.opening?row('其中 · 训练开工费（一次性）',value(f.training.opening)):'')+row('薪酬与运营',value(f.payroll))+row('推理',value(f.usage))+
  (f.chips?row('芯片研发与生产',value(f.chips)):'')+
  (f.compliance?row('法定缴费',value(f.compliance)):'')+(f.lobby?row('游说经费',money(f.lobby)):'')+
  (f.cooperation?.transfer<0?row('支付授权费',value(-f.cooperation.transfer)):'')+'</details>':''
 const productsHere=r.portfolio.map(t=>{
  const m=products[t.id][1]
  if(!p.industry||!p.market(m))return '<div class="companyQuote">'+appArt(t.id,24)+'<span class="grow">'+rivalProduct(t.id,t.lv-1)+'</span>'+priceName(t)+'</div>'
  return B('sector '+m,appArt(t.id,24)+'<span class="grow">'+rivalProduct(t.id,t.lv-1)+'</span>'+label(priceName(t),D.pricing.tier(t)<3?'gold':'')+
   '<small>'+markets[m][0]+' '+g.markets[m].others[i]+'% ›</small>','companyQuote')
 }).join('')
 popup(name+' · '+style,
  '<div class="quoteBanner">'+art('r'+(i+1),44)+(p.reserves?'<div><small>现金储备</small><b>'+value(Math.max(0,b.cash))+'</b></div>':'')+
  '<div><small>企业规模</small>'+sizeBadge(r)+'</div>'+
  (p.agi?'<div><small>研发投入</small><b>'+paceLabel(b)+'</b></div>':'')+'</div>'+
  modelActivity(r,p)+
  (!b.closed&&p.social?row('监管压力',round(r.reg)+' / 100'):'')+position+firmBeliefs(r)+
  (!b.closed&&!g.end&&p.industry?dealButton(i):'')+
  (b.closed?noteLine('第 '+b.closed+' 周资金耗尽，全部产品停运。'):'')+
  (f&&p.agi?'<div class="gap">'+pair('<small>上周财务 · '+(devMode?'实际':'估算')+'</small>',runway?label('现金约够 '+runway+' 周',runway<=13?'red':'muted'):'')+
   row('产品收入',value(f.sales))+(f.cooperation?.transfer>0?row('模型授权收入',value(f.cooperation.transfer)):'')+(f.backing?row('外部资助',value(f.backing)):'')+details+
   row('经营净现金流',profit(rivalEstimate(f.net)))+'</div>':f&&p.revenue?row('周收入估算',value(f.sales)):'')+
  (b.raised?noteLine('第 '+b.raised+' 周获得过桥融资。'):'')+
  (p.agi&&b.pace&&!b.closed&&r.build&&visibleStep(r.build.id,0)?row('正在研发',D.step(r.build.id,0).name):'')+
  (p.agi&&r.expansion&&!b.closed&&visibleStep(r.expansion.id,0)?row('AI 团队',D.step(r.expansion.id,0).name):'')+
  (p.agi&&r.hardware&&!b.closed?row('自研硬件',[...new Set(Object.keys(r.hardware).map(key=>rivalProduct(D.owner[key].id,0)))].join('、')):'')+
  firmHistory(i)+
  (productsHere?'<div class="gap">'+productsHere+'</div>':'')+(!p.industry||page===3&&industryView===0?'':B('page 3','全部对手 ›','link gap')))
}
