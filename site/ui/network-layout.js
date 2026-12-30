// The catalog owns every dependency. Coordinates and bends are only for drawing.
const NetworkLayout=(()=>{
 const catalog=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
 const bounds={top:115,height:1850,width:2300,full:2680}
 const lanes=[
  ['软件开发','#72d6ff',[245,603,900,1190],'A'],
  ['机器人','#ffa975',[245,644,1005],'B'],
  ['个人助理','#ff91b5',[245,518,953],'C'],
  ['AI 影像','#ff9170',[245,515,790,1060],'G'],
  ['虚拟现实','#baa3ff',[245,550,855,1360],'D'],
  ['生物医学','#69dfbb',[245,642,953],'E'],
  ['科学研究','#ffd073',[245,480,843,1190],'F'],
  ['自研芯片','#99dcff',[480],'H']
 ]
 const rows=[215,445,675,1020,1230,1460,1690,1860],pos={}
 lanes.forEach(([,color,xs,prefix],i)=>xs.forEach((x,j)=>{
  const key=prefix+(j+1)
  pos[key]=[x,rows[i],key==='A2'?222:key==='A1'?202:184,64,color]
 }))
 const branches={
  H2:[880,1810], H3:[880,1910], H4:[1370,1860],
  X1:[1190,365], X2:[900,301], X3:[1190,556], C4:[820,790],
  X6:[1090,1345], X7:[1100,1575], X13:[1370,1575], X8:[1470,445],
  X9:[1830,1690], X10:[1640,790], X11:[1640,1345], X12:[1490,215],
  X14:[1725,445], C5:[1215,675], X15:[1360,1100]
 }
 for(const [key,[x,y]] of Object.entries(branches)){
  pos[key]=[x,y,key==='X12'?228:190,64,key.startsWith('C')?lanes[2][1]:'#71e6d1']
 }
 const effects={press:[300,790],auto:[1630,301],human:[1640,1460],settlers:[1610,1575],
  feed:[515,910],drama:[1000,910],idol:[1290,910],lesson:[1300,790]}
 const extras={}
 for(const [key,[name,a,x,b,y,lore]] of Object.entries(catalog.combos)){
  pos[key]=[...effects[key],172,54,'#ffb6de']
  extras[key]={key,name,lore,combo:true,deps:[catalog.step(a,x-1).key,catalog.step(b,y-1).key]}
 }
 catalog.worlds.forEach((world,i)=>{
  const key='W'+(i+1),y=[215,445,675,1345,1020,1690][i]
  pos[key]=[2170,y,198,78,'#ffda87']
  world.slice(4).forEach(([action,name,lore],j)=>{
   const id=key+(j?'R':'L')
   pos[id]=[2500,y+(j?47:-47),280,76,'#c4afff']
   extras[id]={key:id,name,lore,action,deps:[key],id:catalog.owner[key].id}
  })
 })
 // Intermediate points, exit and entry sides, offsets along each side.
 const bends={
  A2_H1:[[[570,265],[150,265],[150,1860]],'b','l',-33],
  F2_H1:[[],'b','t'],
  H1_H2:[[[670,1845],[670,1810]],'r','l',-15],
  H1_H3:[[[670,1875],[670,1910]],'r','l',15],
  X1_H4:[[[1155,411],[2030,411],[2030,1860]],'b','r',-35],
  B2_X1:[[[644,378]],'t','l',0,13],
  A2_X1:[[[603,351]],'b','l',0,-14],
  A3_X2:[[],'b','t'],
  C2_X2:[[[518,301]],'t','l'],
  B3_X3:[[[1005,543]],'b','l',0,-13],
  C3_X3:[[[953,569]],'t','l',0,13],
  C2_C4:[[[553,790]],'b','l',35],
  D2_X6:[[[550,1331]],'b','l',0,-14],
  E2_X6:[[[694,1359]],'t','l',52,14],
  F2_X7:[[[480,1589]],'t','l',0,14],
  E3_X7:[[[953,1561]],'b','l',0,-14],
  B2_X8:[[[644,496],[1304,496],[1304,459]],'b','l',0,14],
  A4_X8:[[[1335,228],[1335,431]],'r','l',13,-14],
  C4_X10:[[[965,790],[965,735],[1490,735],[1490,776]],'r','l',0,-14],
  X6_X10:[[[1495,1332],[1495,804]],'r','l',-13,14],
  X6_X11:[[],'r','l',2,2],
  F2_X11:[[[422,1516],[1510,1516],[1510,1359]],'t','l',-58,14],
  A4_X12:[[],'r','l',-8,-8],
  X2_X12:[[[1490,301]],'r','b'],
  X12_W1:[[[1990,215],[1990,202]],'r','l',0,-13],
  X1_W1:[[[1920,349],[1920,230]],'r','l',-16,15],
  X1_X14:[[[1725,365]],'r','t'],
  X3_W3:[[[1910,556],[1910,661]],'r','l',0,-14],
  X10_W3:[[[1960,790],[1960,689]],'r','l',0,14],
  C5_W5:[[[1790,675],[1790,1006]],'r','l',0,-14],
  D4_W4:[[[1990,1230],[1990,1331]],'r','l',0,-14],
  X11_W5:[[[1920,1332],[1920,1034]],'r','l',-13,14],
  X11_W4:[[],'r','l',14,14],
  X13_W6:[[[1370,1750],[1980,1750],[1980,1704]],'b','l',0,14],
  X1_X9:[[[1850,381]],'r','t',16,20],
  X9_W6:[[[1995,1690],[1995,1676]],'r','l',0,-14],
  G4_X15:[[[1210,1020],[1210,1087]],'r','l',0,-13],
  D2_X15:[[[550,1113]],'t','l',0,13],
  X15_D4:[[],'b','t'],
  C2_press:[[[380,690],[380,740],[300,740]],'l','t',15],
  C4_press:[[],'l','r',18,18],
  X12_auto:[[[1630,231]],'r','t',16],
  X1_auto:[[[1245,265],[1590,265]],'t','t',55,-40],
  X7_human:[[[1100,1460]],'t','l'],
  X10_human:[[[1770,813],[1770,1410],[1640,1410]],'r','t',23],
  X13_settlers:[[],'r','l'],
  X9_settlers:[[[1610,1674]],'l','b',-16],
  C2_feed:[[[465,852],[515,852]],'b','t',-53],
  G4_feed:[[[1000,970],[515,970]],'t','b',-60],
  C3_drama:[[[1000,852]],'b','t',47],
  G3_drama:[[[790,910]],'t','l'],
  C5_idol:[[[1435,690],[1435,910]],'r','r',15],
  G3_idol:[[[840,954],[1290,954]],'t','b',50],
  C4_lesson:[[[860,842],[1150,842],[1150,790]],'b','l',40],
  G4_lesson:[[[1115,862],[1350,862]],'t','b',55,50]
 }
 function port(key,side,offset){
  const [x,y,w,h]=pos[key]
  if(side==='l'||side==='r')return [x+(side==='l'?-w:w)/2,y+offset]
  return [x+offset,y+(side==='t'?-h:h)/2]
 }
 function path(from,to){
  const dir=to.endsWith('L')?-1:1
  const spec=from[0]==='W'?[[[2325,pos[from][1]+dir*14],[2325,pos[to][1]]],'r','l',dir*14]:bends[from+'_'+to]
  const [via=[],exit='r',enter='l',start=0,end=0]=spec||[]
  const points=[port(from,exit,start),...via,port(to,enter,end)]
  let d='M'+points[0].join(' ')
  for(let i=1;i<points.length-1;i++){
   const [x,y]=points[i]
   const distance=([a,b])=>Math.hypot(a-x,b-y)
   const before=points[i-1],after=points[i+1]
   const r=Math.min(19,distance(before)/2,distance(after)/2)
   if(!r)continue
   const cut=([a,b])=>[x+(a-x)*r/distance([a,b]),y+(b-y)*r/distance([a,b])].join(' ')
   d+=' L'+cut(before)+' Q'+x+' '+y+' '+cut(after)
  }
  const [x,y]=points.at(-1)
  return {points,d:d+' L'+x+' '+y,x,y,angle:{l:0,t:90,b:-90,r:180}[enter]}
 }
 return {pos,rows,lanes,path,extras,bounds}
})()
if(typeof module!=='undefined')module.exports=NetworkLayout
