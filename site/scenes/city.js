// Outdoor layer only. Fixed design coordinates keep the skyline reproducible
// across saves. Neither construction nor traffic draws from the simulation RNG.
const CityArt=(()=>{
 const palettes=[
  {sky:[],glass:'#605b91',shade:'#2d2e59',light:'#ffbd96',rim:'#ffe7cd'},
  {sky:['#4824523a','#91445c36','#1919375c'],glass:'#583e63',shade:'#2b274a',light:'#ca8b73',rim:'#d4a88e'},
  {sky:['#0a1434eb','#213767ae','#101639c4'],glass:'#23385e',shade:'#172447',light:'#5295b6',rim:'#b8a392'},
  {sky:['#180f36ea','#452958bc','#140f36d4'],glass:'#43315e',shade:'#261e45',light:'#ac71b8',rim:'#72b4c6'},
  {sky:['#041630f2','#13455bbe','#07132bea'],glass:'#204660',shade:'#102748',light:'#c49365',rim:'#69b7b0'}
 ]
 function mount(canvas,era){
  const W=640,H=336,bank=document.createElement('canvas')
  canvas.width=bank.width=W;canvas.height=bank.height=H
  const p=painter(canvas),{c,r,oval,star,line}=painter(bank)
  const {sky,glass,shade,light,rim}=palettes[era]
  let seed=741
  const pick=n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n)
  const ink='#11132e'
  if(!era)return ()=>{}
  const wash=c.createLinearGradient(0,0,0,H)
  sky.forEach((color,i)=>wash.addColorStop(i/2,color))
  c.fillStyle=wash;c.fillRect(0,0,W,H)
  if(era>1)for(let i=0;i<64;i++){
   const x=pick(W),y=pick(115)
   if(i%24===0)star(x,y,1,rim)
   else r(x,y,1,1,'#dce2ff66')
  }
  // A rising moon becomes the backdrop for the orbital ring.
  if(era>=3){
   const x=147,y=64,R=era===4?45:26
   glow(c,x,y,2*R,rim+'44')
   function arc(front){
    for(let i=-94;i<=94;i++){
     const dy=Math.round(Math.sqrt(1-(i/94)**2)*12)*(front?1:-1)
     for(let j=0;j<3;j++)r(x+i,y-i*.27+dy+j*2,1,1,j===1?light:rim+'aa')
    }
   }
   if(era===4)arc(false)
   oval(x,y,R,R,rim)
   oval(x+2,y+1,R-2,R-2,era===4?'#306b90':'#9e8dbb')
   c.save();c.beginPath();c.arc(x,y,R-1,0,Math.PI*2);c.clip()
   for(let i=0;i<90;i++)r(x+pick(2*R)-R,y+pick(2*R)-R,3+pick(28),1+pick(4),i%2?'#b5ffff3d':'#6456ad31')
   oval(x+R*.6,y+3,R-2,R,'#182553aa')
   c.restore()
   if(era===4)arc(true)
  }
  function block(x,y,w,h,lit){
   r(x-1,y-1,w+2,h,ink);r(x,y,w,h,shade)
   const face=Math.ceil(w*.64)
   r(x,y,face,h,glass);r(x,y,w,1,lit?light+'68':shade)
   for(let j=3;j<h-2;j+=7){
    r(x+1,y+j,w-2,3,ink+'50')
    for(let i=2;i<w-3;i+=4)if(pick(5)===0)r(x+i,y+j,2,2,(pick(4)?light:rim)+'ae')
   }
   for(const dx of [0,face,w-2])r(x+dx,y,1,h,lit?light+'68':shade)
   if(lit)glow(c,x+face,y,18,light+'45')
  }
  function spire(x,y,w){
   const mid=x+w/2
   block(x,y,w,H-y,true)
   block(x+4,y-9,w-8,10,true)
   r(mid-2,y-19,5,11,shade);r(mid,y-30,1,22,rim)
   star(mid,y-30,2,light)
   for(const dy of [10,43,92]){
    r(x-2,y+dy,w+4,5,ink);r(x-2,y+dy,w+4,1,light)
    if(era>=3)r(x+3,y+dy+2,w-5,1,rim)
   }
   if(era>=3){
    for(const d of [-1,1]){
     const xx=mid+d*(w/2+3)
     r(xx-2,y-13,4,99,shade);r(xx,y-13,1,86,rim)
     line(xx,y-14,mid,y+9,light)
    }
   }
  }
  if(era===1){
   // Floors still under construction, with two tower cranes.
   for(const [x,y,d] of [[32,114,1],[602,96,-1]]){
    const truss='#bc805f'
    block(x-23,y+42,46,H-y,false)
    for(let j=0;j<4;j++){
     r(x-22,y+j*9+10,44,2,shade)
     for(let k=-21;k<=21;k+=7)r(x+k,y+j*9+10,1,9,ink)
    }
    for(let j=-44;j<40;j+=6){
     r(x,y+j,6,6,shade);line(x,y+j,x+5,y+j+5,truss)
     r(x,y+j,1,6,truss);r(x+5,y+j,1,6,truss)
    }
    r(x+(d>0?-15:-74),y-43,90,4,shade)
    r(x+(d>0?-15:-74),y-43,90,1,truss)
    line(x+3,y-55,x+64*d,y-43,truss);line(x+3,y-55,x-13*d,y-43,truss)
    r(x-1,y-40,10,6,ink);r(x+1,y-39,6,4,rim)
    r(x+49*d,y-41,1,28,ink);r(x+49*d-4,y-14,9,6,shade)
    star(x+3,y-55,2,'#ff777c')
   }
  }else{
   for(const d of [-1,1]){
    const side=(x,w)=>d===1?x:W-x-w
    for(let x=0;x<190;x+=16){
     const h=104+pick(52)
     block(side(x,15),h,15,H-h,false)
    }
    spire(side(80,26),132-era*6+(d<0?32:0),26)
    spire(side(10,43),121-era*12+(d<0?-18:0),43)
    block(side(50,21),d<0?99:155,21,250,false)
    if(era>=3)spire(side(128,22),147,22)
    if(era===4){
     for(let i=0;i<3;i++){
      const x=side(44+i*7,2)
      r(x,0,1,181,rim+'99')
      for(let j=0;j<130;j+=19)r(x-1,j,3,4,light)
     }
     block(side(36,34),111,34,18,true)
    }
   }
   for(let x=9;x<W;x+=51){
    r(x,221,6,117,ink);r(x+1,222,2,117,glass)
    line(x-11,220,x+2,234,shade,3);line(x+14,220,x+3,234,shade,3)
   }
   r(0,213,W,10,ink);r(0,214,W,2,glass);r(0,219,W,1,glass)
   for(let x=0;x<W;x+=18)r(x,217,4,1,rim+'80')
  }
  function frame(n){
   p.c.clearRect(0,0,W,H);p.c.drawImage(bank,0,0)
   if(era>=2){
    const x=(n%750)*1.1-96
    for(let i=0;i<4;i++){
     const a=x+i*28
     p.r(a,204,27,9,ink);p.r(a+1,204,25,2,rim);p.r(a+1,211,25,1,light)
     for(let j=2;j<26;j+=5)p.r(a+j,207,3,3,light)
    }
    p.line(x+110,204,x+117,212,rim,2)
    glow(p.c,x+117,211,11,rim+'b0')
   }
   if(era>=3)for(let i=0;i<6;i++){
    const d=i%2?1:-1,x=320+d*((n*(i%3+1)*.36+i*113)%720-360),y=42+i*20+Math.sin(n/37+i)*4
    p.line(x,y,x-d*26,y+1,rim+'65')
    p.r(x-5,y-1,11,3,ink);p.r(x-2,y-3,6,2,rim);p.r(x-4*d,y,2,1,light)
   }
  }
  frame(0)
  return era===1?()=>{}:frame
 }
 // Small cutaways use a cached still. No extra animation loops per room.
 const views=new Map()
 function windowView(ctx,era,x,y,w,h){
  if(!era)return
  if(!views.has(era)){
   const view=document.createElement('canvas')
   mount(view,era)
   views.set(era,view)
  }
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(views.get(era),0,0,640,250,x,y,w,h)
  ctx.restore()
 }
 return {mount,windowView}
})()
