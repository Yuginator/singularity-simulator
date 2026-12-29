'use strict'
function contestLink(id,out){
 const c=g.contest
 if(c)return c.id===id?B('duel','争客户 · 余 '+(D.rivalry.length-c.rounds.length)+' 周','btn gold'):''
 if(!g.lines[id].lv)return ''
 out??=D.economic(g).outputs[products[id][1]]
 return D.rivalry.targets(out).length?B('duel '+id,'争客户','btn'):''
}
const clientCount=n=>Math.abs(Math.round(n*10))
function contestFlag(){
 const c=g.contest||g.lastContest
 if(!c||!g.contest&&(c.read||g.week>c.week+5))return ''
 const total=D.rivalry.total(c),name=D.firmName(c.firm)
 const left=D.rivalry.length-c.rounds.length
 let status=total>0?'赢下客户':total<0?'客户流失':'平分秋色'
 if(left){
  status='对手'+D.rivalry.plans[c.counter]
  if(c.rallied&&c.rounds.length===3)status='对手反击'
  if(c.attack&&!c.plan)status='正在抢客户'
 }
 const tone=(left&&c.attack&&!c.plan)||total<0?'red':left?'gold':'green'
 return '<div class="dispatchFlag '+tone+'">'+B(left?'duel':'duelResult',art('r'+c.firm,32)+
  '<span><b>'+name+' · '+markets[c.market][0]+'</b><small class="'+tone+'">'+status+(left?' · '+left+' 周':' ›')+'</small></span>','resultButton')+'</div>'
}
function teamNewsFlag(){
 const n=g.teamNews
 if(!n||g.week>n.week+4||!g.team.includes(n.k)||g.candidates[n.k][4]!==n.face)return ''
 if(g.lastContest?.winner&&g.lastContest.face===n.face&&n.week===g.lastContest.week)return ''
 return '<div class="dispatchFlag green">'+B('goodNews '+n.k,portrait(n.k,32)+
  '<span><b>'+g.candidates[n.k][0]+'</b><small class="green">'+n.headline+'</small></span>','resultButton')+'</div>'
}
function partnerWins(k){
 const wins=g.morale[k]?.contributions
 if(!wins?.length)return ''
 return '<details class="teamWins"><summary>'+label('第 '+wins[0].week+' 周','muted')+'　'+wins[0].headline+'</summary>'+
  wins.map(n=>'<p><b>第 '+n.week+' 周 · '+n.headline+'</b><br>'+n.detail+'</p>').join('')+'</details>'
}
function rivalryPanel(id,firm,finished=false){
 const c=finished?g.lastContest:g.contest
 const race=D.rivalry
 if(c)({id,firm}=c)
 const [product,m]=products[id],out=D.economic(g).outputs[m]
 const rivalsHere=race.targets(out),lead=g.lines[id].lead
 firm??=rivalsHere[0]?.firm
 if(!firm)return
 const name=D.firmName(firm),rounds=c?.rounds||[],total=c?race.total(c):0
 const plan=c?.plan===3&&lead<0?0:c?.plan||0
 const q=finished?rounds.at(-1):race.quote(g,id,firm,plan,out)
 const selector=c||rivalsHere.length===1?'':'<div class="opponents">'+rivalsHere.map(r=>
  B('targetFirm '+id+' '+r.firm,firmArt(r)+D.firmName(r.firm)+' '+r.share+'%',r.firm===firm?'selected':'btn')).join('')+'</div>'
 const result=total===0?'双方持平':(total>0?'本次额外赢得 ':'本次额外流失 ')+clientCount(total)+' 位客户'
 const scores='<div class="duelPitch"><div>'+appArt(id,40)+'<b>'+product+'</b><small>'+race.plans[q.plan??plan]+'</small></div>'+
  '<div class="duelScore" data-tip="产品竞争力是底分。实测看模型和产品等级，降价看效率，拜访看商业能力、口碑和负责人。营销期间额外加分。"><small>'+(finished?'最后一周':'本周')+' · 客户评分</small><strong>'+label(q.left,'green')+' <i>∶</i> '+label(q.right,'gold')+'</strong></div>'+
  '<div>'+art('r'+firm,40)+'<b>'+name+'</b><small>'+race.plans[q.counter]+'</small></div></div>'
 const track='<div class="duelTrack">'+Array.from({length:race.length},(_,j)=>{
  const r=rounds[j]
  return '<div class="'+(!r?'':r.shift>0?'ahead':r.shift<0?'behind':'even')+'"><small>第 '+(j+1)+' 周</small><b>'+(r?signed(Math.round(r.shift*10)):'·')+'</b></div>'
 }).join('')+'</div>'
 const tally=c?track+pair(label(result,total<0?'red':'green'),'<small>按行业每 10 万人计</small>'):''
 const pitch=finished?'':c?.rallied?name+'加派了销售团队，客户评分 +3。':
  name+'在推'+products[q.foe][0]+'。每周得分高的一方能抢走对方的续约客户。'
 const body=selector+scores+tally+noteLine(pitch)
 if(finished){
  const share=row('公司在该市场的份额',c.startShare+'% → '+label(c.endShare+'%',c.endShare<c.startShare?'red':'green'))
  const credit=c.winner?'<div class="resultStory">'+art('face'+c.face,46)+'<div><b>'+c.winner+'带队赢下了这场竞争</b>'+noteLine('满意度和声望上升。')+'</div></div>':''
  popup(markets[m][0]+'市场 · 争夺结束',body+share+credit+B('sector '+m,'查看市场 ›','primary wide gap'))
  if(!inspecting){c.read=true;save();showBulletins()}
  return
 }
 const person=lead>=0?g.candidates[lead]:null
 const options=[1,2,3].map(move=>{
  const preview=race.quote(g,id,firm,move,out)
  const selected=move===plan
  const caption=['','比模型能力和产品等级',markets[m][0]+'市场收入 −25%',person?person[0]+(q.alumni?'熟悉老东家，评分 +5':'亲自谈续约'):'需要人类负责人'][move]
  const action=c?'tactic '+move:'bidClients '+id+' '+firm+' '+move
  const icon=move===3&&person?portrait(lead,34):art(['','flask','cash','people'][move],28)
  const score=preview?label(preview.left+' 分',preview.gap>0?'green':preview.gap<0?'red':'gold'):''
  return B(action,icon+'<span><b>'+race.plans[move]+'</b><small>'+caption+'</small></span>'+score+'<b>'+(selected?'✓':'›')+'</b>','duelOption'+(selected?' playing':''),selected||!preview)
 }).join('')
 const choices=c?.changed?'':pair('<b>'+(c?.plan&&rounds.length?'调整方案 · 仅一次':'选择方案')+'</b>','<small>预计本周评分</small>','gap')+options
 const price=plan===2?label(markets[m][0]+'市场收入 −25%','red'):''
 popup(markets[m][0]+'市场 · '+(c?'还剩 '+(race.length-rounds.length)+' 周':'争夺客户 · 6 周'),body+choices+
  pair(B('lead '+D.productJob(id),person?person[0]+' · 调任 ›':'指派负责人 ›','link'),price||B('sector '+m,'市场详情 ›','link'),'gap'))
}
