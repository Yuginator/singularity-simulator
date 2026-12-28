 function glow(ctx,x,y,radius,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,radius)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,radius*2,radius*2)
 }
function drawStarChild(p,X,y,n,stage,angry,joy,hue){
  const ctx=p.c
  const dark='#111939',shadow='#5865a2',blue='#91bdee',light='#e4f9ff',white='#ffffff'
  // Symmetrical porcelain shell, independent fins and a glass faceplate.
  ctx.save();ctx.translate(X,y)
  for(let side of [1,-1]){
   ctx.save();ctx.scale(side,1)
   if(stage){
    for(let j=0;j<stage+1;j++){
     const a=33+j*5,b=10-j*10+Math.round(2*Math.sin(.11*n+j))
     for(let k=0;k<15+stage*4;k++)p.r(a+k,b-k,3,Math.max(1,9-k*.38),k<5?blue:hue)
    }
   }
   for(let k=0;k<17;k++){
    p.r(12+k*.46,-18-k,12-k*.5,3,dark)
    if(k<15)p.r(14+k*.46,-18-k,8-k*.44,2,blue)
   }
   p.r(29,-7,6,16,dark);p.r(30,-5,5,12,hue)
   p.oval(18,23+Math.round(2*Math.sin(n*.1)),5,9,dark)
   p.oval(18,22+Math.round(2*Math.sin(n*.1)),4,7,blue)
   p.oval(17,20+Math.round(2*Math.sin(n*.1)),3,5,white)
   ctx.restore()
  }
  p.oval(0,21,14,13,dark);p.oval(0,21,12,11,blue);p.oval(0,20,9,10,light)
  p.oval(0,23,5,5,shadow);p.oval(0,23,4,4,dark);p.star(0,23,3,hue)
  function box(x,y,w,h,b,col){
   for(let i=0;i<h;i++){const d=Math.max(0,b-i,b-(h-i-1));p.r(x+d,y+i,w-d*2,1,col)}
  }
  box(-31,-23,63,42,10,dark);box(-29,-21,59,38,9,shadow);box(-29,-21,59,35,9,blue)
  box(-28,-21,57,32,9,light);box(-22,-21,45,9,4,white)
  box(-25,-15,51,29,8,shadow);box(-25,-14,51,26,7,dark);box(-22,-12,45,22,6,'#122942')
  for(let i=-9;i<9;i+=3)p.r(-20,i,41,1,'#254063')
  p.line(-19,-8,-15,-11,'#6a90ac');p.r(-18,-6,2,1,'#7da9be')
  for(let x of [-10,10]){
   const col=angry?'#ff7684':hue
   glow(ctx,x,-1,12,col+'85')
   if(joy&&!angry){p.line(x-4,1,x,-3,col,2);p.line(x,-3,x+4,1,col,2)}
   else if(n%65>62)p.r(x-3,1,7,2,col)
   else {box(x-3,-6,7,12,2,col);p.r(x-1,-5,3,7,white)}
   p.r(x-3,7,6,1,'#f0a7c6')
  }
  if(angry)p.r(-3,4,7,1,'#ff8297')
  else{p.r(-2,4,5,1,hue);p.r(-3,3,1,1,hue);p.r(3,3,1,1,hue)}
  if(joy&&!angry){
   const x=stage>0?65:40
   p.sprite(x,-24-n%16/2,['.pp..pp.','pwwppppp','pwpppppp','pppppppp','.pppppp.','..pppp..','...pp...'],{p:'#ff8db4',w:'#fffaf9'})
   for(let side of [-1,1])p.r(side*17-2,4,5,2,'#ff9fbc')
  }
  if(stage>=2){ringLocal();p.star(0,-27,5,hue)}
  function ringLocal(){for(let j=0;j<120;j++)p.r(20*Math.cos(j*.053),-28+4*Math.sin(j*.053),1,2,hue)}
  ctx.restore()
}
// Pixel observatory. Cache the skyline and draw only the floating intelligence each frame.
function observatory(canvas,stage,angry,happy){
 const W=384,H=146,X=W/2,back=document.createElement('canvas')
 canvas.width=back.width=W;canvas.height=back.height=H
 const {c,r,line,oval,star}=painter(back)
 let seed=937
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const hue=['#71fff1','#86cdff','#e4a4ff','#ffdf87'][stage]
 const sky=c.createLinearGradient(0,0,0,115)
 ;['#091027','#213671','#5954a5','#d57aab','#ffb975'].forEach((s,i)=>sky.addColorStop(i/4,s))
 r(0,0,W,H,sky)
 glow(c,282,81,100,'#ff9c8760')
 for(let i=0;i<150;i++){
  const x=rnd()*W,y=rnd()*78
  if(i%17)r(x,y,1,1,'#d9f3ff88');else star(x,y,1,'#fff5df')
 }
 for(let j=0;j<3;j++){
  let x=65+j*113,y=41-j*9
  for(let i=0;i<22;i++)r(x+i,y-i*.44,2,1,'rgba(191,239,255,'+i/34+')')
 }
 oval(281,45,13,13,'#ffecd7');oval(276,41,13,13,'#5658a6')
 for(let i=0;i<50;i++){
  const x=rnd()*W,y=58+rnd()*39
  for(let j=0;j<7;j++)r(x+rnd()*30,y+rnd()*5,4+rnd()*29,1+rnd()*2,'#f9adce25')
 }
 for(let j=0;j<3;j++){
  let x=0
  while(x<W){
   const w=Math.floor(4+rnd()*(8+j*6)),y=Math.round(100-rnd()*26+j*6-Math.abs(x-X)*.09)
   const col=['#785e9e','#453f83','#202956'][j]
   r(x,y,w,123-y,col);r(x,y,w,1,'#ffadbb88')
   r(x+w*.55,y+1,w*.45,123-y,'#14173866')
   if(rnd()<.36){r(x+2,y-3,w*.48,4,col);r(x+3,y-10,1,10,col);r(x+3,y-11,1,1,'#ff9289')}
   for(let a=x+2;a<x+w-1;a+=3)for(let b=y+3;b<122;b+=3)if(rnd()<.42)r(a,b,2,1,rnd()<.5?'#ffce9499':'#6fcfff88')
   x+=w+Math.floor(rnd()*3)
  }
 }
 r(0,119,W,28,'#121d3b')
 for(let i=0;i<120;i++)r(rnd()*W,120+rnd()*25,rnd()*27,1,'#58649266')
 for(const side of [-1,1]){
  c.save();if(side===1){c.translate(W,0);c.scale(-1,1)}
  for(let j=0;j<3;j++){
   const x=8+j*32
   r(x,0,3,H,'#0d1432');r(x+3,0,1,121,'#7293ba')
   line(x,16,0,56+x,'#101837',4)
  }
  for(let i=0;i<6;i++){
   const y=5+i*6
   for(let x=0;x<122;x++)r(x,Math.sin(x*.025)*y-4,1,1+i%2,'#0e1734')
  }
  r(0,0,125,4,'#0c1126');r(0,4,92,3,'#233052')
  r(0,45,45,90,'#0e142f');r(0,47,44,2,'#424275')
  for(let k=0;k<6;k++){
   r(3,51+k*11,38,9,'#202c4e')
   for(let j=0;j<9;j++)r(7+j*3,54+k*11,2,2,rnd()<.65?'#0e1930':rnd()<.5?'#51ddd6':'#ffad75')
   r(36,53+k*11,2,5,'#5876a7')
  }
  r(0,126,96,20,'#0a1125');r(0,124,98,4,'#2f4072')
  for(let j=0;j<2;j++){
   let x=16+j*41,y=87+j*10
   r(x,y,40,28,'#0b1430');r(x+2,y+2,36,23,'#283a63');r(x+3,y+3,34,21,'#102642')
   r(x+18,y+28,5,9,'#101a38')
   for(let k=0;k<15;k++){
    const h=rnd()*13
    if(j)r(x+5+2*k,y+21-h,1,h,k<9?'#5de9dc':'#948ffc')
    else r(x+5+k%2*16,y+5+Math.floor(k/2)*2,3+rnd()*10,1,k%3?'#4985bc':'#54dfcf')
   }
  }
  for(let j=0;j<5;j++)line(40+j*16,145,118+j*8,118,'#30456e')
  c.restore()
 }
 oval(X,133,82,12,'#091127');oval(X,128,80,12,'#39548b');oval(X,127,78,11,'#15234b')
 oval(X,126,66,9,hue);oval(X,125,64,9,'#121c39');oval(X,124,50,7,'#2c547e')
 oval(X,123,42,6,'#53a8be');oval(X,123,33,4,hue)
 glow(c,X,98,82,'#23eeff55')
 for(let i=-38;i<40;i+=3)r(X+i,87+rnd()*22,1,20,hue+'28')
 const p=painter(canvas),ctx=p.c
 function ring(rx,ry,offset,col){
  for(let i=0;i<420;i++){const a=i*Math.PI/210;p.r(X+rx*Math.sin(a),offset+ry*Math.cos(a),1,1,col)}
 }
 function draw(n){
  ctx.drawImage(back,0,0)
  const joy=performance.now()<happy
  const y=64+Math.round(Math.sin(n*.09)*(joy?5:2.6))
  for(let i=0;i<48;i++){
   const x=X+Math.sin(i*35+n*.012)*85,h=121-(n*.55+i*29)%100
   if(i%9===0)p.star(x,h,2,hue);else p.r(x,h,1,2,hue+'99')
  }
  glow(ctx,X,y,60,hue+'65')
  for(let j=0;j<=stage;j++)ring(41+j*7,41+j*7,y,hue+'77')
  for(let j=0;j<8+stage*4;j++){
   const a=j*Math.PI/(4+stage*2)+n*.02
   const x=X+Math.cos(a)*(41+7*stage),z=y+Math.sin(a)*(41+7*stage)
   p.star(x,z,j%2?1:2,'#fdfff3')
  }
  ring(34,5,109-n%18,hue+'88')
  drawStarChild(p,X,y,n,stage,angry,joy,hue)
 }
 draw(0);return draw
}

// Each occupied bay corresponds to a real team member, machine or group of staff.
// Cutaway offices. One sprite per occupied desk, with more desk rows in the project view.
function officeScene(canvas,g){
 const i=+canvas.dataset.room,hq=i===-1,lab=i>=0&&i<5,t=IV.project(g,i)
 const {human,bots}=IV.allocation(g).used[i]||{human:0,bots:0}
 const roster=hq?[12,...IV.directors(g).map(k=>g.candidates[k][4])]:[]
 if(!hq){
  if(t.lead>=0)roster.push(g.candidates[t.lead][4])
  if(IV.leadCards(t,i))roster.push(-1)
  for(let j=0;j<human;j++)roster.push(1300+i*1769+j*251)
  for(let j=0;j<bots;j++)roster.push(-1)
 }
 const rows=canvas.dataset.full?Math.max(1,Math.ceil(roster.length/5)):1
 const W=200,H=94+(rows-1)*33,bg=document.createElement('canvas')
 canvas.width=bg.width=W;canvas.height=bg.height=H
 const {r,line,oval,star}=painter(bg)
 const front=painter(canvas)
 const night=IV.robots(g)||bots>human&&bots>0
 const ink='#10162f',trim='#222440',gold='#ffce77',mint='#64ffe0'
 const accent=[mint,'#a8a0ff',gold,'#79ceff','#ff98be','#74effa','#93faba',gold,'#ff9797','#c9a1ff','#8fbaff','#ff8eb0','#ffae65'][i]||gold
 const kit=OfficeArt.kits[g.company.tier]
 const wood=night?'#6083bb':lab?'#93b2d6':'#e4a47a'
 const pane=g.company.tier?kit.wall:night?'#283858':lab?'#485878':'#65516a'
 r(0,0,W,H,ink);r(2,3,196,52,pane)
 for(let x=2;x<198;x+=9)r(x,4,1,52,'#11133233')
 // Recessed windows with a city and a changing sky.
 const x0=lab?76:33,width=lab?91:134
 r(x0-3,7,width+6,44,trim)
 for(let j=0;j<38;j++){
  const a=j/37
  r(x0,9+j,width,1,night?'rgb(36,'+(52+75*a)+','+(118+85*a)+')':
   lab?'rgb('+(57+72*a)+','+(82+82*a)+','+(145+80*a)+')':'rgb('+(93+161*a)+','+(72+84*a)+','+(144+6*a)+')')
 }
 oval(x0+width-21,23,7,7,night?'#c6f8ff':'#fff1b2')
 for(let j=0;j<18;j++)r(x0+3+j*17%(width-10),12+(j*7+4)%16,1+(j%6===1?7:0),1,'#ffe5cb7a')
 for(let k=0;k<2;k++)for(let x=x0;x<x0+width-5;x+=7+k*3){
  const y=22+k*7+Math.floor(Math.abs(Math.sin(x*7+i*31))*12)
  r(x,y,7+3*k,47-y,k?'#313c6b':'#505795')
  if(x%2)r(x+3,y-4,1,5,'#394875')
  for(let z=y+3;z<46;z+=4)for(let a=1;a<6;a+=3)r(x+a,z,2,1,(z*x+a)%5===0?gold:'#818dcd')
 }
 CityArt.windowView(bg.getContext('2d'),g.company.skyline,x0,9,width,38)
 for(let x=x0;x<x0+width;x+=22){r(x,8,2,39,trim);r(x+3,10,2,31,'#f4f8ff15')}
 r(x0-2,45,width+5,4,ink);r(x0-2,45,width+5,1,'#bbcfea')
 // Floorboards, contact shadows and warm strips of reflected light.
 r(2,54,196,H-58,g.company.tier?(lab?kit.labs:kit.apps):night?'#243256':lab?'#405274':'#875867')
 for(let y=54;y<H-4;y+=6){
  r(2,y,196,1,'#121c3455')
  for(let x=8+(y%12)*4;x<198;x+=37)r(x,y,1,6,'#111a302e')
 }
 r(2,52,196,5,'#141932aa')
 for(let x=x0+6;x<x0+width;x+=22)for(let j=0;j<25;j++)r(x-j*.5,57+j,13,1,'#ffe8b711')
 for(const x of [45,132]){
  r(x,2,1,8,ink);r(x+26,2,1,8,ink);r(x-4,8,35,4,ink)
  r(x-3,11,33,2,g.company.tier?kit.trim:night?'#7aeaff':'#fff4c3');r(x-4,13,35,3,'#fff8d323')
 }
 function shelf(x){
  r(x,12,25,46,ink)
  for(let j=0;j<4;j++){
   r(x+2,14+j*10,21,9,'#302c4c')
   for(let k=0;k<6;k++){
    const y=14+j*10+(k*5+j)%3
    r(x+3+k*3,y,2,23+j*10-y,['#b67c84','#f0bd78','#6bb5b2','#b1c3e5','#785f91'][(k+3*j)%5])
   }
  }
 }
 function rack(x){
  r(x,11,23,49,ink);r(x+1,12,21,46,'#485578')
  for(let k=0;k<6;k++){r(x+2,14+k*7,19,6,'#171d38');r(x+5,16+k*7,8,1,'#667295');r(x+16,16+k*7,3,2,accent)}
 }
 function plant(x,y){
  oval(x,y+1,8,2,'#16183488')
  for(let j=-2;j<=2;j++){
   line(x,y-3,x+j*3,y-20+Math.abs(j)*4,'#235067',2)
   oval(x+j*3,y-20+Math.abs(j)*4,2,5,j%2?'#3ba58c':'#72c994')
  }
  r(x-5,y-8,11,9,'#ab5d52');r(x-6,y-9,13,3,'#f9b470');r(x-4,y-6,2,5,'#d58353')
 }
 if(!lab)shelf(5)
 if(lab||night||i===6)rack(171)
 else{r(171,26,22,32,trim);r(173,28,18,28,wood);plant(182,27)}
 const sx=lab?7:68
 r(sx,15,62,30,ink);r(sx+1,16,60,28,'#536482');r(sx+2,17,58,26,'#172746')
 for(let y=19;y<42;y+=4)r(sx+3,y,56,1,'#506f8f40')
 const icon=document.createElement('canvas')
 icon.width=icon.height=18
 icon.dataset.art=hq?'brand':productArt(i-5)
 if(!lab)drawArt(icon)
 const active=hq||t.run||(!lab&&t.lv>0)
 const leader=hq||t.lead!==-1&&roster.length>human+bots
 const portraits=roster.map(id=>{
  if(id<0)return null
  const el=document.createElement('canvas')
  el.width=el.height=18;el.dataset.art='face'+id;drawArt(el)
  return el
 })
 function display(n){
  const {r,line,oval,star,c}=front,x=sx+30,y=30
  if(!active){r(x-6,y,13,1,'#69829f');return}
  if(i===0||i===4){
   const points=[[-20,0],[-9,-7],[-9,7],[5,-6],[5,6],[19,0]]
   for(const [a,b] of [[0,1],[0,2],[1,3],[1,4],[2,3],[2,4],[3,5],[4,5]])line(x+points[a][0],y+points[a][1],x+points[b][0],y+points[b][1],'#50839e')
   points.forEach(([a,b],j)=>oval(x+a,y+b,2,2,j===Math.floor(n/2)%6?'white':accent))
  }else if(i===1){
   for(let j=0;j<3;j++){oval(x-15+j*15,y,7,7,['#ef91a8','#948efa','#67e2cb'][j]);oval(x-14+j*15,y,4,4,ink)}
   r(x-23+n%47,y-10,1,20,'#f8ffff')
  }else if(i===2||i===12){
   r(x-22,y+7,46,3,'#7489ad')
   for(let a=0;a<4;a++)r(x-21+(a*11+n)%43,y+4,4,3,accent)
   const z=x+6+6*Math.sin(n*.38)
   line(x-13,y+5,x-7,y-8,wood,3);line(x-7,y-8,z,y-4,accent,3);line(z,y-4,z,y+1,wood,2);oval(x-6,y-7,2,2,'white')
  }else if(i===3||i===8||i===9){
   for(let j=-24;j<=24;j++)r(x+j,y+Math.sin((j+n)*.42)*(i===8?9*Math.exp(-j*j/100):6),2,2,accent)
   r(x-25,y+9,51,1,'#486384')
  }else{
   c.drawImage(icon,x-25,y-9)
   for(let j=0;j<5;j++)r(x-2,y-8+j*4,6+(j*13+Math.floor(n/3))%19,2,j%2?accent:'#a6b1ea')
  }
 }
 function desk(x,y,j,n){
  const {r,oval,c}=front,id=roster[j],robot=id===-1
  oval(x+13,y+1,17,3,'#11163088')
  r(x,y-16,2,16,ink);r(x+26,y-16,2,16,ink)
  r(x-2,y-17,32,4,ink);r(x-2,y-18,32,3,wood);r(x-1,y-18,30,1,'#f0ecff99')
  r(x+19,y-23,3,5,ink);r(x+12,y-31,18,11,ink);r(x+13,y-30,16,9,'#243e64')
  for(let z=0;z<3;z++)r(x+14,y-29+z*3,3+(j*5+z*3+Math.floor(n/3))%11,1,z%2?'#a4c8ff':accent)
  const dy=Math.round(Math.sin(n*.4+j*5))
  if(robot){
   r(x,y-22,11,14,'#8fafd4');r(x-2,y-32+dy,15,12,'#d7e1fe');r(x,y-30+dy,12,7,'#142144')
   for(const p of [3,8])r(x+p,y-28+dy,2,3,mint)
   r(x+4,y-36+dy,1,5,ink);r(x+3,y-37+dy,3,3,accent)
  }else{
   c.drawImage(portraits[j],x-4,y-34+dy)
   r(x-1,y-19,12,9,appearance(id).shirt)
  }
  r(x+8,y-17,7,3,robot?'#d7e1fe':appearance(id).shirt)
  r(x+14,y-18+(n+j)%2,4,2,robot?'#89cfeb':appearance(id).skin)
  r(x+3,y-7,2,6,ink);r(x-2,y-2,13,2,ink)
  r(x-3,y-16,13,11,ink);r(x-2,y-15,11,7,'#48547a');r(x-2,y-15,11,1,'#8998be')
  if(j===0&&leader){r(x+1,y-39+dy,8,1,gold);r(x+3,y-38+dy,4,2,gold)}
 }
 plant(10,82)
 if(roster.length<4)plant(188,83)
 function draw(frame){
  const n=Math.floor(frame/3)
  front.c.drawImage(bg,0,0)
  display(n)
  if(lab||night||i===6)front.r(187,16+7*(n%6),3,2,'#faf4bf')
  for(let j=0;j<Math.min(rows*5,roster.length);j++){
   const count=Math.min(5,roster.length-Math.floor(j/5)*5)
   desk(87+(j%5-(count-1)/2)*35,81+Math.floor(j/5)*33,j,n)
  }
  if(!roster.length){
   front.r(74,66,52,4,wood);for(let x of [77,121])front.r(x,70,3,11,ink)
   front.r(91,54,18,12,ink);front.r(93,56,14,8,'#394967')
   if(active)front.r(94,57,6+n%7,2,accent)
  }
 }
 draw(0);return draw
}
