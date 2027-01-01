// Presentation only. Always read the committed outcome, including on replay.
function filmBacking(backing){
 if(!backing?.length)return ''
 return '<section class="filmBacking"><b>第二幕 · 派系关系</b>'+backing.map(({id,from,to,stance})=>
  pair('<span>'+factionMark(id,18)+' '+partyName(id)+'</span>',
   from===to?'<span>'+stance+' '+factionSigned(from)+'</span>':'<span>'+factionSigned(from)+' → <b class="'+factionTone(to-from)+'">'+factionSigned(to)+'</b></span>')).join('')+'</section>'
}
function civilEnding(page=0){
 const f=g.civil.final
 const defense=D.civilization.defense.active(g)
 const {key,name,shots,script,records}=defense?defenseEpilogue(g):economyEpilogue(g)
 const [time,title,story,last]=shots[page]
 const facts=endingFacts(g,key)
 const summary='<section class="filmResult"><b>'+facts.result+' · '+(defense?'国家防务':'全国供给')+'</b><p>'+facts.text+'</p></section>'
 const order=f.result&&f.choices.at(-1)?.title||(defense?'国家防务':'全自动经济')
 const archive=records?'<ol class="filmHistory">'+records.map(line=>'<li>'+line+'</li>').join('')+'</ol>':''
 const controls=page?
  '<details><summary>'+(records?'本局足迹与决策':'回顾决策')+'</summary>'+archive+filmBacking(f.backing)+civilRecord()+'</details><div class="filmActions">'+
  B('epilogue 0','重温尾声','btn')+B('page 0','回顾总部','btn')+B('reset',trial>0?'重新试玩':'重新开始','primary')+'</div>':
  B('epilogue 1','后日谈　·　'+shots[1][0]+' ›','primary wide')
 popup(name,'<section class="film"><canvas width="320" height="128" aria-label="'+title+'"></canvas>'+
  '<div class="filmText">'+pair('<b>'+time+'</b>',page?'尾声　Ⅱ':order)+
  '<h3>'+title+'</h3><p>'+story+'</p><p class="filmLine">'+last+'</p>'+(page?'':summary)+controls+'</div></section>')
 dialog.dataset.layer='epilogue'
 modalFrame=epilogueScene(dialog.querySelector('.film canvas'),key,!!page,script)
}
