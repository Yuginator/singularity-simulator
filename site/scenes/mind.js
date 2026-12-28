// One visual history for HQ, the lab and milestone portraits. Only completed
// research leaves a trace. Nothing here advances the simulation or its RNG.
const MindArt=(()=>{
 const ink='#11152f',white='#fffbe5',tau=2*Math.PI
 const colors=['#61ffe2','#76edff','#ebb1ff','#ffdd88']
 const signal=g=>Math.min(3,g.labs.reduce((count,t)=>count+t.lv,0))
 const label=g=>g.stage?g.name+' · '+stages[g.stage]:signal(g)?g.name:'实验终端'
 function terminal(p,n,steps,pulse){
  const {r,line,oval,star,c}=p
  const teal=colors[0]
  // Old bench, trailing cables and a ceramic mug.
  oval(0,1,50,16,'#29204068')
  for(const [x,y,a,b] of [[-21,-20,-43,-14],[-43,-14,-46,-8],[-46,-8,-37,-3],[16,-23,45,-18],[45,-18,39,-8]]){
   line(x,y,a,b,ink,3);line(x,y,a,b,'#807590')
  }
  for(const [w,y,d,col] of [[43,-11,24,ink],[41,-10,21,'#9c534a'],[41,-11,18,'#e08854'],[40,-11,16,'#ffc580']]){
   for(let j=0;j<d;j++)r(-w+4-j*.4,y+j,2*w,1,col)
  }
  for(const x of [-37,31]){r(x,11,6,7,ink);r(x+1,11,3,5,'#86444c')}
  oval(-29,0,9,3,'#bd7157')
  r(-39,-9,8,7,ink);r(-38,-8,6,5,white);r(-37,-7,4,3,'#c97b53')
  r(-35,-10,11,11,ink);r(-34,-9,9,9,'#db6554');r(-33,-8,2,5,'#ffb076')
  oval(-30,-10,5,2,white);oval(-30,-10,4,1,'#622b38')
  // Beige CRT with a shaded case, vents, indicator and sticky note.
  function box(x,y,w,h,b,col){
   for(let i=0;i<h;i++){
    const d=Math.max(0,b-i,b-h+1+i)
    r(x+d,y+i,w-2*d,1,col)
   }
  }
  r(-17,-13,45,10,ink);r(-15,-10,41,6,'#74617b');r(-15,-10,32,5,'#c59883')
  box(-24,-58,58,50,5,ink)
  box(-22,-56,54,46,4,'#896e81')
  box(-21,-56,51,43,3,'#ceb49e')
  for(let j=0;j<6;j++)r(26,-44+3*j,5,2,'#63516b')
  box(-23,-54,49,45,4,'#ad8180')
  box(-23,-54,48,43,4,'#f5d9a7')
  r(-20,-54,41,2,white);r(-23,-50,2,34,white)
  box(-20,-50,42,33,4,'#b99789')
  box(-19,-49,40,31,4,ink)
  box(-17,-47,36,27,4,'#0a303b')
  for(let y=-44;y<-21;y+=3)r(-15,y,32,1,'#165054')
  r(-15,-45,10,1,'#4b7c80')
  r(-18,-15,9,2,'#ad8282');r(14,-15,6,3,ink);r(15,-15,4,2,teal)
  r(25,-24,10,9,'#765774');r(24,-25,10,9,'#fff598')
  r(26,-26,5,2,'#ef9566');r(26,-22,6,1,'#cd845d');r(26,-20,4,1,'#cd845d')
  for(let y=0;y<10;y++){
   const x=-19-Math.floor(y/3)
   r(x,y-4,41,1,y===0||y===9?ink:y>6?'#896b78':'#fceac4')
   if(y%2&&y<7)for(let j=0;j<12;j++)r(x+2+j*3,y-4,2,1,'#897587')
  }
  if(!steps){
   line(-12,-36,-9,-33,teal,2);line(-9,-33,-12,-30,teal,2)
   if(n%18<12)r(-5,-30,7,2,teal)
   glow(c,-8,-32,13,teal+'44')
   return
  }
  glow(c,1,-33,30,teal+(pulse?'88':'40'))
  const a=(pulse?11:5+steps)+2*Math.sin(n*.14)
  let last=0
  for(let x=-15;x<=15;x++){
   const h=Math.round(a*Math.cos(x*.76+n*.26)*Math.exp(-x*x/65))
   line(x,-33+last,x+1,-33+h,teal,2)
   last=h
  }
  if(steps>=2){
   const h=-69+Math.round(2*Math.cos(n*.16))
   r(1,h+4,1,-h-60,teal+'99')
   glow(c,1,h,19,teal+'bd')
   star(1,h,steps*2+(pulse?3:0),white)
   if(steps===3){star(-10,h+4,2,teal);star(11,h-4,1,white)}
  }
 }
 // All light forms share the little four-point spark from the terminal.
 function draw(p,x,y,n,stage,steps,warning,pulse){
  const {c,r,line,star,oval}=p
  c.save();c.translate(x,y)
  if(!stage){
   terminal(p,n,steps,pulse)
   c.restore();return
  }
  const hue=warning?'#ff7975':colors[stage],t=n*(pulse ? .055 : .023)
  const hot=warning?'#ff484f':['','#329cff','#9253ff','#ff782f'][stage]
  const beat=Math.round((pulse?4:2)*Math.sin(n*.12))
  c.translate(0,-54+beat)
  glow(c,0,0,59,hot+'cb')
  glow(c,0,0,55,ink+'ed')
  function spark(x,y,s,col){
   for(let j=-s;j<=s;j++){
    const w=Math.round(.64*s*(1-Math.sqrt(Math.abs(j)/s))**2)
    r(x-w,y+j,1+w*2,1,col)
   }
  }
  function orbit(rx,ry,angle,phase,col){
   const point=a=>[Math.cos(angle)*rx*Math.cos(a)-Math.sin(angle)*ry*Math.sin(a),
    Math.sin(angle)*rx*Math.cos(a)+Math.cos(angle)*ry*Math.sin(a)]
   for(let i=0;i<240;i++){
    const [x,y]=point(tau*i/240)
    r(x,y,1,1,col)
   }
   for(const a of [phase,phase+Math.PI]){
    const [x,y]=point(a)
    star(x,y,3,white);glow(c,x,y,7,hue+'c0')
   }
  }
  if(stage===1){
   // An eight-node constellation around a blue-white star.
   const points=Array.from({length:8},(_,i)=>{
    const a=i*tau/8+t*.24,d=(i%2?25:34)+Math.sin(t*2+i)*3
    return [Math.cos(a)*d,Math.sin(a)*d]
   })
   for(const [i,q] of points.entries()){
    line(...q,...points[(i+1)%8],hue,1)
    line(...q,...points[(i+3)%8],hue+'83')
    oval(...q,3,3,ink);star(...q,3,hue);r(q[0]-1,q[1]-1,3,3,white)
   }
   glow(c,0,0,28,hue+'bb')
   spark(0,0,23+beat,hue);spark(0,0,16,white)
  }else if(stage===2){
   // Spiral arms. Each point follows a fixed orbit so the field never flickers.
   for(let arm=0;arm<4;arm++)for(let i=0;i<99;i++){
    const d=4+i*.4,a=arm*tau/4+t*.48+i*.045+.21*Math.sin(13*i+arm)
    const x=d*Math.cos(a)*1.16,y=d*Math.sin(a)*.78-.26*x
    r(x-1,y-1,3,3,hot+'70')
    r(x,y,i%4?1:2,2,i%3?hue:'#ffe3fc')
    if(i%31===0)star(x,y,2,white)
   }
   orbit(49,17,-.42,t,hue+'aa')
   glow(c,0,0,33,hue+'cc')
   spark(0,0,20+beat,white);spark(0,0,9,hue)
  }else{
   // Lensed light bends above and below a completely dark core.

   oval(0,0,29,29,hot);oval(0,0,27,27,hue);oval(0,0,25,25,white)
   oval(0,0,23,23,'#100d26')
   for(let j=0;j<9;j++){
    const width=54-j
    for(let i=-width;i<=width;i++){
     const u=i/width,a=Math.sqrt(1-u*u),bend=Math.sqrt(Math.max(0,1-(i/(26+j))**2))
     const y=-(j+3)*a-22*bend
     const col=[white,hue,'#ffb955',hot,hot+'95'][Math.floor(j/2)]
     r(i,y,1,2,col);r(i,-y*.86,1,1,col)
     r(i,(j-4)*a*.85,1,1,j===4?white:j===2||j===5?hue:hot+'b0')
    }
   }
   glow(c,-32,0,19,hue+'de');glow(c,32,0,13,hot+'dc')
   spark(-32,0,8+beat,white);spark(32,0,5,white)
  }
  for(let j=0;j<(pulse?28:13);j++){
   const a=2.4*j+t*.3,d=33+((j*13+n*.38)%18)
   star(Math.cos(a)*d,Math.sin(a)*d,j%5?1:2,j%2?hue:white)
  }
  c.restore()
 }
 // Rotate and resize only after painting. Transforming individual pixel rows
 // leaves seams across the event horizon and the screen bezel.
 function mount(ctx,x,y,stage,steps,warning,scale=1){
  const layer=document.createElement('canvas')
  layer.width=128;layer.height=144
  const p=painter(layer)
  return (n,pulse)=>{
   p.c.clearRect(0,0,128,144)
   draw(p,64,118,n,stage,steps,warning,pulse)
   ctx.save()
   ctx.translate(x,y-Math.round(54*scale))
   if(stage===3)ctx.rotate(-.19)
   ctx.imageSmoothingEnabled=false
   const half=Math.round(64*scale)
   ctx.drawImage(layer,-half,-half,half*2,Math.round(144*scale))
   ctx.restore()
  }
 }
 return {mount,signal,label,colors}
})()
