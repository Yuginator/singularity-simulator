// The catalog owns every dependency. Coordinates and bends are only for drawing.
const NetworkLayout=(()=>{
 const catalog=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
 const bounds={top:115,height:2440,width:2300,full:2680}
 const lanes=[
  ['软件开发','#72d6ff',[245,603,900,1190],'A'],
  ['机器人','#ffa975',[245,644,1005],'B'],
  ['个人助理','#ff91b5',[245,518,953],'C'],
  ['AI 影像','#ff9170',[245,515,790,1060],'G'],
  ['虚拟现实','#baa3ff',[245,550,855,1360],'D'],
  ['生物医学','#69dfbb',[245,642,953],'E'],
  ['科学研究','#ffd073',[245,480,843,1190],'F'],
  ['自研芯片','#99dcff',[480],'H'],
  ['公共服务','#ff95a5',[245,760,1180],'N'],
  ['公共安全','#91c6ff',[700,965,1230,1500],'P'],
  ['职业教育','#fbc477',[820,1110,1600],'T'],
  ['能源研究','#a4ec89',[480,815,1150,1500],'R']
 ]
 const rows=[215,445,930,1415,1625,1855,2085,2255,680,815,1180,2455],pos={}
 lanes.forEach(([,color,xs,prefix],i)=>xs.forEach((x,j)=>{
  const key=prefix+(j+1)
  pos[key]=[x,rows[i],key==='A2'?222:key==='A1'?202:184,64,color]
 }))
 const branches={
  H2:[880,2205], H3:[880,2305], H4:[1370,2255],
  X1:[1190,365], X2:[900,301], X3:[1190,556], C4:[820,1045],
  X6:[1090,1740], X7:[1100,1970], X13:[1370,1970], X8:[1470,445],
  X9:[1830,2085], X10:[1640,1045], X11:[1640,1740], X12:[1490,215],
  X14:[1725,445], C5:[1215,930], X15:[1360,1495]
 }
 for(const [key,[x,y]] of Object.entries(branches)){
  pos[key]=[x,y,key==='X12'?228:190,64,key.startsWith('C')?lanes[2][1]:'#71e6d1']
 }
 const effects={drill:[410,1180],press:[300,1045],auto:[1630,301],human:[1640,1855],settlers:[1610,1970],
  feed:[515,1305],drama:[1000,1305],idol:[1290,1305],lesson:[1300,1045]}
 const extras={},missing=[]
 function fallback(key){
  missing.push(key)
  console.warn('Missing graph coordinates for '+key)
  bounds.height+=110
  return [360,bounds.height]
 }
 for(const key of Object.keys(catalog.owner)){
  if(!key.startsWith('W')&&!pos[key])pos[key]=[...fallback(key),190,64,'#71e6d1']
 }
 for(const [key,[name,a,x,b,y,lore]] of Object.entries(catalog.combos)){
  pos[key]=[...(effects[key]??fallback(key)),172,54,'#ffb6de']
  extras[key]={key,name,lore,combo:true,deps:[catalog.step(a,x-1).key,catalog.step(b,y-1).key]}
 }
 const heights={W1:215,W2:445,W3:930,W4:1740,W5:1415,W6:2085}
 catalog.worldSpecs.forEach(({key,story:world})=>{
  const y=heights[key]??fallback(key)[1]
  pos[key]=[2170,y,198,78,'#ffda87']
  world.slice(4).forEach(([action,name,lore],j)=>{
   const id=key+(j?'R':'L')
   pos[id]=[2500,y+(j?47:-47),280,76,'#c4afff']
   extras[id]={key:id,name,lore,action,deps:[key],id:catalog.owner[key].id}
  })
 })
 // Intermediate points, exit and entry sides, offsets along each side.
 const bends={
  C1_N1:[[],'t','b'],
  X2_N2:[[[865,353],[760,353]],'b','t',-35],
  B2_N3:[[[610,613],[1180,613]],'b','t',-34],
  C2_P1:[[[553,815]],'t','l',35],
  X2_P4:[[[948,343],[888,343],[888,748],[1500,748]],'b','t',48],
  C4_T1:[[],'b','t'],
  D2_T2:[[[632,1228],[1110,1228]],'t','b',82],
  A3_T3:[[[1018,199],[1018,260],[1418,260],[1418,387],[1829,387],[1829,1130],[1600,1130]],'r','t',-16],
  N2_drill:[[[730,737],[410,737]],'b','t',-30],
  T2_drill:[[[1075,1238],[410,1238]],'b','b',-35],
  F2_R1:[[[355,2085],[355,2455]],'l','l'],
  H1_R3:[[[480,2362],[1150,2362]],'b','t'],
  F3_R4:[[[843,2158],[1500,2158]],'b','t'],

  A2_H1:[[[570,265],[150,265],[150,2255]],'b','l',-33],
  F2_H1:[[],'b','t'],
  H1_H2:[[[670,2240],[670,2205]],'r','l',-15],
  H1_H3:[[[670,2270],[670,2305]],'r','l',15],
  X1_H4:[[[1155,411],[2030,411],[2030,2255]],'b','r',-35],
  B2_X1:[[[644,378]],'t','l',0,13],
  A2_X1:[[[603,351]],'b','l',0,-14],
  A3_X2:[[],'b','t'],
  C2_X2:[[[518,301]],'t','l'],
  B3_X3:[[[1005,543]],'b','l',0,-13],
  C3_X3:[[[953,873],[863,873],[863,569]],'t','l',0,13],
  C2_C4:[[[553,1045]],'b','l',35],
  D2_X6:[[[550,1726]],'b','l',0,-14],
  E2_X6:[[[694,1754]],'t','l',52,14],
  F2_X7:[[[480,1984]],'t','l',0,14],
  E3_X7:[[[953,1956]],'b','l',0,-14],
  B2_X8:[[[644,496],[1304,496],[1304,459]],'b','l',0,14],
  A4_X8:[[[1335,228],[1335,431]],'r','l',13,-14],
  C4_X10:[[[965,1045],[965,990],[1490,990],[1490,1031]],'r','l',0,-14],
  X6_X10:[[[1495,1727],[1495,1059]],'r','l',-13,14],
  X6_X11:[[],'r','l',2,2],
  F2_X11:[[[422,1911],[1510,1911],[1510,1754]],'t','l',-58,14],
  A4_X12:[[],'r','l',-8,-8],
  X2_X12:[[[1490,301]],'r','b'],
  X12_W1:[[[1990,215],[1990,202]],'r','l',0,-13],
  X1_W1:[[[1920,349],[1920,230]],'r','l',-16,15],
  X1_X14:[[[1725,365]],'r','t'],
  X3_W3:[[[1910,556],[1910,916]],'r','l',0,-14],
  X10_W3:[[[1960,1045],[1960,944]],'r','l',0,14],
  C5_W5:[[[1790,930],[1790,1401]],'r','l',0,-14],
  D4_W4:[[[1990,1625],[1990,1726]],'r','l',0,-14],
  X11_W5:[[[1920,1727],[1920,1429]],'r','l',-13,14],
  X11_W4:[[],'r','l',14,14],
  X13_W6:[[[1370,2145],[1980,2145],[1980,2099]],'b','l',0,14],
  X1_X9:[[[1850,381]],'r','t',16,20],
  X9_W6:[[[1995,2085],[1995,2071]],'r','l',0,-14],
  G4_X15:[[[1210,1415],[1210,1482]],'r','l',0,-13],
  D2_X15:[[[550,1508]],'t','l',0,13],
  X15_D4:[[],'b','t'],
  C2_press:[[[380,945],[380,995],[300,995]],'l','t',15],
  C4_press:[[],'l','r',18,18],
  X12_auto:[[[1630,231]],'r','t',16],
  X1_auto:[[[1245,265],[1590,265]],'t','t',55,-40],
  X7_human:[[[1100,1855]],'t','l'],
  X10_human:[[[1770,1068],[1770,1805],[1640,1805]],'r','t',23],
  X13_settlers:[[],'r','l'],
  X9_settlers:[[[1610,2069]],'l','b',-16],
  C2_feed:[[[465,1107],[515,1107]],'b','t',-53],
  G4_feed:[[[1000,1365],[515,1365]],'t','b',-60],
  C3_drama:[[[1000,1107]],'b','t',47],
  G3_drama:[[[790,1305]],'t','l'],
  C5_idol:[[[1435,945],[1435,1305]],'r','r',15],
  G3_idol:[[[840,1349],[1290,1349]],'t','b',50],
  C4_lesson:[[[860,1097],[1150,1097],[1150,1045]],'b','l',40],
  G4_lesson:[[[1115,1257],[1350,1257]],'t','b',55,50]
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
 return {missing,pos,rows,lanes,path,extras,bounds}
})()
if(typeof module!=='undefined')module.exports=NetworkLayout
