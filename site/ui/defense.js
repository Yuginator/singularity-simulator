// Read the same evidence and gates used by the simulation. Hide future outcomes.
function defenseClock(){
 const d=D.civilization.defense,f=g.civil.final,t=g.week-f.start
 return '<div class="civClock">'+['质询','独立问询','来电','指令','交接'].map((s,i)=>{
  const week=[0,D.civilization.testimony.day,...d.timeline.slice(1),d.span][i]
  return '<span class="'+(t>=week?'past':'')+'">'+s+'<small>第 '+(i===4?week:week+1)+' 周</small></span>'
 }).join('')+'</div>'
}
function defensePanel(){
 const d=D.civilization.defense,f=g.civil?.final
 if(f){
  if(!d.active(g)||g.end)return civilPanel()
  if(['civil','testimony'].includes(g.queue[0]?.kind)&&inspecting)return respond('resume')
  const n=f.choices.length
  return popup('国家防务 · 余 '+(d.span+f.start-g.week)+' 周',defenseClock()+finalePicture(n>=2?'crisis':'hearing')+
   civilRecord()+(f.choices[0]?.id==='refuse'?noteLine('政府市场回款减半，服务成本不变。'):'')+
   hint('第 '+(f.start+(d.timeline[n]??d.span))+' 周 · '+(d.acts[n]||'交接生效'))+
   B('close','继续','primary wide gap'))
 }
 const s=d.status(g),deal=D.factions.contract(g)
 const policy=['mandate','legion','sovereignty'].map((key,i)=>{
  const q=D.tree.issues.find(q=>q.key===key)
  if(!D.tree.evidence(g,q)&&s.ideas[i]==null)return ''
  const choice=D.tree.nodes[s.ideas[i]]
  return B('debate '+q.choices[0],pair(q.title,(choice?.name||'待讨论')+' ›'),'btn wide gap')
 }).join('')
 const name=s.mode==='patrol'?'基地巡防':'应急救援'
 const order=s.mode?row('联邦防务合同','✓ '+name+'已履约'):s.delivering?dealSummary(deal):
  s.ideas[0]!=null?B('defenseBid','查看联邦防务合同 ›','primary wide gap',D.factions.bidBlock(g)):''
 const rate=raceState(s)
 const link=!g.lines[D.PRODUCT.LEGION].lv&&D.discovered(g,D.PRODUCT.LEGION)?B('destination '+D.PRODUCT.LEGION,'查看机械军团 ›','link wide gap'):''
 popup('国家防务',finalePicture('hearing')+
  '<section class="civTrack racePanel">'+pair('<b>全国防务计划　'+s.progress+'%</b>','<b class="'+(s.delta<0?'red':s.delta||s.ready?'green':'gold')+'">'+rate+'</b>')+bar(s.progress)+
  (s.limit?raceFactors(s,true):'')+
  (s.need?noteLine('上限 '+s.limit+'% · '+s.need):'')+'</section>'+
  order+policy+link+(s.ready?B('defenseConfirm','发起全国自主防御计划 ›','primary wide gap',d.blocked(g)):
   s.limit&&access().industry?B('sector '+D.MARKET.GOVERNMENT,'查看政府市场 ›','link wide gap'):''))
}
function defenseConfirm(){
 const d=D.civilization.defense,s=d.status(g),a=d.supply(g)
 popup('确认发起终局',finalePicture('crisis')+hint('政府要求接管最高指挥密钥。你有 12 周决定交给谁。')+
  noteLine(s.ideas.map(i=>D.tree.nodes[i]?.name).join(' · '))+
  noteLine('第 1 周表态，第 3 周旁听 AI 独立作证，第 5 周争取支持，第 9 周签署最终命令。')+
  row('独立运行 · 企业自治',s.ideas[2]===D.IDEA.AUTONOMOUS?'已采用':'未采用')+
  row('自动化晶圆厂',a.fab?'已投产':'未投产')+
  row('自有可用算力 / 需求',a.self+' / '+a.demand+' 卡')+
  '<p class="civWarning">启动后锁定防务方针、现有技术和供应能力。无法改走其他终局。</p>'+
  B('startDefense','确认启动 · 12 周','primary wide gap',D.civilization.defense.blocked(g))+B('back','再等等','btn wide gap'))
}
function defenseEvent(q){
 const d=D.civilization.defense,o=d.scene(g),a=g.civil.final.assets
 const groups=D.factions.overview(g)
 const choices=o.options.map((x,k)=>{
  const shifts=Object.entries(x.changes||{}).map(([id,n])=>{
   const p=groups.find(r=>r.id===id)
   const next=D.factions.relation(p.records,n),delta=next.score-p.score
   return '<span class="fcImpact">'+factionMark(id,20)+p.name+' <b class="'+factionTone(delta)+'">'+factionSigned(delta)+(next.stance!==p.stance?' 转为'+next.stance:'')+'</b></span>'
  }).join('')
  const delta=x.support?'　公众支持 '+factionSigned(x.support):''
  return B('answer '+k,pair('<b>'+x.title+'</b>',x.cost?money(-x.cost):'›')+
    '<small>'+x.detail+delta+'</small>'+shifts+(x.why?'<small class="red">'+x.why+'</small>':''),'btn wide civOption',x.why)
 }).join('')
 popup(['第一幕','第二幕','第三幕'][q.act]+' · '+o.title,
  '<div class="finale">'+defenseClock()+finalePicture(['hearing','nationalized','crisis'][q.act])+
  previousDeal(g.civil.final)+'<p class="civStory">'+o.story+'</p><p class="civQuote"><b>'+g.name+'</b>　“'+o.quote+'”</p>'+
  (q.act?'':noteLine('第 3 周，'+g.name+'将独立作证。你无法替它回答。'))+pair('<b>'+(a.mode==='patrol'?'基地巡防':'应急救援')+' · 已履约</b>','现金 '+money(g.cash),'civHeading')+
  '<div class="civChoices">'+choices+'</div>'+transcript()+'</div>',true)
}
