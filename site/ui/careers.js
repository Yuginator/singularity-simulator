'use strict'
const careerLines={
 model:'我想带队，把榜首那家公司的模型追上。',
 signature:'我想亲手做一款产品，发布那天也由我上台。',
 industry:'大客户都在用对手的产品。我想把他们争取回来。',
 profit:'这条线还在亏钱。让我试试能不能让它赚到钱。',
 fame:'我做了好几年副手。这次能让我自己带队吗？',
 weak:'有一项能力一直拖后腿，我想接手。',
 project:'我一直想把这个项目做出来。',
 safe:'下一代模型上线前，让我先做一次对齐实验。',
 open:'我想公开自己的研究成果，让别人也能接着做。',
 public:'失业的人最需要学新东西。能不能先免一个月的学费？',
 last:'这个版本我从头跟到现在，至少让我把它做完。',
 handoff:'等这一版做好，我想把团队交给星核。'
}
function wishAction(k){
 const r=D.careers.record(g,k)
 if(!r||r.done||!g.team.includes(k))return ''
 const t=project(g,r.job),active=D.commitments.active(g,k)
 if(D.careers.canPledge(g,k))return B('pledge '+k,'承诺本轮不换人 · 研发 +10%','btn wide gap')+
  noteLine('满意度　守约 +12，换人 −30。'+(r.job<D.labCount?'实验失败也算守约。':''))
 if(r.key==='handoff'&&r.delivered)return B('lead '+r.job,'交接负责人 ›','link')
 if(r.key==='public'&&t.lv&&t.lead===k)return B('pricing 2','私人导师定价 ›','link')
 if(r.key==='open'&&r.delivered)return B('page 5','文化与理念 ›','link')
 if(active&&active.job!==r.job)return ''
 if(t.lead!==k)return B('profile '+k+' '+r.job,'查看任命影响 ›','link')
 return B('project '+r.job,'查看项目 ›','link')
}
function goalBadge(k,applying=false){
 const r=D.careers.record(g,k)
 if(!r)return ''
 return '<section class="wish"><b>'+I('star')+' '+D.careers.goals[r.key][0]+'</b> '+
 (r.done?label('已达成','green'):'')+'<p>'+D.careers.description(r)+'</p>'+
 (!r.done&&['weak','safe','last','signature','fame','project','model','handoff','open'].includes(r.key)?
  '<small class="wishProgress">'+(r.delivered?'已带队交付':(r.level!=null?'该版本':'本次实验')+' · 需带队完成至少一半进度')+'</small>':'')+
 (r.done?'':(r.key==='public'?'免费 '+(r.free||0)+' / 4 周 · ':'')+'<small>达成后　声望 +5　满意度 +8</small>')+
 (applying?'':wishAction(k))+'</section>'
}
function careerAlerts(){
 return Object.entries(g.careerNews||{}).filter(([k,n])=>g.team.includes(+k)&&g.candidates[k][4]===n.face&&D.careers.record(g,+k))
}
function careerNote(k){
 const r=D.careers.record(g,k)
 if(!r)return
 const [name]=D.careers.goals[r.key]
 const msg=r.done?'我想做的事，做到了。':careerLines[r.key]
 popup(g.candidates[k][0]+' · '+(r.done?'实现心愿':'个人目标'),pair(portrait(k,54),moraleTag(k))+
  '<div class="interviewPitch">“'+msg+'”</div>'+goalBadge(k)+
  (r.done?noteLine('第 '+r.done+' 周达成'):noteLine(r.reason))+
  B('profile '+k,'查看合伙人 ›','primary wide gap'))
 if(!inspecting){delete g.careerNews[k];save();showBulletins()}
}
function careerFlag(){
 const first=careerAlerts()[0]
 if(!first)return ''
 const [k,n]=first
 return '<div class="dispatchFlag gold">'+B('careerNote '+k,portrait(k,32)+'<span><b>'+g.candidates[k][0]+'</b><small class="gold">'+(n.done?'已达成 · ':'想要 · ')+D.careers.goals[D.careers.record(g,+k).key][0]+'</small></span>','resultButton')+'</div>'
}
function teamNewsFlag(){
 const n=g.teamNews
 if(!n||g.week>n.week+4||!g.team.includes(n.k)||g.candidates[n.k][4]!==n.face)return ''
 return '<div class="dispatchFlag green">'+B('goodNews '+n.k,portrait(n.k,32)+
  '<span><b>'+g.candidates[n.k][0]+'</b><small class="green">'+n.headline+'</small></span>','resultButton')+'</div>'
}
function partnerWins(k){
 const wins=g.morale[k]?.contributions
 if(!wins?.length)return ''
 return '<details class="teamWins"><summary>'+label('第 '+wins[0].week+' 周','muted')+'　'+wins[0].headline+'</summary>'+
  wins.map(n=>'<p><b>第 '+n.week+' 周 · '+n.headline+'</b><br>'+n.detail+'</p>').join('')+'</details>'
}
