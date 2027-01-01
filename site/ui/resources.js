// Resource views share one weekly snapshot. Demand is distinct from capacity in use.
const loadColors=['#64b9ff','#b49aff','#ffb46b','#62e7ba','#414d6a']
const utilization=n=>Math.round(n*100)+'%'
function loadMix(c,staff){
 if(staff){
  const a=allocation(g)
  return [0,D.sum(a.used.slice(0,D.labCount).map(t=>t.human)),D.sum(a.used.slice(D.labCount).map(t=>t.human)),0,a.people]
 }
 const labs=Math.round(c.lab*c.pace)
 return [c.served,labs,c.running-labs,c.staff,c.free]
}
function freeMeter(free,total){
 return '<span class="loadBar" aria-hidden="true"><i style="width:'+(total?100*free/total:0)+'%;background:var(--mint)"></i></span>'
}
function loadBar(c,staff=false){
 return '<div class="loadBar" aria-hidden="true">'+loadMix(c,staff).map((n,i)=>n?'<i style="flex:'+n+';background:'+loadColors[i]+'"></i>':'').join('')+'</div>'
}
function resourceBreakdown(c,staff,hover=false){
 const a=allocation(g),jobs=all(g)
 const rows=[]
 const line=(i,name,n,items=[],served=n)=>{
  const head='<i style="background:'+loadColors[i]+'"></i><span>'+name+'</span><b>'+
   (served<n?'<span class="red">'+served+'</span> / ':'')+n+'</b>'
  const rounding=i===0&&items.some(x=>x[1]%1)?'<small>各产品需求合计后向上取整。</small>':''
  const list=items.filter(x=>x[1]>0).map(([job,value,caption])=>{
   const text=(job<0?art('child',18):projectIcon(job,18))+'<span>'+(caption||title(job))+'</span><b>'+value+'</b>'
   return hover?'<div class="loadItem">'+text+'</div>':B(job<0?'plan':'locate '+job,text+' ›','loadItem')
  }).join('')
  rows.push(!list||hover?'<div class="loadLine">'+head+'</div>'+(staff?list:''):
   '<details><summary class="loadLine">'+head+'</summary>'+list+rounding+'</details>')
 }
 const mix=loadMix(c,staff)
 const perJob=jobs.map((_,i)=>[i,staff?a.used[i].human:c.fixed[i]])
 if(!staff&&(c.users||access().industry)){
  const items=c.inference.map((v,id)=>[D.productJob(id),v]).sort((a,b)=>b[1]-a[1])
  line(0,c.inference.some((v,id)=>v&&D.isWorld(id))?'推理与运营':'用户推理',c.users,items,mix[0])
 }
 const labs=perJob.slice(0,D.labCount)
 if(!staff&&c.self)labs.push([-1,c.self,'自我改进'])
 line(1,staff?'研究院':'模型研究',staff?mix[1]:c.lab,labs,mix[1])
 line(2,staff?'产品工坊':'产品研发',staff?mix[2]:c.product,perJob.slice(D.labCount),mix[2])
 if(!staff&&c.contract){
  const defence=D.factions.contract(g)?.cards||0
  if(defence)line(3,D.factions.contractTitle(D.factions.contract(g)),defence)
  if(c.contract>defence)line(3,'公共算力承诺',c.contract-defence)
 }
 if(!staff&&(c.staff>c.contract||D.canBot(g)||devMode))line(3,'AI 员工',c.staff-c.contract,jobs.flatMap((t,i)=>[
  [i,D.workerCards(g,a.used[i].bots),title(i)+' · AI 工程师 ×'+a.used[i].bots],
  [i,D.leadCards(t,i),title(i)+' · AI 负责人']
 ]))
 line(4,'空闲',mix[4])
 return '<div class="loadList">'+rows.join('')+'</div>'
}
function resourceHint(staff){
 const f=D.economic(g),c=f.load
 return '<div class="capacityHint">'+pair('<strong>'+(staff?(robots(g)?'待命工程师':'可用工程师'):'研发可调算力')+'</strong>','<b>'+(staff?c.available+' / '+g.people:Math.max(0,allocation(g).cards)+' / '+c.total)+'</b>')+
  (staff?'':pair('保留现有服务后可用',Math.min(c.free,Math.max(0,allocation(g).cards))+' 卡'))+
  loadBar(c,staff)+resourceBreakdown(c,staff,true)+
  (staff?orderProgress(0,true)+(c.bots?pair('AI 工程师','<b>'+c.bots+' 名 · '+c.workers+' 卡</b>'):''):(c.rented?pair('自有 '+c.owned,'<span>云端 '+c.rented+'</span>'):'')+
   (c.short?pair(label('缺口 '+c.short,'red'),'服务 '+utilization(c.service)+' · 研发 '+utilization(c.pace)):'')+orderProgress(2,true))+
  pair(staff?'工程师周薪':'算力周费','<b class="gold">'+dollars(staff?-g.people*.46:-f.power,true)+'</b>')+'</div>'
}
function orderProgress(kind,brief=false){
 return (g.orders||[]).filter(o=>o.kind===kind||kind===2&&[6,7].includes(o.kind)).map(o=>{
  const left=o.due-g.week
  return '<div class="buildTime">'+pair(o.kind===7?'晶圆厂扩建':kind?(o.kind===6?'代工　+':'在建　+')+o.count*4+' 卡':'招聘中　+'+o.count+' 人','<span>还需 '+left+' 周</span>')+
   (brief?'':bar(100*(g.week-o.start)/(o.due-o.start),'blue'))+'</div>'
 }).join('')
}
function resourceOrder(kind){
 const build=kind===2
 return '<div class="supplyOrder" data-kind="'+kind+'"><h3>'+(build?'建设数据中心':'招聘工程师')+'</h3>'+
 '<div class="orderCount">'+[1,5,10,25,50].map(n=>B('batch '+kind+' '+n,'+'+(build?n*4:n),'btn')).join('')+
 '<input id="orderQty" type="number" min="1" max="100" value="1" aria-label="'+(build?'机组数':'招聘人数')+'"></div>'+
 (build?'<small>自定义数量按组填，每组 4 卡</small>':'')+'<div id="orderCost"></div></div>'
}
function quoteOrder(){
 const kind=+dialog.querySelector('.supplyOrder').dataset.kind,n=+$('orderQty').value
 const valid=Number.isInteger(n)&&n>=1&&n<=100
 for(const btn of dialog.querySelectorAll('.orderCount button'))btn.classList.toggle('chosen',+btn.dataset.do.split(' ')[2]===n)
 if(!valid){$('orderCost').innerHTML=noteLine('请输入 1 到 100 之间的整数。');return}
 const q=D.capacity.order(g,kind,n),fee=round(D.prices(g)[kind]*n)
 const units=kind?n*4+' 卡':n+' 人'
 $('orderCost').innerHTML=pair((q.count>n?'合并后共 '+(kind?q.count*4+' 卡':q.count+' 人')+' · ':'')+(q.due-g.week)+' 周'+(kind?'后投用':'后到岗'),
  '<small>'+(kind?'维护费 ':'周薪 ')+money(-(kind?4*D.capacity.upkeepRate(g):.46)*n,true)+(kind?' / 周':'')+'</small>')+
  B('buy '+kind+' '+n,(fee>g.cash?'资金不足':(kind?'建设 ':'招聘 ')+units)+'　'+dollars(-fee,true),'primary wide',inspectReason()||short(fee))+
  (fee>g.cash?B('shop 0','融资 ›','link gap'):'')
 if(kind===2&&D.unlocked(g,'H1')){
  const order=D.capacity.order(g,6,n),cost=round(D.prices(g)[6]*n)
  $('orderCost').innerHTML+=pair('<b>委托代工</b>',n<5?'至少 20 卡':(order.count>n?'合计 '+order.count*4+' 卡 · ':'')+(order.due-g.week)+' 周后投用','gap')+
   (n<5?B('batch 2 5','选 20 卡 · 采购价 −35%','btn wide'):B('buy 6 '+n,(cost>g.cash?'资金不足':'代工 '+units)+'　'+dollars(-cost,true),'btn wide',inspectReason()||short(cost)))
 }
 readOnly($('orderCost'))
}
function fabPanel(f){
 const {lines,potential,cost,output,fee}=f.fab
 if(!lines)return ''
 const expansion=g.orders?.some(o=>o.kind===7),price=D.prices(g)[7]
 const kept=n=>n-D.hearing.delivery(g,n)
 return '<div class="fabPanel">'+pair('<b>自动化晶圆厂 × '+lines+'</b>',output?label('+'+output+' 卡 / 周','green'):label(g.fabPaused?(g.plan.pausedFab?'星核已停产':'已停产'):'资金不足','gold'))+
  pair(output?'每周生产费':'开工后自留 +'+kept(potential)+' 卡 / 周',money(-(fee||cost),true))+
  (f.fab.delivered?pair('每周交付政府',label(f.fab.delivered+' 卡','gold')):'')+
  (D.council.active(g).some(d=>d.kind==='chips')?noteLine('停产会违反芯片供应承诺。'):f.fab.delivered&&D.hearing.quota(g)?noteLine('停产后政府将调配 '+D.hearing.quota(g)+' 卡。'):'')+
  pair(B('toggleFab',g.fabPaused?'恢复生产':'暂停生产','btn'),expansion?'扩建中':B('buy 7 1','扩建 · '+dollars(-price,true),'btn',inspectReason()||short(price)))+
  '<small>新卡每周收维护费，停产后已有的卡仍需维护。</small>'+
  (expansion?'':'<small>扩建需 20 周，每周自留 +'+kept(12)+' 卡，生产费增加 $48K。</small>')+'</div>'
}
function engineerPanel(){
 const c=D.capacity.snapshot(g),ai=robots(g)
 const active=all(g).findIndex(t=>t.run)
 let switcher=''
 if(D.canBot(g)){
  const next=structuredClone(g)
  // Preview staffing without renting or modifying the real roster.
  next.aiFirst=!ai
  all(next).forEach(t=>{if(t.run)t.humans=null})
  const a=allocation(next),lack=Math.max(0,-a.cards)
  const delta=allocation(g).cards-a.cards
  switcher=pair('<h3>工程团队</h3>',label(ai?'AI 优先':'人类优先','green'))+
   pair('AI 工程师 ×'+c.bots,'<span>占用 '+c.workers+' 卡</span>')+
   '<small>'+(ai?'人类工程师待命，照常领薪。':'缺人时由 AI 补位。切换后原员工留任，照常领薪。')+'</small>'+
   (ai?'':ballot('automation'))+B('staffing '+Number(!ai),(ai?'让工程师回岗':'优先使用 AI')+(delta?' · '+(delta>0?'需增加 ':'释放 ')+Math.abs(delta)+' 卡':''),'btn wide gap',inspectReason()||(lack?'算力还差 '+lack+' 卡':!ai&&D.boardVote(g,'automation').block))+
   (lack?B('shop 2','还缺 '+lack+' 卡 · 租用算力 ›','link gap'):'')
 }
 popup('工程师','<div class="resourceDesk"><section>'+
  roomView(active)+pair('<b>在岗 '+c.engineers+' / '+g.people+'</b>','<span>工程师周薪 '+money(-g.people*.46,true)+'</span>','gap')+
  loadBar(c,true)+resourceBreakdown(c,true)+'</section><section>'+
  switcher+orderProgress(0)+resourceOrder(0)+(c.available?
    '<details class="layoff"><summary>裁撤空闲工程师 · '+c.available+' 人可选</summary>'+
    '<input aria-label="裁员人数" type="number" min="1" max="'+c.available+'" required value="1" id="cutQty">'+
    B('cutStaff','确认裁员','danger')+'</details>':'')+'</section></div>')
 quoteOrder()
}
// Pixel racks grow into a multi-row cluster. Lit slots use the same mix as the bar.
function serverRoom(c){
 const banks=c.owned<24?3:c.owned<64?5:c.owned<128?7:9
 const values=loadMix(c,false)
 const count=banks*9
 const lights=Array.from({length:count},(_,j)=>{
  let at=(j+.5)*c.total/count
  return loadColors[values.findIndex(v=>(at-=v)<0)]||loadColors[4]
 })
 const racks=Array.from({length:banks},(_,i)=>{
  const x=96-banks*10+i*20
  return '<g transform="translate('+x+' 13)"><path fill="#495378" d="M0 4L4 0H21L17 4Z"/><path fill="#212940" d="M17 4L21 0V44L17 48Z"/><rect y="4" width="17" height="44" fill="#0d1429"/><path fill="#6378a0" d="M0 4h17v1H0zM1 6h1v40H1z"/>'+
   lights.slice(i*9,i*9+9).map((color,j)=>'<g transform="translate(3 '+(7+j*4)+')"><path fill="#283757" d="M0 0h13v3H0z"/><path fill="'+color+'" d="M1 1h2v1H1zM4 1h1v1H4zM9 1h3v1H9z"/></g>').join('')+
   '<rect class="rackLight" style="animation-delay:-'+i*.23+'s" x="11" y="45" width="4" height="1" fill="'+(c.short?'#ff5a66':'#6ef1d1')+'"/><rect x="2" y="49" width="12" height="2" fill="#141832"/></g>'
 }).join('')
 return '<svg viewBox="0 0 192 69" class="rackRoom" role="img" aria-label="算力中心机房" shape-rendering="crispEdges"><rect width="192" height="69" fill="#1d2540"/><path fill="#303959" d="M0 4h192v48H0z"/>'+
  Array.from({length:10},(_,i)=>'<path fill="#202943" d="M'+(2+i*21)+' 6h17v39h-17z"/>').join('')+
  '<path stroke="#6b83a6" stroke-width="2" fill="none" d="M0 10h192M8 10v23h176V10"/><path fill="#a0dcf2" d="M15 3h40v2H15zM76 3h40v2H76zM137 3h40v2h-40z"/><path fill="#414d6c" d="M0 53h192v16H0z"/><path stroke="#252b48" d="M0 58h192M0 65h192"/>'+racks+'</svg>'
}
// A pending order is independent of the spot quantity being edited.
function cloudOrder(){
 const d=g.cloudDeal
 if(!d)return ''
 const q=D.capacity.offer(g),weekly=money(d.count*Math.min(d.price,D.hearing.rent(g)))
 const status=d.until?
  pair('<b>长约使用中 · '+d.count+' 卡</b>','<strong>'+weekly+' / 周</strong>')+
  '<small>'+(d.requested>d.count?'预订 '+d.requested+' 卡，实收 '+d.count+' 卡。':'已计入云端总量。')+'剩 '+(d.until-g.week)+' 周。第 '+d.until+' 周转为按周租用，届时可退租。</small>':
  pair('<b>长约已预订 '+d.count+' 卡</b>','<strong>尚未收费</strong>')+
  '<small>第 '+d.due+' 周分配，最多新增 '+d.count+' 卡。'+
  (q.pending>q.lot.count?'全行业已订 '+q.pending+' 卡，按比例分配 '+q.lot.count+' 卡。':'超订时按比例分配。')+
  '足额交付后最多 '+money(d.count*d.price)+' / 周，连续 '+q.term+' 周不可退租。</small>'
 return '<div id="termQuote">'+status+'</div>'
}
function cloudContract(n,q,changed){
 const valid=Number.isSafeInteger(n)&&n>0&&n<=q.max
 const why=inspectReason()||(changed?'请先应用调度策略':valid?'':'可预订 1 – '+q.max+' 卡')
 const full=n*q.price,save=n*(D.hearing.rent(g)-q.price)
 return row('第 '+q.lot.due+' 周分配 · '+q.lot.count+' 卡','全行业已订 '+q.pending+' 卡')+
  (valid?row('足额交付后每周最多',money(full)+(save>0?' · 比现价省 '+money(save):''))+
   row(q.term+' 周合计上限',money(full*q.term)):noteLine('本批可预订 1 – '+q.max+' 卡。'))+
  '<small>本周算力不变。'+(valid&&n+q.pending>q.lot.count?'本批已超订，按比例分配。':'超订时按比例分配。')+'交付后按实收卡数计费，现货更低时按现价付。合约期内不可退租，到期转按周租用。</small>'+
  B('reserveCloud '+(valid?n:0),valid?'预订 '+n+' 卡 · 现在不扣费':'预订长约','primary wide',why)
}
function computePanel(){
 const {policy}=D.capacity.online(g),c=D.capacity.snapshot(g)
 const market=D.capacity.cloud.view(g),flex=D.capacity.cloud.flexible(g)
 const noLease=flex?'':c.rented?'长约未到期':'没有可退租的云算力'
 popup('算力中心','<div class="resourceDesk"><section id="rackStats"></section><section>'+
  '<div id="leaseBox">'+pair('<h3>云算力</h3>','<span id="leasePrice"></span>')+
  cloudOrder()+
  '<div class="policyRow"><label><input name="leaseDir" type="radio" value="1" checked><span>立即租用</span></label>'+
  (!g.cloudDeal&&market.next?'<label><input name="leaseDir" type="radio" value="term"><span>预订长约</span></label>':'')+
  '<label'+(noLease?' data-reason="'+noLease+'"':'')+'><input name="leaseDir" type="radio" value="-1" '+disabledAttrs(noLease)+'><span>退租 · '+flex+' 卡</span></label></div>'+
  '<div id="leaseStock"></div>'+
  '<div class="orderCount" id="leaseQty">'+[1,4,20].map(n=>B('cloudQty '+n,n+' 卡','btn')).join('')+
  '<span id="leaseQuick"></span><input id="cloudCount" type="number" min="1" aria-label="云算力卡数" value="'+(c.short||4)+'"></div>'+
  '<div id="cloudQuote" aria-live="polite"></div></div>'+
  hearingSupply()+orderProgress(2)+resourceOrder(2)+
  (g.compute?'<div id="dispatchPolicy"><h3>算力不足时</h3><div class="policyRow">'+D.capacity.policies.map((name,i)=>
   '<label><input type="radio" name="policy" value="'+i+'" '+(i===policy?'checked':'')+'><span>'+name+'</span></label>').join('')+'</div>'+
   '<div class="loadRates" id="loadRates"></div>'+B('savePower','保存策略','btn wide')+'</div>':'')+
  '</section></div>')
 quoteOrder();showCapacity()
}
function policyChoice(){
 const choice=dialog.querySelector('[name=policy]:checked')
 return choice?+choice.value:D.capacity.online(g).policy
}
function cloudQuote(changed=false,reset=false){
 const count=$('cloudCount'),before=D.capacity.snapshot(g)
 const mode=dialog.querySelector('[name=leaseDir]:checked').value,out=mode==='-1',term=mode==='term'
 const flex=D.capacity.cloud.flexible(g),market=D.capacity.cloud.view(g),stock=market.free,q=D.capacity.offer(g)
 const limit=term?q.max:out?flex:stock
 const quick=term?q.max:out?Math.min(before.free,flex):Math.min(before.short,stock)
 if(reset)count.value=out?quick||flex:Math.min(limit,term?4:quick||4)||4
 $('leasePrice').innerHTML=(term?'上限 ':'')+money(term?q.price:D.hearing.rent(g))+' / 卡 / 周'
 $('leaseStock').innerHTML=term?row(q.term+' 周长约','最多预订 '+q.max+' 卡'):out?
  row('可随时退租',flex+' 卡'):
  row('<span data-tip="每 4 周按全球用量调整租金与扩容计划，扩容需 12 周。已租的卡不会被收回。">全球现货</span>',stock+' / '+market.stock+' 卡')+
  (market.next&&!g.cloudDeal?'<small>第 '+market.next.due+' 周新增 '+market.next.count+' 卡，可提前预订。</small>':'')
 $('leaseQuick').innerHTML=(quick&&![1,4,20].includes(quick)?B('cloudQty '+quick,term?'上限':out?'退空闲':stock<before.short?'租余量':'补缺口','btn'):'')+
  (out&&quick!==flex?B('cloudQty '+flex,'全退','btn'):'')
 readOnly($('leaseQuick'))
 const n=+count.value,delta=out?-n:n
 for(const el of dialog.querySelectorAll('#leaseQty button')){
  const qty=+el.dataset.do.split(' ')[1]
  setDisabled(el,inspectReason()||(qty>limit?'最多可'+(term?'预订':out?'退租':'租用')+' '+limit+' 卡':''))
  el.classList.toggle('chosen',qty===n)
 }
 if(term){
  $('cloudQuote').innerHTML=cloudContract(n,q,changed)
  return
 }
 const target=$('cloudQuote'),copy=structuredClone(g)
 if(!Number.isInteger(n)||n<1||out&&n>flex||!D.capacity.lease(copy,delta)){
  target.innerHTML=noteLine(!out&&n>stock?'全球仅余 '+stock+' 卡，可减少租量或等待扩容。':out&&before.contract&&before.total-n<before.contract?'合同需保留 '+before.contract+' 卡':out?'可退 1 – '+flex+' 卡':'请输入有效的卡数。')
  return
 }
 const f=D.economic(copy),c=f.load,now=all(g),jobs=all(copy)
 const paused=now.flatMap((t,i)=>t.run&&!jobs[i].run?[title(i)]:[])
 const lost=now.flatMap((t,i)=>t.lead===-2&&jobs[i].lead!==-2?[title(i)]:[])
 const risks=[paused.length&&'暂停'+paused.join('、')+'，保留进度',lost.length&&'AI 卸任'+lost.join('、')+'负责人',
  D.selfCards(g)&&!D.selfCards(copy)&&'暂停自我改进',c.service<before.service&&'用户服务率降至 '+utilization(c.service),
  c.pace<before.pace&&'研发速度降至 '+utilization(c.pace)].filter(Boolean)
 const fee=money(-delta*D.hearing.rent(g),true)
 target.innerHTML=pair('<span>可调总量　'+before.total+' → '+c.total+'</span>','<span>周净利 '+profit(f.net)+'</span>')+
  (risks.length?'<div class="leaseRisk">'+risks.join('。')+'</div>':'')+
  B('lease '+delta,(changed?'请先应用调度策略':(out?'退租 ':g.cloudDeal?'立即加租 ':'立即租用 ')+n+' 卡　'+fee+' / 周'),(risks.length?'danger':'primary')+' wide',inspectReason()||(changed?'请先应用调度策略':''))+
  (out?'':'<small>'+(g.cloudDeal?'本次加租与长约分开计费。':'租金随供需浮动，闲置照常收费。')+'可随时退租。</small>')
}
function showCapacity(reset=false){
 const dispatch=$('dispatchPolicy'),policy=policyChoice()
 const draft=dispatch?{...g,compute:{policy}}:g
 const f=D.economic(draft),c=f.load
 const open=Array.from($('rackStats').querySelectorAll('details'),d=>d.open)
 $('rackStats').innerHTML=serverRoom(c)+pair('<b>需求 '+c.demand+' / '+c.total+'</b>',
  c.short?label('缺 '+c.short+' 卡','red'):label('空闲 '+c.free+' 卡','green'),'gap')+
  loadBar(c)+(c.short?'<small>已分配 / 需求'+(c.contract?' · 合同优先':c.staff?' · AI 员工优先':'')+'</small>':'')+resourceBreakdown(c,false)+
  pair('<span>云端 '+c.rented+' 卡</span>','<span>租金 '+money(-c.fee,true)+' / 周</span>','gap')+
  (c.held?pair('政府调配',label('−'+c.held+' 卡','gold')):'')+
  pair('<span>自有 '+c.owned+' 卡</span>','<span>维护 '+money(-c.upkeep,true)+' / 周</span>')+
  pair('含推理的周支出',money(-f.power,true))+
  (D.unlocked(g,'H2')?pair('推理芯片',label('推理费 −25%','green')):'')+
  (D.unlocked(g,'H3')?pair('训练芯片',label('能力实验周费 −20%','green')):'')+fabPanel(f)
 $('rackStats').querySelectorAll('details').forEach((d,i)=>d.open=!!open[i])
 draw($('rackStats'));readOnly($('rackStats'))
 const changed=policy!==D.capacity.online(g).policy
 cloudQuote(changed,reset)
 if(!dispatch)return
 $('loadRates').innerHTML=pair('用户服务率',label(utilization(c.service),c.service<1?'red':'green'))+
  pair('研发速度',label(utilization(c.pace),c.pace<1?'red':'green'))
 const button=dialog.querySelector('[data-do=savePower]')
 setDisabled(button,inspectReason()||(!changed?'这是当前策略，选择其他策略后可应用':''))
 button.textContent=changed?'应用策略':'当前策略'
 button.classList.toggle('primary',changed)
 // A purchase must use the applied policy, not the current preview.
 const block=inspectReason()||(changed?'请先应用调度策略':'')
 const qty=+$('orderQty').value,prices=D.prices(g)
 for(const [action,why] of [['buy 6',short(round(qty*prices[6]))],['buy 2',short(round(qty*prices[2]))],
  ['toggleFab',''],['buy 7 1',short(prices[7])]]){
  const el=dialog.querySelector('[data-do^="'+action+'"]')
  if(el)setDisabled(el,block||why)
 }
}
