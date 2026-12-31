// Presentation only. Always read the committed outcome, including on replay.
function civilEnding(page=0){
 const f=g.civil.final
 const defense=D.civilization.defense.active(g)
 if(!defense&&f.result&&!f.vote)return g.end==='won'?victory():popup('全自动经济 · 终局',row('赞成票',f.result.yes+' 席')+B('reset','重新开始','primary wide gap'))
 const {key,name,shots}=defense?defenseEpilogue(g):economyEpilogue(g)
 const [time,title,story,last]=shots[page]
 const facts=endingFacts(g,key)
 const summary='<section class="filmResult"><b>'+facts.result+' · '+(defense?'国家防务':'全国供给')+'</b><p>'+facts.text+'</p></section>'
 const order=f.result&&f.choices.at(-1)?.title||(defense?'国家防务':'全自动经济')
 const record=f.vote?row(D.civilization.name(g,f.firm)+' · 授权案'+(f.vote.passed?'通过':'否决'),f.vote.yes+' 票赞成'):''
 const controls=page?
  '<details><summary>回顾决策</summary>'+record+civilRecord()+'</details><div class="filmActions">'+
  B('epilogue 0','重温尾声','btn')+B('page 0','回顾总部','btn')+B('reset',trial>0?'重新试玩':'重新开始','primary')+'</div>':
  B('epilogue 1','后日谈　·　'+shots[1][0]+' ›','primary wide')
 popup(name,'<section class="film"><canvas width="320" height="128" aria-label="'+title+'"></canvas>'+
  '<div class="filmText">'+pair('<b>'+time+'</b>',page?'尾声　Ⅱ':order)+
  '<h3>'+title+'</h3><p>'+story+'</p><p class="filmLine">'+last+'</p>'+(page?'':summary)+controls+'</div></section>')
 dialog.dataset.layer='epilogue'
 modalFrame=epilogueScene(dialog.querySelector('.film canvas'),key,!!page)
}
