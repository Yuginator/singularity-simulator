// All comparisons use this week's prices and deployment, with a normal
// economy as the baseline. No extra history or weekly decision is needed.
function demandLabel(p){
 const free=p.price===0
 const delta=round(((free?p.appeal:p.volume)-1)*100)
 return delta?label((free?'获客 ':'需求 ')+signed(delta)+'%',delta>0?'green':'red'):''
}
function socialScene(){
 const {social:s,outputs}=D.economic(g)
 const meter=(name,n,tone)=>'<div>'+term(name)+'<b class="'+tone+'">'+round(n)+(name==='监管强度'?'<small> / 100</small>':'%')+'</b>'+
  '<div class="civicBar"><i style="width:'+cap(n)+'%"></i></div></div>'
 const top=s.bySector.indexOf(Math.max(...s.bySector))
 const pressure=s.own+s.others,ours=pressure?Math.round(100*s.own/pressure):0
 const banner='<div class="societyHero"><div class="civicArt"><canvas data-district="5" width="176" height="72"></canvas>'+
  '<strong>'+s.phase+'</strong></div><div class="civicStats">'+
  meter('失业率',g.unemployment,g.unemployment>=10?'red':'')+
  meter('消费能力',s.power,s.power<85?'gold':'green')+
  meter('公众支持',g.support,g.support<35?'red':'green')+
  meter('监管强度',g.reg,g.reg>60?'red':'blue')+'</div></div>'
 const burden=pressure<.5?'':pair('岗位替代最多的行业','<b>'+markets[top][0]+'</b>')+
  pair(term('本公司占比','本公司替代的岗位占比'),'<b>'+ours+'%</b>')+
  '<div class="blameBar" aria-hidden="true"><i style="width:'+ours+'%"></i></div>'
 const causes=burden+(s.retraining>=.01?row('培训和康复服务',label('减轻失业压力','green')):'')+
  (D.law(g,3)?row('再就业基金',label('缓解消费下滑','green')):'')+socialImpact()
 const list=outputs.flatMap(o=>o.board[0].items).filter(p=>!p.pilotLeft&&demandLabel(p))
 list.sort((a,b)=>Math.abs(b.appeal-1)-Math.abs(a.appeal-1))
 const gain=list.findIndex(p=>p.volume>1)
 if(gain>=4)list.splice(3,0,...list.splice(gain,1))
 const offer=p=>B('pricing '+p.id,appArt(p.id,24)+'<b>'+products[p.id][0]+'</b>'+
  '<small>'+priceName(g.lines[p.id])+'</small>'+demandLabel(p)+I('chevron'),'socialOffer')
 const offers=list.slice(0,4).map(offer).join('')+(list.length>4?
  fold('socialProducts','其余 '+(list.length-4)+' 款产品',list.slice(4).map(offer).join('')):'')
 const impact=offers?panel('产品需求',offers,term('经济影响','与平时相比')):''
 return {banner,impact,causes:causes?panel('社会反馈',causes,'','civicCauses'):''}
}
