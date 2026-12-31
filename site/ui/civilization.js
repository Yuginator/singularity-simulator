// The headquarters shortcut and the event queue both open the same live race.
function civilShortcut(){
 if(g.end)return ''
 const route=g.civil?.final
 if(route?.route==='defense'){
  const t=g.week-route.start
  return B('civil','<span>防务交接 · 余 '+Math.max(0,12-t)+' 周'+bar(Math.min(100,t*100/12),'green')+'</span>','skyLink civPin')
 }
 return economyShortcut()+(!route&&g.lines[D.PRODUCT.DEFENSE].lv?B('defense','<span>国家防务 '+(g.civil?.defense||0)+'%'+bar(g.civil?.defense||0,'blue')+'</span>','skyLink civPin'):'')
}
function economyShortcut(){
 const c=g.civil,f=c?.final
 if(g.end)return ''
 if(!f&&!c?.bid&&g.lines[D.PRODUCT.CODE].lv<3&&!g.lines[D.PRODUCT.ECONOMY].lv&&!(c&&Math.max(...c.progress)>=80))return ''
 const rival=c?Math.max(...c.progress.slice(1)):0
 const trailing=rival>=80&&rival>c.progress[0]
 const pct=f?Math.floor((g.week-f.start)*100/D.civilization.span):trailing?rival:c?.progress[0]||0
 const caption=f?'终局 · 余 '+(D.civilization.span+f.start-g.week)+' 周':c?.bid?'对手倒计时 '+(c.bid.due-g.week)+' 周':(trailing?'对手进度 ':'全自动经济 ')+pct+'%'
 return B('civil','<span>'+caption+bar(pct,!f&&trailing?'blue':'green')+'</span>','skyLink civPin')
}
function civilRace(){
 const C=D.civilization,s=C.status(g),bid=g.civil?.bid
 const rival=C.leaders(g).find(x=>!bid||x.i===bid.i)
 const stalled=s.progress>=s.limit&&!s.ready&&s.delta===0&&s.reach>0
 const signed=n=>(n>0?'+':n<0?'−':'')+Math.abs(n)+'% / 周'
 const state=s.ready?'可发起终局':stalled?'已达上限':s.delta?signed(s.delta):'暂停增长'
 const tone=s.reach<0?'down':s.ready||s.delta>0?'up':'hold'
 const track=(who,title,detail,color)=>'<div class="raceLine '+color+'">'+
  pair('<b>'+title+'</b><strong>'+who.progress+'%</strong>','<span>'+detail+'</span>')+
  bar(who.progress,who.i?'blue':'green')+'</div>'
 const bullet=(mark,text,value,tone)=>'<li class="'+tone+'"><i aria-hidden="true">'+mark+'</i><span>'+text+'</span><b>'+value+'</b></li>'
 const enough=s.reach>0
 const tip='工商业份额 '+round(s.share)+'% × 行业普及率 '+round(s.use)+'%。覆盖率达到 1%、6%、15% 时，进度每周分别增加 1%、2%、3%。低于 1% 时，每周倒退 1%。'
 const coverage='<span role="button" tabindex="0" class="term" data-term="工商业覆盖率" data-tip="'+tip+'">工商业覆盖率</span> '+(enough?'≥':'&lt;')+' 1%'
 const pct=!enough&&round(s.coverage)===1?'&lt;1%':round(s.coverage)+'%'
 const reach=bullet(enough?'✓':'!',coverage,pct,enough?'up':'down')
 const built=s.limit===20?'已推出 AI 员工':s.limit===40?(s.factory?'已建成无人工厂':'已推出 AI 自主经营企业'):
  s.limit===65?'无人工厂、AI 自主经营企业':s.limit===85?'已完成全自动经济':'全自动经济已完成，模型达到奇点'
 const gates=(s.limit?bullet('✓',built,s.limit===100?'已就绪':'上限 '+s.limit+'%','up'):'')+
  (s.need?bullet('◆',s.need,'上限 → '+s.nextLimit+'%','hold'):'')
 const mods=enough&&s.limit&&!s.ready&&!stalled&&(s.pressure||s.limited)?
  bullet('+','工商业推广',signed(s.reach),'up')+
  (s.pressure?bullet('−','公司监管压力 ≥ 70%',signed(-1),'down'):'')+
  (s.limited?bullet('−','自动化复核法',signed(-1),'down'):''):''
 const warning=bid?'<div class="civWarning"><b>'+C.name(g,bid.i)+'将在 '+(bid.due-g.week)+' 周后启动终局</b><br>你可以抢先发起，或届时挑战对方。</div>':''
 return '<section class="racePanel"><canvas data-assembly width="288" height="64" role="img" aria-label="暮色中的无人装配线"></canvas>'+
  warning+'<div class="raceBars">'+track(s,'我方进度',state,tone)+
  (rival?track(rival,C.name(g,rival.i),bid?'已提交申请':rival.delta?signed(rival.delta):'暂停增长','foe'):'')+'</div>'+
  '<h3>推进条件</h3><ul>'+reach+gates+'</ul>'+
  (mods?'<h3>影响进度的因素</h3><ul>'+mods+'</ul>':'')+'</section>'
}
function civilAction(s){
 const P=D.PRODUCT
 if(s.ready)return B('civilConfirm','发起终局 ›','primary wide gap',D.civilization.blocked(g))
 if(s.limit&&s.reach<0&&access().industry)return B('sector '+D.MARKET.INDUSTRY,'查看工商业市场 ›','primary wide gap')
 if(s.limit===85)return B('page 1','前往研究院 ›','primary wide gap')
 if(s.limit===100)return B('close','继续经营','primary wide gap')
 const id=s.limit===65?P.ECONOMY:s.limit===40?(s.factory?P.GOVERNMENT:P.FACTORY):s.limit===0?P.CODE:null
 if(id!=null&&D.discovered(g,id)){
  const t=g.lines[id]
  return B('destination '+id,(t.run?'查看研发进度':id===P.ECONOMY?'前往研发「全自动经济」':'查看'+products[id][0])+' ›','primary wide gap')
 }
 return B('page 2','前往产品工坊 ›','primary wide gap')
}
function civilClock(){
 const C=D.civilization,f=g.civil.final,t=g.week-f.start
 return pair('<b>'+(f.firm?'挑战者 · 对手是 '+C.name(g,f.firm):'发起者 · '+g.name)+'</b>','<strong>'+(t>=C.span?'最终裁决':'余 '+(C.span-t)+' 周')+'</strong>')+
  '<div class="civClock">'+['供给危机','独立问询','争取选票','最终裁决'].map((s,i)=>'<span class="'+(t>=[0,C.testimony.day,C.timeline[1],C.span][i]?'past':'')+'">'+s+'<small>第 '+[1,C.testimony.day+1,C.timeline[1]+1,C.span][i]+' 周</small></span>').join('')+'</div>'
}
const finalePicture=key=>'<canvas width="288" height="64" class="finaleArt" data-finale="'+key+'" aria-hidden="true"></canvas>'
const fairMarketWarning='<p class="civWarning">《市场公平法》限制独家合约。覆盖越广，反对票越多。</p>'
function civilVote(){
 const C=D.civilization,f=g.civil.final,v=C.forecast(g)
 const lead=f.vote?v.passed?'通过':'否决':v.passed?'预计通过':'预计否决'
 const gap=v.yes-51
 return '<section class="civTrack">'+pair('<b>全国供给授权案</b>','<strong class="'+(v.passed?'':'red')+'">'+lead+'</strong>')+
  '<p>'+C.proposal(g)+'</p>'+
  (v.monopoly?fairMarketWarning:'')+
  (v.invalid?v.invalid:pair('<b>'+(f.vote?'赞成':'预计赞成')+' '+v.yes+' / 100 席</b>','<small>51 席通过'+(gap<0?' · '+(f.vote?'差 ':'还差 ')+(-gap)+' 票':'')+'</small>')+
  '<div class="civVote">'+bar(v.yes,v.passed?'green':'blue')+'</div>'+
  '<details><summary>各派赞成票</summary>'+v.rows.map(r=>row(factionMark(r.id,20)+r.name,r.yes+' / '+r.total+' 席')).join('')+'</details>')+'</section>'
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
 return popup('全自动经济 · 终局',civilClock()+civilVote()+civilRecord()+
  (!f.testimony?noteLine('第 '+(f.start+C.testimony.day)+' 周 · '+g.name+'独立接受问询'):'')+
  noteLine('第 '+(f.start+C.timeline[n])+' 周 · '+['处理供给危机','出席国会听证会','公布表决结果，做最后决定'][n])+
  B('close','继续经营','primary wide gap'))
}
function civilConfirm(){
 popup('确认发起终局',finalePicture('supply')+hint('把全国的供应交给 '+g.name+'？')+
  '<p>第 1 周决定供给，第 3 周旁听 AI 独立作证，第 '+(D.civilization.timeline[1]+1)+' 周出席听证会，第 '+D.civilization.span+' 周议会表决。即使提案被否决，你仍能动用手里的资源。</p>'+
  (D.law(g,D.LAW.FAIRNESS)?fairMarketWarning:'')+
  '<p class="civWarning">启动后无法改走其他路线。第三幕结束，本局结算。</p>'+
  B('startCivil','确认启动 · '+D.civilization.span+' 周','primary wide gap',D.civilization.blocked(g))+B('back','再等等','btn wide gap'))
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
 const artKey=last?(f.vote.passed?'empire':o.options.some(x=>x.id==='legion')?'crisis':'nationalized'):q.act?'hearing':'supply'
 const groups=D.factions.overview(g)
 const options=o.options.map((x,k)=>civilChoice(x,k,groups)).join('')
 return popup(['第一幕','第二幕','第三幕'][q.act]+' · '+o.title,
  '<div class="finale">'+civilClock()+finalePicture(artKey)+
  (!q.act&&f.firm?'<p class="civWarning">对手已发起终局。'+C.span+' 周后议会表决，你要阻止它拿到 51 票。</p>':'')+
  '<p class="civStory">'+o.story+'</p>'+
  (q.act?civilVote()+transcript():row('失业率',round(g.unemployment)+'%')+(D.law(g,D.LAW.FAIRNESS)?fairMarketWarning:''))+
  '<p class="civQuote"><b>'+g.name+'</b>　“'+o.quote+'”</p>'+
  (q.act?'':noteLine('第 3 周，'+g.name+'将独立作证。你无法替它回答。'))+
  pair('<b>'+(last?'最后决定 · 选择后结算':'你的决定')+'</b>','<span>现金 '+money(g.cash)+'</span>','civHeading')+
  '<div class="civChoices">'+options+'</div></div>',true)
}
