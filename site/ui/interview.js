'use strict'
const ambitions=[
 '一道题换个问法，它就改口了。我想让它学会检验自己的答案。',
 '同一条街，天一黑它就认不出来了。我想带队解决这个问题。',
 '上次它替我订了机票，却忘了我得回来。我想让它把事情做完。',
 '我想让一台旧电脑也跑得动我们的模型。',
 '我想亲手测一测，叫它停下时，它到底听不听。',
 '我爸问它怎么改签。它讲了半天，最后还是我帮他办的。我想改掉这点。',
 '我想把第一张工单交给它，看看它能不能自己改完、自己测试。',
 '我想让它找出学生从哪一步开始没听懂。',
 '我想让病人再去看另一个医生时，不用从头说一遍病史。',
 '论文太多了。我想让它帮我找出两篇结论相反的论文，看看差在哪。',
 '我搬家时跑了五个窗口。我想把这五件事一次办完。',
 '上次我跟它说猫生病了。第二天，我希望它还记得问一句。',
 '我想让夜班工人早点回家。先从那条最累的装配线做起。'
]
function payRange(k){
 const {low,high}=D.interviews.range(g,k)
 return dollars(low/10)+' – '+dollars(high/10)
}
const visionQuestions=[
 ['你希望五年后，大家怎么评价这家公司？',['模型水平全球第一','做出了人人都在用的产品','让更多人过上好日子','这门生意最赚钱']],
 ['如果突然多了一笔钱，你会先投到哪里？',['给研究院建新机房','打磨用户最常用的产品','给受影响的员工做转岗培训','扩大销售团队']],
 ['下一次董事会，你最想收到什么好消息？',['实验室有了新突破','老用户都在推荐我们的产品','公众开始信任我们的 AI','公司有了稳定的利润']]
]
function talkButton(k,step,i,content,cls='talkOption',disabled=false){
 return B('talk'+step+' '+k+' '+i,content,cls,disabled)
}
function careerHint(k,d){
 const key=D.careers.record(g,k)?.key||D.careers.identity(g,k).key
 const quote=careerLines[key],work=g.candidates[k][3].replace(/^[他她]/,'我')
 if(d.style==='direct'||D.careers.record(g,k))return (d.topic===1?work:d.topic===0?quote[0]:quote[1])+quote[2]
 if(d.style==='forming')return ['我想看看小团队怎么做事。以后专攻什么方向，我还没想好。',work,'我想自己动手试几个方向，再决定往哪儿走。'][d.topic]
 return [quote[0],work,quote[1]][d.topic]
}
function fitCopy(d){
 const {shared,clashes}=d.fit
 const value=ids=>D.tree.nodes[ids[0]].name
 if(d.fit.score<0)return '可我听说你们选了「'+value(clashes)+'」。这件事我还有顾虑。'
 if(d.fit.score>0)return '你们选了「'+value(shared)+'」，这点我很认同。'
 return ''
}
function promiseText(p){
 const left=Math.max(0,p.due-g.week+1)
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
function termsFor(job){
 const n=D.commitments.weeks
 return n+' 周内开工，带完本轮'+(job<D.labCount?'实验':'研发')+'，并从开工起留任至少 '+n+' 周。'
}
function roleChoices(k,entry,d){
 const I=D.interviews,fit=fitCopy(d)
 const answer=d.match?'我也会这么选。':'这和我的想法有点不一样。'
 const preference=d.job<0?'现在有哪些岗位？':d.returning?'我想接着带'+title(d.job)+'。':
  '我想负责'+title(d.job)+'。'+ambitions[d.job]
 const buttons=I.roleOptions(g,k,entry).map((job,j)=>{
  if(job==null||job<0&&j!==2)return ''
  const why=I.blocked(g,k,job)
  const head=j===2?'暂不承诺岗位':(j?'改谈':'答应')+' · '+title(job)
  const t=project(g,job)
  const detail=why||(job<0?'保留调岗自由':(t.lead!==-1?'现任 '+lead(t)+' · ':'')+(j?'小幅降薪':'愿意降薪'))
  return talkButton(k,'role',job,(job<0?'':projectIcon(job,27))+'<b>'+head+'</b><small>'+detail+'</small>','talkOption',!!why)
 }).join('')
 return '<div class="interviewPitch">“'+answer+fit+' '+preference+'”</div>'+
  '<div class="talkList">'+buttons+'</div>'+
  (d.job>=0?noteLine(termsFor(d.job)+'中途撤换算失约。'):'')
}
function contract(k,d,entry){
 const i=D.interviews.placement(g,d,entry),t=project(g,i)
 const role=i<0?'先任董事':(t.lead!==-1?'接替'+lead(t)+'，':'')+'负责'+title(i)
 const risk=t?.lead>=0&&D.commitments.active(g,t.lead)?.started
 return '<div class="termsStrip"><span>'+role+'</span><span>签约费 '+money(-d.fee)+'</span></div>'+
  (risk?noteLine('接替现任会违反与'+lead(t)+'的约定。'):'')+
  (d.role>=0?noteLine('承诺负责'+title(d.role)+' · '+termsFor(d.role)):noteLine('未承诺岗位'))
}
function payPanel(k,d,entry,bid){
 const I=D.interviews,ask=d.ask,price=bid??d.pay??ask
 const final=d.step!=='pay'
 const mood=d.match?'谈得投机':'想法不同'
 const chips=[mood,d.fit.score>0?'理念相近':d.fit.score<0?'理念有分歧':'',d.role>=0?'承诺带队':''].filter(Boolean).join(' · ')
 const line=d.step==='counter'?'这个价太低了。每周 '+dollars(price/10)+'，这是我的底线。':
  final?(price>ask?'比我开口要的还高。谢谢你信任我。':price<ask?'就按你说的办。我愿意试试。':'成交。什么时候开始？'):
  (d.preferred?'能让我带队，我愿意少拿一点。':d.role>=0?'这个方向也可以谈。':'')+'我希望每周拿 '+dollars(ask/10)+'。'
 const ghost=structuredClone(g)
 Object.assign(I.current(ghost,k),{pay:price,step:'agreed'})
 const why=I.reason(ghost,k,entry)
 const signed=!why&&I.sign(ghost,k,entry)
 const now=D.economic(g).net,net=signed?D.economic(ghost).net:now
 const stats=signed?'<div class="termsStrip">'+
  '<span>周净利 '+change(money(now),money(net))+'</span><span>'+(net<0?'现金可撑 '+Math.floor(ghost.cash/-net)+' 周':'签约后现金 '+money(ghost.cash))+'</span></div>':''
 const levels=[...new Set([d.low,Math.max(d.low,ask-1),ask,d.high])].sort((a,b)=>a-b)
 const options=final?'':'<div class="bidList">'+levels.map(n=>B('bid '+k+' '+n,'<b>'+dollars(n/10)+'</b><small>'+(n===ask?'原价':n===d.low?'试探底线':n<ask?'还价':'加薪')+'</small>','bid'+(price===n?' picked':''))).join('')+'</div>'
 const send=final?B('signDeal '+k+' '+entry,why||'确认签约 · 周薪 '+dollars(price/10),'primary wide',!!why):
  talkButton(k,'pay',price,why||'报价 '+dollars(price/10)+' / 周','primary wide',!!why)
 return '<small>'+chips+'</small><div class="interviewPitch">“'+line+'”</div>'+options+contract(k,d,entry)+stats+send+
  (final?'':noteLine('只有一次报价机会。开价太低，对方可能离开。'))
}
function interview(k,entry,bid){
 const I=D.interviews
 if(!I.begin(g,k))return
 const d=I.current(g,k)
 const [name,,bio,,face]=g.candidates[k]
 const stage=['question','vision','role','pay'].indexOf(d.step)
 const steps=['初见','愿景','岗位','周薪'].map((t,i)=>'<span class="'+(stage===i||stage<0&&i===3?'here':'')+'">'+t+'</span>').join('')
 let body
 if(d.step==='question'){
  const opening=d.returning?'好久不见。上次那个团队还在吗？':['路上试了试你们的模型。有几件事想跟你聊聊。','我把简历带来了。你想先聊哪一段？','今天总算见到你了。想从哪儿聊起？'][face%3]
  body='<div class="interviewPitch">“'+opening+'”</div><div class="talkList">'+
   ['为什么考虑换个环境？','最得意的作品是哪一个？','你最关心 AI 的什么问题？'].map((s,i)=>talkButton(k,'question',i,s)).join('')+'</div>'
 }else if(d.step==='vision'){
  const [q,choices]=visionQuestions[Math.floor(face/3)%visionQuestions.length]
  body='<div class="interviewPitch">“'+careerHint(k,d)+'”</div>'+goalBadge(k)+
   '<h3 class="questionLine">'+q+'</h3><div class="talkGrid">'+choices.map((a,i)=>talkButton(k,'vision',i,a)).join('')+'</div>'
 }else if(d.step==='role')body=roleChoices(k,entry,d)
 else if(d.step==='declined')body='<div class="interviewPitch">“这个报价和我的预期差得太远了。谢谢你的时间。”</div>'+B('close','结束面试','wide')
 else body=payPanel(k,d,entry,bid)
 const existing=dialog.open&&dialog.dataset.layer==='meeting'&&$('meeting')?.dataset.face===String(face)
 const content='<div class="meetingHead"><b>'+name+'</b>'+starTag(k)+'<small>'+bio+'</small><strong>'+payRange(k)+' / 周</strong></div>'+body+
  (d.step==='declined'?'':pair('<small>现金 '+money(g.cash)+'</small>',B('close','稍后再谈','link')))
 if(!existing){
  popup('合伙人面试','<canvas width="300" height="82" id="meeting" data-face="'+face+'"></canvas><div class="talkSteps"></div><section class="meetingBody"></section>')
  dialog.dataset.layer='meeting'
  modalFrame=interviewScene($('meeting'),face,d.job<0?0:d.job)
  modalFrame(frame)
 }
 dialog.dataset.entry=entry
 dialog.querySelector('.talkSteps').innerHTML=steps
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
