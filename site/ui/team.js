// Roster, recruiting and assignment previews. No changes to live state.
function positionName(k){
 const i=post(g,k)
 if(i<0)return '监督董事'
 const {text,tone}=projectActivity(g,i)
 return title(i)+' · '+label(text,tone)
}
function badgesFor(k){return traitLabels(g.partners[k][3])}
function traitLabels(tags){
 return '<div class="traits">'+tags.map(name=>'<span class="trait">'+term(name,D.traits[name].icon+' '+name)+'</span>').join('')+'</div>'
}
function wishLink(k){
 const r=D.careers.record(g,k)
 return r&&!r.done?B('careerNote '+k,I('star')+' '+D.careers.goals[r.key][0]+' · '+title(r.job)+' ›','link wishLink'):''
}
function teamVoice(k){
 const m=g.morale[k],last=m.history[0]
 if(m.value<50&&D.investor(g,k))return label('考虑辞职 · 机构将另派代表','voice gold')
 if(m.value<50)return label('“我在考虑离职。”','voice red')
 if(!last||!last[1]||g.week-last[0]>6)return ''
 const [,delta,why]=last
 return label(why+'　'+signed(delta),'voice '+(delta<0?'gold':'green'))
}
const moodClass=value=>'mood'+D.mood(value)[0]
function moraleTag(k){
 const value=g.morale[k]?.value??75
 const chance=g.team.includes(k)?D.quitChance(g,k):0
 return '<span class="mood '+moodClass(value)+'">'+term('满意度',value+' · '+D.mood(value)[1]+(chance?'　⚠ 季末离职 '+chance+'%':''),k)+'</span>'
}
function seatNote(k){
 const wait=4-(g.week-g.morale[k].joined)
 const stock=D.gov.grants(g).find(s=>s.k===k)
 return (stock?' · 持股 '+stakePct(stock.share)+(stock.total>stock.share?'（含待归属共 '+stakePct(stock.total)+'）':''):'')+
  (wait>0?' · '+wait+' 周后可投票':'')
}
function team(){
 const count=D.oversight(g),seats=D.founders(g).length
 const wages=D.sum(g.team.map(k=>g.partners[k][2]))
 const board='<div class="listItem">'+art('face12',40)+'<div class="grow"><b>你 · 创始人</b>'+(access().control?'<br><small>'+term('人类控制权')+' '+g.control+'%</small>':'')+'</div>'+(access().control?chip(D.humans(g)?'最终决策':'控制不稳',D.humans(g)?'green':'gold'):'')+'</div>'+
 D.founders(g).map(k=>{
  return '<div class="listItem member"><div class="memberline">'+portrait(k,40)+'<div class="grow">'+
   '<div class="identity"><b>'+g.candidates[k][0]+'</b>'+starTag(k)+moraleTag(k)+'</div><small>'+(post(g,k)<0?term('监督董事'):positionName(k))+' · 周薪 '+money(g.partners[k][2])+seatNote(k)+'</small></div>'+tool('profile '+k,'chevron','管理 · '+g.candidates[k][0])+'</div>'+badgesFor(k)+(promiseRow(k)||wishLink(k)||teamVoice(k))+partnerWins(k)+'</div>'
 }).join('')
 const outside=g.capital.stakes.map(({k,firm,share})=>{
  return '<div class="listItem member"><div class="memberline">'+portrait(k,40)+'<div class="grow"><div class="identity"><b>'+g.candidates[k][0]+'</b>'+starTag(k)+moraleTag(k)+'</div><small>'+firmTitle(firm)+' '+pct(share)+' · '+positionName(k)+(post(g,k)>=0?' · 周薪 '+money(g.partners[k][2]):'')+'</small></div>'+tool('profile '+k,'chevron','管理 · '+g.candidates[k][0])+'</div>'+badgesFor(k)+(promiseRow(k)||wishLink(k)||teamVoice(k))+'</div>'
 }).join('')
 const table=stockRows()
 const charter='<section class="boardLedger">'+pair('<b>公司股权</b>',B('shop 0',g.capital.pending?'查看交割 ›':'融资 ›','link'))+capTable()+fundingNote()+
  (table?'<details><summary>股东与回购 · '+(D.gov.grants(g).length+g.capital.stakes.length)+' 位</summary>'+table+'</details>':'')+
  g.capital.stakes.filter(s=>s.term).map(s=>B('repurchase '+s.k,firmTitle(s.firm)+' · '+D.gov.terms[s.term]+' ›','link gold')).join('')+'</section>'
 return charter+'<div class="councilRoom">'+roomView(-1,true)+'</div>'+panel('创始团队　'+(seats+1)+'/7'+(seats<6?'<small>　空缺 '+(6-seats)+'</small>':''),board,seats<6?B('pool','＋ 招募','btn compact',false,'招募合伙人 · 空缺 '+(6-seats)+' 席'):chip('满席'))+(outside?panel('投资董事',outside,'','gap'):'')+(count||wages?fold('directors',I('team')+'董事监督'+(count?'<small>'+count+' 人</small>':''),
 effects([count&&good('人类控制权','+'+round(count*.2)+' / 周'),count&&good('公众支持','+'+round(count*.2)+' / 周'),wages&&bad('合伙人薪酬',money(-wages)+' / 周')])):'')+officePanel()
}
function personal(k){
 const [,stats,bio,story]=g.candidates[k],[v,c,s]=g.partners[k],j=post(g,k),signed=g.team.includes(k)
 return '<div class="flex">'+portrait(k,56)+'<div><b>'+bio+'</b><br><small>影响 AI 偏好　'+belief(v,k)+'</small></div></div>'+noteLine(story)+badgesFor(k)+
 '<div class="stats gap">'+stats.map((x,i)=>'<div><small>'+term(skillNames[i],skillNames[i],i===4?k:false)+'</small><b>'+x+'</b>'+bar(x,tones[i])+'</div>').join('')+'</div>'+
 (signed?row(term('满意度','满意度',k),moraleTag(k)):'')+
 (signed?row('当前岗位',j<0?term('监督董事'):positionName(k)):row('签约费',coin(c,true)))+row(signed?'周薪':'期望周薪',signed?money(s):payRange(k))+(D.investor(g,k)?noteLine(firmTitle(D.investor(g,k).firm)+' 指派 · 带队周薪 '+money(D.investor(g,k).salary)+'，离职后由机构另派董事。'):'')
}
function leadWish(i){
 const k=project(g,i).lead
 if(k<0)return ''
 const p=D.commitments.active(g,k)
 if(p?.job===i)return B('profile '+k,I('star')+' '+promiseText(p)+' ›','link gold')
 const r=D.careers.record(g,k)
 return r?.job===i&&!r.done?B('careerNote '+k,I('star')+' '+g.candidates[k][0]+' · '+D.careers.goals[r.key][0]+' ›','link gold'):''
}
function aiSummary(){
 const a=D.leadership(g)
 return '带队 '+D.aiCount(g)+' / '+(Number.isFinite(a.limit)?a.limit:'不限')+'　研发 +'+a.speed+'%　实验 +'+a.success+' 点　商业 '+a.business
}
function pickLead(i){
 const t=project(g,i),current=t.lead
 const rank=k=>{
  const j=post(g,k)
  if(j<0)return 0
  const t=project(g,j)
  return t.run?3:t.wait||D.leadActive(t,j)?2:1
 }
 const members=g.team.filter(k=>k!==current).sort((a,b)=>rank(a)-rank(b))
 const rows=members.map(k=>{
  const job=post(g,k)
  const wish=D.careers.record(g,k)
  const match=wish&&!wish.done&&wish.job===i
  const preview=assignmentPreview(k,i)
  const timed=preview.some(([name])=>name==='预计工期'||name==='剩余时间')
  const changes=preview.filter(([name])=>['预计工期','剩余时间','成功率','商业能力','安全团队效能','稳定对齐度','岗位不匹配','违反带队承诺','带队加速 · 到任 / 6 周 / 20 周'].includes(name)||(!timed&&name==='研发速度'))
  return '<div class="recruit">'+B('profile '+k+' '+i,portrait(k,42)+
   '<span class="grow"><b>'+g.candidates[k][0]+'</b><small>'+positionName(k)+(match?' · '+label('想带这个项目','gold'):'')+'</small></span>'+
   '<span>'+(job>=0?'调任':'任命')+' ›</span>','candidate')+(changes.length?effects(changes):'')+'</div>'
 }).join('')
 const ai=g.stage&&g.rights[D.POWER.STAFF]&&current!==-2?order('assign '+i+' -2',g.name+' · AI 负责人','star',aiSummary(),
  [...assignmentPreview(-2,i,true),bad(D.leadActive(t,i)?'算力占用':'开工后占用','2 卡')],0,D.aiBlock(g,i)):''
 const recruit=D.founders(g).length<6?B('pool '+i,'＋ 招募合伙人',rows||ai||current!==-1?'link wide gap':'primary wide'):''
 const retire=current!==-1?order('assign '+i+' -1','卸任'+lead(t),'exit','',retireStats(t,i)):''
 popup(title(i)+'负责人',rows+ai+retire+recruit)
}
function pool(i=-1){
 let s=wallet('合伙人 '+D.founders(g).length+' / 6')
 const groups=new Map()
 const available=D.available(g)
 for(const k of available){
  const group=g.ban[k]?'可回聘':'正在接洽 · '+(3-(g.week-1)%3)+' 周后有人来访'
  const [n,stats,bio]=g.candidates[k],fee=g.partners[k][1]
  const talk=D.interviews.current(g,k)
  const badge=stats[4]>=70?' <span class="starTag">★ '+D.launches.fame(stats[4])+'</span>':''
  const card='<div class="recruit">'+B('profile '+k+' '+i,portrait(k,39)+
   '<span class="grow"><b>'+n+'</b>'+badge+'<small>'+bio+(talk?.step==='declined'?' · 已谢绝':talk?' · 面谈中':'')+'</small></span><span class="quotePrice">签约 '+dollars(fee)+'<small>周薪 '+payRange(k)+'</small></span>','candidate')+ratings(stats)+badgesFor(k)+'</div>'
  groups.set(group,(groups.get(group)||'')+card)
 }
 if(!available.length)s+=hint((3-(g.week-1)%3)+' 周后有新人来访。')
 for(const [name,items] of groups)s+='<div class="tier">'+name+'</div>'+items
 popup(i>=0?'招募 · '+title(i):'邀请合伙人',s+noteLine(term('招募','招募规则')))
}
function moodChanges(copy){
 return g.team.flatMap(k=>{
  const delta=copy.morale[k]?.value-g.morale[k].value
  return delta?[(delta>0?good:bad)(g.candidates[k][0]+' · 满意度',signed(delta))]:[]
 })
}
function projectImpact(copy,i){
 const changes=[],t=project(g,i)
 if(i===4)return [compare('安全团队效能',D.safety(g).efficacy,D.safety(copy).efficacy,'%'),compare('稳定对齐度',D.safety(g).stable,D.safety(copy).stable,'%')]
 if(i<D.labCount||t.lv<D.limit(D.productId(i))){
  const rate=s=>Math.round(100*D.speed(s,i))
  changes.push(compare('研发速度',rate(g),rate(copy),'%'))
  if(i<4)changes.push(compare('成功率',D.odds(g,i),D.odds(copy,i),'%'))
  if(!gate(g,i)&&!t.wait&&Number.isFinite(D.workWeeks(g,i))&&Number.isFinite(D.workWeeks(copy,i)))changes.push(compare(t.run?'剩余时间':'预计工期',displayWeeks(D.workWeeks(g,i)),displayWeeks(D.workWeeks(copy,i)),' 周',true))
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
 const changes=[...moodChanges(copy),...projectImpact(copy,i).filter(r=>r[2]!=='muted')]
 const rate=D.role(copy,i)[0],leadTime=D.tenure(copy,i)
 if(leadTime&&(i<D.labCount||t.lv<D.limit(D.productId(i)))){
  const pct=v=>'+'+Math.round(v*100)+'%'
  changes.push(info('带队加速 · 到任 / 6 周 / 20 周',[leadTime.now,leadTime.base,leadTime.max].map(pct).join(' / ')))
 }
 if(i!==4&&rate<0&&!D.retiredPost(g,i)&&(i<D.labCount||t.lv<D.limit(D.productId(i))))changes.unshift(bad('岗位不匹配','研发 '+signed(Math.round(rate*100))+'%'))
 for(const id of [t.lead,k])if(id>=0&&D.commitments.active(g,id)?.started&&!D.commitments.active(copy,id))changes.push(bad('违反带队承诺',g.candidates[id][0]+' · 满意度 −'+D.commitments.active(g,id).penalty))
 if(full){
  const a=D.economic(g),b=D.economic(copy)
  if((k<0||g.team.includes(k))&&a.expense!==b.expense)changes.push((b.expense<a.expense?good:bad)('公司周支出',change(money(a.expense),money(b.expense))))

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
 let s=personal(k)+partnerWins(k)+goalBadge(k,applying)+credits(k)+(applying?'':promiseRow(k,true))
 if(signed&&(lv(g,D.PRODUCT.TUTOR)>=2||lv(g,D.PRODUCT.MEDICINE)>=5))s+=noteLine('含产品加成')+ratings(D.sharedSkills(g,k))
 if(applying){
  const changes=assignmentPreview(k,i,true)
  if(changes.length)s+='<h3 class="gap">'+title(i)+' · 任命前后</h3>'+effects(changes)
 }
 if(!signed){
  const session=D.interviews.current(g,k)
  const why=D.hireBlock(g,k)||(session?.step==='declined'?'对方谢绝了报价':'')
  s+=B('interview '+k+' '+i,why||(session?'继续面试':'邀请面试')+' ›','primary wide',why)
 }else if(applying){
  const refusal=D.investor(g,k)&&g.morale[k].value<50?'满意度不足 50，暂不愿带队':''
  s+=B('move '+k+' '+i,refusal||(job<0?'负责':'调任')+title(i),'primary wide',refusal)
 }else{
  if(!D.investor(g,k)){
   const link=[D.IDEA.SYMBIOSIS,D.IDEA.HIVE].find(id=>D.tree.has(g,id))
   if(link)s+=row('脑机接口',D.tree.accepts(g,k,link)?label(D.tree.nodes[link].name+' · 已连接','green'):'拒绝接入')
  }
  s+=B('jobs '+k,'安排岗位','primary wide')
  if(job>=0)s+=B('retire '+job,'卸任，留任董事','wide gap')
  s+=D.investor(g,k)?B('repurchase '+k,'回购股份','link wide gap'):B('fire '+k,'解除合作','link red wide gap')
 }
 popup(g.candidates[k][0],s)
}
function jobs(k){
 popup('为'+g.candidates[k][0]+'安排岗位',pair(positionName(k),term('调任','调任规则'))+all(g).map((t,i)=>i===4&&!D.tree.progress(g).alignment||i>=D.labCount&&!D.discovered(g,D.productId(i))?'':
  order('profile '+k+' '+i,title(i),projectIcon(i,32),t.lead===-1?'当前空缺':'现任 · '+lead(t),assignmentPreview(k,i),0,t.lead===k?'已任职':'')
 ).join(''))
}
function dismissal(k){
 const loss=D.launches.departure(g,k)
 return [good('空出席位','+1'),good('节省周薪',money(g.partners[k][2],true)+' / 周'),loss.support&&bad('公众支持','−'+loss.support),...loss.products.map(id=>bad(products[id][0]+'获客','−25% · 8 周')),info('可回聘','13 周后')]
}
