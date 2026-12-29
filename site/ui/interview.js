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
function interview(k,entry){
 const d=D.interviews.offer(g,k)
 if(!d)return profile(k,entry)
 const {job,conflict,fee,flex,penalty,delay}=d
 const [name,,bio,,face]=g.candidates[k]
 const work=project(g,job),target=title(job)
 const {weeks,work:needed,extension}=D.interviews
 const incumbent=work.lead===-1?'空缺':lead(work)
 const why=conflict!=null?'已答应'+g.candidates[conflict][0]:D.hireBlock(g,k)
 const alt=D.hireBlock(g,k)||(g.cash<flex?'资金不足':'')
 const role=accept=>{
  const i=D.interviews.placement(g,entry,d,accept)
  return i<0?'先任董事':(project(g,i).lead!==-1?'接替'+lead(project(g,i))+'，':'')+'负责'+title(i)
 }
 const proposal=d.returning?'我回来有个条件。我想接着带'+target+'。':work.lead===-1?'我想负责'+target+'。能把团队交给我吗？':
  '我知道'+incumbent+'在带'+target+'。你愿意让我接手吗？'
 const answers=[
  '“'+ambitions[job]+'”',
  (delay===4?'“我知道你有难处。再等 '+extension+' 周也行。”':'“最多再等 '+extension+' 周。到时候，得给我个准信。”')+'　满意度 −'+delay,
  (penalty===50?'“我还有别的邀请。不保证岗位的话，签约费得翻倍。':'“也可以不定岗位，签约费得加一半。')+'那就是 '+dollars(flex)+'。”'
 ]
 const ask=['为什么选它？','延期呢？','不保证岗位呢？'].map((s,i)=>B('askCandidate '+i,s,'link')).join('')
 const button=(act,heading,price,note,block)=>B(act+' '+k+' '+entry,'<b>'+heading+'</b><strong>'+money(-price)+'</strong><small>'+(block||note)+'</small>','offerChoice',!!block)
 popup('合伙人面试','<canvas width="300" height="82" id="meeting"></canvas><section class="meetingBody">'+
  pair('<div class="flex"><b>'+name+'</b>'+starTag(k)+'<small>'+bio+'</small></div>','周薪 '+money(g.partners[k][2]))+
  '<div class="interviewPitch" id="reply">“'+proposal+'”</div>'+
  '<div class="askCandidate">'+ask+'</div>'+
  '<div class="interviewTerms">'+projectIcon(job,38)+'<div class="grow"><b>'+target+'</b>　<small>负责人 · '+incumbent+'</small>'+
  '<div>'+weeks+' 周内带队研发满 '+needed+' 周，或带队完成一次'+(job<D.labCount?'实验':'版本更新')+'</div></div>'+
  '<div><b class="green">兑现 +'+D.interviews.reward+'</b><br><b class="red">失约 −'+penalty+'</b><br><small>满意度</small></div></div>'+
  '<div class="offerChoices">'+button('commitHire','答应条件',fee,role(true),why)+
  button('flexHire','不承诺岗位',flex,role(false),alt)+'</div>'+
  pair('<small>现金 '+money(g.cash)+'</small>',B('close','暂不签约','link'))+'</section>')
 dialog.dataset.layer='meeting'
 const reply=$('reply')
 reply.dataset.answers=JSON.stringify(answers)
 modalFrame=interviewScene($('meeting'),face,job)
 modalFrame(frame)
}
function askCandidate(index){
 const reply=$('reply')
 reply.textContent=JSON.parse(reply.dataset.answers)[index]
 dialog.querySelectorAll('.askCandidate button').forEach((b,i)=>b.classList.toggle('asked',i===index))
}
function promiseRow(k,history=false){
 const p=g.morale[k]?.promise
 if(!p)return ''
 if(p.status!=='active')return history?row('承诺 · '+title(p.job),p.status==='kept'?label('已兑现','green'):label('已失约','red')):''
 const left=p.due-g.week+1,t=project(g,p.job)
 const action=t.lead!==k?'安排带队':t.run?'研发中':t.wait?'受阻':'去开工'
 return B('followPromise '+k,projectIcon(p.job,24)+'<b>'+(p.extended?'延期':'承诺')+' · '+title(p.job)+'</b>'+
  '<span>带队 '+p.progress+' / '+D.interviews.work+' 周</span><span class="'+(left<=4?'red':'gold')+'">余 '+Math.max(0,left)+' 周</span><b>'+action+' ›</b>','promiseRow')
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
  order('answer 0','再给我 '+D.interviews.extension+' 周','clock','只延期一次，之前的进度保留。',consequence(p.delay))+
  order('answer 1','承认失约','exit','取消约定，季末可能辞职。',consequence(p.penalty)),true)
}
