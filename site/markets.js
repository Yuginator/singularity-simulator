// Market portraits use a fixed seed so opening the map never changes the simulation.
function district(canvas,i){
 const {r,line,oval,star}=painter(canvas)
 const [sky,haze,horizon,far,mid,light,glow]=[
  ['#121d53','#3e669b','#ff9094','#53548a','#233c6f','#69f5ff','#f988ca'],
  ['#2e3661','#b46882','#ffce7d','#975975','#53395d','#ffd184','#fe8963'],
  ['#163462','#3b98ae','#ffdfbd','#528998','#255477','#86fff4','#ff767e'],
  ['#35244c','#ad4852','#ffa857','#964651','#532d49','#ffc06e','#ff7443'],
  ['#100e3a','#4c449c','#c782e6','#605399','#302b68','#83dbff','#d094ff'],
  ['#212a61','#62679c','#ffa993','#70638b','#353e6b','#ffe1a4','#89bdff'],
  ['#1a1049','#652695','#fa639e','#693779','#321b5a','#81faff','#ff78c6']
 ][i]
 const dark='#101930',shadow='#212846',cream='#ffe6b4'
 let seed=531+i*131
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
 const roof=(x,y,a,b,col)=>{for(let j=0;j<b;j++){const w=Math.round(a*(j+1)/b);r(x-w,y+j,2*w+1,1,col)}}
 const cross=(x,y,n,col)=>{r(x-n,y-3*n,n*2,n*6,col);r(x-3*n,y-n,n*6,n*2,col)}
 const windows=(x,y,w,h,col)=>{
  for(let j=0;j<h;j+=4)for(let k=0;k<w;k+=4)r(x+k,y+j,2,2,rand(4)?col:shadow)
 }
 for(let j=0;j<56;j++){
  r(0,j,176,1,j<28?sky:haze)
  r(0,j,176,1,(j<28?haze:horizon)+Math.round(j%28*255/28).toString(16).padStart(2,'0'))
 }
 for(let n=0;n<46;n++)r(rand(176),rand(28),1,1,'#ffffff99')
 const sunX=[85,140,84,145,146,79,59][i]
 oval(sunX,i===4?19:32,i===4?7:11,i===4?7:11,i===4?'#d4edff':'#ffebb6')
 if(i===4){oval(149,17,6,6,'#443c8d');star(85,12,2,cream);line(93,19,104,12,'#87deff')}
 else for(let n=0;n<21;n++){
  const x=rand(174),y=16+rand(24)
  r(x,y,8+rand(30),2,horizon+'77');r(x+4,y-1,9,1,'#ffffff44')
 }
 // Three planes of hills, distant buildings and a foreground skyline.
 for(let x=0;x<176;x++){
  const top=43+5*Math.sin(x*.07+i)+3*Math.cos(x*.16)+rand(2)
  r(x,top,1,75-top,far)
 }
 for(let x=0;x<176;){
  const w=4+rand(9),y=46+rand(11)-(i===0?rand(18):0)
  r(x,y,w,72-y,mid);r(x+1,y-2,w-3,2,mid)
  for(let a=x+2;a<x+w-1;a+=3)for(let b=y+3;b<68;b+=4)if(rand(2))r(a,b,1,1,light)
  x+=w+1
 }
 if(i===0){
  // Communications mast, antenna rings and illuminated data towers.
  for(const [x,y,w] of [[53,34,13],[75,47,14],[92,36,11],[138,29,13],[155,42,10]]){
   r(x,y,w,66-y,dark);r(x+1,y,w-3,65-y,shadow);r(x+2,y-3,w-6,3,dark)
   r(x+2,y,w-4,1,glow);r(x+w-1,y,1,62-y,light)
   for(let j=y+3;j<65;j+=4)r(x+2,j,rand(w-5)+2,1,rand(2)?light:glow)
  }
  for(const d of [-1,1]){
   line(119,23,119+13*d,63,dark,3);line(119,25,119+12*d,63,light)
   for(let n=0;n<3;n++){
    const x=119+d*(6+n*4)
    line(x,13-n*2,x+3*d,16-n*2,light);line(x+3*d,16-n*2,x+3*d,19+n*2,light);line(x+3*d,19+n*2,x,22+n*2,light)
   }
  }
  r(117,6,5,58,dark);r(119,5,1,58,cream);star(119,6,2,glow)
  for(const [y,w] of [[17,4],[27,10],[34,6],[49,8]]){
   oval(119,y,w,4,dark);r(119-w,y-1,2*w+1,2,light);r(120-w,y+2,2*w-2,1,glow)
  }
 }else if(i===1){
  // Campus clock tower and arched lecture halls.
  r(64,44,94,22,'#803f52')
  for(const x of [61,124]){
   roof(x+18,31,21,12,shadow);r(x,43,38,2,cream);r(x,55,38,2,glow)
   for(let k=x+4;k<x+36;k+=7){oval(k,50,2,3,light);r(k-2,50,5,4,light);r(k-2,59,5,6,cream);r(k,47,1,7,mid)}
  }
  r(99,23,24,44,mid);r(101,24,16,41,'#c2745b');r(101,25,2,39,light)
  roof(111,4,15,19,shadow);r(111,3,1,14,cream);r(95,22,33,2,cream);r(97,40,29,2,light)
  oval(111,32,7,7,dark);oval(111,32,6,6,cream);line(111,32,111,28,mid);line(111,32,114,34,mid)
  oval(111,55,6,7,shadow);r(105,55,13,11,shadow);r(107,56,9,9,light)
 }else if(i===2){
  // Emergency department with glass curtain walls.
  for(const [x,y,w] of [[63,37,36],[129,33,31],[93,18,43]]){
   r(x,y,w,50,'#93bfce');r(x+w-8,y,8,50,'#50789b');r(x-2,y,w+4,2,'#f7f9ee')
   for(let j=y+6;j<61;j+=7){
    r(x+2,j,w-12,5,mid);r(x+2,j,w-12,1,dark)
    for(let a=x+4;a<x+w-12;a+=5)r(a,j+2,3,2,rand(3)?light:cream)
   }
  }
  r(104,10,20,22,'#f7f9ee');cross(114,21,2,glow)
  r(95,53,40,11,shadow);r(91,52,48,3,glow);r(103,56,24,9,light);r(114,56,2,9,shadow)
  r(76,57,16,9,'#e2f6ff');r(92,60,6,6,cream);r(87,55,4,2,glow);cross(84,61,1,glow)
  for(const x of [79,94])oval(x,66,2,2,dark)
 }else if(i===3){
  for(const x of [77,91,102]){
   const y=19+rand(9)
   for(let k=0;k<8;k++)oval(x+3+k*4,y-k*3-3,4+k,3+k/2,'#332c5180')
   r(x,y,7,36,shadow);r(x+5,y,2,36,glow);r(x-1,y,9,2,dark)
   for(let j=4;j<19;j+=8)r(x,y+j,7,3,'#d87a59')
  }
  for(let x=60;x<125;x+=20){
   for(let j=0;j<20;j++)r(x+j,49-Math.floor(j/2),1,28,dark)
   r(x+2,51,16,1,glow);windows(x+3,54,15,8,light)
  }
  r(139,19,5,47,shadow);r(112,20,54,3,dark);line(114,20,141,9,dark);line(141,9,165,20,dark)
  r(140,9,2,12,dark);r(112,23,9,5,mid);r(156,23,1,18,dark);r(149,41,15,7,glow)
  for(let x=124;x<172;x+=16)r(x,58-rand(6),15,12,rand(2)?glow:far)
 }else if(i===4){
  // A mountaintop observatory and two radio telescopes.
  for(let x=0;x<176;x++)r(x,59+6*Math.sin(x*.04)+rand(2),1,20,shadow)
  oval(114,43,24,23,'#98bdef');oval(109,43,20,23,'#c1e1ff')
  for(let j=0;j<20;j++)r(115+j*.85,21+j,6,2,mid)
  r(87,42,54,21,mid);r(86,41,56,3,light);windows(92,48,44,6,glow)
  line(102,32,86,18,shadow,6);line(104,32,88,16,'#8dbffd',2);line(84,20,91,13,light,2)
  for(const x of [68,154]){
   line(x,42,x-5,59,dark,2);line(x,42,x+5,59,dark,2)
   for(let k=-10;k<11;k++)line(x+k,43-k*k*.08,x+k,45-k*k*.08,'#e1deff')
   line(x,43,x,34,light);star(x,33,2,glow)
  }
 }else if(i===D.MARKET.ENTERTAINMENT){
  // Open-air cinema with a neon marquee and two searchlights.
  for(const [x,d] of [[78,1],[144,-1]]){
   for(let k=0;k<9;k++)line(x,54,x+d*(47+k),6,'#fff6db30')
   star(x,54,3,cream)
  }
  r(77,22,68,42,dark);r(79,24,64,35,glow);r(81,26,60,31,shadow)
  for(let k=0;k<16;k++)r(82+4*k,27,2,2,cream)
  for(let k=0;k<12;k++)r(106+k,33+Math.floor(k/2),1,15-2*Math.floor(k/2),light)
  for(const x of [67,147]){
   r(x,39,9,28,dark);r(x+2,41,5,24,mid)
   for(let j=0;j<4;j++)r(x+2,42+j*6,5,2,glow)
  }
  r(74,54,74,13,dark);r(74,54,74,2,light);r(76,57,70,1,glow)
  for(let x=78;x<146;x+=6)r(x,60,4,6,x%4?glow:cream)
  star(139,20,3,cream);star(90,14,2,light)
 }else{
  r(110,5,1,13,cream);r(111,5,10,5,glow)
  oval(110,32,18,18,'#7da8c9');oval(106,32,14,18,'#aad5de')
  for(const x of [101,107,113,119])r(x,20,2,11,'#6984ab')
  r(106,12,9,5,light);r(89,30,43,4,cream);r(94,34,33,9,shadow)
  r(61,43,99,20,mid);r(60,41,101,3,light)
  for(let x=65;x<=157;x+=6)r(x,46,3,15,cream)
  roof(110,30,34,14,cream);roof(110,33,26,10,mid);star(110,39,3,light)
  r(76,44,70,18,shadow)
  for(let x=80;x<=142;x+=10){r(x,44,5,18,light);r(x,45,2,15,cream)}
  for(let k=0;k<3;k++)r(76-k*5,62+2*k,70+k*10,2,k%2?mid:cream)
 }
 r(0,68,176,4,dark)
 for(const x of [0,10,18,36,47,56,165,173]){
  const y=48+rand(16)
  r(x,y,3,67-y,dark);oval(x,y,7,8,dark);oval(x-2,y-3,5,4,shadow)
 }
 for(let x=0;x<176;x+=2+rand(10))r(x,69,rand(4)+1,1,rand(2)?light:glow)
}

function marketReport(i,report){
 const m=g.markets[i],out=report.f.outputs[i]
 const ids=D.catalog(g).filter(id=>!D.nonCommercial(id)&&products[id][1]===i)
 const lines=ids.map(id=>report.lines[D.productJob(id)])
 const running=ids.some(id=>g.lines[id].run),waiting=ids.some(id=>g.lines[id].wait)
 const live=!!out.growth
 const loss=live&&m.flow?.net<0
 const status=loss?'客户流失':owns(g,i)?'已主导':live?'竞争中':
  running?'研发中':waiting?'等待续研':ids.some(id=>!gate(g,D.productJob(id)))?'可研发':ids.length?'需突破':'未进入'
 return {i,m,out,ids,live,loss,status,net:totalOf(lines,'net'),income:totalOf(lines,'income'),cost:totalOf(lines,'cost')}
}
// Firm colors stay fixed across sectors, share bars and the comparison table.
const firmColors=['#61f1c7','#edaf69','#98aaff','#e393cd','#55c4ee','#f18a71','#bd98f5','#475873']
function shareStrip(out){
 return '<span class="shareTrack" aria-hidden="true">'+out.board.map(r=>r.share?
  '<i style="background:'+firmColors[r.firm]+';width:'+r.share+'%"></i>':'').join('')+'</span>'
}
function firmArt(r){
 return r.firm<g.foes.length+1?art('r'+r.firm,18):'<span class="oldTech">◆</span>'
}
function shareText(m,i){
 return !m.share&&D.audience.count(m,i)?'&lt;0.1%':m.share+'%'
}
function shareDelta(share,delta){
 if(!delta)return ''
 const values=round(share-delta)+'% → '+share+'%'
 return '<span class="shareDelta '+(delta>0?'green':'red')+'" data-tip="'+values+'" aria-label="'+values+'">'+
  (delta>0?'▲ ':'▼ ')+Math.abs(delta)+'</span>'
}
function standings(out,m){
 if(!out.frontier)return ''
 const rows=out.board.filter(r=>r.items.length||r.share>0).sort((a,b)=>b.share-a.share)
 return '<div class="standings"><div class="standing captions"><span>公司</span><span>份额</span>'+term('产品竞争力','竞争力')+term('新客选择','新客偏好')+'</div>'+
 rows.map(r=>{
  const delta=m.flow?.changes[r.firm]
  const info=r.items.map(p=>{
   const pilot=p.pilotLeft?label('一美元试点 · '+p.pilotLeft+' 周','gold'):''
   return '<div class="offerDetail"><div class="between"><b>'+(visibleStep(p.id,0)?products[p.id][0]:rivalProduct(p.id,0))+' · '+p.lv+'/'+D.limit(p.id)+'　'+D.pricing.tiers[p.price][0]+'</b>'+pilot+'</div>'+
    '<div class="breakdown">'+p.parts.map((v,i)=>'<span>'+term(D.acquisitionNames[i])+'<b>'+v+'</b></span>').join('')+'</div>'+
    '<small>竞争力 '+p.score+'　·　新客偏好 '+round(100*p.interest/r.interest*r.choice)+'%</small></div>'
  }).join('')
  const headline='<span class="companyName">'+firmArt(r)+D.firmName(g,r.firm)+'</span><b>'+(!r.share&&r.users?'&lt;0.1%':r.share+'%')+'</b><span>'+r.score+'</span><span>'+round(100*r.choice)+'%</span>'
  const sub=shareDelta(r.share,delta)+
   (r.items.some(p=>p.pilotLeft)?label('试点中','gold'):'')
  return '<details style="--firm:'+firmColors[r.firm]+'"><summary><span class="standing">'+headline+'</span>'+
   (sub?'<span class="standingNote">'+sub+'</span>':'')+'</summary>'+
   (info||noteLine(r.firm<=g.foes.length?'产品已停运':'提供传统的专用 AI 工具。'))+(r.firm>0&&r.firm<=g.foes.length?B('rivalBook '+(r.firm-1),'公司详情 ›','link'):'')+'</details>'
 }).join('')+'</div>'
}
function customerFlow(m,i){
 const f=m.flow
 const metric=(k,n,signed=true)=>'<span><small>'+k+'</small><b class="'+(!signed||!n?'':n>0?'green':'red')+'">'+userCount(n,signed)+'</b></span>'
 const active=D.audience.count(m,i)
 const head=metric('当前用户',active,false)
 const habits=[
  '用户试新快，换产品也快。',
  '学校推广新工具需要时间，学生用惯后很少换。',
  '医院要先做验证，投入使用后很少换供应商。',
  '企业先试点再推广，换掉整套系统的成本较高。',
  '实验室会先验证结果，再把工具推广到更多课题组。',
  '政府采购最慢，签约后也最少更换供应商。',
  '热门内容能迅速吸引观众，观众也更容易转投其他平台。'
 ]
 if(!f)return '<div class="userFlow">'+head+'</div>'
 const gain=f.fresh+f.incoming+Math.max(0,f.event||0),loss=f.outgoing-Math.min(0,f.event||0)
 const net=metric('净增长',gain-loss)
 const movers=f.exchanges.map((n,i)=>[n,i+1]).filter(([n])=>n).sort(([a],[b])=>Math.abs(b)-Math.abs(a))
 const chart=[['首次使用 AI',f.fresh],['从同行转入',f.incoming],['转投同行',-(f.outgoing-(f.cancelled||0))]]
 if(f.cancelled)chart.push(['涨价后退订',-f.cancelled])
 if(f.event)chart.push(['事件',f.event])
 return '<div class="userFlow">'+head+metric('上周新增',gain)+metric('上周流失',-loss)+net+'</div>'+
  '<details class="customerFlow"><summary>用户去向<small>行业容量 '+headcount(D.audience.sectors[i].size)+'</small></summary>'+
  '<small class="flowReason">'+habits[i]+'</small>'+
  '<div class="flowParts">'+chart.map(([name,n])=>'<span>'+name+' '+label(userCount(n,true),n<0?'red':'green')+'</span>').join('')+'</div>'+
  movers.map(([n,i])=>pair('<small>'+D.firmName(g,i)+'</small>',label((n>0?'净转入 ':'净转出 ')+userCount(Math.abs(n)),n<0?'red':'green'))).join('')+
  (m.delta<0&&f.net>0?'<small class="flowReason">用户增加了，但同行增长更快。</small>':'')+'</details>'
}
function responseTo(out){
 const ours=out.board[0].best
 const foe=out.board.slice(1).filter(r=>r.best).sort((a,b)=>b.choice-a.choice)[0]
 if(!ours||!foe)return ''
 const theirs=foe.best
 const diff=theirs.parts.map((v,j)=>(v-ours.parts[j])*D.weights[j])
 const axis=diff.indexOf(Math.max(...diff))
 if(diff[axis]<=0)return ''
 const action=['project '+ours.key,'project '+(5+ours.id),'project 3','page 6','lead '+(5+ours.id)][axis]
 const remedy=['提升'+skills[ours.key],'升级产品','提升效率','提升支持',g.lines[ours.id].lead===-1?'指派负责人':'换负责人'][axis]
 return '<div class="gapAdvice"><span>对比'+D.firmName(g,foe.firm)+'，'+D.acquisitionNames[axis]+'落后 '+round(theirs.parts[axis]-ours.parts[axis])+' 点</span>'+
  (axis===3&&!access().politics?'':B(action,remedy+' ›','link'))+'</div>'
}
// Compare live actions only. Forecasts and pre-simulated trial weeks should
// never interrupt the player or affect the order of the simulation.
function marketAction(action,...args){
 const before=g.markets.map(m=>m.share)
 const ok=action(g,...args)
 if(!ok||g.end)return ok
 const changes=[]
 g.markets.forEach((m,i)=>{
  if(owns(g,i)!==(before[i]>50))changes.push({i,from:before[i],to:m.share})
 })
 if(D.civilization.defense.active(g)){
  for(const {i,to} of changes)D.log(g,'市场',markets[i][0]+'市场 · '+(to>50?'获得':'失去')+'「'+markets[i][1]+'」')
  return ok
 }
 if(changes.length)g.queue.splice(g.queue[0]?.kind==='bridge'?1:0,0,{kind:'marketRewards',changes})
 return ok
}
function rewardEffect(i){
 return marketStats[i].map(([name,value])=>name+' '+value).join('<br>')
}
function rewardHelp(i){
 const active=owns(g,i)
 return '<strong>'+markets[i][0]+' · '+markets[i][1]+'</strong><b>'+rewardEffect(i)+'</b>'+
  '<span>'+(active?'已生效 · 公司份额 ≤50% 时失效':'公司份额 >50% 时生效')+'</span>'
}
function rewardReport(changes){
 return '<div class="rewardReport">'+changes.map(({i,from,to})=>{
  const gained=to>50
  return '<div class="rewardChange '+(gained?'gained':'lost')+'">'+
   '<canvas width="176" height="72" data-district="'+i+'" aria-hidden="true"></canvas>'+
   '<div>'+pair('<b>'+markets[i][0]+'市场</b>',from+'% → '+to+'%')+
   '<div class="rewardTitle">'+emblem('flag')+(gained?'获得':'失去')+'「'+markets[i][1]+'」</div>'+
   '<small>'+(gained?'':'已失效 · ')+rewardEffect(i)+'</small></div></div>'
 }).join('')+'</div>'+noteLine('公司份额 >50% 时获得奖励，≤50% 时失效。')
}
function districtCard(s){
 const {i,m,out,ids,live,loss,status,net,cost}=s
 const owned=owns(g,i)
 const tone=loss?'red':owned||status==='可研发'?'green':['需突破','等待续研'].includes(status)?'gold':''
 const change=shareDelta(m.share,m.delta)
 const scene='<span class="districtArt"><canvas width="176" height="72" data-district="'+i+'" aria-hidden="true"></canvas>'+
  '<span class="districtTitle"><b>'+markets[i][0]+'</b><span>AI 渗透率 '+m.use+'%</span></span>'+
  (status==='竞争中'||status==='未进入'?'':'<span class="sectorState '+tone+'">'+status+'</span>')+'</span>'
 const stats=live||cost?
  '<span class="marketNumbers"><span><small>用户</small><b>'+userCount(D.audience.count(m,i))+'</b></span>'+
  '<span><small>公司份额</small><b>'+shareText(m,i)+'</b>'+change+'</span>'+
  '<span><small>周净利</small><b>'+shortProfit(net)+'</b></span></span>':
  '<span class="marketFoe">'+(out.frontier?firmArt(out.leader)+D.firmName(g,out.leader.firm)+(access().market(i)?'<small>'+out.leader.share+'%</small>':''):'<small>仅有传统工具</small>')+'</span>'
 const reward='<button class="sectorReward" data-term="主导市场" data-reward="'+i+'">'+
  emblem('flag')+'<b>'+markets[i][1]+'</b><small>'+(owned?'已生效':'主导奖励')+'</small></button>'
 return '<div class="district'+(owned?' ruled':'')+(loss?' losing':'')+(!ids.length?' quiet':'')+'">'+
  B('sector '+i,scene+'<span class="districtBody">'+stats+'</span>','districtOpen')+reward+'</div>'
}
function world(){
 const report=D.operations(g)
 const sectors=markets.map((_,i)=>marketReport(i,report)).filter(s=>s.ids.length||access().market(s.i))
 const trends=sectors.filter(s=>hasTrend(s.i))
 const chart=showTrends&&trends.length
 const count=D.dominates(g)
 return '<div class="marketGoal">'+emblem('flag')+term('主导市场')+'<b>'+(count+' / '+markets.length)+'</b>'+
  (trends.length?B('trends',I(chart?'home':'pulse')+(chart?' 市场概况':' 份额走势'),'btn compact trendsToggle'):'')+'</div>'+
  (chart?trendOverview(trends):
  '<div class="districts">'+sectors.map(districtCard).join('')+'</div>')
}
function sector(i){
 const {m,out,ids,live,income,cost,net}=marketReport(i,D.operations(g))
 const owned=owns(g,i)
 const details=!access().market(i)?'':'<div class="marketCompare">'+pair(term('公司份额'),'<b>'+shareText(m,i)+(m.delta?'　'+shareDelta(m.share,m.delta):'')+'</b>')+
  shareStrip(out)+(live?customerFlow(m,i):'')+'</div>'+(hasTrend(i)?trendDetails():'')+standings(out,m)+responseTo(out)
 const actions=ids.map(id=>{
  const t=g.lines[id],j=D.productJob(id),why=gate(g,j)
  const state=t.wait?stateText(j):t.run?'研发中 · '+stateText(j):t.lv?'已上线 · '+t.lv+'/'+D.limit(id):why||'可立项'
  return '<div class="sectorAction">'+appArt(id,27)+'<div class="grow"><b>'+title(j)+'</b><small>'+state+'</small>'+productOrigin(id)+'</div>'+
   priceLink(id)+pilotLink(id)+
   B('project '+j,t.run||t.wait?'查看':t.lv===D.limit(id)?'路线':why?'条件':'研发',!why&&!t.run&&!t.wait&&!t.lv?'primary compact':'btn compact')+'</div>'
 }).join('')
 const finances=live||cost?'<div class="industryMoney">'+
  pair(term('周收入'),money(income))+
  pair(term('周成本'),money(cost))+
  pair(term('行业周净利','周净利'),profit(net))+
  (out.discount?row(term('行业降价'),'−'+out.discount+'%'):'')+'</div>':''
 popup(markets[i][0]+'市场',pair(term('AI 渗透率'),label(m.use+'%','blue'))+details+
  (actions?'<div class="marketProducts">'+actions+'</div>':'')+
  (finances?'<details><summary>行业周净利　'+shortProfit(net)+'</summary>'+finances+'</details>':'')+
  '<div class="perk">'+label('◆ '+markets[i][1]+' · '+(owned?'已生效':'公司份额 >50% 时生效'),owned?'green':'gold')+'<div class="rewardEffect">'+rewardEffect(i)+'</div></div>')
 if(hasTrend(i))mountTrend(m,out)
}
function hasTrend(i){return access().trend(i)}
function modelStandings(){
 const list=g.foes.map((f,i)=>({i,name:f.profile.brand[0],power:f.power,model:f.profile.brand[1]+' '+f.gen+'.0',note:f.profile.brand[2]+(!access().asi?'':' · '+(!D.rivalRate(g,f)?'研发暂停':'预计 '+Math.max(1,Math.ceil((f.next-g.week+1)/D.rivalRate(g,f)))+' 周后发布'))+
  (f.inherited!=null?' · 继承「'+motives[f.inherited]+'」':'')})).filter(({i})=>!g.foes[i].business.closed)
 list.unshift({i:-1,name:'你的公司',power:D.researchScore(g),model:g.name,note:g.company.name})
 let rank=0
 return list.sort((a,b)=>b.power-a.power).map((entry,j)=>{
  if(!j||list[j-1].power!==entry.power)rank=j+1
  return {...entry,rank}
 })
}
