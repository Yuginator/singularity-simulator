'use strict'
// Reading a story is passive. Gameplay uses its publication date, not clicks.
const worldTopics=[['','全部'],['a','Anthropic'],['p','政策与法规'],['i','行业'],['s','安全研究']]
function localImpact(key){
 const t=g.lines[D.PRODUCT.GOVERNMENT]
 switch(key){
  case 'review':return !D.world.billOpen(g,4)?'':D.law(g,D.LAW.SAFETY)?'前沿模型安全法已生效':g.bill?.id===4?'议会正在审议前沿模型安全法':'议会可审议前沿模型安全法'
  case 'pilot':return D.world.canPilot(g,D.PRODUCT.GOVERNMENT)?'企业智能体可申请一美元试点':t.pilotLeft?'一美元试点还剩 '+t.pilotLeft+' 周':''
  case 'contract':return t.pilot==='trial'?'试点客户可能要求修改合同':t.pilot==='civil'?'仅限民用 · 企业智能体获客 ×1.5':t.pilot==='full'?'扩大采购 · 企业智能体收入 +25%':''
  case 'incident':return g.company.protocol==='review'?'自我改进已加入人工复核':g.company.protocol==='auto'?'自我改进保留自动放行':g.rights[D.POWER.SELF]?'对齐度偏低时，自我改进可能越界':''
  default:return ''
 }
}
function worldWire(news,category){
 const items=WorldChronicle.archive(g),latest=items[0]
 const local=news?B(category==='议会'&&g.bill&&access().politics?'page 6':'page 7',I('pulse')+'<span>'+news+'</span>','localWire'):''
 if(!latest)return local?'<div class="wireDock">'+local+'</div>':''
 const before=WorldChronicle.cutoff({...g,week:g.week-1})
 const count=items.filter(s=>s.date>before).length
 const recent=latest.date>WorldChronicle.cutoff({...g,week:g.week-5})
 const headline=recent?latest.title:'世界编年史'
 const stamp=recent?latest.date.slice(5).replace('-',' / '):latest.year+' 年'
 const front='<span class="wireStamp">'+I('globe')+(count?'本周 '+count+' 条':recent?'世界快讯':'往期新闻')+
  '<time>'+stamp+'</time></span><b>'+headline+'</b>'
 return '<div class="wireDock">'+B('chronicle',front,'worldWire'+(count?' fresh':''))+local+'</div>'
}
function openChronicle(year,group=0){
 const items=WorldChronicle.archive(g)
 const years=[...new Set(items.map(s=>s.year))].reverse()
 const current=years.includes(year)?year:years.at(-1)
 const rows=items.filter(s=>s.year===current&&(!group||s.tags.includes(worldTopics[group][0])))
 const tabs=years.map(y=>B('chronicle '+y+' '+group,y,'wireYear'+(y===current?' selected':''))).join('')
 const filters=worldTopics.map(([,name],i)=>
  B('chronicle '+current+' '+i,name,'wireFilter'+(i===group?' selected':''))).join('')
 const entries=rows.map((s,index)=>{
  const impact=localImpact(s.key)
  const date=s.date.slice(5).replace('-',' / ')
  return '<details class="wireStory wireGroup'+(s.tags.includes('s')?4:s.tags.includes('p')?2:s.tags.includes('a')?1:3)+'"'+(index?'':' open')+'>'+
   '<summary><time datetime="'+s.date+'">'+date+'</time><b>'+s.title+'</b><small>'+s.source+'</small></summary>'+
   '<div><p>'+(s.context?'<em>'+s.context+'</em>':'')+s.body+'</p>'+
    (impact?'<aside>本局 · '+impact+'</aside>':'')+'<a href="'+s.url+'" target="_blank" rel="noopener noreferrer">查看原文 ↗</a></div></details>'
 }).join('')
 const theme={2024:'从聊天机器人到政府供应商',2025:'谁在为 AI 买单？',2026:'谁能叫停下一轮训练？'}
 const hero='<div class="wireHero"><canvas width="390" height="56" aria-hidden="true"></canvas><div>'+
  '<small>'+(theme[current]||'世界编年史')+'</small><b>'+(current||'2022')+'<span> 年</span></b></div></div>'
 const controls='<div class="wireControls"><div>'+tabs+'</div><div>'+filters+'</div></div>'
 const empty=items.length?'本年没有匹配的新闻。':'还没有新闻。'
 popup('世界编年史',hero+(items.length?controls:'')+
  '<section class="wireArchive">'+(entries||noteLine(empty))+'</section>')
 dialog.dataset.layer='chronicle'
 drawNewsSky(dialog.querySelector('.wireHero canvas'),current||2022)
}
// Pixel-art radio mast and city. The city gains height as the years pass.
function drawNewsSky(canvas,year){
 const {c,r,line,star}=painter(canvas)
 const age=Math.max(0,year-2023)
 const tint=['#ef9872','#d985a1','#9a88ec','#48cad6'][age]
 const sky=c.createLinearGradient(0,0,0,55)
 sky.addColorStop(0,'#171937');sky.addColorStop(.56,'#474878');sky.addColorStop(1,tint)
 c.fillStyle=sky;c.fillRect(0,0,390,56)
 for(let i=1;i<63;i++)r((i*167)%390,(i*i*7)%33,1,1,'#adbae2')
 for(let y=-14;y<=14;y++){
  const x=Math.floor(Math.sqrt(196-y*y))
  if(y<4||y%3)r(269-x,28+y,2*x+1,1,y>6?tint:'#ffe0a0')
 }
 for(let layer=0;layer<3;layer++){
  const ink=['#535087','#343563','#171c3d'][layer]
  for(let i=0;i<49;i++){
   const x=i*9-layer*4,h=4+((i*19+layer*13)%23)*(1.05-layer*.32+age*.1)
   const y=56-Math.floor(h)
   r(x,y,8,33,ink)
   if(i%3===1)r(x+3,y-4,1,4,ink)
   for(let j=y+2;j<56;j+=3)if((i+j)%4)r(x+2,j,3,1,(i+j)%2?tint:'#ffcc91')
  }
 }
 for(let i=4;i<22;i+=5)for(let j=-i;j<=i;j++){
  const x=Math.round(Math.sqrt(i*i-j*j))
  if(Math.abs(j)<i*.73)for(const dir of [-1,1])r(327+dir*x,15+j,1,1,'#ffe8a6')
 }
 for(const sign of [-1,1]){
  line(327,16,327+sign*9,55,'#10152e',2)
  for(let y=25;y<52;y+=7)line(327+sign*Math.floor((y-16)/5),y,327-sign*Math.floor((y-9)/5),y+7,'#121935')
 }
 r(322,24,11,2,'#13172c');star(327,15,3,'#ffb06e');r(327,15,1,1,'#fff5c3')
}
