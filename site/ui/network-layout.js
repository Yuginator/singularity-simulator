// V6 artwork coordinates. Only the bends are hand-placed. The catalog owns every edge.
const NetworkLayout=(()=>{
 const lanes=[
  ['软件开发','#72d6ff',[245,603,900,1190]],
  ['机器人','#ffa975',[245,644,1005]],
  ['个人助理','#ff91b5',[245,518,953]],
  ['虚拟现实','#baa3ff',[245,550,855,1190]],
  ['生物医学','#69dfbb',[245,642,953]],
  ['科学研究','#ffd073',[245,480,843,1190]]
 ]
 const rows=[215,445,675,905,1135,1365],pos={}
 lanes.forEach(([,color,xs],i)=>xs.forEach((x,j)=>{
  const key='ABCDEF'[i]+(j+1)
  pos[key]=[x,rows[i],key==='A2'?222:key==='A1'?202:184,64,color]
 }))
 const branches={
  X1:[1190,365], X2:[900,301], X3:[1190,556], C4:[953,790],
  X6:[1190,1020], X7:[1190,1250], X13:[1460,1250], X8:[1470,445],
  X9:[1735,1365], X10:[1470,790], X11:[1470,1020], X12:[1490,215],
  X14:[1725,445], C5:[1215,675]
 }
 for(const [key,[x,y]] of Object.entries(branches)){
  pos[key]=[x,y,key==='X12'?228:190,64,key.startsWith('C')?lanes[2][1]:'#71e6d1']
 }
 ;[0,1,2,4,3,5].forEach((row,i)=>{
  const key='W'+(i+1),y=rows[row]
  pos[key]=[1980,y,198,78,'#ffda87']
  for(const offset of [-1,1])pos[key+(offset<0?'L':'R')]=[2308,y+offset*47,280,76,'#c4afff']
 })
 // Intermediate points, exit and entry sides, offsets along each side.
 const bends={
  B2_X1:[[[644,378]],'t','l',0,13],
  A2_X1:[[[603,351]],'b','l',0,-14],
  A3_X2:[[],'b','t'],
  C2_X2:[[[518,301]],'t','l'],
  B3_X3:[[[1005,543]],'b','l',0,-13],
  C3_X3:[[[953,569]],'t','l',0,13],
  C2_C4:[[[518,790]],'b','l'],
  D2_X6:[[[550,1006]],'b','l',0,-14],
  E2_X6:[[[694,1034]],'t','l',52,14],
  F2_X7:[[[480,1264]],'t','l',0,14],
  E3_X7:[[[953,1236]],'b','l',0,-14],
  B2_X8:[[[644,496],[1304,496],[1304,459]],'b','l',0,14],
  A4_X8:[[[1335,228],[1335,431]],'r','l',13,-14],
  C4_X10:[[[1310,790],[1310,776]],'r','l',0,-14],
  X6_X10:[[[1310,1007],[1310,804]],'r','l',-13,14],
  X6_X11:[[[1328,1033],[1328,1006]],'r','l',13,-14],
  F2_X11:[[[422,1191],[1342,1191],[1342,1034]],'t','l',-58,14],
  A4_X12:[[],'r','l',-8,-8],
  X2_X12:[[[1490,301]],'r','b'],
  X12_W1:[[[1790,215],[1790,202]],'r','l',0,-13],
  X1_W1:[[[1710,349],[1710,230]],'r','l',-16,15],
  X1_X14:[[[1725,365]],'r','t'],
  X3_W3:[[[1705,556],[1705,661]],'r','l',0,-14],
  X10_W3:[[[1740,790],[1740,689]],'r','l',0,14],
  C5_W5:[[[1681,675],[1681,891]],'r','l',0,-14],
  D4_W4:[[[1698,905],[1698,1121]],'r','l',0,-14],
  X11_W5:[[[1780,1007],[1780,919]],'r','l',-13,14],
  X11_W4:[[[1770,1033],[1770,1149]],'r','l',13,14],
  X13_W6:[[[1851,1250],[1851,1351]],'r','l',0,-14],
  X1_X9:[[[1600,381],[1600,1290],[1735,1290]],'r','t',16,0],
  X9_W6:[[[1855,1365],[1855,1379]],'r','l',0,14],
 }
 function port(key,side,offset){
  const [x,y,w,h]=pos[key]
  if(side==='l'||side==='r')return [x+(side==='l'?-w:w)/2,y+offset]
  return [x+offset,y+(side==='t'?-h:h)/2]
 }
 function path(from,to){
  const dir=to.endsWith('L')?-1:1
  const spec=from[0]==='W'?[[[2135,pos[from][1]+dir*14],[2135,pos[to][1]]],'r','l',dir*14]:bends[from+'_'+to]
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
  return {d:d+' L'+x+' '+y,x,y,angle:{l:0,t:90,b:-90}[enter]}
 }
 return {pos,rows,lanes,path}
})()
if(typeof module!=='undefined')module.exports=NetworkLayout
