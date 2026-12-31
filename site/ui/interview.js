'use strict'
function payRange(k){
 const {low,high}=D.interviews.range(g,k)
 return dollars(low/10)+' – '+dollars(high/10)
}
function motivation(k,d){
 const known=D.careers.record(g,k)
 const lines=careerLines[known?.key||D.careers.identity(g,k).key]
 if(known)return lines
 if(d.style==='forming')return d.job<0?'我想先和团队磨合一阵。':'我想先带一个项目，看看能做成什么样。'
 return d.job<0?'先聊聊待遇吧。':'开工以后，我希望能一直带到交付。'
}
function fitCopy(d){
 const {shared,clashes,score}=d.fit
 if(!score)return ''
 const name=D.tree.nodes[score>0?shared[0]:clashes[0]].name
 return label((score>0?'认同':'不认同')+'「'+name+'」',score>0?'green':'gold')
}
function promiseText(p){
 const left=Math.max(0,p.due-g.week+1)
 if(p.kind==='delivery')return title(p.job)+' · 带完本轮 · 速度 +10%'
 if(!p.kind)return title(p.job)+' · 带队 '+p.progress+' / 4 周 · 余 '+left+' 周'
 if(!p.started)return title(p.job)+' · '+(left?'须在 '+left+' 周内开工':'已到期')
 return title(p.job)+' · '+(left?'还需留任 '+left+' 周':'已留任一季')+(p.delivered?' · 已交付':' · 待交付')
}
function promiseRow(k,history=false){
 const p=g.morale[k]?.promise
 if(!p)return ''
 if(p.status!=='active')return history?row('承诺 · '+title(p.job),p.status==='kept'?label('已兑现','green'):label('已失约','red')):''
 const t=project(g,p.job)
 const action=t.lead!==k?'安排带队':p.delivered?'查看':t.run?'研发中':t.wait?'受阻':'去开工'
 return B('followPromise '+k,projectIcon(p.job,24)+'<b>'+(p.extended?'延期':'承诺')+'</b>'+
  '<span class="'+(!p.started&&p.due-g.week<4?'red':'gold')+'">'+promiseText(p)+'</span><b>'+action+' ›</b>','promiseRow')
}
function termsFor(){
 const n=D.commitments.weeks
 return n+' 周内开工，带完本轮研发，开工后至少留任 '+n+' 周。'
}
function roleChoices(k,entry,d){
 const I=D.interviews
 const intro=d.returning?'我想回来接着带'+title(d.job)+'。':motivation(k,d)+'这次我想负责'+title(d.job)+'。'
 const buttons=I.roleOptions(g,k,entry).map((job,j)=>{
  if(job==null)return ''
  const why=I.blocked(g,k,job)
  const head=job<0?'不承诺岗位':(j?'改为负责':'同意负责')+' · '+title(job)
  const t=project(g,job)
  const incumbent=job>=0&&t.lead!==-1?'<small>现任 '+lead(t)+'</small>':''
  const price=why||dollars(I.quote(d,job)/10)+' / 周'
  return B('talkrole '+k+' '+job,(job<0?'':projectIcon(job,27))+'<b>'+head+'</b>'+incumbent+
   '<strong>'+price+'</strong>','talkOption',!!why)
 }).join('')
 return '<div class="interviewPitch">“'+intro+'”</div>'+goalBadge(k)+
  '<div class="talkList">'+buttons+'</div>'+noteLine('答应带队后，'+termsFor()+'中途撤换算失约。')
}
function contract(d,entry){
 const i=D.interviews.placement(g,d,entry),t=project(g,i)
 const role=i<0?'先任董事':(t.lead!==-1?'接替'+lead(t)+'，':'')+'负责'+title(i)
 const risk=t?.lead>=0&&D.commitments.active(g,t.lead)?.started
 return '<div class="termsStrip"><span>'+role+'</span><span>签约费 '+money(-d.fee)+'</span></div>'+
  (risk?noteLine('接替现任会违反与'+lead(t)+'的约定。'):'')+
  (d.role>=0?noteLine((d.role===i?'带队承诺':'承诺负责'+title(d.role))+' · '+termsFor()):'')
}
function payPanel(k,d,entry,bid,idx=0){
 const I=D.interviews,ask=d.ask,price=bid??d.pay??ask
 const final=d.step!=='pay',bidding=!final&&bid!=null
 const intro=d.role<0?'那就先不定岗位。':d.role===d.job?'好，我来带队。':'换个项目也行。'
 const line=d.step==='counter'?'每周 '+dollars(price/10)+'，这是我的底线。':
  final?(price>ask?'比我开口要的还高。谢谢你信任我。':'成交。什么时候开始？'):
  d.job<0?motivation(k,d):intro+'我希望每周拿 '+dollars(ask/10)+'。'
 const ghost=structuredClone(g)
 Object.assign(I.current(ghost,k),{pay:price,step:'agreed'})
 const why=I.reason(ghost,k,entry)
 const packs=I.packages(ghost,k),selected=packs[idx]||packs[0]
 const signed=!why&&I.sign(ghost,k,entry,idx)
 const contracts=bidding||packs.length<2?'':'<div class="contractOptions">'+packs.map((pack,index)=>B('offerStock '+k+' '+index,
  '<b>'+['全薪','合伙人','联合创始人'][index]+'</b><small>'+dollars(pack.pay/10)+' / 周</small><strong>'+(pack.share?stakePct(pack.share)+' 股份':'不出让股份')+'</strong>',idx===index?'selected':'')).join('')+'</div>'+
  (idx?noteLine('满 26 周归属 ¼，此后每季度归属 ⅛，满两年全部归属。离职保留已归属股份，融资时同比稀释。'):'')
 const now=D.economic(g).net,net=signed?D.economic(ghost).net:now
 const stats=signed?'<div class="termsStrip">'+
  '<span>周净利 '+change(money(now),money(net))+'</span><span>'+(net<0?'现金可撑 '+Math.floor(ghost.cash/-net)+' 周':'签约后现金 '+money(ghost.cash))+'</span></div>':''
 const levels=[...new Set([d.low,Math.max(d.low,ask-1),ask,d.high])].sort((a,b)=>a-b)
 const options=!bidding?'':'<div class="bidList">'+levels.map(n=>B('bid '+k+' '+n,'<b>'+dollars(n/10)+'</b><small>'+(n===ask?'原价':n===d.low?'试探底线':n<ask?'还价':'加薪')+'</small>','bid'+(price===n?' picked':''))).join('')+'</div>'
 const send=bidding&&price!==ask?B('talkpay '+k+' '+price,why||'报价 '+dollars(price/10)+' / 周','primary grow',!!why):
  B('signDeal '+k+' '+entry+(idx?' '+idx:''),why||'签约 · 周薪 '+dollars(selected.pay/10),'primary grow',!!why)
 const adjust=final?'':bidding?B('interview '+k+' '+entry,'取消还价'):B('bid '+k+' '+Math.max(d.low,ask-1),ask>d.low?'还价':'加薪')
 return '<div class="interviewPitch">“'+line+'”</div>'+(d.job<0?goalBadge(k):'')+options+contract(d,entry)+contracts+stats+
  '<div class="flex gap">'+adjust+send+'</div>'+(bidding?noteLine('只能报价一次。开价太低，对方可能拒绝。'):'')
}
function interview(k,entry,bid,idx=0){
 const I=D.interviews
 if(!I.begin(g,k))return
 const d=I.current(g,k)
 const [name,,bio,,face]=g.candidates[k]
 let body
 if(d.step==='role')body=roleChoices(k,entry,d)
 else if(d.step==='declined')body='<div class="interviewPitch">“这个报价和我的预期差得太远了。谢谢你的时间。”</div>'+B('close','结束面试','wide')
 else body=payPanel(k,d,entry,bid,idx)
 const existing=dialog.open&&dialog.dataset.layer==='meeting'&&$('meeting')?.dataset.face===String(face)
 const changeRole=d.step==='pay'&&d.job>=0?B('revisitRole '+k,'重选岗位','link'):''
 const expected=d.step==='pay'&&d.job<0?'<strong>期望周薪 '+dollars(d.ask/10)+'</strong>':''
 const content='<div class="meetingHead"><b>'+name+'</b>'+starTag(k)+'<small>'+bio+'</small>'+fitCopy(d)+expected+'</div>'+body+
  (d.step==='declined'?'':pair(changeRole||'<small>现金 '+money(g.cash)+'</small>',B('close','稍后再谈','link')))
 if(!existing){
  popup('合伙人面试','<canvas width="300" height="82" id="meeting" data-face="'+face+'"></canvas><section class="meetingBody"></section>')
  dialog.dataset.layer='meeting'
  modalFrame=interviewScene($('meeting'),face,d.job<0?entry:d.job)
  modalFrame(frame)
 }
 dialog.dataset.entry=entry
 const box=dialog.querySelector('.meetingBody')
 box.innerHTML=content
 draw(box)
 if(!bid)dialog.scrollTop=0
 save()
}
function promiseDecision(k){
 const p=g.morale[k].promise
 const subject=title(p.job)
 const consequence=loss=>{
  const after=Math.max(0,g.morale[k].value-loss)
  return [bad('满意度',change(g.morale[k].value,after,'')+' · '+D.mood(after)[1])]
 }
 const line=p.progress?'我只带了 '+p.progress+' 周。说好的时间已经到了。':post(g,k)===p.job?'职位给我了，可团队一直没开工。':'到今天，我都没机会带这个团队。'
 popup('入职承诺到期',pair('<div class="flex">'+portrait(k,48)+'<b>'+g.candidates[k][0]+'</b></div>',moraleTag(k))+
  hint('“面试时说好让我负责'+subject+'。'+line+'”')+
  order('answer 0','再给我 '+D.commitments.extension+' 周','clock','只延期一次，开工后仍需履约。',consequence(p.delay))+
  order('answer 1','承认失约','exit','取消约定，季末可能辞职。',consequence(p.penalty)),true)
}
