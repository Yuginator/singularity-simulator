// A 288 × 64 strip, on the same pixel grid as the factory.
function finaleArt(canvas){
 const scene=canvas.dataset.finale,hearing=scene==='hearing',army=scene==='sovereign'
 const bright=['abundance','joint','commons','independent'].includes(scene)
 const {r,c,oval,line,star}=painter(canvas)
 const ink='#091329',navy='#1b2a4a',gold='#ffd292',ice='#78ffec'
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
 if(scene==='supply'){
  assemblyScene(canvas)
  crowd(true)
  return
 }
 const palette=hearing?['#14193a','#48508a','#e79972']:bright?['#294d82','#61bec0','#ffde97']:
  scene==='empire'?['#170f37','#793582','#f8659e']:['#18132f','#892e4e','#ff784c']
 const sky=c.createLinearGradient(0,0,0,58)
 palette.forEach((color,i)=>sky.addColorStop(i/2,color))
 r(0,0,288,64,sky)
 for(let i=0;i<90;i++)r(rand(288),rand(35),1,1,'#ffe6cd99')
 const sun=hearing?200:98
 oval(sun,30,16,16,bright?'#fff4b2':hearing?'#ffeacd':'#ff9058')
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
 const neon=bright?ice:army?'#ff9063':'#ff98db'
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
 if(army||scene==='crisis'){
  for(const x of [29,66,222,259]){
   r(x-9,30,19,14,ink);r(x-7,30,15,2,'#788299')
   r(x-7,35,15,5,navy);r(x-6,36,13,2,'#ff7157')
   r(x-5,43,11,7,ink);r(x-15,46,31,17,navy)
   r(x-16,46,33,2,'#8791a7');r(x-8,50,17,11,ink);r(x-3,53,7,2,neon)
   for(const d of [-1,1])r(x+13*d-4,49,9,16,ink)
  }
 }else crowd(scene==='collapse'||scene==='nationalized')
}
