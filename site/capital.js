'use strict'
const skillNames=['研究','工程','商业','组织','声望']
function ratings(scores){
 const peak=Math.max(...scores)
 return '<div class="ratings">'+scores.map((n,i)=>'<span>'+term(skillNames[i])+' <b class="'+(n===peak?'green':'')+'">'+n+'</b></span>').join('')+'</div>'
}
const pct=x=>+(x*100).toFixed(2)+'%'
const firmTitle=firm=>D.funds[firm][0]
const atFounding=()=>g.queue[0]?.kind==='founding'
const emergency=()=>g.queue[0]?.kind==='bridge'
const founderPct=()=>pct(D.ownership(g))
function backing(major=false,exclude=-1){
 const {votes,support,passed}=D.shareholderVote(g,major,exclude)
 if(!votes.length)return ''
 return '<details class="ballot"><summary>'+term('股东表决')+' · 需 '+(major?'≥⅔':'&gt;50%')+'　'+label('赞成 '+pct(support),passed?'green':'gold')+'</summary>'+
  pair('你的票',label(founderPct(),'green'))+
  votes.map(v=>pair('<span>'+v.name+' · '+pct(v.share)+'<small>'+v.rule+'</small></span>',label(v.yes?'赞成':'未支持',v.yes?'green':'gold'))).join('')+'</details>'
}
function ballot(topic,clause){
 const {votes,support,total,passed,block}=D.boardVote(g,topic,clause)
 if(!votes.length&&!block)return ''
 return '<details class="ballot"><summary>董事会　'+label(support+' / '+total+' 票赞成',passed?'green':'gold')+' · 需过半</summary>'+
  pair('你 · 创始人',label('赞成','green'))+
  votes.map(v=>pair('<span>'+v.name+'<small>'+v.rule+'</small></span>',label(v.yes?'赞成':'反对',v.yes?'green':'red'))).join('')+'</details>'+
  (block?hint(block):'')
}
const stakePct=n=>n>0&&n<.0001?+(n*100).toPrecision(2)+'%':pct(n)
function holdingName(s){return s.firm==null?g.candidates[s.k][0]:firmTitle(s.firm)}
function stockRows(){
 return [...g.capital.stakes,...D.gov.grants(g)].map(s=>{
  const {k,firm,share}=s,q=D.repurchase(g,k)
  const unvested=s.total>share
  const detail=firm!=null?g.candidates[k][0]:unvested?'待归属 '+stakePct(s.total-share)+' · 第 '+(s.week+Math.max(2,Math.floor((g.week-s.week)/13)+1)*13)+' 周归属下一批':g.team.includes(k)?'已全部归属':'已离职'
  return B('repurchase '+k,portrait(k,32)+'<span class="grow"><b>'+holdingName(s)+'　'+stakePct(share)+'</b><small>'+detail+'</small>'+
   (s.term?label(D.gov.terms[s.term],'gold'):'')+'</span>'+(unvested?'归属中':q?.left?q.left+' 周后':'回购 ›'),'stake',unvested?'股份全部归属后才能回购，还需 '+(s.week+104-g.week)+' 周':'')
 }).join('')
}
function fundingNote(){
 const {pending:p,invite}=g.capital
 if(p)return noteLine(firmTitle(p.firm)+' · '+dollars(p.amount)+' 还需 '+(p.due-g.week)+' 周到账'+(p.term?' · '+D.gov.terms[p.term]:''))
 if(invite&&!invite.accepted&&invite.until>=g.week&&g.capital.stakes.length<3)return hint(invite.reason+' · 国家战略投资基金报价至第 '+invite.until+' 周')
 return ''
}
function capTable(){
 const owners=[D.ownership(g),D.sum(D.gov.grants(g).map(s=>s.share)),D.sum(g.capital.stakes.map(s=>s.share))]
 return '<div class="equityBar">'+owners.map(n=>'<i style="width:'+100*n+'%"></i>').join('')+'</div>'+
 '<div class="capLegend">'+owners.map((n,i)=>n?label(['创始人 ','合伙人 ','机构 '][i]+stakePct(n),['green','blue','gold'][i]):'').join('')+'</div>'
}
function capitalPanel(){
 const report=D.operations(g),{f}=report,v=D.valuation(g),held=g.capital.stakes
 const pending=g.capital.pending
 const weeks=f.net<0?Math.max(0,Math.floor(g.cash/-f.net)):null
 const runway=weeks===null?'':label('按当前收支<b>'+(weeks?'还能撑约 '+weeks+' 周':'不足 1 周')+'</b>',weeks<5?'red':'muted')
 const offers=D.offers(g)
 const amounts=offers.map(o=>o.amount)
 const unavailable=g.end?'本局已结束':pending?'融资交割中，还需 '+(pending.due-g.week)+' 周':held.length>=3?'已有 3 家机构，回购后可再融资':!offers.length?'连续救急融资后，没有机构愿意再投资':''
 const financing=pending?'融资交割中':unavailable?'暂无投资提案':inspecting?'投资提案':
  '<span class="fundFaces">'+offers.map(o=>art('face'+o.person[4],30)).join('')+'</span>'+
  '<span>投资提案 · '+offers.length+' 份</span><b>'+dollars(Math.min(...amounts))+' – '+dollars(Math.max(...amounts))+'</b>'+I('chevron')
 const list=stockRows()
 const ownership=list?capTable():''
 popup('公司资金',
  '<div class="fundBalance">'+art('cash',40)+'<div><small>可用现金</small><strong>'+money(g.cash)+'</strong></div>'+runway+'</div>'+
  (access().valuation||list?'<div class="fundStats"><details><summary>公司估值 <b>'+dollars(v.value)+'</b></summary>'+
  row('技术 · 全球第 '+v.rank,money(v.tech))+row('市场覆盖',money(v.reach))+row('近期收入与增速',money(v.business))+
  row('投资环境','× '+v.climate)+row('加上现金',money(g.cash))+noteLine('估值下限 $1M。')+'</details>'+
  '<span>你的持股 <b class="green">'+founderPct()+'</b></span></div>'+ownership:'')+
  fundingNote()+B('offers',financing,'primary fundOffers',unavailable||inspectReason())+
  (list?'<details class="stakes"><summary>股东与回购 · 机构 '+held.length+' / 3</summary>'+list+'</details>':'')+
  weeklyRanking(weeklyBreakdown(report))+
  B('accounts',I('pulse')+' 收支明细与盈利曲线 '+I('chevron'),'link cashPreview'))
}
function foundingPanel(){
 const bids=D.offers(g)
 const range=(values,format)=>format(Math.min(...values))+' – '+format(Math.max(...values))
 const cash=range(bids.map(o=>round(g.cash+o.amount)),dollars)
 const shares=range(bids.map(o=>1-o.share),pct)
 const weeks=Math.floor(g.cash/D.economic(g).expense)
 const option=(act,name,amount,stake,desc,cta)=>B(act,
  '<span class="between"><b>'+name+'</b><strong>'+amount+'</strong></span>'+
  '<span class="founderShare">你持股 '+stake+'</span><small>'+desc+'</small>'+
  '<span class="nextStep">'+cta+' ›</span>','startPath')
 popup('创业第一天 · '+D.calendar(g),'<div class="studioTitle">Singularity <em>Simulator</em></div>'+
  '<div class="startLine">自有资金 <b>'+money(g.cash)+'</b>。要接受投资吗？</div>'+
  option('offers','天使投资',cash,shares,'机构派一名董事，带队时另付周薪。','比较 3 份提案')+
  option('answer 3','独资创业',dollars(g.cash),'100%','现有资金能撑 '+weeks+' 周。以后仍可融资。','独资开局')+checkpointEntry(),true)
 dialog.dataset.layer='start'
}
function investmentOffersPanel(){
 const urgent=emergency(),starting=atFounding()
 const offers=D.offers(g)
 const head=urgent?hint('现金缺口 '+dollars(-g.cash)+'。救急资金立即到账，重复求救会压低报价。'+(g.capital.stakes.length===2?'这是最后一个席位。':'')):
  noteLine(starting?'选择一家投资机构，13 周后可回购股份。':'签约后 2–4 周到账。交割前现金耗尽，投资撤回。')
 const rows=offers.map(({firm,amount,share,person,terms,premium,delay,term,block},i)=>
  '<section class="proposal">'+B('offer '+i,
   art('face'+person[4],42)+'<span class="proposalTerms">'+
   '<span class="between"><b>'+firmTitle(firm)+'</b><b class="green">+'+dollars(amount)+'</b></span>'+
   '<span class="between"><small>对方持股 '+pct(share)+' · 回购溢价 '+premium+'%</small><small>你持股 '+pct(D.ownership(g)*(1-share))+'</small></span>'+
   '<span class="flex">'+person[0]+'<small>'+(delay?delay+' 周到账':'立即到账')+'</small></span>'+
   '<small class="'+(term?'gold':'')+'">'+(term?D.gov.terms[term]:'无附加条款')+(block?' · '+block:'')+'</small></span>'+I('chevron'),'proposalHead')+
   ratings(person[1])+traitLabels(terms[3])+'</section>').join('')
 popup(starting?'天使投资':urgent?'紧急融资':'第 '+(g.capital.round+1)+' 轮融资',pair('<span>估值 '+money(D.valuation(g).value)+'</span>','你持有 '+founderPct())+head+rows+
  (urgent?B('decline','放弃融资…','wide danger gap'):''),urgent||starting,true)
}
function offerPanel(i){
 const o=D.offers(g)[i]
 if(!o)return
 const {person,terms,share,amount,firm,bid,premium}=o
 const [name,scores,bio,story,face]=person
 const locked=emergency()||atFounding()
 const remaining=D.ownership(g)*(1-share)
 const copy=structuredClone(g)
 if(locked)D.choose(copy,i)
 else D.raise(copy,firm)
 const deficit=copy.cash<0?(copy.end?'这笔钱填不平缺口，接受后公司仍会破产。':'仍差 '+dollars(-copy.cash)+'，还需再融资。'):''
 const rule=D.funds[firm][5]
 const risk=o.delay&&g.cash+(o.delay-1)*D.economic(g).net<0
 const governance=o.term?hint('签约生效 · '+D.gov.terms[o.term])+ballot('fund',o.term):''
 popup(firmTitle(firm),wallet('投前报价 '+money(bid))+
  '<div class="flex gap">'+art('face'+face,44)+'<div><b>'+name+'</b><small>　'+bio+'</small></div></div>'+
  ratings(scores)+traitLabels(terms[3])+noteLine(story)+
  row('董事偏好',belief(terms[0]))+row('机构诉求',rule)+(o.term==='strategic'?row('派系关系','国家安全集团 +12 · 公民权益联盟 −6'):'')+row('带队周薪',money(terms[2]))+governance+
  noteLine(term('投资董事','董事职责'))+
  effects([good(o.delay?o.delay+' 周后到账':'立即到账',money(amount,true)),!o.delay&&info('融资后现金',money(copy.cash)),bad('新股东持股',pct(share)),bad('你的持股',change(founderPct(),pct(remaining))),info('13 周后可回购','溢价 '+premium+'%'),...moodChanges(copy)])+
  (remaining<=.5+1e-10?hint('持股 ≤50%，解约董事可能需要其他股东支持。'):remaining<2/3?hint('持股不足 ⅔，无法独自通过重大股东决议。'):'')+(risk?hint('按当前支出，资金可能撑不到交割日。'):'')+
  (deficit?hint(deficit):'')+B(locked?'answer '+i:'raise '+firm,atFounding()?'接受投资并开局 · '+dollars(copy.cash):'接受投资 · +'+dollars(amount),'primary wide',o.block||(copy.end&&copy.cash<0?deficit:'')),locked,true)
}
function repurchasePanel(k){
 const stake=D.investor(g,k)
 if(!stake){
  const q=D.repurchase(g,k)
  if(!q)return
  return popup('回购合伙人股份',wallet(g.candidates[k][0])+row('持股',stakePct(D.gov.grants(g).find(s=>s.k===k).share))+
   row('公司估值',money(q.value))+row('回购后持股',pct(q.after))+noteLine('按现值回购，不影响在职合伙人的岗位。')+
   B('redeem '+k,q.why||'回购 · −'+dollars(q.price),'primary wide',q.why==='资金不足'?short(q.price):q.why),false,true)
 }
 const {amount,share,premium,week,firm}=stake,q=D.repurchase(g,k),j=post(g,k)
 const copy=structuredClone(g)
 const warnings=[]
 if(!q.why&&D.buyback(copy,k)){
  if(all(copy).some((t,i)=>t.interrupted&&!project(g,i).interrupted))warnings.push('失去董事加成后，部分项目将暂停。')
  if(copy.cash+D.economic(copy).net<0)warnings.push('余款不够支付下周预计开支。')
 }
 popup('回购股份',wallet(firmTitle(firm))+
  '<div class="flex gap">'+portrait(k,40)+'<b>'+g.candidates[k][0]+'</b><small>'+(j<0?'监督董事':title(j))+'</small></div>'+
  row(week===null?'原投资 · 旧存档':'第 '+week+' 周投资',money(amount))+row('当前估值',money(q.value))+
  row('持股 '+pct(share),money(q.value*share))+row(term('回购溢价'),premium+'%')+
  effects([bad('回购总价',money(-q.price)),info('剩余资金',money(round(g.cash-q.price))),good('你的持股',change(founderPct(),pct(q.after)))])+
  noteLine('回购后，其余股东按比例增持。'+g.candidates[k][0]+' 将离任。'+(j>=0?title(j)+'负责人空缺。':'')+'13 周内可按合伙人条件回聘。')+
  warnings.map(hint).join('')+
  B('redeem '+k,q.why||'确认回购 · −'+dollars(q.price),'primary wide',q.why==='资金不足'?short(q.price):q.why),false,true)
}
