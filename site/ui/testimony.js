// Transcripts only contain published replies. A saved hearing can be reviewed
// after the vote without consulting today's relationships or generating a reply.
function testimonyChanges(round){
 const shift=(from,to,unit='')=>'<span>'+from+unit+' → <b class="'+(to>from?'green':to<from?'red':'')+'">'+to+unit+'</b></span>'
 return '<div class="witnessScores">'+round.reactions.map(({id,from,to})=>pair('<span>'+factionMark(id,19)+' '+partyName(id)+'</span>',shift(from,to))).join('')+
  pair('公众支持',shift(round.before,round.after,'%'))+'</div>'
}
function transcript(){
 const h=g.civil.final.testimony
 if(!h)return ''
 return '<details class="transcript"><summary>第 3 周 · '+g.name+'的独立证词</summary>'+
  h.rounds.filter(r=>r.reactions).map(r=>'<section><b>'+partyName(r.group)+'</b>　'+r.question+
   '<p>“'+r.text+'”</p>'+testimonyChanges(r)+'<small>'+r.effect+'</small></section>').join('')+'</details>'
}
function testimonyPanel(){
 const f=g.civil.final,h=f.testimony,r=h.rounds[h.page],party=partyById(r.group)
 const last=h.page===h.rounds.length-1
 const info=f.route==='defense'?'机械军团':f.firm?'全自动经济 · 挑战者':'全自动经济'
 popup(g.name+'独立听证会','<section class="witnessBox">'+
  pair('<b>'+info+' · 第 3 周</b>','第 '+(h.page+1)+' / '+h.rounds.length+' 问')+
  finalePicture('testimony')+
  '<div class="witnessParty" style="color:'+party.color+'">'+factionMark(r.group,26)+party.name+'</div>'+
  '<p>'+r.question+'</p><div class="witnessReply"><b>'+g.name+'　·　'+D.motives[h.aim]+'</b><p>“'+r.text+'”</p></div>'+
  testimonyChanges(r)+'<p class="witnessResult">'+r.effect+'</p>'+
  B('answer 0',last?'结束旁听，返回公司':'继续旁听　›','primary wide')+
  '<small>'+(last?'下一幕由你决定如何回应证词。':'你在旁听席。'+g.name+'独立作答，证词已公开。')+'</small></section>',true)
}
