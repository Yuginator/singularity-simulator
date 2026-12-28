'use strict'
const skillNames=['研究','工程','商业','组织','影响']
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
  noteLine('授予 AI 自我改进或人事任免权，需要超过 50% 的赞成票。收回授权无需表决。')+
  pair('你的票',label(pct(D.ownership(state)),'green'))+
  votes.map(v=>pair('<span>'+v.name+' · '+pct(v.share)+'<small>'+(v.happy?v.rule:'满意度不足 50')+'</small></span>',label(v.yes?'赞成':'反对',v.yes?'green':'gold'))).join('')+'</details>'
}
function capitalPanel(){
 const f=D.economic(g),v=D.valuation(g),held=g.capital.stakes
 const slices=[D.ownership(g),...held.map(s=>s.share)]
 const runway=f.net<0?'可维持约 '+Math.max(0,Math.floor(g.cash/-f.net))+' 周':'每周结余 '+dollars(f.net)
 const list=held.map(({k,firm,share})=>{
  const q=D.repurchase(g,k)
  return B('repurchase '+k,portrait(k,32)+'<span class="grow"><b>'+firmTitle(firm)+'　'+pct(share)+'</b><small>'+g.candidates[k][0]+' · '+(q.left?q.left+' 周后可回购':'回购价 '+dollars(q.price))+'</small></span>回购 ›','stake')
 }).join('')
 popup('公司资金',wallet(runway)+pair('<small>'+term('公司估值')+'</small>','<small>你的持股</small>','gap')+
  pair('<strong>'+money(v.value)+'</strong>','<strong class="green">'+founderPct()+'</strong>')+
  '<div class="equityBar">'+slices.map(n=>'<i style="width:'+100*n+'%"></i>').join('')+'</div>'+
  '<details><summary>估值明细</summary>'+row('技术 · 全球第 '+v.rank,money(v.tech))+row('市场覆盖',money(v.reach))+row('近期收入与增速',money(v.business))+
  row('投资环境','× '+v.climate)+row('加上现金',money(g.cash))+noteLine('以上三项合计乘以市场系数，再加现金。估值最低 $1M。')+'</details>'+
  '<details><summary>周收支　'+profit(f.net)+'</summary>'+row('周收入',money(f.income))+row('周支出',money(f.expense))+row('工资 / 算力',money(f.wage)+' / '+money(f.power))+row('研发 / 其他支出',money(f.dev)+' / '+money(f.other))+'</details>'+
  (list?'<div class="stakes">'+list+'</div>'+backing():'')+
  B('offers',held.length===3?'已有 3 家机构，回购后可再融资':'查看 3 份投资提案','primary wide',held.length===3))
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
  '<div class="startLine">你自筹了 <b>'+money(g.cash)+'</b>。要引入投资人吗？</div>'+
  option('offers','天使投资',cash,shares,'多一位免薪董事，能带队研发。','比较 3 份提案')+
  option('answer 3','独资创业',dollars(g.cash),'100%','按当前开支能撑 '+weeks+' 周。以后仍可融资。','独资开局')+checkpointEntry(),true)
 dialog.dataset.layer='start'
}
function dealPanel(){
 const urgent=emergency(),starting=atFounding()
 const offers=D.offers(g)
 const head=urgent?hint('现金缺口 '+dollars(-g.cash)+'。紧急融资报价打八折。'+(g.capital.stakes.length===2?'这是最后一个席位。':'')):
  noteLine(starting?'选一家投资，13 周后可回购股份。':'每家派一位董事。金额随估值变化，下季度更换提案。')
 const rows=offers.map(({firm,amount,share,person,terms,premium},i)=>
  '<section class="proposal">'+B('offer '+i,
   '<span class="between"><b>'+firmTitle(firm)+'</b><b class="green">+'+dollars(amount)+' ›</b></span>'+
   '<span class="between"><small>对方持股 '+pct(share)+' · 回购溢价 '+premium+'%</small><small>你持股 '+pct(D.ownership(g)*(1-share))+'</small></span>'+
   '<span class="flex">'+art('face'+person[4],30)+person[0]+'<small>'+person[2]+'</small></span>','proposalHead')+
   ratings(person[1])+traitLabels(terms[3])+'</section>').join('')
 popup(starting?'天使投资':urgent?'紧急融资':'第 '+(g.capital.round+1)+' 轮融资',pair('<span>估值 '+money(D.valuation(g).value)+'</span>','你持有 '+founderPct())+head+rows+
  (starting?B('founding','‹ 返回开局选择','wide ghost gap'):urgent?B('decline','放弃融资…','wide danger gap'):B('close','暂不融资','wide ghost gap')),urgent||starting,dealPanel)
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
  noteLine('满意度低于 50 会投反对票。董事可带队，不占创始席位，免签约费和周薪。')+
  effects([good('到账',money(amount,true)),info('融资后现金',money(copy.cash)),bad('新股东持股',pct(share)),bad('你的持股',change(founderPct(),pct(remaining))),info('13 周后可回购','溢价 '+premium+'%'),...moodChanges(copy)])+
  (remaining<=.5+1e-10?hint('你持股不过半。授权 AI 自我改进或任免负责人，需要其他股东支持。')+backing(copy,'融资后表决'):'')+
  (deficit?hint(deficit):'')+B(locked?'answer '+i:'raise '+firm,atFounding()?'接受投资并开局 · '+dollars(copy.cash):'接受投资 · +'+dollars(amount),'primary wide',!!copy.end&&copy.cash<0)+
  B('offers','‹ 比较其他提案','wide ghost gap'),locked,()=>offerPanel(i))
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
  B('redeem '+k,q.why||'确认回购 · −'+dollars(q.price),'primary wide',!!q.why)+B('shop 0','‹ 返回公司资金','wide ghost gap'),false,()=>repurchasePanel(k))
}
