// The headquarters shortcut and the event queue both open the same live race.
function civilShortcut(){
 const c=g.civil,f=c?.final
 if(g.end)return ''
 if(!f&&!c?.bid&&g.lines[D.PRODUCT.CODE].lv<3&&!g.lines[D.PRODUCT.ECONOMY].lv&&!(c&&Math.max(...c.progress)>=80))return ''
 const rival=c?Math.max(...c.progress.slice(1)):0
 const trailing=rival>=80&&rival>c.progress[0]
 const pct=f?Math.floor((g.week-f.start)*100/24):trailing?rival:c?.progress[0]||0
 const caption=f?'终局 · 余 '+(24+f.start-g.week)+' 周':c?.bid?'对手倒计时 '+(c.bid.due-g.week)+' 周':(trailing?'对手进度 ':'全自动经济 ')+pct+'%'
 return B('civil','<span>'+caption+bar(pct,!f&&trailing?'blue':'green')+'</span>','skyLink civPin')
}
function civilRace(){
 const C=D.civilization,s=C.status(g),bid=g.civil?.bid
 const rival=C.leaders(g).find(x=>bid?x.i===bid.i:true)
 const change=s.delta?(s.delta>0?'+':'')+s.delta+'% / 周':s.ready?'可发起':'暂停增长'
 const track=(title,who,side)=>'<div class="civTrack">'+pair('<b>'+title+'</b>','<strong>'+who.progress+'%</strong>')+
  bar(who.progress,who.i?'blue':'green')+pair('<small>工商业覆盖 '+round(who.coverage)+'%</small>','<small>'+side+'</small>')+'</div>'
 return (bid?'<p class="civWarning">'+C.name(g,bid.i)+'将在 '+(bid.due-g.week)+' 周后发起接管。抢先启动，或届时作为挑战者应对。</p>':'')+
  track('我方 · 文明进度',s,change)+
  (rival?track(C.name(g,rival.i),rival,bid?'已提交申请':'主要对手'):'')+
  (s.ready?'':(s.limit<100?row('当前上限',s.limit+'%'):'')+'<p class="civNote">'+
   [...new Set([s.need,s.reason])].filter(Boolean).join(' · ')+'</p>')
}
function civilClock(){
 const C=D.civilization,f=g.civil.final,t=g.week-f.start
 return pair('<b>'+(f.firm?'挑战者 · 对手是 '+C.name(g,f.firm):'发起者 · '+g.name)+'</b>','<strong>余 '+(C.span-t)+' 周</strong>')+
  '<div class="civClock">'+['供货','分配','经营权','表决'].map((s,i)=>'<span class="'+(t>=8*i?'past':'')+'">'+s+'<small>第 '+(8*i)+' 周</small></span>').join('')+'</div>'
}
function civilVote(){
 const C=D.civilization,f=g.civil.final,v=C.forecast(g)
 const seats=(who,n)=>'<div class="civVote">'+pair(who,'<strong>'+n+' 席</strong>')+bar(n,n>=51?'green':'blue')+'</div>'
 const signed=n=>(n>0?'+':'')+n
 const counter=f.firm&&(f.choices[2]===2||f.choices.length===2&&v.counter>0)
 return '<div class="civTrack">'+pair('<b>预计支持 · 51 席通过</b>',v.shared?'全民供应':'按合同配送')+
  seats(f.firm?'对方提案':'我方提案',v.yes)+(counter?seats('替代方案',v.counter):'')+
  '<small>'+(v.closed?'发起方已停运':v.coverage<1?'工商业覆盖不足 1%，无法接管':'覆盖 '+signed(v.access)+'　民生与法律 '+signed(v.policy)+'　立场与关系 '+signed(v.influence))+'</small></div>'+
  (counter?noteLine('两案分别表决。替代方案需过半且领先，同票保留原案。'):'')
}
function civilPanel(){
 const C=D.civilization,f=g.civil?.final,s=C.status(g)
 if(f?.result)return civilEnding()
 if(f){
  const n=f.choices.length
  return popup('全自动经济 · 终局',civilClock()+
   (n>=2||f.firm?civilVote():'')+row('失业率',round(g.unemployment)+'%')+row('公众支持',round(g.support)+'%')+
   (f.firm&&n<3?row('我方文明进度',s.progress+'%')+noteLine('替代方案需要奇点、全自动经济、文明进度 ≥80% 和工商业覆盖 ≥1%。'):'')+
   noteLine('第 '+(f.start+n*8)+' 周 · '+['确定供货方案','决定分配方式','提交最终方案','议会表决，本局结束'][n])+
   B('close','继续经营','primary wide gap'))
 }
 return popup('全自动经济',civilRace()+
  noteLine('工商业覆盖 = 份额 × 行业普及率。覆盖低于 1% 时进度倒退。进度满 100% 后可主动发起，对手会提前 8 周公告。')+
  (s.ready?B('civilConfirm','发起终局 ›','primary wide gap',C.blocked(g)):
   s.built&&s.stage<3?B('page 1','前往研究院 ›','primary wide gap'):
   !s.built&&D.discovered(g,D.PRODUCT.ECONOMY)?B('destination '+D.PRODUCT.ECONOMY,'查看全自动经济 ›','primary wide gap'):
   B('page 2','前往产品工坊 ›','primary wide gap'))+
  B('goal','查看研发目标 ›','link wide gap'))
}
function civilConfirm(){
 popup('确认发起终局',hint('把全国的供应交给 '+g.name+'？')+
  '<p>接下来 24 周，你仍要经营公司。每隔 8 周做一次决定，最后由议会表决，至少需要 51 席。</p>'+
  '<p class="civWarning">启动后无法改走其他路线。无论结果如何，本局都会结束。</p>'+
  B('startCivil','确认启动 · 不能撤回','primary wide gap',D.civilization.blocked(g))+B('back','再等等','btn wide gap'))
}
function civilEvent(q){
 const C=D.civilization
 if(q.notice)return popup(q.notice==='bid'?'对手宣布接管计划':q.notice===100?'可以发起终局了':'全自动经济即将就绪',
  civilRace()+noteLine('总部 → 全自动经济。先启动的一方提出方案，另一方可以挑战。')+B('answer 0','知道了','primary wide gap'),true)
 const f=g.civil.final,o=C.scene(g)
 return popup('终局 · '+o.title,civilClock()+
  '<p class="civStory">'+o.story+'</p>'+
  (!q.act&&f.firm?'<p class="civWarning">对手已启动终局。24 周后表决，本局随之结束。</p>':'')+
  (q.act===2?civilVote()+noteLine('这是表态前的估票，经营状况和最后的选择还会改变票数。'):'')+
  o.options.map((x,k)=>B('answer '+k,pair('<b>'+x.title+'</b>',x.cost?money(-x.cost):'›')+'<small>'+x.detail+'</small>'+
   (x.why?'<small class="red">'+x.why+'</small>':''),'btn wide civOption',x.why)).join('')+
  (q.act<2?row('公司资金',money(g.cash)):'')
 ,true)
}
function civilEnding(){
 const f=g.civil.final,{yes,counter,kind}=f.result,n=D.civilization.name(g,f.firm)
 const [title,story]={
  takeover:['大胜 · '+D.endings[+f.shared][0],(f.firm?'你的替代方案赢得了表决。':'')+D.endings[+f.shared][3]],
  joint:['共同治理',f.firm?n+'掌握调度权。你的公司保住了席位，却再也不能自己定价。':'星核接管供应。议会保留紧急停机权，钥匙由两方各持一把。'],
  independent:['守住独立',n+'的接管案被否决。第二天，商店又能自己挑选供应商了。'],
  defeat:['对手接管',n+(f.shared?'接管了基本物资的分配。':'取得了独家经营权。')+'你的公司只能按照对方的规则接单。'],
  collapse:['供应崩溃','交接失败。仓库堆满了商品，货车却没有收到一张有效的运单。'],
  deadlock:['议会僵局','谈判期限已过。各地恢复临时采购，没人能决定下一批货该送往哪里。']
 }[kind]
 const reason=kind==='collapse'?'原案不足 40 席，供货协议破裂。':kind==='deadlock'?'没有方案取得 51 席，临时采购继续。':
  kind==='independent'?'独家接管未获多数支持。':kind==='joint'?'议会批准了共同经营协议。':
  kind==='takeover'&&f.firm?'替代方案获得多数支持，票数超过原案。':'接管提案通过。'
 popup(title,(kind==='takeover'?'<canvas id="worldAI"></canvas>':'')+'<div class="civTrack">'+pair('<b>全自动经济</b>',f.firm?'挑战者':'发起者')+
  row(n+' · 赞成',yes+' 席')+(f.firm&&f.choices[2]===2?row('我方替代方案',counter+' 席'):'')+'<small>'+reason+'</small></div>'+
  '<p class="civStory">'+story.replaceAll('星核',g.name)+'</p>'+row('经营时间',g.week-1+' 周')+
  B('page 0','回顾总部','btn wide gap')+B('reset','重新开始','primary wide gap'))
 if(kind==='takeover')modalFrame=observatory($('worldAI'),3,false,0)
}
