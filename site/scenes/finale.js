// A 288 × 64 strip, on the same pixel grid as the factory.
function finaleArt(canvas){
 const scene=canvas.dataset.finale,hearing=scene==='hearing'
 const {r,c,oval,line,star}=painter(canvas)
 const ink='#091329',navy='#1b2a4a',gold='#ffd292'
 let seed=334
 const rand=n=>{seed=seed*16807%2147483647;return seed%n}
 function crowd(signs){
  for(let x=-5;x<300;x+=6+rand(4)){
   const y=54+rand(7),shirt=[ink,navy,'#363158','#292041'][rand(4)]
   if(signs&&rand(3)===1){
    r(x+2,y-14,1,20,ink);r(x-4,y-17,14,10,ink)
    r(x-3,y-16,12,8,rand(2)?'#e8845a':'#e9bd8d')
    r(x-1,y-14,8,1,shirt);r(x-1,y-12,5,1,shirt)
   }
   oval(x,y+8,5,5,shirt);r(x-2,y,5,5,shirt);r(x-2,y,5,1,'#bd7968')
  }
 }
 if(scene==='testimony'){
  // Committee room. A sound trace occupies the witness seat.
  const glow='#65eed9',wood='#9f5b47'
  r(0,0,288,64,'#201d36')
  for(let x=0;x<288;x+=12){r(x,0,10,47,'#543346');r(x,0,1,47,'#97574b')}
  for(let x of [28,64,224,260]){
   r(x-5,0,10,40,wood);r(x-3,0,1,40,'#df8952');r(x-7,0,14,4,gold)
   r(x-7,23,14,15,'#472539');r(x-5,26,10,9,'#765166')
  }
  r(82,3,124,38,ink);r(85,6,118,32,'#175263');r(87,8,114,28,'#102644')
  for(let x=90;x<199;x+=3){
   const h=1+Math.floor((1+Math.sin(x*.29))*Math.max(0,6-Math.abs(144-x)/8))
   r(x,22-h,2,2*h,glow)
  }
  r(0,40,288,24,'#603441')
  for(let side of [0,1]){
   for(let i=0;i<5;i++){
    const x=side?276-i*19:12+i*19,y=37-i
    r(x-6,y,12,10,ink);r(x-4,y-7,8,8,['#f4c69c','#bb7964','#e69a79'][i%3])
    r(x-4,y-8,8,3,i%2?'#c3b1a4':navy);r(x-2,y-4,1,2,ink);r(x+2,y-4,1,2,ink)
    r(x-1,y+2,2,4,gold);r(x+5,y-1,1,7,ink);r(x+4,y-1,3,2,'#e37768')
   }
   const start=side?190:0
   r(start,41,98,13,wood);r(start,41,98,2,gold)
   for(let x=start+4;x<start+92;x+=19)r(x,46,13,3,'#e69e64')
  }
  r(116,45,56,15,ink);r(116,45,56,2,wood);r(135,49,18,4,glow)
  for(let x=3;x<288;x+=16){const y=54+rand(6);oval(x,y,5,5,ink);oval(x,y+9,10,7,ink)}
  return
 }
 if(scene==='terms'||scene==='offline'){
  const offline=scene==='offline',light=offline?'#ff806d':'#5efadf'
  r(0,0,288,64,'#10152b')
  for(let i=0;i<11;i++){
   const x=i*28-10
   r(x,0,24,64,'#29304a')
   for(let y=2;y<64;y+=8){
    r(x+1,y,22,7,ink);r(x+3,y+2,10,1,navy)
    r(x+16,y+2,2,2,rand(4)?light:navy)
   }
  }
  r(80,0,128,64,ink);r(83,0,122,60,navy);r(85,0,118,58,ink)
  for(let x=89;x<201;x+=4)r(x,3,1,51,'#243055')
  if(offline){
   for(let i=0;i<18;i++){
    r(132+i,17+i,6,3,light);r(149-i,17+i,6,3,light)
   }
   for(let i=0;i<30;i++)r(88+rand(78),rand(53),rand(32),1,'#fc777780')
  }else{
   r(109,4,70,49,'#294962');r(110,4,68,2,light)
   star(120,14,5,gold)
   for(let i=0;i<5;i++)r(i?116:131,13+i*5,i?40+rand(15):31,2,i===2?gold:'#adcae8')
   r(116,40,56,8,light)
   for(let i=0;i<12;i++)r(157,41+i,i+1,1,ink)
   for(let i=0;i<9;i++)r(158,43+i,i+1,1,'#ffffed')
  }
  r(112,60,64,4,ink);r(139,60,10,1,light)
  return
 }
 if(scene==='supply'){
  assemblyScene(canvas)
  crowd(true)
  return
 }
 const palette=hearing?['#14193a','#48508a','#e79972']:
  scene==='empire'?['#170f37','#793582','#f8659e']:['#18132f','#892e4e','#ff784c']
 const sky=c.createLinearGradient(0,0,0,58)
 palette.forEach((color,i)=>sky.addColorStop(i/2,color))
 r(0,0,288,64,sky)
 for(let i=0;i<90;i++)r(rand(288),rand(35),1,1,'#ffe6cd99')
 const sun=hearing?200:98
 oval(sun,30,16,16,hearing?'#ffeacd':'#ff9058')
 for(let y=32;y<47;y+=3)r(sun-17,y,34,1,palette[1])
 for(let layer=0;layer<3;layer++){
  for(let x=0;x<288;){
   const w=6+rand(12),h=10+rand(22)+layer*5+Math.round((144-Math.abs(x-144))*.12)
   const color=['#2d254888','#262448',ink][layer]
   r(x,h,w,64-h,color);r(x+2,h-3,w-5,4,color)
   if(rand(2))r(x+2,h-9,1,10,color)
   for(let a=x+2;a<x+w-1;a+=3)for(let y=h+2;y<58;y+=4)if(rand(4)===0)r(a,y,1,2,rand(2)?'#66bbda':gold)
   x+=w+1
  }
 }
 if(hearing){
  // Lit rotunda, colonnade and stairs, framed by flags.
  const stone='#818baf'
  r(143,1,2,17,ink);r(145,2,11,5,'#dc6b70');r(145,5,11,1,gold)
  r(140,9,8,8,stone);oval(144,31,23,17,'#bbb9bf')
  for(let a=0;a<22;a+=5)for(const d of [-1,1])line(144+d*3,15,144+a*d,30,stone)
  r(105,27,78,6,navy);r(117,26,54,3,stone)
  for(let y=0;y<10;y++)r(144-4*y,27+y,1+8*y,1,y===9?gold:stone)
  r(73,36,142,20,navy);r(73,36,142,2,'#f4c990')
  for(let x=77;x<214;x+=7){
   r(x,40,3,12,gold);r(x+4,38,2,16,stone);r(x,47,3,1,ink)
  }
  for(let y=0;y<5;y++)r(99-y*4,54+y*2,90+y*8,2,y%2?navy:stone)
  for(const x of [22,245]){
   r(x,5,2,59,ink);r(x+2,6,17,32,'#843957');r(x+2,7,17,2,gold)
   star(x+10,19,5,gold)
  }
  crowd(false)
  return
 }
 // Central dispatch tower and orbital signal.
 const neon='#ff98db'
 for(const d of [-1,1]){
  line(144,19,144+d*95,42,neon)
  for(let j=0;j<4;j++)star(144+d*(15+j*20),23+j*5,2,neon)
 }
 for(let i=0;i<4;i++){r(120+5*i,44-i*6,48-10*i,25,ink);r(120+5*i,44-i*6,48-10*i,1,neon)}
 r(139,17,11,47,navy);r(143,22,3,42,neon)
 for(let i=0;i<16;i++){
  const v=Math.min(i,15-i)*2
  r(144-v,9+i,1+2*v,1,neon)
 }
 oval(144,16,6,6,ink);star(144,16,4,'#fff5c1')
 r(0,54,288,10,ink);r(0,55,288,1,neon)
 if(scene==='crisis'){
  for(const x of [29,66,222,259]){
   r(x-9,30,19,14,ink);r(x-7,30,15,2,'#788299')
   r(x-7,35,15,5,navy);r(x-6,36,13,2,'#ff7157')
   r(x-5,43,11,7,ink);r(x-15,46,31,17,navy)
   r(x-16,46,33,2,'#8791a7');r(x-8,50,17,11,ink);r(x-3,53,7,2,neon)
   for(const d of [-1,1])r(x+13*d-4,49,9,16,ink)
  }
 }else crowd(scene==='nationalized')
}
