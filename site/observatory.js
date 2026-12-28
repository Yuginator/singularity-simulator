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
 function glow(ctx,x,y,radius,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,radius)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,radius*2,radius*2)
 }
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
 draw(0);return draw
}

// Each occupied bay corresponds to a real team member, machine or group of staff.
function officeScene(canvas,g){
 const w=320,h=65
 canvas.width=w;canvas.height=h
 const {c,r,line,oval,star}=painter(canvas)
 const heads=IV.all(g).filter(t=>t.lead===-2).length
 const automated=IV.robots(g),bots=IV.allocation(g).bots
 const growing=g.team.length>=3||g.people>10
 const cold=automated||heads+bots>3
 const navy='#101831',floor=cold?'#283965':'#59415a',wood=cold?'#8797df':'#db9269'
 const light=cold?'#86d7ff':'#ffdc8a'
 const team=[12,...g.team.filter(k=>!automated||IV.post(g,k)>=0)]
 const people=Math.min(8,team.length+Math.ceil(g.people/5)+heads)
 function draw(n){
  r(0,0,w,h,cold?'#18294a':'#2f3049')
  for(let j=0;j<8;j++){
   const x=j*40
   r(x,2,39,38,cold?'#2f4067':'#454264')
   if(j!==0&&j!==7){
    r(x+1,4,37,28,navy)
    for(let k=0;k<24;k++)r(x+3,6+k,33,1,cold?'rgb(35,'+(48+k*3)+','+(108+k*4)+')':'rgb('+(117+k*5)+','+(94+k*3)+',158)')
    for(let k=0;k<6;k++){
     const a=x+3+k*5,b=16+(k+j*7)%9
     r(a,b,6,30-b,'#3c4778')
     r(a+2,b+1,1,2,light)
    }
    r(x+17,5,2,26,navy)
    r(x,30,39,3,'#272748')
   }else{
    for(let k=0;k<4;k++){
     r(x+3,7+k*8,33,7,navy)
     for(let z=0;z<8;z++)r(x+5+z*4,8+k*8,3,6,cold?(z%3?'#426595':'#77dcd6'):['#92759a','#e3a265','#618db3','#6c5f89'][(z+k)%4])
    }
   }
   if(j%2===0){r(x+23,0,1,6,navy);r(x+48,0,1,6,navy);r(x+18,6,37,2,light);r(x+20,8,33,2,'#ffffff29')}
  }
  r(0,39,w,26,floor)
  for(let x=-20;x<360;x+=16)line(x,39,x+(x-160)/8,65,'#13193055')
  r(0,54,w,1,'#141d3844')
  function rack(x,j){
   r(x,16,26,41,navy);r(x+2,18,22,37,'#384b84')
   for(let i=0;i<6;i++){
    r(x+4,20+i*6,18,4,'#121e40')
    r(x+6,21+i*6,7,1,'#4c5b86')
    r(x+17,21+i*6,3,2,(n+j+i)%5?'#6af6eb':'#647293')
   }
  }
  function person(x,j){
   const robot=j>0&&j<=heads
   const skin=['#ffcf99','#df936f','#ffd5a6'][j%3]
   const t=(team[j===0?0:j-heads]??j)%5
   const color=['#52acb4','#ce725d','#8895d5','#e6b872','#848ccc'][t]
   const y=37+Math.round(Math.sin(n*.16+j*3))
   oval(x,58,10,2,'#11153077')
   r(x-3,46,7,9,navy);r(x-5,53,11,2,navy)
   if(robot){
    r(x-6,y-8,13,11,'#a5daf5');r(x-5,y-6,11,6,navy);r(x-2,y-4,2,2,'#64ebff');r(x+2,y-4,2,2,'#64ebff')
    r(x-4,y+3,9,8,'#7692c8')
   }else{
    const hair=['#292340','#513143','#81465b','#433359','#342e4e'][t]
    r(x-4,y+3,10,10,color);r(x-4,y-6,10,10,skin)
    r(x-5,y-8,10,10,hair);r(x-3,y-9,7,2,hair);r(x+4,y-7,3,3,hair)
    if(j%3===1)r(x-6,y-3,4,9,hair)
    r(x+4,y-3,1,2,navy)
    r(x+5,y+4,6,3,color);r(x+10,42+Math.round(Math.sin(n+j)),3,2,skin)
   }
   r(x-6,43,11,9,navy);r(x-5,44,9,5,'#394669')
  }
  for(let j=0;j<8;j++){
   const x=j*40+5
   if(j>=Math.max(people,heads+1)){
    if(automated||j<Math.min(8,people+bots)||growing){rack(x+1,j);continue}
    if(j%2===0){
     r(x+6,47,13,10,'#ba6d54');r(x+5,46,15,3,'#fcbd79')
     for(let k=0;k<6;k++)oval(x+12+Math.sin(k*2)*7,35+k,4,7,k%2?'#418478':'#69b588')
    }else{
     r(x-2,48,23,10,'#ad6943');r(x+1,37,14,11,'#d49c65');r(x+6,37,3,5,'#ffe0a7');r(x+12,48,4,6,'#e7b06c')
    }
    continue
   }
   r(x+1,43,2,14,navy);r(x+31,43,2,14,navy)
   r(x,42,35,3,wood);r(x,45,35,2,navy)
   r(x+18,32,3,11,navy);r(x+12,25,19,14,navy);r(x+14,27,15,10,'#34446c')
   for(let k=0;k<4;k++)r(x+16,28+k*2,3+(k*3+j+Math.floor(n/9))%9,1,k%2?'#91a6ff':'#69e8da')
   person(x+7,j)
  }
 }
 draw(0);return draw
}
