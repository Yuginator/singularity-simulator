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
function backing(state=g,caption='股东表决'){
 const {votes,support,passed}=D.shareholderVote(state)
 if(!votes.length)return ''
 return '<details class="ballot"><summary>'+term('股东表决',caption)+'　'+label('赞成 '+pct(support),passed?'green':'gold')+'</summary>'+
  pair('你的票',label(pct(D.ownership(state)),'green'))+
  votes.map(v=>pair('<span>'+v.name+' · '+pct(v.share)+'<small>'+(v.happy?v.rule:'满意度 <50')+'</small></span>',label(v.yes?'赞成':'反对',v.yes?'green':'gold'))).join('')+'</details>'
}
function capitalPanel(){
 const report=D.operations(g),{f}=report,v=D.valuation(g),held=g.capital.stakes
 const slices=[D.ownership(g),...held.map(s=>s.share)]
 const weeks=f.net<0?Math.max(0,Math.floor(g.cash/-f.net)):null
 const runway=weeks===null?'':label('按当前收支<b>'+(weeks?'还能撑约 '+weeks+' 周':'不足 1 周')+'</b>',weeks<5?'red':'muted')
 const offers=D.offers(g)
 const amounts=offers.map(o=>o.amount)
 const financing=!offers.length?'已有 3 家机构，回购后可再融资':inspecting?'处理完当前事件后可融资':
  '<span class="fundFaces">'+offers.map(o=>art('face'+o.person[4],30)).join('')+'</span>'+
  '<span>投资提案 · '+offers.length+' 份</span><b>'+dollars(Math.min(...amounts))+' – '+dollars(Math.max(...amounts))+'</b>'+I('chevron')
 const list=held.map(({k,firm,share})=>{
  const q=D.repurchase(g,k)
  return B('repurchase '+k,portrait(k,32)+'<span class="grow"><b>'+firmTitle(firm)+'　'+pct(share)+'</b><small>'+g.candidates[k][0]+' · '+(q.left?q.left+' 周后可回购':'回购价 '+dollars(q.price))+'</small></span>回购 ›','stake')
 }).join('')
 const ownership=held.length?'<div class="equityBar">'+slices.map(n=>'<i style="width:'+100*n+'%"></i>').join('')+'</div>':''
 popup('公司资金',
  '<div class="fundBalance">'+art('cash',40)+'<div><small>可用现金</small><strong>'+money(g.cash)+'</strong></div>'+runway+'</div>'+
  (access().valuation?'<div class="fundStats"><details><summary>公司估值 <b>'+dollars(v.value)+'</b></summary>'+
  row('技术 · 全球第 '+v.rank,money(v.tech))+row('市场覆盖',money(v.reach))+row('近期收入与增速',money(v.business))+
  row('投资环境','× '+v.climate)+row('加上现金',money(g.cash))+noteLine('估值下限 $1M。')+'</details>'+
  '<span>你的持股 <b class="green">'+founderPct()+'</b></span></div>'+ownership:'')+
  B('offers',financing,'primary fundOffers',!offers.length||!!inspecting)+
  (list?'<details class="stakes"><summary>股东与回购 · '+held.length+' / 3</summary>'+list+backing()+'</details>':'')+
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
  option('offers','天使投资',cash,shares,'投资人派一名董事，可带队研发。','比较 3 份提案')+
  option('answer 3','独资创业',dollars(g.cash),'100%','现有资金能撑 '+weeks+' 周。以后仍可融资。','独资开局')+checkpointEntry(),true)
 dialog.dataset.layer='start'
}
function investmentOffersPanel(){
 const urgent=emergency(),starting=atFounding()
 const offers=D.offers(g)
 const head=urgent?hint('现金缺口 '+dollars(-g.cash)+'。紧急融资报价打八折。'+(g.capital.stakes.length===2?'这是最后一个席位。':'')):
  noteLine(starting?'选择一家投资机构，13 周后可回购股份。':'每家派一位董事。下季度更新报价。')
 const rows=offers.map(({firm,amount,share,person,terms,premium},i)=>
  '<section class="proposal">'+B('offer '+i,
   art('face'+person[4],42)+'<span class="proposalTerms">'+
   '<span class="between"><b>'+firmTitle(firm)+'</b><b class="green">+'+dollars(amount)+'</b></span>'+
   '<span class="between"><small>对方持股 '+pct(share)+' · 回购溢价 '+premium+'%</small><small>你持股 '+pct(D.ownership(g)*(1-share))+'</small></span>'+
   '<span class="flex">'+person[0]+'<small>'+person[2]+'</small></span></span>'+I('chevron'),'proposalHead')+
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
 popup(firmTitle(firm),wallet('投前报价 '+money(bid))+
  '<div class="flex gap">'+art('face'+face,44)+'<div><b>'+name+'</b><small>　'+bio+'</small></div></div>'+
  ratings(scores)+traitLabels(terms[3])+noteLine(story)+
  row('董事偏好',belief(terms[0]))+row('支持 AI 授权的条件',rule)+
  noteLine(term('投资董事','董事职责'))+
  effects([good('到账',money(amount,true)),info('融资后现金',money(copy.cash)),bad('新股东持股',pct(share)),bad('你的持股',change(founderPct(),pct(remaining))),info('13 周后可回购','溢价 '+premium+'%'),...moodChanges(copy)])+
  (remaining<=.5+1e-10?hint('你的持股 ≤50%，部分授权需要其他股东支持。')+backing(copy,'融资后表决'):'')+
  (deficit?hint(deficit):'')+B(locked?'answer '+i:'raise '+firm,atFounding()?'接受投资并开局 · '+dollars(copy.cash):'接受投资 · +'+dollars(amount),'primary wide',!!copy.end&&copy.cash<0),locked,true)
}
function repurchasePanel(k){
 const stake=D.investor(g,k)
 if(!stake)return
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
  B('redeem '+k,q.why||'确认回购 · −'+dollars(q.price),'primary wide',!!q.why),false,true)
}
