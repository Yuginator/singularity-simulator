// All comparisons use this week's prices and deployment, with a normal
// economy as the baseline. No extra history or weekly decision is needed.
function demandLabel(p){
 const free=p.price===0
 const delta=round(((free?p.appeal:p.volume)-1)*100)
 return delta?label((free?'获客 ':'需求 ')+signed(delta)+'%',delta>0?'green':'red'):''
}
function socialScene(){
 const p=access()
 if(!p.social){
  const banner=p.publicOpinion?panel(term('公众支持'),bar(g.support,'green'),label(round(g.support)+'%','green')):''
  return {banner,impact:'',causes:''}
 }
 const {social:s,outputs}=D.economic(g)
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
  (D.law(g,3)?row('再就业基金',label('缓解消费下滑','green')):'')+socialImpact(s)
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
    B('rivalBook '+d.i,art('r'+(d.i+1),18)+rivals[d.i][0],d.action?'lobbyFirm':'lobbyFirm retired')+'</span>').join('')+'</div>'
 }
 const shifts=(b.industry?'同行 '+signed(b.industry):'')+(b.shift?'　我方 '+signed(b.shift):'')
 return (firms.length?'<div class="coalitions">'+side(1)+side(-1)+'</div>':'')+
  (shifts?pair('<small>游说累计影响</small>','<small>'+shifts+' 点</small>'):'')
}
function motion(b){
 const [,story]=bills[b.id]
 const chance=D.vote(g)
 const controls=g.company.tier<2?'':'<div class="lobbyAction">'+
  pair('<span>'+term('游说','我方游说')+' · '+b.work+' / 8 周</span>',b.work>=8?'已结束':'<small>'+dollars(1)+' / 周 · ±'+round(D.lobbyPower(g))+' 点</small>')+
  (b.work>=8?'':'<div class="lobbyButtons">'+[-1,1].map(k=>B('lobby '+k,b.lobby===k?(k===1?'暂停支持':'暂停反对'):k===1?'争取通过':'争取否决',b.lobby===k?'selected':'btn')).join('')+'</div>')+'</div>'
 return noteLine(b.reason||story)+effects(lawEffects(b.id,b.repeal))+
  '<div class="odds">'+row(term('预计通过率'),chance+'%')+bar(chance,'blue')+'</div>'+coalitions(b)+controls+
  (lv(g,D.PRODUCT.GOVERNMENT)>=6?order('buy 5','行使否决权','tower','终止审议，保留现行规定。',[bad('公众支持','−5')],15,short(15)):'')
}
function senate(){
 const b=g.bill
 const laws=bills.map(([n,s],i)=>!D.world.billOpen(g,i)||!access().social&&!D.law(g,i)&&b?.id!==i?'':fold('law'+i,n+(D.law(g,i)?label('已生效','green'):''),
  noteLine(s)+effects(lawEffects(i)))).join('')
 const {banner,impact,causes}=socialScene()
 const hearing=b?motion(b):noteLine(g.verdict?'第 '+g.verdict.week+' 周 · '+g.verdict.result:'议会休会中')
 const parliament=panel(b?(b.repeal?'废止':'')+'《'+bills[b.id][0]+'》':'议会',(lv(g,D.PRODUCT.GOVERNMENT)===D.maxLevel?commandButton(5):'')+hearing,
  label(b?b.left+' 周后表决':g.verdict?'休会中':'',b?'gold':'muted'),'hearing')
 const rules=panel(term('行业监管'),laws?fold('laws','法律清单<small>'+g.laws.length+' 项生效</small>',laws):'',label(D.parliament.climate(g),'blue'))
 return banner+'<div class="cols civicColumns"><div>'+parliament+rules+'</div><div>'+impact+causes+'</div></div>'
}
