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
function testimonyDeltas(r){
 function change(icon,name,from,to,unit=''){
  const delta=round(to-from)
  if(!delta)return ''
  const detail=name+' '+from+unit+' → '+to+unit
  return '<span data-tip="'+detail+'" aria-label="'+detail+'">'+icon+name+
   '<b class="'+(delta>0?'green':'red')+'">'+factionSigned(delta)+unit+'</b></span>'
 }
 return r.reactions.map(({id,from,to})=>change(factionMark(id,17),partyName(id),from,to)).join('')+
  change(I('pulse'),'公众支持',r.before,r.after,'%')
}
// Playback owns only this question's DOM, even while the dialog is minimized.
// Publishing and advancing the hearing remain entirely in the simulation.
function playTestimony(box,r,last){
 const speech=box.querySelector('.witnessSpeech'),line=speech.querySelector('.spoken')
 const deltas=box.querySelector('.witnessDeltas'),actions=box.querySelector('.witnessActions')
 const skip=actions.querySelector('button')
 let timer,index=0
 function finish(){
  clearTimeout(timer)
  const focused=document.activeElement===skip
  line.textContent=r.text
  speech.setAttribute('aria-busy','false')
  deltas.innerHTML=testimonyDeltas(r)
  draw(deltas)
  actions.innerHTML=B('answer 0',last?'结束听证':'下一问　›','primary wide')
  if(focused)actions.querySelector('button').focus({preventScroll:true})
 }
 function speak(){
  index=reducedMotion?r.text.length:index+1
  line.textContent=r.text.slice(0,index)
  if(index>=r.text.length){
   speech.setAttribute('aria-busy','false')
   timer=setTimeout(finish,550)
   return
  }
  const c=r.text[index-1]
  const delay=c==='…'&&r.text[index]!=='…'?510:/[。？！]/.test(c)?300:/[，、]/.test(c)?125:46
  timer=setTimeout(speak,delay)
 }
 skip.onclick=finish
 timer=setTimeout(speak,reducedMotion?550:1050)
}
function testimonyPanel(){
 const h=g.civil.final.testimony,r=h.rounds[h.page],party=partyById(r.group)
 popup(g.name+'独立听证会','<section class="witnessBox">'+finalePicture('testimony')+
  '<div class="witnessSpeaker" style="color:'+party.color+'">'+factionMark(r.group,21)+party.name+
   '<small>第 '+(h.page+1)+' / '+h.rounds.length+' 问</small></div>'+
  '<div class="witnessQuestion">'+r.question+'</div>'+
  '<div class="witnessSpeaker ai">'+g.name+logo+'</div>'+
  '<div class="witnessSpeech" aria-live="polite" aria-atomic="true" aria-busy="true">'+
   '<span class="measure" aria-hidden="true"></span><span class="spoken"></span>'+
   '<span class="thinking" aria-hidden="true"><i></i><i></i><i></i></span></div>'+
  '<div class="witnessDeltas" aria-live="polite"></div>'+
  '<div class="witnessActions"><button type="button" class="link">显示全文</button></div></section>',true)
 const box=$('content').querySelector('.witnessBox')
 // Reserve the final line breaks so the centered dialog stays still while typing.
 box.querySelector('.measure').textContent=r.text
 playTestimony(box,r,h.page===h.rounds.length-1)
}
