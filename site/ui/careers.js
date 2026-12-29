'use strict'
// A reason to lead, a personal aside, and a disclosed goal.
const careerLines={
 model:['他们取消了最后一轮训练，说第二名已经够好了。','每次看榜单，我都想知道排在前面的人做对了什么。','我想带队把模型做到全球第一。'],
 singularity:['我们刚摸到自主研究的门槛，实验室就被拆了。','等它能自己提出问题，我们就有机会看到那一天了。','我想亲眼看着它走到奇点。'],
 signature:['做了六个版本，发布时连名字都改没了。','哪怕只做一款，我也希望十年后还有人记得它。','我想亲手发布一款整个行业都记得的产品。'],
 industry:['最难受的是去客户办公室，发现他们全换了竞品。','技术展示只要十分钟，让一家人换掉常用工具可能要十年。','我想带出一款能拿下半个市场的产品。'],
 profit:['卖一份亏一份。老板说，先把用户做起来再说。','第一张续费订单，比十万次下载更让我高兴。','我想让自己的团队拿到全公司最高的季度利润。'],
 fame:['我带了六年团队。最后那场发布会，没人提我的名字。','我想让大家记住产品背后的人。','我想让同行听到我的名字，就知道我做过什么。'],
 giant:['公司刚有起色，创始人就把它卖了。','我喜欢小公司。你能记得它长大之前的样子。','我想把一家小公司带成科技巨头。'],
 safe:['有一次我们按下停止键，它又跑了十二分钟。没人愿意延期。','就算它比人聪明，也得有人能叫停它。','我希望有了超级智能，人类依然能做最后的决定。'],
 open:['论文发了，代码却锁在内网。同事离职后连自己的成果都用不了。','如果只有大公司用得起，很多好点子永远没人试。','我想把模型公开，让别人也能接着做下去。'],
 public:['我做的系统刚上线，客服部就裁掉了一半人。','我见过有人被自己的软件顶了班。我想让这样的事少一点。','我想看到超级智能普及以后，普通人仍然有工作。']
}
function goalBadge(k){
 const r=D.careers.record(g,k)
 if(!r)return ''
 const [name,detail]=D.careers.goals[r.key]
 return '<div class="careerGoal">'+I('star')+'<b>'+name+'</b><small>'+detail+'</small>'+
  (r.done?label('已达成','green'):'')+'</div>'
}
function careerAlerts(){
 return Object.entries(g.careerNews||{}).filter(([k,n])=>g.team.includes(+k)&&g.candidates[k][4]===n.face)
}
function careerNote(k){
 const r=D.careers.record(g,k)
 if(!r)return
 const [name,detail]=D.careers.goals[r.key]
 const msg=r.done?'还记得我说过的那个心愿吗？我们做到了。':careerLines[r.key][2]
 popup(g.candidates[k][0]+' · '+(r.done?'实现心愿':'个人目标'),pair(portrait(k,54),moraleTag(k))+
  '<div class="interviewPitch">“'+msg+'”</div>'+row(name,detail)+
  (r.done?noteLine('第 '+r.done+' 周达成'):noteLine(r.reason))+
  B('profile '+k,'查看合伙人 ›','primary wide gap'))
 if(!inspecting){delete g.careerNews[k];save();showBulletins()}
}
function careerFlag(){
 const first=careerAlerts()[0]
 if(!first)return ''
 const [k,n]=first
 return '<div class="dispatchFlag gold">'+B('careerNote '+k,portrait(k,32)+'<span><b>'+g.candidates[k][0]+'</b><small class="gold">'+(n.done?'实现心愿':'说起了自己的目标')+'</small></span>','resultButton')+'</div>'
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
