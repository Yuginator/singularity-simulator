// All comparisons use this week's prices and deployment, with a normal
// economy as the baseline. No extra history or weekly decision is needed.
function demandLabel(p){
 const free=p.price===0
 const delta=round(((free?p.appeal:p.volume)-1)*100)
 return delta?label((free?'获客 ':'需求 ')+signed(delta)+'%',delta>0?'green':'red'):''
}
function socialScene(ledger){
 const p=access()
 if(!p.social){
  const banner=p.publicOpinion?panel(term('公众支持'),bar(g.support,'green'),label(round(g.support)+'%','green')):''
  return {banner,impact:'',causes:''}
 }
 const {social:s,outputs}=ledger
 const meter=(name,n,tone)=>'<div>'+term(name)+'<b class="'+tone+'">'+round(n)+(name==='监管强度'?'<small> / 100</small>':'%')+'</b>'+
  '<div class="civicBar"><i style="width:'+cap(n)+'%"></i></div></div>'
 const top=s.bySector.indexOf(Math.max(...s.bySector))
 const pressure=s.own+s.others,ours=pressure?Math.round(100*s.own/pressure):0
 const living=round(s.living),extra=round(s.living-s.power)
 const condition=s.power<75&&living>=85?'生活有保障':s.phase
 const standard='<div class="living">'+pair(term('生活水平'),'<b>'+living+'%</b>')+
  '<div class="livingTrack"><i style="width:'+s.power+'%"></i><i style="width:'+(s.living-s.power)+'%"></i></div>'+
  '<div class="livingKey"><span>'+term('消费能力')+' '+round(s.power)+'%</span>'+
  (extra?'<span>'+term('普惠服务')+' +'+extra+' 点</span>':'')+'</div></div>'
 const banner='<div class="societyHero"><div class="civicArt"><canvas data-district="5" width="176" height="72"></canvas>'+
  '<strong>'+condition+'</strong></div><div class="civicStats">'+
  meter('失业率',g.unemployment,g.unemployment>=10?'red':'')+
  standard+
  meter('公众支持',g.support,g.support<35?'red':'green')+
  meter('监管强度',g.reg,g.reg>60?'red':'blue')+'</div></div>'
 const burden=pressure<.5?'':pair('岗位替代最多的行业','<b>'+markets[top][0]+'</b>')+
  pair(term('本公司占比','本公司替代的岗位占比'),'<b>'+ours+'%</b>')+
  '<div class="blameBar" aria-hidden="true"><i style="width:'+ours+'%"></i></div>'
 const causes=burden+(s.rebuilding?row('城市救援队',label('填补 '+round(s.rebuilding*100)+'% 生活缺口','green')):'')+(s.retraining>=.01?row('培训和康复服务',label('减轻失业压力','green')):'')+
  (D.law(g,D.LAW.RETRAINING)?row('再就业基金',label('缓解消费下滑','green')):'')+socialImpact(s)
 const list=outputs.flatMap(o=>o.board[0].items).filter(p=>!p.pilotLeft&&(demandLabel(p)||s.benefits[p.id]))
 list.sort((a,b)=>s.relief[b.id]-s.relief[a.id]||Math.abs(b.appeal-1)-Math.abs(a.appeal-1))
 const gain=list.findIndex(p=>p.volume>1)
 if(gain>=4&&!s.relief[list[3].id])list.splice(3,0,...list.splice(gain,1))
 const offer=p=>{
  const relief=round(s.relief[p.id])
  return B('pricing '+p.id,appArt(p.id,24)+'<b>'+products[p.id][0]+'</b>'+
   '<small>'+priceName(g.lines[p.id])+'</small>'+(relief?label('生活水平 +'+relief+' 点','green'):demandLabel(p))+I('chevron'),'socialOffer')
 }
 const offers=list.slice(0,4).map(offer).join('')+(list.length>4?
  fold('socialProducts','其余 '+(list.length-4)+' 款产品',list.slice(4).map(offer).join('')):'')
 const impact=offers?panel('产品与民生',offers,'<small>点击产品调价</small>'):''
 return {banner,impact,causes:causes?panel('社会反馈',causes,'','civicCauses'):''}
}

// Show which firms are paying this week. Click a firm for its accounts.
function coalitions(b){
 const firms=(b.delegates||[]).flatMap(d=>{
  const action=D.parliament.campaign(g,d)
  if(!action&&!d.work)return []
  const note=action?dollars(action.fee)+' / 周':d.work===8?'游说结束':'已暂停'
  return [{...d,action,note}]
 })
 const side=dir=>{
  const group=firms.filter(d=>d.dir===dir)
  if(!group.length)return ''
  return '<div class="lobbySide"><strong class="'+(dir>0?'green':'red')+'">'+(dir>0?'支持':'反对')+'</strong>'+
   group.map(d=>'<span data-tip="'+d.why+' · '+d.note+'">'+
    B('rivalBook '+d.i,art('r'+(d.i+1),18)+g.foes[d.i].profile.brand[0],d.action?'lobbyFirm':'lobbyFirm retired')+'</span>').join('')+'</div>'
 }
 const shifts=(b.industry?'同行 '+signed(b.industry):'')+(b.shift?'　我方 '+signed(b.shift):'')
 return (firms.length?'<div class="coalitions">'+side(1)+side(-1)+'</div>':'')+
  (shifts?pair('<small>游说累计影响</small>','<small>'+shifts+' 点</small>'):'')
}
// Display statutory rates exactly. Compare the same week with and without
// this one law, keeping prices, market shares and the other laws unchanged.
function lawEffects(i,repeal=false){
 const exempt=D.unlocked(g,'X12'),licensed=D.researchScore(g)>=60
 const rows=[
  [good('自动化造成的失业压力','−50%'),bad('工商业收入','−25%')],
  [good('研究院实验速度','+30%'),bad('机房维护费',dollars(-2)+' / 周'),exempt&&good('本公司','免维护费')],
  [good('公司监管压力','−0.6 点 / 周'),bad('份额 >50% 的市场 · 获客能力','−50%')],
  [good('失业率','−0.2 点 / 周'),good('消费能力损失','−20%'),bad('培训基金',dollars(-1.5)+' / 周')],
  [good('对齐研究速度','+35%'),bad('监管压力 ≥45 或对齐度 <75% 时，其他模型研究速度','−25%')],
  [good('消费能力损失','−40%'),bad('各公司缴税','产品收入的 8%')],
  [info('持证门槛','模型 ≥60 分'),bad('许可费','销售额的 2.5% · 最低 $30K / 周'),info('本公司',licensed?'须持证':'未达到门槛')]
 ][i]
 // Only the two public benefits can come up for repeal.
 if(repeal&&i===3)return [good('培训基金','停止缴费'),bad('失业率','取消每周 −0.2 点'),bad('消费能力损失','取消 20% 减免')]
 if(repeal&&i===5)return [good('产品收入税','取消 8% 税款'),bad('消费能力损失','取消 40% 减免')]
 return rows
}
function lawImpact(i,ledger,repeal=false){
 if(![0,1,3,5,6].includes(i))return ''
 const active=D.law(g,i)
 const other=D.economic({...g,laws:active?g.laws.filter(id=>id!==i):[...g.laws,i]})
 const [off,on]=active?[other,ledger]:[ledger,other]
 const [before,after]=repeal?[on,off]:[off,on]
 const delta=round(after.net-before.net)
 const tax=round(after.compliance-before.compliance)
 const caption=repeal?'若废止':active?'生效中':'若通过'
 const diff=(key,n)=>[key,money(n,true),profitTone(n)]
 const change=round(after.income-before.income)
 const extra=round(after.expense-before.expense-tax)
 const rows=[
  (i===3||i===5)&&compare('消费能力',round(before.social.power),round(after.social.power),'%'),
  (tax||i===5)&&diff(repeal?'每周少缴':i===5?'每周缴税':'每周缴费',-tax),
  diff('周净利变化',delta)
 ]
 const detail=change||extra?'<details><summary>收支明细</summary>'+effects([
  diff('公司周收入变化',change),extra&&diff(extra>0?'其他成本增加':'其他成本节省',-extra),
  tax&&diff('法定缴费变化',-tax)
 ],true)+'</details>':''
 const basis=active&&!repeal?'与没有这项法律相比':'与当前相比'
 return '<div class="lawImpact">'+pair('<b>'+caption+'</b>','<small>按本周估算 · '+basis+'</small>')+
  effects(rows,true)+detail+'</div>'
}
function motion(b,ledger){
 const [,story]=bills[b.id]
 const controls=g.company.tier<2?'':'<div class="lobbyAction">'+
  pair('<span>'+term('游说','我方游说')+' · '+b.work+' / 8 周</span>',b.work>=8?'已结束':'<small>'+dollars(D.parliament.fee(g))+' / 周 · ±'+round(D.lobbyPower(g))+' 点</small>')+
  (b.work>=8?'':'<div class="lobbyButtons">'+[-1,1].map(k=>B('lobby '+k,b.lobby===k?(k===1?'暂停支持':'暂停反对'):k===1?'争取通过':'争取否决',b.lobby===k?'selected':'btn')).join('')+'</div>')+'</div>'
 return '<div class="billSpread"><div>'+label(chamberSource(b),'gold')+noteLine(b.reason||story)+
  effects(lawEffects(b.id,b.repeal),true)+lawImpact(b.id,ledger,b.repeal)+controls+coalitions(b)+
  '</div><div>'+projected(b)+'</div></div>'
}
function senate(){
 if(societyView===1&&D.factions.visible(g))return factionPage()
 const b=g.bill
 const ledger=D.economic(g)
 const {banner,impact,causes}=socialScene(ledger)
 const verdict=g.verdict
 const swing=verdict?.yes-verdict?.alone
 const decisive=swing&&(verdict.yes>=51)!==(verdict.alone>=51)
 const impactNote=decisive?noteLine('同行游说改变了结果。若同行不参与，赞成票为 '+verdict.alone+' 票。'):''
 const hearing=b?motion(b,ledger):noteLine(verdict?'第 '+verdict.week+' 周 · '+verdict.result:'议会休会中')+impactNote+fileBills(ledger)
 const parliament=panel(b?(b.repeal?'废止':'')+'《'+bills[b.id][0]+'》':'议会',hearing,
  label(b?b.left+' 周后表决':g.verdict?'休会中':'',b?'gold':'muted'),'hearing')
 const active=[],other=[]
 bills.forEach(([name,story],i)=>{
  const live=D.law(g,i)
  if(!live&&(!access().social||!D.world.billOpen(g,i)||b?.id===i))return
  const title=name+(live?label('已生效','green'):'')
  const details=noteLine(story)+effects(lawEffects(i),true)+(live?lawImpact(i,ledger):'')
  const latest=!b&&g.past?.at(-1)?.[0]===i&&g.verdict?.week===g.week-1
  ;(live?active:other).push(fold('law'+i,title,details,latest,'statute'))
 })
 const rules=panel(term('行业监管'),active.join('')+(other.length?fold('laws','未生效法案',other.join('')):''),label(D.parliament.climate(g),'blue'))
 return commitmentsView()+hearingView()+(b?parliament:'')+banner+'<div class="cols civicColumns"><div>'+(b||D.hearing.active(g)?'':parliament)+rules+'</div><div>'+impact+causes+'</div></div>'
}
