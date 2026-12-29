'use strict'
function starTag(k){
 const n=g.candidates[k][1][4]
 return n<70?'':'<span class="starTag">'+term('声望','★ '+n,k)+'</span>'
}
function credits(k){
 const cv=D.launches.portfolio(g,k),n=g.candidates[k][1][4]
 const works=Object.keys(cv?.works||{})
 return pair('<b class="gold">★ '+D.launches.fame(n)+'</b>',cv?'主导发布 '+cv.shows+' 次 · 现象级 '+cv.hits+' 次':'')+
  (works.length?row(term('代表作'),works.map(id=>products[id][0]).join('、')):'')
}
function debutLine(show){
 const {id,level,host}=show
 if(host.stage)return ['', '“这一次，我来演示。你帮我看看还有什么没想到的。”',
  '“过去总有人站在这里介绍我。今天，我自己来。”','“请抬头看。今天，全世界都是我的会场。”'][host.stage]
 if(id===D.PRODUCT.CODE&&level===3)return '“给它一张需求单。等会儿，我们一起验收。”'
 if(id===D.PRODUCT.CODE&&level===6)return '“做完这一版，整个团队就下班了。明天也不用来。”'
 return products[id][5][level-1][1]
}
function premiereStage(show,caption,body,locked){
 const {id,host,level}=show
 const role=host.stage?stages[host.stage]+(host.stage===1?' · 现场演示':' · 主持') :
  host.k<0?'亲自发布':D.launches.fame(host.fame)
 const face=host.stage?I('mind'):art('face'+host.face,30)
 const presenter=face+'<b>'+host.name+'</b><span>'+role+'</span>'+
  (host.k>=0?'<b class="gold">'+term('声望','★ '+host.fame)+'</b>':'')+(host.signature?term('代表作','★ 代表作'):'')
 const stage='<div class="keyArt"><canvas width="340" height="118" id="keyCanvas"></canvas>'+
  '<div class="keyScreen">'+appArt(id,56)+'<small>'+products[id][0]+'</small><strong>'+products[id][5][level-1][0]+'</strong></div></div>'
 popup(caption,stage+'<div class="keyBody"><div class="keyPresenter">'+presenter+'</div>'+body+'</div>',locked,locked)
 dialog.dataset.layer='keynote'
 modalFrame=keynoteScene($('keyCanvas'),show)
 modalFrame(0)
}
function updateDebutPrice(draft){
 const selected=draft.price??D.pricing.tier(g.lines[draft.id])
 for(const b of dialog.querySelectorAll('.debutMode'))b.setAttribute('aria-pressed',Number(b.value)===selected)
 $('debutHint').textContent=serviceNote(draft.id,1,selected)
}
function debutPicker(id){
 const buttons=D.pricing.modes.map(k=>
  '<button class="debutMode" value="'+k+'" data-do="debutPrice '+id+' '+k+'">'+
  '<b>'+D.pricing.tiers[k][0]+'</b><small>'+priceRate(k)+'</small></button>').join('')
 return '<div class="bizTitle">商业模式<small>4 周后可调价</small></div>'+
  '<div class="debutModes" role="group" aria-label="商业模式">'+buttons+'</div>'+
  '<div id="debutHint" aria-live="polite"></div>'
}
function premiereChoice(draft){
 const {id,level,fees,host}=draft
 const copy=[
  '直接上线，声望不降',
  '靠产品实力赢口碑',
  '明星带来曝光，失手会掉声望'
 ]
 const opts=fees.map((fee,mode)=>{
  const why=mode===2 && host.stage===1?'需 ASI 主持':fee>g.cash?'资金不足':''
  return B('premiere '+id+' '+mode,'<strong>'+D.launches.modes[mode]+'</strong>'+
   '<b class="'+(fee?'gold':'green')+'">'+(why||(fee?dollars(-fee):'$0'))+'</b>'+
   '<small>'+copy[mode]+'</small>','keyOption',!!why)
 }).join('')
 const pending=g.premieres.length
 const tag=(pending>1?' · 还有 '+(pending-1)+' 场':'')
 premiereStage(draft,'新品发布'+tag,
  (level===1?debutPicker(id):'<div class="keyWords">'+debutLine(draft)+'</div>'+row('商业模式',priceName(g.lines[id])))+
  '<div class="bizTitle">'+term('发布效果','选择宣发方式')+'<small>现金 '+money(g.cash)+'</small></div>'+
  '<div class="keyOptions">'+opts+'</div>',true)
 if(level===1)updateDebutPrice(draft)
}
function premiereSummary(run){
 const {id,host,level,grade,customers,delta}=run
 return '<div class="keySummary">'+appArt(id,23)+'<b>'+products[id][5][level-1][0]+'</b>'+
  '<span>'+host.name+(delta?' ★ '+signed(delta):'')+'</span><b class="'+(grade<2?'red':grade>=4?'gold':'green')+'">'+D.launches.grades[grade]+'</b>'+
  '<small>新客 '+Math.round(customers)+' 人 / 万人</small></div>'
}
function premiereReview(run,locked=false){
 const {grade,host,customers,before,mode,samples,gap,cost}=run
 const why=gap>0?'产品评分领先 '+gap+' 分':gap<0?'产品评分落后 '+Math.abs(gap)+' 分':'产品评分与竞品持平'
 const notes=['首批用户发现，直播里演示的功能很难复现。','尝鲜的人来了，很少有人推荐给朋友。','老客户更新了版本，圈外人没怎么注意。','首批用户把试用链接发给了同事。','用户录的演示视频，比官方广告传得还快。','发布才过四周，同行都在模仿这款产品。']
 const bars=samples.map((n,i)=>'<div><b>'+Math.round(n)+'</b><i style="height:'+Math.max(2,Math.round(30*n/Math.max(...samples,1)))+'px"></i><small>第 '+(i+1)+' 周</small></div>').join('')
 const effects=[run.delta&&label(host.name+' 声望 '+signed(run.delta),run.delta>0?'gold':'red'),run.signature&&term('代表作','★ 新代表作'),run.support&&label('公众支持 '+signed(round(run.support)),'red')].filter(Boolean)
 premiereStage(run,D.launches.modes[mode]+' · 四周后',
  '<div class="keyReview"><div><h2 class="'+(grade<2?'red':'gold')+'">'+D.launches.grades[grade]+'</h2>'+notes[grade]+
  '<small>'+why+'　'+(cost?'支出 '+money(cost):'免费')+'</small></div><div><b>新客 '+Math.round(customers)+' 人 / 万人</b>'+
  '<div class="keyGraph">'+bars+'</div>'+(before!=null?'<small>此前每周约 '+Math.round(before/4)+' 人 / 万人</small>':'')+'</div></div>'+
  (effects.length?'<div class="keyAwards">'+effects.join('　')+'</div>':'')+
  B(locked?'finishReview':'close','知道了','primary wide'),locked)
}
function premiereStatus(id){
 const line=g.lines[id],run=line.premiere,last=line.lastPremiere
 const lost=line.prLossWeeks||0
 return (run?row(term('发布效果',D.launches.modes[run.mode]),run.host.name+' · 余 '+(4-run.samples.length)+' 周'):
  last?B('review '+id,D.launches.modes[last.mode]+' · '+D.launches.grades[last.grade]+' ›','link'):'')+
  (lost>0?row('负责人离职',label('获客 −25% · 余 '+lost+' 周','red')):'')
}
