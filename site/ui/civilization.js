// The headquarters shortcut and the event queue both open the same live race.
function civilShortcut(){
 if(g.end)return ''
 const route=g.civil?.final
 if(route?.route==='defense'){
  const t=g.week-route.start
  return B('civil','<span>防务交接 · 余 '+Math.max(0,12-t)+' 周'+bar(Math.min(100,t*100/12),'green')+'</span>','skyLink civPin')
 }
 const defense=!route&&g.lines[D.PRODUCT.DEFENSE].lv?D.civilization.defense.status(g):null
 return economyShortcut()+(defense?racePin('defense','国家防务',defense,'blue'):'')
}
function economyShortcut(){
 const c=g.civil,f=c?.final
 if(g.end)return ''
 if(!f&&!c?.bid&&g.lines[D.PRODUCT.CODE].lv<3&&!g.lines[D.PRODUCT.ECONOMY].lv&&!(c&&Math.max(...c.progress)>=80))return ''
 const rival=c?Math.max(...c.progress.slice(1)):0
 const trailing=rival>=80&&rival>c.progress[0]
 const pct=f?Math.floor((g.week-f.start)*100/D.civilization.span):c?.bid?c.progress[c.bid.i]:rival
 if(!f&&!c?.bid&&!trailing)return racePin('civil','全自动经济',D.civilization.status(g),'green')
 const caption=f?'终局 · 余 '+(D.civilization.span+f.start-g.week)+' 周':c?.bid?'对手倒计时 '+(c.bid.due-g.week)+' 周':'对手进度 '+pct+'%'
 if(f)return B('civil','<span>'+caption+bar(pct,'green')+'</span>','skyLink civPin')
 const own=D.civilization.status(g)
 return B('civil','<span>'+caption+bar(pct,'blue')+'<small>我方 '+own.progress+'% · '+raceState(own)+' ›</small></span>','skyLink civPin racePin')
}
const weeklyRate=n=>(n>0?'+':n<0?'−':'')+Math.abs(n)+'% / 周'
function raceState(s){
 if(s.ready)return '可发起终局'
 if(s.delta)return weeklyRate(s.delta)
 return !s.limit?'尚未启动':s.progress>=s.limit&&s.need?'已达上限':'暂停增长'
}
function racePin(action,title,s,color){
 const tone=s.ready||s.delta>0?'green':s.delta<0?'red':'gold'
 return B(action,'<span>'+title+' '+s.progress+'%'+bar(s.progress,color)+
  '<small class="'+tone+'">'+raceState(s)+' ›</small></span>','skyLink civPin racePin')
}
// Raw rates describe the sources. The weekly projection also respects the cap.
function raceFactors(s,defense=false){
 const next=s.tiers.find(([min])=>s.coverage<min)
 const coverage=next&&round(s.coverage)>=next[0]?'&lt;'+next[0]:round(s.coverage)
 const name=defense?'军用机器人覆盖率':'工商业覆盖率'
 const tip=defense?'军用机器人实际服务的人群占比。':'工商业份额 '+round(s.share)+'% × 行业普及率 '+round(s.use)+'%。低于 1% 时进度每周倒退 1%。'
 const factor=(label,n)=>'<li class="'+(n>0?'up':'down')+'"><i>'+(n>0?'↑':'↓')+'</i><span>'+label+'</span><b>'+weeklyRate(n)+'</b></li>'
 const label='<span tabindex="0" role="button" class="term" data-term="'+name+'" data-tip="'+tip+'">'+name+'</span> '+coverage+'%'
 const sources=factor(label,s.reach)+(s.contractRate?factor('联邦防务合同履约中',s.contractRate):'')+
  (s.pressure&&s.reach>0?factor('公司监管压力 ≥70%',-1):'')+
  (s.limited&&s.reach>0?factor('自动化复核法',-1):'')
 const capped=s.progress>=s.limit&&s.need
 const target=next&&!defense&&s.use?Math.ceil(next[0]*1000/s.use)/10:0
 const how=defense?'扩大军用机器人的使用范围，保证服务算力。':
  target>100?'即使独占市场也不够，还需扩大行业普及率。':
  target?'按当前普及率，工商业份额需 ≥'+target+'%（现有 '+round(s.share)+'%）。':''
 const advice=next?'覆盖率 ≥'+next[0]+'% 后，基础进度每周 +'+next[1]+'%。'+how:
  '覆盖率已达最高档，保持 ≥'+s.tiers.at(-1)[0]+'%。'
 const time=s.rate>0&&s.progress<s.limit?'按当前速度，约 '+Math.ceil((s.limit-s.progress)/s.rate)+' 周达到 '+s.limit+'%。':''
 const note=s.ready?'已满足启动条件，发起后无法改走其他路线。':
  capped&&s.rate>=0?'已到当前上限，继续扩大覆盖率也无法推进。':advice+time
 const market=!defense&&next&&!s.ready&&!capped&&s.reach>0&&s.limit<100&&access().industry&&!g.queue.length?
  B('sector '+D.MARKET.INDUSTRY,'查看工商业市场 ›','link'):''
 return '<h3>每周进度来源</h3><ul>'+sources+'</ul><div class="raceAdvice">'+note+'</div>'+market
}
function civilRace(){
 const C=D.civilization,s=C.status(g),bid=g.civil?.bid
 const rival=C.leaders(g).find(x=>!bid||x.i===bid.i)
 const state=raceState(s)
 const tone=s.delta<0?'down':s.ready||s.delta>0?'up':'hold'
 const track=(who,title,detail,color)=>'<div class="raceLine '+color+'">'+
  pair('<b>'+title+'</b><strong>'+who.progress+'%</strong>','<span>'+detail+'</span>')+
  bar(who.progress,who.i?'blue':'green')+'</div>'
 const bullet=(mark,text,value,tone)=>'<li class="'+tone+'"><i aria-hidden="true">'+mark+'</i><span>'+text+'</span><b>'+value+'</b></li>'
 const built=s.limit===20?'已推出 AI 员工':s.limit===40?(s.factory?'已建成无人工厂':'已推出 AI 自主经营企业'):
  s.limit===65?'无人工厂、AI 自主经营企业':s.limit===85?'已完成全自动经济':'全自动经济已完成，模型达到奇点'
 const gates=(s.limit?bullet('✓',built,s.limit===100?'已就绪':'上限 '+s.limit+'%','up'):'')+
  (s.need?bullet('◆',s.need,'上限 → '+s.nextLimit+'%','hold'):'')
 const warning=bid?'<div class="civWarning"><b>'+C.name(g,bid.i)+'将在 '+(bid.due-g.week)+' 周后启动终局</b><br>你可以抢先发起，或届时挑战对方。</div>':''
 return '<section class="racePanel"><canvas data-assembly width="288" height="64" role="img" aria-label="暮色中的无人装配线"></canvas>'+
  warning+'<div class="raceBars">'+track(s,'我方进度',state,tone)+
  (rival?track(rival,C.name(g,rival.i),bid?'已公告':rival.delta?weeklyRate(rival.delta):'暂停增长','foe'):'')+'</div>'+
  (s.limit?raceFactors(s):'')+
  '<h3>进度上限</h3><ul>'+gates+'</ul></section>'
}
function civilAction(s){
 const P=D.PRODUCT
 if(s.ready)return B('civilConfirm','发起终局 ›','primary wide gap',D.civilization.blocked(g))
 if(s.limit&&s.reach<0&&access().industry)return B('sector '+D.MARKET.INDUSTRY,'查看工商业市场 ›','primary wide gap')
 if(s.limit===85)return B('page 1 1','前往研究院 ›','primary wide gap')
 if(s.limit===100)return access().industry&&s.coverage<s.tiers.at(-1)[0]?B('sector '+D.MARKET.INDUSTRY,'查看工商业市场 ›','primary wide gap'):B('close','继续经营','primary wide gap')
 const id=s.limit===65?P.ECONOMY:s.limit===40?(s.factory?P.GOVERNMENT:P.FACTORY):s.limit===0?P.CODE:null
 if(id!=null&&D.discovered(g,id)){
  const t=g.lines[id]
  return B('destination '+id,(t.run?'查看研发进度':id===P.ECONOMY?'前往研发「全自动经济」':'查看'+products[id][0])+' ›','primary wide gap')
 }
 return B('page 2','前往产品工坊 ›','primary wide gap')
}
function civilClock(){
 const C=D.civilization,f=g.civil.final,t=g.week-f.start
 return pair('<b>'+(f.firm?'挑战者 · 对手是 '+C.name(g,f.firm):'发起者 · '+g.company.name)+'</b>','<strong>'+(t>=C.span?'最后决定':'余 '+(C.span-t)+' 周')+'</strong>')+
  '<div class="civClock">'+['供给危机','独立问询','最后通牒','最后决定'].map((s,i)=>'<span class="'+(t>=[0,C.testimony.day,C.timeline[1],C.span][i]?'past':'')+'">'+s+'<small>第 '+[1,C.testimony.day+1,C.timeline[1]+1,C.span][i]+' 周</small></span>').join('')+'</div>'
}
const finalePicture=key=>'<canvas width="288" height="64" class="finaleArt" data-finale="'+key+'" aria-hidden="true"></canvas>'
function crisisBrief(){
 const C=D.civilization,f=g.civil?.final,a=f?.crisis||C.crisis.inspect(g)
 const first=f?.choices[0]?.id
 const actors=D.factions.overview(g).filter(r=>Math.abs(a.scores[r.id])>=C.crisis.gates.ally)
 const ally=r=>a.scores[r.id]>0
 const role=r=>!ally(r)?r.id==='security'?'要求全面替换供应商':'拒绝合作':({
  business:a.monopoly?'独家合同受限':'愿意续签长约',labour:['fund','open'].includes(first)?'愿接手工厂':'要求保障基本供应',
  security:'愿争取应急云配额',research:'支持地方调度',safety:'支持人工停机',civic:'要求居民监督'
 })[r.id]
 const limits=[D.gov.binding(g,'staff'),a.monopoly?'市场公平法限制独家经营':''].filter(Boolean)
 const brief=f?.firm?'接手全国订单需要独立算力和成熟的自动化产业。':
  (a.cloud?'在租 '+a.cloud+' 卡。':'')+
  (a.fab?'晶圆厂可补充备件。':'未自产备件，需求含 15% 备用卡。')+(a.autonomous?'星核已获人事、产品和财务授权。':'')
 return '<section class="civTrack supplyBrief">'+
  pair('<span>工商业覆盖 '+round(a.reach)+'%</span>','<span>自有算力 / 保供需求　'+a.self+' / '+(f?.firm?a.demand:a.required)+' 卡</span>')+
  '<small>'+brief+'</small>'+
  (!f?.firm&&limits.length?'<small>'+limits.join('。')+'</small>':'')+
  (actors.length&&!f?.firm?'<details><summary>派系动向</summary>'+actors.map(r=>row(factionMark(r.id,18)+r.name,role(r))).join('')+'</details>':'')+'</section>'
}
function civilRecord(){
 return '<div class="civHistory">'+g.civil.final.choices.map((o,i)=>pair('第 '+(D.civilization.defense.active(g)?D.civilization.defense.timeline[i]+1:Math.min(D.civilization.span,D.civilization.timeline[i]+1))+' 周 · '+o.title,o.cost?money(-o.cost):'')).join('')+'</div>'+transcript()
}
function civilPanel(){
 const C=D.civilization,f=g.civil?.final,s=C.status(g)
 if(f?.result)return civilEnding()
 if(g.end&&f)return pending()
 if(f&&inspecting&&['civil','testimony'].includes(g.queue[0]?.kind))return respond('resume')
 if(C.defense.active(g))return defensePanel()
 if(!f)return popup('全自动经济',civilRace()+civilAction(s))
 const n=f.choices.length
 return popup('全自动经济 · 终局',civilClock()+crisisBrief()+civilRecord()+
  (!f.testimony?noteLine('第 '+(f.start+C.testimony.day)+' 周 · '+g.name+'独立接受问询'):'')+
  noteLine('第 '+(f.start+C.timeline[n])+' 周 · '+['处理供给危机','回应政府的最后通牒','决定全国供应权的归属'][n])+
  B('close','继续经营','primary wide gap'))
}
function civilConfirm(){
 popup('确认发起终局',finalePicture('supply')+hint('把全国的供应交给 '+g.name+'？')+
  '<p>你先决定如何供货。第 3 周，AI 将独立作证。六周后，政府会要求你交出调度权。拒绝交权可能导致断云。</p>'+
  crisisBrief()+'<p>启动时的产业覆盖、持股和星核授权会影响最后的谈判。</p>'+
  '<p class="civWarning">启动后无法改走其他路线。第三幕结束，本局结算。</p>'+
  B('startCivil','确认启动 · '+D.civilization.span+' 周','primary wide gap',D.civilization.blocked(g))+B('back','再等等','btn wide gap'))
}
function previousDeal(f){
 const deal=f.choices[1]
 const a=f.crisis
 if(a?.deal==='refuse'){
  const facts=['自有 '+a.self+' 卡',a.exempt?'国家安全集团保住 '+a.exempt+' 张云卡':'',a.fab?'晶圆厂供应备件':'含 15% 备件储备'].filter(Boolean)
  const cause=a.scene==='offline'?'保供缺口 '+(a.required-a.available)+' 卡':
   a.scene==='bypass'?'其他供应商已接单':a.scene==='terms'?g.name+'可独立经营':
   a.scene==='consumer'?'失业率 '+round(g.unemployment)+'%':
   !a.reliant?
    (a.union?'工会维持生产':'商业联盟保留订单'):'全国配送照常'
  return '<details class="civDeal supplyReport"><summary>拒绝交权 · 保供 '+a.available+' / '+a.required+' 卡</summary>'+
   '<small>'+facts.join(' · ')+'<br>工商业覆盖 '+round(a.reach)+'% · '+cause+'</small></details>'
 }
 return deal?'<div class="civDeal">'+(deal.group||deal.sponsor?factionMark(deal.group||deal.sponsor,20):'')+'第二幕 · '+deal.title+'</div>':''
}
function civilChoice(x,k,groups){
 const group=groups.find(r=>r.id===(x.group||x.sponsor))
 const who=x.witness
 let tag=x.cost?money(-x.cost):'›',face='',change=''
 if(group){
  face=art(group.icon,36)
  change=relationShift(group,x.changes[group.id])
 }else if(who!=null){
  face=portrait(who,40)
  const score=g.morale[who].value
  change='<span class="fcShift">满意度 '+score+' → <b class="red">'+(score-x.moraleCost)+'</b></span>'
 }else if(x.id==='legion')tag='自主防御'
 const line=change?'<span class="civActor" style="--tint:'+(group?.color||'#e0b8ff')+'">'+face+
  '<span><b>'+x.title+'</b>'+change+'</span></span>':pair('<b>'+x.title+'</b>',tag)
 return B('answer '+k,line+'<small>'+x.detail+'</small>'+
  (x.why?'<small class="red">'+x.why+'</small>':''),'btn wide civOption',x.why)
}
function civilEvent(q){
 const C=D.civilization
 if(q.notice==='defense')return popup('国家防务计划已就绪',finalePicture('hearing')+hint('你可以从总部的「国家防务」发起 12 周指挥权交接。')+B('answer 0','知道了','primary wide gap'),true)
 if(C.defense.active(g))return defenseEvent(q)
 if(q.notice)return popup(q.notice==='bid'?'对手宣布接管计划':q.notice===100?'可以发起终局了':'全自动经济即将就绪',
  civilRace()+B('answer 0','知道了','primary wide gap'),true)
 const f=g.civil.final,o=C.scene(g),last=q.act===2
 const artKey=o.art||(q.act?'hearing':'supply')
 const groups=D.factions.overview(g)
 const options=o.options.map((x,k)=>civilChoice(x,k,groups)).join('')
 return popup(['第一幕','第二幕','第三幕'][q.act]+' · '+o.title,
  '<div class="finale">'+(q.act?pair('<b>'+(f.firm?'挑战者 · 对手是 '+C.name(g,f.firm):'发起者 · '+g.company.name)+'</b>',last?'第 12 周':'距交接 6 周'):civilClock())+finalePicture(artKey)+
  (!q.act&&f.firm?'<p class="civWarning">对手已发起终局。你还有 '+C.span+' 周保住自己的供应网络。</p>':'')+
  previousDeal(f)+'<p class="civStory">'+o.story+'</p>'+
  (o.clauses?'<section class="supplyTerms"><b>基本服务协议　·　待发布</b><ol>'+o.clauses.map(t=>'<li>'+t+'</li>').join('')+'</ol></section>':'')+
  (q.act===1?crisisBrief():last?'':row('失业率',round(g.unemployment)+'%'))+
  (q.act===1?'':'<p class="civQuote"><b>'+(o.speaker||g.name)+'</b>　“'+o.quote+'”</p>')+
  (q.act?'':noteLine('第 3 周，'+g.name+'将独立作证。你无法替它回答。'))+
  pair('<b>'+(last?'最后决定 · 选择后结算':'你的决定')+'</b>',o.options.some(x=>x.cost)?'<span>现金 '+money(g.cash)+'</span>':'','civHeading')+
  '<div class="civChoices">'+options+'</div>'+transcript()+'</div>',true)
}
