'use strict'
function industryTabs(){
 if(!access().industry)return B('page 1','研究院 ›','link')
 const tabs=['对手动态','全球市场','模型排行']
 return '<div class="industryTabs" role="group" aria-label="行业竞争">'+tabs.map((name,i)=>
  '<button data-do="page 3 '+i+'" aria-pressed="'+(industryView===i)+'">'+
  art(['office','earth','r0'][i],22)+name+(i===2?' #'+D.modelRank(g):'')+'</button>').join('')+'</div>'
}
function industryPage(){
 if(industryView===1)return world()
 if(industryView===2)return modelBoard()
 const {outputs}=D.economic(g)
 return '<div class="rivalGrid">'+g.foes.map((r,i)=>rivalCard(i,D.pricing.stance(g,i,outputs))).join('')+'</div>'
}
// Rivals can launch ahead of us. Report the news without naming future tiers.
function rivalProduct(id,k){
 return visibleStep(id,k)?D.step(id,k).name:D.isChip(id)?'自研硬件':
  D.discovered(g,id)?products[id][0]+'新版':markets[products[id][1]][0]+'产品'
}
// History is also displayed in the foyer and the journal. Do not rewrite saves.
function publicNews(type,text){
 if(devMode||!['竞争','调度'].includes(type))return text
 for(const p of Object.values(D.owner)){
  if(!text.includes(p.name)||visibleStep(p.id,p.k))continue
  if(type==='调度')return '星核调整了研发优先级。'
  text=text.replaceAll(p.name,rivalProduct(p.id,p.k))
 }
 return text
}
function moveText(i,[week,kind,id,from,to]){
 const product=products[id]&&!visibleStep(id,0)?rivalProduct(id,0):products[id]?.[0]
 switch(kind){
  case 'lobby':return (from>0?'支持':'反对')+(to?'废止':'')+'《'+bills[id][0]+'》'
  case 'scale':return (id>from?'晋升为':'降为')+D.enterprise.ranks[id].name
  case 'sell':return '向你购买'+product+'的模型授权'
  case 'buy':return '向你的'+product+'提供模型'
  case 'renew':return product+'续约 26 周'
  case 'ended':return ({expired:'模型授权到期',broken:'你提前解除了授权',closed:'合作终止'})[id]
  case 'price':return product+'　'+(D.pricing.tiers[from]?.[0]??'补贴')+' → '+(D.pricing.tiers[to]?.[0]??'补贴')
  case 'stage':return '智能突破 · '+stages[id]
  case 'idea':return '确立方针 · '+D.tree.nodes[id].name
  case 'model':return '发布 '+g.foes[i].profile.brand[1]+' '+id+'.0'
  case 'finance':return '获得 '+dollars(id)+' 过桥融资'
  case 'pace':return id===0?'暂停研发':id<1?'缩减研发预算':id>1?'增加研发预算':'恢复常规研发'
  case 'closed':return '资金耗尽，全部产品停运'
  case 'hardware':return (id===D.PRODUCT.FAB?'建成':'完成')+product
  case 'launch':return '推出'+rivalProduct(id,0)
  case 'upgrade':return '推出'+rivalProduct(id,from-1)
 }
}
function firmMoves(i,limit){
 const moves=g.foes[i].moves||[]
 // Existing saves only have the shared log. Use its dated announcements
 // until the first recorded action, without inventing older transactions.
 if(!moves.length){
  const name=g.foes[i].profile.brand[0]
  return g.log.filter(([,type,text])=>['竞争','新品','定价'].includes(type)&&text.startsWith(name))
   .slice(0,limit).map(([week,,text])=>{
    const title=publicNews('竞争',text).slice(name.length).replace(/^的/,'').split('。')[0].replace(/[<>&]/g,'')
    return '<span class="firmMove">'+art('r'+(i+1),20)+'<span>'+title+'</span><small>第 '+week+' 周</small></span>'
   }).join('')
 }
 // Highlight actual cuts and releases ahead of same-week advertisements.
 const order=move=>move[1]==='scale'?-5:move[1]==='price'?move[4]-move[3]:['launch','upgrade'].includes(move[1])?-.5:0
 return [...moves].sort((a,b)=>b[0]-a[0]||order(a)-order(b)).slice(0,limit).map(move=>{
  const [week,kind,id,from,to]=move
  const icon=['price','launch','upgrade','hardware'].includes(kind)?appArt(id,20):
    art(kind==='idea'?'culture':kind==='scale'?'office':kind==='model'||kind==='stage'?'r'+(i+1):kind==='pace'?'flask':'cash',20)
  return '<span class="firmMove'+(kind==='price'&&to<from?' gold':'')+'">'+icon+
   '<span>'+moveText(i,move)+'</span><small>'+(week===g.week-1?'上周':'第 '+week+' 周')+'</small></span>'
 }).join('')
}
function stanceText(a){
 if(a.mood==='已停运')return '公司已停运。'
 const reasons=a.reasons?.length?a.reasons.join('。')+'。':''
 if(a.mood==='友好')return reasons+'愿意洽谈模型授权。'
 if(!a.focus)return reasons||'双方没有在同一市场销售产品。'
 const {m,undercut,lost}=a.focus
 const where=markets[m][0]+'市场'
 const size=!a.theirs?'对方还没拿到客户':a.ours>1.25*a.theirs?'你的客户比对方多':a.ours<a.theirs*.8?'对方的客户比你多':'双方客户规模接近'
 const overlap='你们在 '+a.shared.length+' 个市场交手。'+(a.theirs?'对方约 '+Math.round(a.exposure*100)+'% 的客户来自这些市场。':'')
 const reason=lost?'上周你从对方手中抢走了一批'+where+'客户。':undercut?'你在'+where+'的最低价比对方低。':''
 const action={敌对:'资金充足且不亏损时，更可能在'+where+'降价反击。',轻视:'不会因为你降价就跟价。',观望:'暂时不跟你的价格。',竞争:'定价时会考虑你的报价。',忌惮:'定价时会考虑你的报价。'}[a.mood]
 const gap=a.gap>0?'你的公司规模更大。':a.gap<0?'对方的公司规模更大。':''
 return gap+size+'。'+overlap+reason+action+reasons
}
function stanceBadge(a){
 const tone={友好:'green',敌对:'red',竞争:'gold',忌惮:'purple',轻视:'blue'}[a.mood]||'muted'
 return '<span class="stance '+tone+'" data-tip="'+stanceText(a)+'">'+a.mood+'</span>'
}
function sizeBadge(r){
 const s=r.size,{tier,change,down}=s,{ranks,scaleProgress}=D.enterprise
 const next=ranks[tier+1],weeks=scaleProgress(s)
 const bars=Array.from({length:ranks.length},(_,j)=>'<i style="height:'+(5+j*3)+'px"'+(j<=tier?' class="lit"':'')+'></i>').join('')
 const recent=change&&g.week-change.week<=4&&!r.business.closed
 const up=recent&&change.from<tier
 const arrow=recent?'<strong class="'+(up?'green':'red')+'">'+(up?'↑':'↓')+'</strong>':''
 const trend=recent?'第 '+change.week+' 周从'+ranks[change.from].name+(up?'晋升。':'降级。'):''
 const outlook=!access().reserves?'':down?'连续 '+down+' 周未达标，再过 '+(13-down)+' 周仍未恢复就会降级。':
  weeks?'再保持 '+(next.weeks-weeks)+' 周可晋升为'+next.name+'。':''
 const rule='规模取决于行业用户覆盖率和近期营收。规模越大，固定开支越高，也越敢降价和扩大研发。'
 return '<span class="firmSize size'+tier+'" data-tip="'+(r.business.closed?'停运前的规模':trend+outlook+rule)+'">'+
  '<span class="sizeBars" aria-hidden="true">'+bars+'</span>'+ranks[tier].name+arrow+'</span>'
}
function knowsFirm(i,a){
 const r=g.foes[i]
 return devMode||!!(r.deal||r.fulfilledUntil||r.breachUntil||a.shared.length||access().industry&&a.mood==='友好')
}
function firmComparison(i){
 const power=g.foes[i].power,ours=D.researchScore(g),delta=round(power-ours)
 const diff=delta?'比你'+(delta>0?'高 ':'低 ')+Math.abs(delta):'与你持平'
 const scale=n=>Math.min(100,Math.max(0,n))
 return '<span class="firmComparison" data-tip="模型能力 · 竖线是你的模型（'+ours+'）">'+
  '<span>模型 '+power+'</span><i><b style="width:'+scale(power)+'%"></b><em style="left:'+scale(ours)+'%"></em></i><small>'+diff+'</small></span>'
}
// Show the three founding questions on the tile. The ledger records later
// decisions, their trigger and the concrete policy (not player-side modifiers).
const rivalPolicies={
 0:'多花时间做安全测试，客户更信任它',1:'加快模型迭代',
 2:'更愿意降价，也能跟进开源模型',3:'保护模型优势，倾向反对反垄断法',
 4:'优先训练模型，新产品开发较慢',5:'优先推新品，愿意降价争客户',
 6:'导师按标准价或更高收费',8:'收支平衡时免费，亏损时恢复收费',
 7:'对齐度低于 80% 时暂停训练',9:'每次自我改进额外 +5，控制权 −'+ModelRules.rewriteCost,
 10:'愿意授权模型，支持公共算力',11:'不再对外授权或续约',
 18:'优先做推理芯片',19:'优先做训练芯片，加快模型迭代',
 20:'更早发布，牺牲部分口碑',21:'推迟上线，换取更好的口碑'
}
function firmBeliefs(r){
 const {active,history}=r.ethos
 const rows=active.map(id=>{
  const decision=history.find(d=>d.id===id)
  const why=decision?'第 '+decision.week+' 周 · '+decision.reason:'创立时'
  return '<div><b>'+D.tree.nodes[id].name+'</b><small>'+why+'</small><span>'+rivalPolicies[id]+'</span></div>'
 })
 return '<details class="firmBeliefs"><summary>经营理念 · '+active.length+'</summary>'+rows.join('')+'</details>'
}
function trainingLabel(t,forecast=false,compact=false){
 if(compact&&t.reason)return ({budget:'缩减预算',cash:'资金不足',supply:'云算力不足',safety:'安全停研',full:'能力已满',closed:'已停运'})[t.reason]
 const pause={closed:'已停运',full:'能力已满',budget:'预算紧缩',cash:'资金不足',supply:'云算力不足',safety:'等待对齐度恢复至 80%'}
 if(t.reason)return (t.reason==='closed'||t.reason==='full'?'':'暂停 · ')+pause[t.reason]
 return '训练 '+t.percent+'%'+(forecast?' · 预计 '+t.weeks+' 周后验证':'')
}
function trainingReport(r,p){
 const t=D.rivalOutlook(g,r)
 if(t.reason==='full')return ''
 const detail=t.plan?t.plan.teams+' 组 · '+t.plan.jobs+' 岗 · '+t.plan.cards+' 卡':''
 const review=D.law(g,D.LAW.SAFETY)&&D.model.review(r.alignment??84,r.reg)
 return row('下一代模型',trainingLabel(t,p.asi))+bar(t.percent,t.reason?'gold':'blue')+
  (detail?row(t.reason?'暂停前配置':'训练投入',detail):'')+
  (review?noteLine('前沿模型安全法生效，训练速度 −25%。'):'')+
  (r.failures?row('累计实验失败',r.failures+' 次'):'')
}
function rivalCard(i,a){
 const r=g.foes[i],b=r.business,f=b.last
 const p=access(),contact=knowsFirm(i,a)
 const runway=p.reserves&&D.model.recurring(f)<0?Math.ceil(b.cash/-D.model.recurring(f)):Infinity
 const state=runway<=13&&!b.closed?'现金仅够 '+runway+' 周':b.closed?paceLabel(b):p.agi?trainingLabel(D.rivalOutlook(g,r),false,true):r.profile.brand[2]
 const artPanel='<span class="firmBanner"><canvas data-firm-sky="'+i+'" width="176" height="42" aria-hidden="true"></canvas>'+
  art('r'+(i+1),40)+'<span class="firmIdentity"><b>'+r.profile.brand[0]+'</b><small>'+sizeBadge(r)+(b.closed?'':' · '+state)+'</small></span>'+(contact?stanceBadge(a):'')+'</span>'
 const stat=(name,value)=>'<span><small>'+name+'</small><b>'+value+'</b></span>'
 const metrics=[
  p.reserves&&stat(devMode?'现金':'现金估算',dollars(rivalEstimate(Math.max(0,b.cash)))),
  p.revenue&&f?stat(devMode?'周收入':'周收入估算',dollars(rivalEstimate(f.sales))):stat('在售产品',r.portfolio.length+' 款'),
  p.agi&&f&&stat('周净现金流',shortProfit(rivalEstimate(f.net))),
  p.social&&stat('监管压力',round(r.reg))
 ]
 const facts=b.closed?'':'<span class="firmFacts"'+(p.agi&&f?' data-tip="上周净现金流包含资助，不含融资。'+(devMode?'':'对手财务为估算值。')+'"':'')+'>'+metrics.filter(Boolean).join('')+'</span>'
 const fallback=b.closed?'第 '+b.closed+' 周停运':r.profile.brand[1]+' '+r.gen+'.0'+(r.portfolio.length?' · '+r.portfolio.map(t=>products[t.id][0]).join('、'):'')
 const beliefs=r.ethos.active.filter(id=>id<6).sort((a,b)=>a-b).map(id=>D.tree.nodes[id].name).join(' · ')
 const strategy='<span class="firmStrategy">'+stageTag(r.stage)+beliefs+'</span>'
 const call=!b.closed&&!g.end&&(r.deal||!a.refusal)?dealButton(i,true,a.mood==='友好'):''
 return '<div class="firmTile">'+B('rivalBook '+i,artPanel+strategy+(b.closed?'':firmComparison(i))+facts+'<span class="firmMoves">'+(firmMoves(i,2)||'<small>'+fallback+'</small>')+'</span>','rivalCard'+(b.closed?' inactive':''))+call+'</div>'
}
function firmHistory(i){
 const a=D.pricing.stance(g,i,D.economic(g).outputs),moves=firmMoves(i,6)
 const stance=g.foes[i].business.closed||!knowsFirm(i,a)?'':pair('<b>对你的态度</b>',stanceBadge(a),'gap')+noteLine(stanceText(a))+
  a.shared.map(({m,share})=>B('sector '+m,'<span class="grow">'+markets[m][0]+'市场</span><small>你 '+share+'%　对方 '+g.markets[m].others[i]+'% ›</small>','companyQuote')).join('')
 return stance+(moves?'<h3 class="gap">最近动态</h3><div class="firmMoves">'+moves+'</div>':'')
}
function modelBoard(){
 const entries=modelStandings()
 const rows=entries.map(({i,name,model,note,power,rank})=>{
  const scores=i<0?g.skills:g.foes[i].skills
  const abilities=skills.slice(0,4).map((n,k)=>'<span class="modelMetric"><small>'+n+'</small><b>'+scores[k]+'</b><i><i style="width:'+scores[k]+'%"></i></i></span>').join('')
  return B(i<0?'page 1':'rivalBook '+i,'<b class="modelPosition">#'+rank+'</b>'+art('r'+(i+1),34)+
   '<span class="modelText">'+stageTag(i<0?g.stage:g.foes[i].stage)+'<b>'+model+'</b>　'+name+'<small>'+note+'</small></span>'+abilities+
   '<strong>'+power+'</strong>'+I('chevron'),'modelEntry'+(i<0?' ours':''))
 }).join('')
 return '<div class="modelBoard">'+pair('<b>全球模型榜</b>',term('能力分','排名规则'))+raceHistory()+rows+'</div>'
}

function stageTag(id){
 return '<span class="stageTag level'+id+'" data-tip="'+(id?D.model.benchmarks(id):'尚未满足 AGI 条件')+'">'+stages[id]+'</span>'
}
function raceHistory(){
 const ids=[1,2,3].filter(id=>g.race[id]?.week)
 if(!ids.length)return ''
 return '<div class="raceHistory"><small>全球首次突破</small>'+ids.map(id=>
  '<span>'+stageTag(id)+firstLabs(id)+'<small>第 '+g.race[id].week+' 周</small></span>').join('')+'</div>'
}
function modelActivity(r,p){
 const ai=r.business.last?.ai
 const model=r.profile.brand[1]+' '+r.gen+'.0'
 let text=row('当前模型',stageTag(r.stage)+model)
 if(r.business.closed)return text
 if(p.agi)text+=trainingReport(r,p)
 if(p.agi&&r.rack){
  const a=r.rack,d=r.cloudDeal
  text+=row('算力 · 自有 / 云租',a.owned+' / '+r.cloud+' 卡'+(a.short?' · 缺 '+a.short+' 卡':''))
  if(d)text+=row(d.until?'长约保障':'预订长约',d.count+' 卡 · 第 '+(d.until||d.due)+' 周'+(d.until?'到期':'分配'))
  if(a.order)text+=row('自建机房',a.order.count+' 卡 · 第 '+a.order.due+' 周投用')
 }
 if(!r.stage)return text
 const low=Math.min(...r.skills),focus=skills[r.skills.indexOf(low)]
 const status=low===100?'能力已满':ai?.self?focus+' · '+(r.rec||0)+'/8 周':ai?'暂停':'准备中'
 if(p.agi)text+=row('安全团队',(ai||r.business.last?.safety?(r.business.last?.safety?.h||0)+' 岗 · ':'')+'对齐度 '+(r.alignment??84)+'%')
 if(r.stage>=2)text+=row('自我改进',status+(p.agi?' · 控制权 '+(r.control??100)+'%':''))
 if(r.stage>=2)text+=row('自主经营',!r.expansion?'AI 负责日常运营':ai?.team?'并行开发中':'第二支团队待命')
 if(p.agi&&ai)text+=row('上周节省薪酬',money(rivalEstimate(ai.staff)))+row('上周 AI 算力费',money(rivalEstimate(ai.compute)))
 return text
}
