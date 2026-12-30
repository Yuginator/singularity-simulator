// Pixel chamber for the summons, then a live seating plan during debate.
function chamber(){
 let svg=''
 const box=(x,y,w,h,c)=>{svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'}
 box(0,0,300,68,'#191e3e')
 for(let i=0;i<15;i++){
  const x=i*20
  box(x,0,19,42,'#303456');box(x+2,0,15,37,'#222a48')
  box(x+3,2,13,1,'#8d6860')
 }
 for(const x of [15,57,99,192,234,276]){
  box(x-1,3,11,37,'#1b213f');box(x,2,8,38,'#797190')
  box(x+1,2,2,36,'#b2a1ac');box(x-2,0,12,4,'#dbc197');box(x-1,4,10,2,'#bc8154')
 }
 for(const x of [111,174]){
  box(x,1,15,29,'#853a52');box(x+3,1,9,32,'#ae4857');box(x+6,1,3,34,'#df805d');box(x,1,15,2,'#ffd78b')
 }
 for(let i=0;i<9;i++){const w=2+2*Math.abs(4-i);box(150-w,4+i*2,w*2,2,'#ffd587')}
 box(142,11,16,4,'#ffd587');box(148,11,4,4,'#fff6d8')
 for(let y=36;y<68;y+=10){box(0,y,300,10,'#593348');box(0,y,300,2,'#b26a52');box(0,y+2,300,1,'#773b45')}
 function person(x,y,i){
  const skin=['#ec996d','#ffd3a0','#b86e53'][i%3]
  box(x-7,y,15,6,['#606caa','#363d69','#436680'][i%3])
  box(x-1,y,3,4,'#f8e8d1');box(x-4,y-7,9,7,skin)
  box(x-5,y-9,10,4,['#d7c6bb','#352437','#643746'][i%3])
  box(x-3,y-4,1,2,'#191829');box(x+2,y-4,1,2,'#191829')
  box(x+6,y+1,1,5,'#191c37');box(x+5,y,3,2,'#090f2a')
 }
 for(let i=-5;i<=5;i++){
  const x=150+27*i,y=32+Math.abs(i)*3
  person(x,y,i+5);box(x-13,y+5,27,12,'#44283e');box(x-13,y+5,27,2,'#db905c');box(x-5,y+8,11,2,'#f4c68c')
 }
 box(113,56,74,12,'#10142c');box(118,55,64,2,'#c67c53')
 box(141,59,18,9,'#415587');box(146,51,9,10,'#e3ac88');box(144,49,13,10,'#302639')
 for(const x of [125,167]){box(x,49,2,9,'#11152d');box(x-1,48,4,3,'#93f2df')}
 return '<svg class="hallArt" aria-hidden="true" viewBox="0 0 300 68" shape-rendering="crispEdges">'+svg+'</svg>'
}
function seating(rows){
 let dots='',seat=0
 for(const [ring,n] of [16,22,28,34].entries()){
  for(let k=0;k<n;k++,seat++){
   let i=0,j=seat
   while(j>=rows[i].total)j-=rows[i++].total
   const a=Math.PI*(.025+.95*k/(n-1)),r=53+ring*20
   const x=125-r*Math.cos(a),y=120-r*Math.sin(a)
   dots+='<rect x="'+(x-4)+'" y="'+(y-4)+'" width="8" height="8" rx="1" fill="'+(j<rows[i].yes?'#68eed3':'#ad7888')+'"/>'
  }
 }
 const yes=rows.reduce((n,r)=>n+r.yes,0)
 return '<div class="hSeats"><svg aria-hidden="true" viewBox="0 0 250 121">'+dots+'</svg><strong>'+yes+'<small> / 100</small></strong></div>'
}
const hNames=['接受原案','争取否决','公共服务豁免','以芯片代替征用']
const hNotes=['执行政府提出的三项条款','租金、算力和工期维持现状','教育或医疗免费，行业用户 ≥1M 免征','晶圆厂交出部分产量，停产恢复征用']
function hChoice(summoned){
 const h=g.hearing
 return '<div class="hChoices">'+D.hearing.options(g).map(i=>{
  const on=h.signed&&h.plan===i
  return B((summoned?'answer ':'assembly 0 ')+i,'<b>'+(on?'✓ ':'')+hNames[i]+'</b><small>'+hNotes[i]+'</small>','hChoice'+(on?' picked':''),on)
 }).join('')+'</div>'
}
function hTerms(p,original=false){
 const H=D.hearing,h=g.hearing
 if(p==null||p===1)return noteLine('不征用算力。租金和建设工期不变。')
 const after={...g,hearing:{...h,due:g.week,result:p,fast:!original&&h.fast,extra:!original&&h.extra}}
 const saved=round((g.cloud||0)*.1),held=H.held(after),exempt=H.exempt(after)
 const fab=D.capacity.production(after)
 return '<div class="hTerms">'+
  pair('云卡 · 每卡每周 $3K → $2K',label(saved?'省 '+money(saved)+' / 周':'租金下调','green'))+
  pair('自有卡超出 100 的部分征用 20%',label(exempt?'已豁免':held?'−'+held+' 卡':'不征用',held?'red':'green'))+
  pair('新建数据中心',label(H.permit(after)?'工期 +50%':'免延长',H.permit(after)?'red':'green'))+
  (p===3?pair('政府优先采购 · '+(h.extra?50:25)+'%',label(fab.delivered?'每周交付 '+fab.delivered+' 卡':'未供货，按原案征用','gold')):'')+
  (p===2?noteLine(exempt?'免费服务达标，改回收费后恢复征用。':'免费开放私人导师或生物医学，所在行业用户需 ≥1M。'):'')+
  (held?noteLine('扣除征用后，公司可调配 '+H.total(after)+' 卡。被征用的卡仍需维护。'):'')+
  (p>=2&&h.fast?noteLine('符合豁免条件的企业可按原工期建设。'):'')+'</div>'
}
function hearingSummons(){
 return chamber()+'<p>“医院在等算力，你们的机房却还在扩建。贵公司愿意交出多少？”</p>'+
  row('政府原案','12 周后表决 · 通过后留 8 周准备')+hTerms(0,true)+
  '<h3 class="gap">代表公司表态</h3>'+hChoice(true)+noteLine('表决前可以在「社会与议会」修改立场。')
}
function hearingVerdict(){
 const h=g.hearing
 return seating(h.rows)+pair('<b>'+D.hearing.names[h.plan]+' · '+(h.yes>50?'获得多数':'未获多数')+'</b>',h.yes+' 票赞成')+
  '<h3 class="gold gap">'+(h.result==null?'法案未通过':D.hearing.names[h.result]+' · 第 '+h.due+' 周生效')+'</h3>'+hTerms(h.result)
}
function hearingSupply(){
 const h=g.hearing
 if(!h||h.result===null)return ''
 const text=h.left?'听证会 · '+h.left+' 周后表决':g.week<h.due?'新规 · '+(h.due-g.week)+' 周后生效':
  (D.hearing.permit(g)?'新建工期 +50%':'建设许可豁免')+(D.hearing.exempt(g)?' · 免征用':'')
 return B('page 6',text+' ›','link gap')
}
function hearingView(){
 const H=D.hearing,h=g.hearing
 if(!h)return ''
 if(!h.left){
  const when=h.result==null?'未通过':g.week<h.due?(h.due-g.week)+' 周后生效':'已生效'
  return '<details class="hArchive" '+(h.due>=g.week?'open':'')+'><summary>国家算力保障法 · '+(h.result==null?'':H.names[h.result]+' · ')+when+'</summary>'+
   noteLine(H.names[h.plan]+' · '+h.yes+' 票赞成，'+(100-h.yes)+' 票反对')+hTerms(h.result)+B('shop 2','算力中心 ›','link')+'</details>'
 }
 const big=h.tier>=2,plan=h.plan,{yes,rows}=H.ballot(g),amend=plan>=2
 const peers=H.peers(g),ally=peers.find(p=>p.i===h.ally)
 const help=plan===2?[D.PRODUCT.TUTOR,D.PRODUCT.MEDICINE].map(i=>g.lines[i].lv?B('pricing '+i,products[i][0]+' · '+priceName(g.lines[i])+' ›','link'):'').join(''):''
 const toggle=(i,on,s)=>B('assembly '+i,(on?'✓ ':'＋ ')+s,'btn compact'+(on?' picked':''))
 const actions=big&&h.signed?'<div class="hTools">'+
  (amend?toggle(2,h.fast,'豁免企业按原工期建设'):'')+
  (plan===3?toggle(3,h.extra,'交付比例提高到 50%'):'')+
  (h.work<8?toggle(1,h.lobby,(h.lobby?'停止游说':'游说劳工派')+' · $10K / 周 · '+h.work+'/8'):label('本轮游说结束','muted'))+'</div>':''
 const header=pair('<h2>'+art('hall',26)+' 国家算力保障法</h2>',label(h.left+' 周后表决','gold'))
 const focus=plan===1?'否决法案':H.names[plan]
 return '<section class="hDesk">'+header+
  noteLine('ASI 问世后，医院和大学排不上机时。议会拟调配大型机房的算力，给云卡限价。')+
  '<div class="hSplit"><div><div class="hBar">'+(h.signed?'我方支持':'政府原案')+(h.signed?' · '+focus:'')+B('shop 2','算力中心 ›','link')+'</div>'+
  hTerms(plan)+help+(plan?'<details><summary>对照政府原案</summary>'+hTerms(0,true)+'</details>':'')+
  '<h3>'+(big?'修改立场':h.tier?'加入行业提案':'参与联署')+'</h3>'+hChoice(false)+actions+
  (h.signed&&big&&(h.work||ally)?noteLine('换立场会失去联署和游说成果，已用周数不返还。'+(h.licensed?'已授权的芯片不收回。':'')):'')+
  '</div><div class="hVotes">'+pair('<b>'+focus+' · 预计赞成票</b>',label(yes>50?'已过半':'还差 '+(51-yes)+' 票',yes>50?'green':'gold'))+
  seating(rows)+noteLine('需 51 票。'+(plan?'未过半则执行政府原案。':'未过半则不立法。')+'通过后有 8 周准备期。')+
  rows.map(r=>'<div class="hRow"><b>'+r.name+'</b><small>'+r.reason+'</small><b>'+r.yes+' / '+r.total+'</b></div>').join('')+
  '</div></div><details class="hFirms" '+(big&&h.signed?'open':'')+'><summary>同行立场'+(ally?' · '+ally.name+' 已联署':big?'与联署':'')+'</summary>'+
  peers.map(r=>'<div class="hPeer"><b>'+art('r'+(r.i+1),21)+r.name+'</b><span>'+(r===ally?'原支持':'')+H.names[r.stance]+' · '+r.reason+'</span>'+
   (r===ally?label('已联署 · '+focus,'green'):h.signed&&r.offer&&!ally?B('assembly 4 '+r.i,r.offer==='授权芯片'?'免费授权 52 周换联署':r.offer,'btn compact'):'')+'</div>').join('')+
  (big?noteLine('可邀请一家同行。商业伙伴更能说服议员。'+(peers.some(r=>r.offer==='授权芯片')||h.licensed?'芯片授权立即生效，对手推理支出 −25%，持续 52 周。':'')):'')+'</details></section>'
}
