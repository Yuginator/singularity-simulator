// Roster, recruiting and assignment previews. No changes to live state.
function positionName(k){
 const i=post(g,k)
 return i<0?'监督董事':title(i)
}
function badgesFor(k){return traitLabels(g.partners[k][3])}
function traitLabels(tags){
 return '<div class="traits">'+tags.map(name=>'<span class="trait">'+term(name,D.traits[name].icon+' '+name)+'</span>').join('')+'</div>'
}
function teamVoice(k){
 const m=g.morale[k],last=m.history[0]
 if(!last)return ''
 const [week,delta,why]=last
 if(m.value<50&&D.investor(g,k))return label('不满，授权表决时将投反对票','voice gold')
 if(m.value<50)return label('“我在考虑离职。”','voice red')
 if(g.week-week>6)return ''
 return label(why+'　'+signed(delta),'voice '+(delta<0?'gold':'green'))
}
const moodClass=value=>'mood'+D.mood(value)[0]
function moraleTag(k){
 const value=g.morale[k]?.value??75
 const chance=g.team.includes(k)?D.quitChance(g,k):0
 return '<span class="mood '+moodClass(value)+'">'+term('满意度',value+' · '+D.mood(value)[1]+(chance?'　⚠ 季末离职 '+chance+'%':''),k)+'</span>'
}
function team(){
 const count=D.oversight(g),seats=D.founders(g).length
 const board='<div class="listItem">'+art('face12',40)+'<div class="grow"><b>你 · 创始人</b><br><small>'+term('人类控制权')+' '+g.control+'%</small></div>'+chip(D.humans(g)?'最终决策':'控制不稳',D.humans(g)?'green':'gold')+'</div>'+
 D.founders(g).map(k=>{
  return '<div class="listItem member"><div class="memberline">'+portrait(k,40)+'<div class="grow">'+
   '<div class="identity"><b>'+g.candidates[k][0]+'</b>'+starTag(k)+moraleTag(k)+'</div><small>'+(post(g,k)<0?term('监督董事'):positionName(k))+' · 周薪 '+money(g.partners[k][2])+'</small></div>'+tool('profile '+k,'chevron','管理 · '+g.candidates[k][0])+'</div>'+badgesFor(k)+(promiseRow(k)||teamVoice(k))+'</div>'
 }).join('')
 const outside=g.capital.stakes.map(({k,firm,share})=>{
  return '<div class="listItem member"><div class="memberline">'+portrait(k,40)+'<div class="grow"><div class="identity"><b>'+g.candidates[k][0]+'</b>'+starTag(k)+moraleTag(k)+'</div><small>'+firmTitle(firm)+' '+pct(share)+' · '+positionName(k)+'</small></div>'+tool('profile '+k,'chevron','管理 · '+g.candidates[k][0])+'</div>'+badgesFor(k)+(promiseRow(k)||teamVoice(k))+'</div>'
 }).join('')
 return '<div class="councilRoom">'+roomView(-1,true)+'</div>'+panel('创始团队　'+(seats+1)+'/7'+(seats<6?'<small>　空缺 '+(6-seats)+'</small>':''),board,seats<6?B('pool','＋ 招募','btn compact',false,'招募合伙人 · 空缺 '+(6-seats)+' 席'):chip('满席'))+(outside?panel('投资董事',outside+backing(),B('shop 0','股权与回购 ›','link'),'gap'):'')+fold('directors',I('team')+'董事监督<small>'+count+' 人</small>',
 row(term('监督董事'),count+' 人')+row('参与研发',g.team.filter(k=>D.working(g,k)).length+' 人')+
 effects([good('人类控制权','+'+round(count*.2)+' / 周'),good('公众支持','+'+round(count*.2)+' / 周'),bad('全体合伙人薪酬',money(-D.sum(g.team.map(k=>g.partners[k][2])))+' / 周')]))+officePanel()
}
function personal(k){
 const [,stats,bio,story]=g.candidates[k],[v,c,s]=g.partners[k],j=post(g,k),signed=g.team.includes(k)
 return '<div class="flex">'+portrait(k,56)+'<div><b>'+bio+'</b><br><small>影响 AI 偏好　'+belief(v,k)+'</small></div></div>'+noteLine(story)+badgesFor(k)+
 '<div class="stats gap">'+stats.map((x,i)=>'<div><small>'+term(skillNames[i],skillNames[i],i===4?k:false)+'</small><b>'+x+'</b>'+bar(x,tones[i])+'</div>').join('')+'</div>'+
 (signed?row(term('满意度','满意度',k),moraleTag(k)):'')+
 (signed?row('当前岗位',j<0?term('监督董事'):positionName(k)):row('签约费',coin(c,true)))+row(signed?'周薪':'期望周薪',signed?money(s):payRange(k))+(D.investor(g,k)?noteLine(firmTitle(D.investor(g,k).firm)+' 指派，不占创始席位。回购后离任。'):'')
}
function pool(i){
 const direct=i>=0
 let s=wallet('合伙人 '+D.founders(g).length+' / 6')
 if(direct){
  const t=project(g,i)
  if(t.lead!==-1)s+=order('assign '+i+' -1','卸任'+lead(t),'exit','项目照常进行。',retireStats(t,i))
  if(g.stage&&t.lead!==-2)s+=order('assign '+i+' -2',g.name+' · AI 负责人','star','可同时带多个团队。',
   [...assignmentPreview(-2,i,true),bad(D.leadActive(t,i)?'算力占用':'开工后占用','2 卡')],0,!g.rights[1]?'需授权人事任免':D.leadActive(t,i)&&allocation(g).cards<2?'算力不足':'')
 }
 const groups=new Map()
 const available=D.available(g)
 for(const k of direct?[...g.team,...available]:available){
  const signed=g.team.includes(k),job=post(g,k)
  const group=D.investor(g,k)?'投资董事':signed?'在任合伙人':g.ban[k]?'可回聘':'正在接洽 · '+(3-(g.week-1)%3)+' 周后有人来访'
  const [n,,bio]=g.candidates[k],[,c,salary]=g.partners[k]
  const position=positionName(k)
  const fee='签约 '+dollars(c)
  const difference=direct&&job!==i?assignmentPreview(k,i).filter(r=>r&&r[2]!=='muted'&&['预计工期','剩余时间','成功率','商业能力','研发速度'].includes(r[0])):[]
  const fame=g.candidates[k][1][4]
  const talk=signed?null:D.interviews.current(g,k)
  const badge=fame>=70?' <span class="starTag">★ '+D.launches.fame(fame)+'</span>':''
  const card='<div class="recruit">'+B('profile '+k+' '+i,portrait(k,39)+
   '<span class="grow"><b>'+n+'</b>'+badge+'<small>'+(signed?position:bio)+(talk?.step==='declined'?' · 已谢绝':talk?' · 面谈中':'')+'</small></span><span class="quotePrice">'+(signed?direct&&job>=0&&job!==i?'调任 ›':'›':fee)+'<small>周薪 '+(signed?dollars(salary):payRange(k))+'</small></span>','candidate')+ratings(g.candidates[k][1])+badgesFor(k)+(difference.length?effects(difference):'')+'</div>'
  groups.set(group,(groups.get(group)||'')+card)
 }
 if(!available.length)s+=hint('正在联系新人，'+(3-(g.week-1)%3)+' 周后再来看看。')
 for(const [name,items] of groups)s+='<div class="tier">'+name+'</div>'+items
 popup(direct?title(i)+'负责人':'邀请合伙人',s+noteLine(term('招募','招募规则')+(direct?'　'+term('调任','调任规则'):'')))
}
function moodChanges(copy){
 return g.team.flatMap(k=>{
  const delta=copy.morale[k]?.value-g.morale[k].value
  return delta?[(delta>0?good:bad)(g.candidates[k][0]+' · 满意度',signed(delta))]:[]
 })
}
function projectImpact(copy,i){
 const changes=[],t=project(g,i)
 if(i<D.labCount||t.lv<D.maxLevel){
  const rate=s=>Math.round(100*D.speed(s,i))
  changes.push(compare('研发速度',rate(g),rate(copy),'%'))
  if(i<4)changes.push(compare('成功率',D.odds(g,i),D.odds(copy,i),'%'))
  if(i===4)changes.push(compare('对齐度提升',16+D.traitBonus(g,t.lead,'align'),16+D.traitBonus(copy,project(copy,i).lead,'align'),' 点'))
  if(!gate(g,i)&&!t.wait)changes.push(compare(t.run?'剩余时间':'预计工期',displayWeeks(D.workWeeks(g,i)),displayWeeks(D.workWeeks(copy,i)),' 周',true))
 }
 if(i>=D.labCount)changes.push(compare('商业能力',D.commercial(g,D.productId(i)),D.commercial(copy,D.productId(i))))
 return changes
}
function assignmentPreview(k,i,full=false){
 const from=k<0?-1:post(g,k)
 const copy=structuredClone(g),t=project(g,i)
 if(k>=0&&!copy.team.includes(k))copy.team.push(k)
 const allowed=from<0?D.assign(copy,i,k):D.move(copy,i,k)
 if(!allowed)return []
 const changes=[...moodChanges(copy),...projectImpact(copy,i)]
 if(full){
  const a=D.economic(g),b=D.economic(copy)
  if((k<0||g.team.includes(k))&&a.expense!==b.expense)changes.push((b.expense<a.expense?good:bad)('公司周支出',change(money(a.expense),money(b.expense))))
  for(const id of [t.lead,k])if(id>=0&&D.commitments.active(g,id)?.started&&!D.commitments.active(copy,id))changes.push(bad('违反任职承诺',g.candidates[id][0]))
  if(t.lead>=0&&t.lead!==k)changes.push(info(lead(t),'转任监督董事'))
  if(from>=0&&from!==i)changes.push(bad(title(from),'负责人空缺'))
  all(copy).forEach((job,j)=>{
   if(job.interrupted&&!project(g,j).interrupted)changes.push(bad(title(j),'算力不足，暂停'))
  })
 }
 return changes
}
function retireStats(t,i){
 if(t.lead===-2)return [D.leadCards(t,i)&&good('释放算力','+2 卡'),bad('负责人加成','移除')]
 return [...assignmentPreview(-1,i,true),good('控制权','+0.2 / 周'),good('公众支持','+0.2 / 周')]
}
function profile(k,i=-1){
 const signed=g.team.includes(k),job=post(g,k),applying=i>=0&&job!==i
 let s=personal(k)+goalBadge(k)+credits(k)+(applying?'':promiseRow(k,true))
 if(signed&&(lv(g,D.PRODUCT.TUTOR)>=6||lv(g,D.PRODUCT.MEDICINE)===D.maxLevel))s+=noteLine('含产品加成')+ratings(D.sharedSkills(g,k))
 if(applying){
  s+='<h3 class="gap">'+title(i)+' · 任命前后</h3>'
  s+=effects(assignmentPreview(k,i,true))
 }
 if(!signed){
  const session=D.interviews.current(g,k)
  const why=D.hireBlock(g,k)||(session?.step==='declined'?'对方谢绝了报价':'')
  s+=B('interview '+k+' '+i,why||(session?'继续面试':'邀请面试')+' ›','primary wide',!!why)
 }else if(applying){
  s+=B('move '+k+' '+i,(job<0?'负责':'调任')+title(i),'primary wide')
 }else{
  s+=B('jobs '+k,'安排岗位','primary wide')
  if(job>=0)s+=B('retire '+job,'卸任，留任董事','wide gap')
  s+=D.investor(g,k)?B('repurchase '+k,'回购股份','link wide gap'):B('fire '+k,'解除合作','link red wide gap')
 }
 popup(g.candidates[k][0],s)
}
function jobs(k){
 popup('为'+g.candidates[k][0]+'安排岗位',pair(positionName(k),term('调任','调任规则'))+all(g).map((t,i)=>i>=D.labCount&&!D.discovered(g,D.productId(i))?'':
  order('profile '+k+' '+i,title(i),projectIcon(i,32),t.lead===-1?'当前空缺':'现任 · '+lead(t),assignmentPreview(k,i),0,t.lead===k?'已任职':'')
 ).join(''))
}
function dismissal(k){
 const loss=D.launches.departure(g,k)
 return [good('空出席位','+1'),good('节省周薪',money(g.partners[k][2],true)+' / 周'),bad('公众支持','−'+loss.support),...loss.products.map(id=>bad(products[id][0]+'获客','−25% · 8 周')),info('可回聘','13 周后')]
}
