// The office uses a 2:1 isometric grid. Cache architecture and furniture once
// per simulation change. Only small sprites and illumination move between turns.
function drawTower(canvas,g){
 const W=544,H=844,C=272,top=78,S=124
 const base=document.createElement('canvas')
 canvas.width=base.width=W;canvas.height=base.height=H
 const {c,r,line,oval,star,sprite}=painter(base),p=painter(canvas)
 const ink='#191a3b',rim='#393858',cream='#fff0c3',ice='#9df5ff',mint='#61ffe1',gold='#ffc178'
 const night=robots(g),level=g.stage,accent=['#63fff2','#90d7ff','#e8b0ff','#ffdf86'][level]
 const at=(u,v,z=0)=>[C+2*(u-v),top+u+v-z]
 let seed=34
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const points=[],people=[],lights=[],motion=[],plots=[]
 // Rasterize vertical faces in two-pixel-wide columns, with a stepped cap.
 function wall(u,v,z,w,h,side,color){
  const [x,y]=at(u,v,z)
  for(let i=0;i<w;i++)r(x+2*i*side-(side<0?2:0),y+i-h,2,h,color)
 }
 function slab(u,v,w,d,z,h,a,b,e){
  const [x,y]=at(u,v,z+h)
  if(h){
   wall(u,v+d,z,w,h,1,b)
   wall(u+w,v,z,d,h,-1,e)
  }
  for(let i=0;i<w+d;i++){
   const left=Math.max(0,i-d+1),right=Math.min(w-1,i)
   r(x+4*left-2*i-2,y+i-1,4*(right-left+1),1,a)
  }
 }
 const metal=(u,v,w,d,z,h)=>slab(u,v,w,d,z,h,'#99a8ce','#58577e','#394168')
 const oak=(u,v,w,d,z,h)=>slab(u,v,w,d,z,h,'#ffcd93','#bd6e54','#935053')
 function plant(u,v,s=1,flower=false){
  const [x,y]=at(u,v)
  oval(x,y,8,3,'#31223862')
  slab(u-2,v-2,4,4,0,7,'#563c57','#df8e64','#a35148')
  slab(u-3,v-3,6,6,6,2,'#835455','#f5b678','#c16c5d')
  for(let i=0;i<14*s;i++){
   const dx=Math.round((rand()-.5)*14*s),dy=9+rand()*s*13
   line(x,y-8,x+dx,y-dy,'#265563',2)
   oval(x+dx,y-dy,3,3,['#1f5865','#348376','#52b887','#92da87'][i%4])
   r(x+dx-1,y-dy-2,3,1,flower&&i%3===1?'#ff98ba':'#abf48d')
  }
 }
 function rail(u,v,n,side){
  for(let i=0;i<n;i+=9)metal(u+(side>0?i:0),v+(side<0?i:0),1,1,0,10)
  wall(u,v,8,n,2,side,ink);wall(u,v,10,n,1,side,'#efac91')
  wall(u,v,1,n,7,side,'#668fba48')
 }
 // Tower faces continue past the bottom of the screen.
 for(const s of [1,-1]){
  const u=s>0?0:S,v=s>0?S:0
  const panel=(i,z,w,h,col)=>wall(u+(s>0?i:0),v+(s<0?i:0),z,w,h,s,col)
  panel(0,-660,S,660,s>0?'#323059':'#191c3e')
  for(let j=0;j<16;j++){
   for(let i=3;i<S-9;i+=10){
    panel(i,-44-j*42,9,31,ink)
    const off=rand()>.38
    panel(i+1,-43-j*42,7,28,off?'#353469':rand()>.45?'#937397':'#466790')
    panel(i+1,-26-j*42,6,9,off?'#494577':rand()>.45?'#ffc588':'#87c5ed')
    panel(i,-28-j*42,9,2,ink)
    for(let k=0;k<4;k++)panel(i+1+Math.floor(rand()*6),-43-j*42,1,Math.floor(rand()*13),'#191b41aa')
   }
   panel(0,-51-j*42,S,4,ink)
  }
  panel(0,-14,S,13,ink);panel(0,-11,S,2,'#746699')
  panel(4,-7,S-8,2,s===1?'#ffbb8e':accent)
  panel(0,-4,S,3,'#3a395a')
 }
 slab(0,0,S,S,0,0,'#784d61')
 for(let x=0;x<S;x+=4)for(let y=0;y<S;){
  const d=Math.min(S-y,9+Math.floor(rand()*19))
  slab(x,y,4,d,0,0,night?['#425584','#515d8e','#4d5081'][x%3]:['#d69376','#eba77c','#db9678','#f2b383'][Math.floor(rand()*4)])
  if(d>5)wall(x,y,0,d-2,1,-1,'#ffe6bc57')
  y+=d
 }
 function rug(u,v,w,d,col,border){
  slab(u,v,w,d,0,0,ink);slab(u+1,v+1,w-2,d-2,0,0,border)
  slab(u+2,v+2,w-4,d-4,0,0,col)
  for(let i=3;i<d-2;i+=4)slab(u+3,v+i,w-6,1,0,0,'#fff8eb0c')
 }
 rug(5,53,41,64,'#48648a','#8ac7d6')
 rug(53,5,64,41,'#91516c','#ffbd91')
 rug(81,79,37,36,night?'#403a73':'#86507b','#f6b686')
 rug(49,89,26,29,'#457271','#b3d8a0')
 // Glass walls, mullions, warmly lit ceiling tracks and suspended lights.
 for(const s of [-1,1]){
  const flap=(i,z,w,h,col)=>wall(s>0?i:0,s<0?i:0,z,w,h,s,col)
  const back=(i,z)=>at(s>0?i:0,s<0?i:0,z)
  flap(0,0,S,53,ink)
  for(let i=2;i<120;i+=12){
   flap(i,5,11,44,'#555694')
   for(let j=0;j<10;j++)flap(i,5+j*4,11,4,['#fdad86','#ee9797','#d18196','#b073a0','#8c70ac','#7764ac','#615c9f','#5a5394','#474e88','#40447d'][j])
   for(let k=0;k<10;k+=2){
    const h=4+Math.floor(rand()*12)
    flap(i+k,5,2,h,'#57547e')
    for(let j=6;j<h+3;j+=3)if(rand()>.35)flap(i+k,j,1,1,cream)
   }
   flap(i,7,1,41,'#f5c4e57a')
   flap(i,37,11,1,'#443866')
   flap(i,7,11,1,'#eb958e')
   const [x,y]=back(i+2,44)
   line(x,y,x+11*s,y+22,'#ffead929',3)
  }
  flap(0,0,S,6,'#2c2950');flap(0,5,S,1,gold)
  flap(0,49,S,5,'#443b64');flap(0,54,S,1,'#ffdfb0')
  for(let k of [0,36,72,108,122]){
   flap(k,0,2,54,'#292745');flap(k,0,1,54,'#655878')
  }
  for(let k of [17,51,90,116]){
   const [x,y]=back(k,53)
   r(x,y,1,10,ink);r(x-2,y+9,5,3,ink);r(x-5,y+12,11,2,ink)
   r(x-4,y+14,9,2,cream);glow(c,x,y+16,19,'#ffb64ec0')
  }
 }
 // Illuminated server bank in the back corner, scaled with purchased capacity.
 const racks=Math.min(5,2+Math.floor(g.cards/20)+level)
 for(let s of [-1,1])for(let j=0;j<racks;j++){
  const u=s===1?9+8*j:3,v=s===1?3:9+8*j
  slab(u,v,7,7,0,32,'#7777a4','#353954','#242644')
  for(let h=2;h<32;h+=5){
   wall(u,v+7,h,7,4,1,ink);wall(u+7,v,h,7,4,-1,'#151c39')
   wall(u+1,v+7,h+1,4,1,1,'#556782')
   const [x,y]=at(u+7,v+2,h+1)
   r(x,y,2,1,'#62dded');lights.push([x-3,y+1,j+h])
  }
 }
 for(const s of [-1,1]){
  const u=s===1?34:9,v=s===1?9:34
  if(racks<4)plant(u,v,1.38)
 }
 // Central platform and the flying intelligence.
 const cy=top+119
 for(const [w,h,y,col] of [[54,26,5,'#372d5277'],[49,23,2,ink],[48,23,-2,'#514e7c'],[47,22,-6,accent],[47,22,-8,'#373967'],[40,19,-9,'#161e44'],[37,17,-9,'#41718c'],[35,16,-9,'#203459'],[23,10,-10,accent],[21,9,-11,'#204572']])oval(C,cy+y,w,h,col)
 for(let i=0;i<14;i++){
  const a=i*Math.PI/7
  r(C+42*Math.cos(a)-1,cy-8+20*Math.sin(a),3,2,accent)
 }
 glow(c,C,cy-15,68,accent+'66')
 for(let i=0;i<38;i++)r(C+rand()*52-26,cy-62+rand()*15,1,40,accent+'30')
 // The lab has a live oscilloscope. The product room has a launch board.
 function board(s){
  const part=(i,z,w,h,col)=>wall(s>0?i:2,s<0?i:2,z,w,h,s,col)
  part(66,11,36,31,ink);part(67,12,34,29,s<0?'#19395d':'#c36e54')
  if(s<0){
   for(let i=69;i<100;i+=4)part(i,14,1,25,'#364a72')
   for(let i=14;i<38;i+=5)part(68,i,32,1,'#364a72')
   for(let i=0;i<30;i++)part(69+i,26+Math.round(7*Math.sin(.5*i)),1,2,mint)
   part(69,37,6,1,ice)
  }else for(let j=0;j<8;j++){
   const x=68+j%4*8,y=(j<4?15:29)+Math.floor(rand()*3)
   part(x,y,6,10,[cream,'#91d4ea','#f89c9d','#ffda7c'][j%4]);part(x+2,y+9,2,2,ink)
   part(x+1,y+5,4,1,'#8a6598');part(x+1,y+3,3,1,'#8a6598')
  }
 }
 board(-1);board(1)
 const staff=allocation(g)
 function person(u,v,id,busy,sit=true){
  const [x,y]=at(u,v)
  oval(x,y,8,3,'#241e3b88')
  if(sit){
   r(x-6,y-16,13,13,ink);r(x-5,y-16,11,12,'#593859')
   r(x-4,y-4,9,2,rim)
  }
  people.push({x,y,id,busy,sit})
 }
 function desk(u,v,s,active){
  const wood=s===1&&!night
  for(let x of [-5,4])for(let y of [-5,4])slab(u+x,v+y,2,2,0,10,'#8b7692',rim,ink)
  slab(u-6,v-6,12,12,9,2,'#6b5a7d','#514366',ink)
  slab(u-6,v-6,12,12,11,1,wood?'#ffcd93':'#d7def5',wood?'#c77852':'#9b94be',wood?'#a96453':'#76749a')
  const [x,y]=at(u,v,12)
  const a=x-3*s
  // Keyboard, monitor and desk lamp.
  r(a-6,y-1,13,2,rim);r(a-1,y-7,3,7,ink)
  r(a-10,y-17,21,14,ink);r(a-9,y-16,19,11,active?'#25517c':'#2e3554')
  r(a-9,y-16,19,1,active?ice:'#505e83')
  for(let j=0;j<4;j++)r(a-7,y-14+2*j,4+rand()*10,1,active?[mint,'#acf3ff','#ffbe97',ice][j]:'#485273')
  r(a-6,y+3,13,4,'#716480');r(a-5,y+3,11,2,'#ede6d8')
  r(x+s*12-2,y-5,4,6,s<0?'#6784c3':'#eb6949');r(x+s*12-2,y-6,4,1,cream)
  if(active){
   glow(c,a,y-9,19,'#5edcff55')
   motion.push([a,y-7])
  }
 }
 for(const s of [-1,1]){
  const lab=s<0,slots=floorPlots(g,lab)
  const side=(u,v)=>lab?[u,v]:[v,u]
  plant(...side(6,50),1.35,true)
  plant(...side(6,115),1.18)
  // Staff work along the window. Each running project gets a projector,
  // even when another group employs the entire human team.
  const workers=[]
  const ids=wingProjects(g,lab)
  for(const i of ids){
   const t=project(g,i)
   if(t.lead!==-1)workers.push([t.lead===-2?-1:g.candidates[t.lead][4],t.run||t.lv>0,i])
  }
  for(const i of ids)if(project(g,i).run){
   const {human,bots}=staff.used[i]
   for(let j=0;j<Math.min(human+bots,3);j++)workers.push([j<human?1300+i*1769+j*251:-1,true,i])
  }
  const compact=slots.length>3
  if(!compact){
   for(let j=0;j<3;j++){
    const v=63+j*22
    if(workers[j]){
     const [id,busy,i]=workers[j]
     const [a,b]=side(18,v+3)
     person(a,b,id,busy)
     const [x,y]=at(a,b)
     points.push({x,y:y-12,i})
    }
    desk(...side(11,v+3),s,workers[j]?.[1])
   }
  }else{
   for(let j=0;j<Math.min(3,workers.length);j++){
    const [id,busy,i]=workers[j]
    const [a,b]=side(52+j*9,93+j*7)
    person(a,b,id,busy,false)
    const [x,y]=at(a,b)
    points.push({x,y:y-12,i})
   }
  }
  const pads=slots.length>6?
   [[158,192],[116,212],[200,171],[116,161],[74,180],[158,141],[74,230],[200,120]]:
   [[160,207],[107,231],[211,182],[131,162],[79,188],[183,136]]
  slots.forEach((i,k)=>{
   const [x,y]=pads[k]
   plots.push(projector(g,lab,i,lab?x:W-x,y,compact,staff.cards<0))
  })
 }
 // Founder's nook, seating and a terrace with flowering rooftop trees.
 for(let j=0;j<3;j++){
  const u=54+j*8
  slab(u,105,8,8,0,6,'#ffc279','#e48259','#aa544a')
  slab(u,111,8,3,6,7,'#ffbf85','#d57259','#9e5062')
 }
 oak(54,93,16,7,0,7)
 slab(58,94,7,4,7,1,cream,'#a29dc4',rim)
 person(64,105,12,true)
 plant(50,114,1.3)
 const directors=D.directors(g)
 for(let j=0;j<Math.min(4,directors.length);j++){
  const [u,v]=[[87,99],[96,88],[99,110],[110,99]][j]
  person(u,v,g.candidates[directors[j]][4],false)
 }
 slab(92,91,14,15,0,9,'#ffe2ae','#864459','#6a455e')
 oak(90,89,18,19,9,2)
 for(const [u,v] of [[93,95],[101,92],[103,100]]){
  slab(u,v,4,5,11,1,'#ffeed4','#bcc1d9','#9787a0')
  wall(u,v+2,12,3,1,1,'#7d6f86')
 }
 const [mx,my]=at(99,98,12)
 oval(mx,my,6,3,rim);oval(mx,my-1,4,2,mint)
 rail(0,S,122,1);rail(S,0,122,-1)
 for(const [u,v] of [[11,120],[35,120],[47,120],[76,120],[115,119],[120,110],[120,72],[120,48],[120,10]]){
  plant(u,v,1.12,u%2===1)
 }
 for(let j=0;j<4;j++)plant(120,24+j*7,1.1,true)
 for(let j=0;j<4;j++)plant(83+j*8,120,1,true)
 // A logo set into the facade.
 const [sx,sy]=at(S,S,-14)
 r(sx-16,sy-2,33,34,ink);r(sx-14,sy,29,30,'#283158')
 star(sx,sy+14,10,accent);oval(sx,sy+14,5,5,accent);oval(sx,sy+14,2,2,cream)
 glow(c,sx,sy+14,26,accent+'44')
 const faces=new Map()
 function character(x,y,id,typing,sit,n){
  const {r,oval,line}=p,walk=!sit&&Math.sin(n*.34)>0
  if(id<0){
   y+=Math.round(1.5*Math.sin(n*.1+x))
   oval(x,y-8,5,6,'#859ad5');r(x-7,y-21,15,12,ink);r(x-6,y-20,13,10,'#e0f3ff')
   r(x-5,y-18,11,6,ink);r(x-3,y-17,2,3,accent);r(x+2,y-17,2,3,accent)
   r(x-1,y-24,3,3,accent)
   return
  }
  if(!faces.has(id)){
   const face=document.createElement('canvas')
   face.width=face.height=18;face.dataset.art='face'+id;drawArt(face);faces.set(id,face)
  }
  const {shirt,skin}=appearance(id)
  r(x-4,y-7,4,walk?5:7,ink);r(x+1,y-7,4,!sit&&!walk?5:7,ink)
  const bob=walk||typing&&Math.sin(n*.22+x)>.74?1:0
  p.c.drawImage(faces.get(id),x-9,y-24+bob)
  r(x-5,y-8,11,3,shirt)
  line(x-5,y-9,x-7,y-6,shirt,2);r(x-7,y-6,3,2,skin)
  r(x+6,y-9-bob,3,3,skin)
 }
 // Late products change the city beyond the office.
 const army=lv(g,7)===D.maxLevel,believers=D.faithful(g)
 function flypast(n){
  const x=(n*.6)%650-65,y=66+8*Math.sin(n*.024)
  for(const [dx,dy] of [[0,0],[-22,-12],[-24,12]]){
   const a=x+dx,b=y+dy
   p.r(a-17,b,16,1,'#ffb46d88')
   p.r(a-4,b-1,11,3,ink);p.r(a-2,b-2,6,1,ice);p.r(a+6,b,5,1,ink)
   p.line(a-4,b-4,a+1,b,ink,2);p.r(a-6,b,3,1,gold)
  }
 }
 plots.sort((a,b)=>a.y-b.y)
 // The aisle stays clear for people moving between the two wings.
 const idle=Math.min(3,Math.max(0,staff.people))
 function draw(n){
  p.c.clearRect(0,0,W,H);p.c.drawImage(base,0,0)
  for(const [x,y,j] of lights)p.r(x,y,2,1,(n+j*13)%29<10?gold:mint)
  for(const [x,y] of motion)p.r(x-6+Math.floor(n/3)%13,y,2,1,'#ffffff')
  for(const worker of people)character(worker.x,worker.y,worker.id,worker.busy,worker.sit,n)
  for(let j=0;j<idle;j++){
   const d=(n*.18+40*j)%112
   const a=Math.min(d,112-d)
   const [x,y]=j===0?at(62,80+a*.48):j===1?at(80+a*.48,62):at(64+a*.45,77)
   p.oval(x,y,7,2,'#2419406a')
   p.c.save();p.c.translate(Math.round(x),Math.round(y))
   p.c.scale((d>56)!==(j===0)?-1:1,1)
   character(0,0,1800+j*271,false,false,n)
   p.c.restore()
  }
  for(const plot of plots)plot.draw(p,n)
  if(believers)for(let j=0;j<Math.min(20,Math.ceil(believers/70));j++){
   const phase=n*.018+j*2.4
   p.star(C+Math.cos(phase)*48,cy-55+Math.sin(phase)*15,1+(j%3===0),'#ffb8e3')
  }
  if(army)flypast(n)
  const joy=performance.now()<happy
  const botY=cy-51+Math.round(Math.sin(n*.09)*(joy?5:3))
  for(let i=0;i<23;i++){
   const x=C+Math.sin(i*48+n*.018)*35,y=cy-10-(n*.5+i*13)%76
   if(i%6)p.r(x,y,1,2,accent+'aa');else p.star(x,y,2,cream)
  }
  glow(p.c,C,botY,45,accent+'80')
  p.c.save();p.c.translate(C,botY);p.c.scale(.76,.76)
  drawStarChild(p,0,0,n,level,g.skills[4]<60,joy,accent)
  p.c.restore()
 }
 draw(0)
 return {draw,points,plots}
}
