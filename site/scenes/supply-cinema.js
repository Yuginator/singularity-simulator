// Economic finale shots. The landscape is deterministic and cached per shot.
// Only lights, orbital traffic and figures are repainted by the room clock.
function supplyCinema(script,after,p){
 const {c,r,line,oval,star,person,random,glow,mech,road,truck,ink,night,slate,steel,paper,gold,mint,red}=p
 const violet='#b088ff',ice='#69d8ff',pink='#ff4a91',black='#070a1c'
 let t=0,plate
 function sky(a,b){
  const g=c.createLinearGradient(0,0,0,128)
  g.addColorStop(0,a);g.addColorStop(1,b);r(0,0,320,128,g)
  for(let i=0;i<200;i++)r(random(320),random(128),i%13?1:2,1,i%4?'#ffffff55':paper)
  for(let i=0;i<8;i++)star(random(320),random(100),2,'#ffecccaa')
 }
 function cache(draw){
  if(!plate){
   draw()
   plate=c.getImageData(0,0,320,128)
  }else c.putImageData(plate,0,0)
 }
 function arc(x,y,w,h,a,b,col,size=1,tilt=0){
  const n=Math.ceil((b-a)*w*1.3)
  for(let i=0;i<=n;i++){
   const u=a+(b-a)*i/n
   r(x+w*Math.cos(u),y+h*Math.sin(u)+tilt*Math.cos(u),size,size,col)
  }
 }
 function seal(x,y,col,scale=1){
  c.save();c.translate(x,y);c.scale(scale,scale)
  glow(0,0,28,col)
  for(const d of [-1,1]){
   line(0,0,13*d,0,col,2);line(0,0,0,d*15,col,2)
   for(let j=0;j<5;j++){
    line(j,d*(6-j),8-j,d*j,paper)
    line(-j,d*(6-j),j-8,d*j,paper)
   }
  }
  star(0,0,7,paper);c.restore()
 }
 function roof(col){
  for(let i=0;i<9;i++)r(i*42,91,2,25,ink)
  r(0,91,320,3,ink);r(0,91,320,1,col);r(0,114,320,14,black);r(0,114,320,1,steel)
  for(let i=0;i<19;i++)line(i*18,116,i*21-27,128,slate)
 }
 function skyline(col){
  for(const d of [-1,1])for(let j=0;j<5;j++){
   const x=160+d*(78+j*20),y=47-j*11+random(14)
   r(x-9,y,19,120,ink);r(x-9,y,1,110,col);r(x,y-19,1,20,ink);star(x,y-19,2,col)
   for(let b=y+3;b<110;b+=4)for(let a=0;a<3;a++)r(x-6+a*5,b,3,2,random(5)?slate:col)
   if(j%2)r(x+7,y+6,4,41,col)
  }
 }
 function empire(){
  cache(()=>{
   skyline(pink)
   for(let i=0;i<5;i++){
    const w=23+i*10,y=5+i*16
    r(160-w,y,2*w,110-y,ink);r(160-w,y,2*w,2,i%2?pink:mint)
    for(let j=0;j<4;j++){
     r(161-w,y+j*4+3,2*w-2,2,'#432c60')
     for(let x=165-w;x<155+w;x+=5)r(x,y+j*4+3,3,1,random(3)?violet:gold)
    }
   }
   for(const d of [-1,1]){
    r(160+21*d,0,2,89,mint)
    line(160+d*75,0,160+d*50,80,'#5fffee55',4)
   }
   r(140,7,41,91,night);r(144,8,33,89,black)
   for(let j=0;j<17;j++)r(145,10+j*5,31,1,'#168993')
   for(let j=0;j<20;j++)r(144+j*2,56,1,random(27),mint)
   roof(ice)
  })
  seal(160,33,mint,1.15)
  for(let i=0;i<3;i++){
   const x=((t*(3+i)+i*114)%370)-26,y=19+24*i
   r(x-18,y,18,1,'#ffc7ea88');r(x,y-2,8,3,ink);r(x+2,y-3,4,1,ice);r(x+7,y,2,1,paper)
  }
  person(160,117,black,3)
 }
 // Faceted planet with a backlit limb, weather bands and lights on the night side.
 function planet(x,y,size,mars){
  const tones=mars?['#391333','#692845','#aa393f','#da6040','#ff9d5a','#ffcc81']:['#10153e','#14255a','#2352a3','#1987c7','#51d7ec','#cefcff']
  const rim=mars?gold:ice
  glow(x,y,size*1.55,rim)
  for(let j=-size;j<=Math.min(size,127-y);j++)for(let i=-size;i<=size;i++){
   const u=i/size,v=j/size,q=u*u+v*v
   if(q>1||x+i<0||x+i>=320||y+j<0)continue
   const z=Math.sqrt(1-q),a=Math.atan2(u,z),b=Math.asin(v)
   const terrain=Math.sin(a*5+b*2)+Math.cos(a*7-b*11)+.4*Math.sin(b*21+a*13)+random(10)*.06
   const light=.3-.4*u-.36*v+.16*Math.sin(terrain*2)
   const band=Math.sin(39*b+4*a+terrain*1.6)
   const land=terrain>.72
   const k=Math.min(5,Math.max(0,Math.floor(light*4)+(land?1:0)+(band>.77?1:0)))
   r(x+i,y+j,1,1,q>.974?paper:q>.93?rim:!mars&&land&&k<=2&&random(9)===0?gold:tones[k])
  }
 }
 function orbital(mode){
  const flight=mode==='flight',mars=mode==='mars',earth=mode==='earth'
  cache(()=>{
   sky('#05091e',flight?'#562574':'#222268')
   glow(57,35,77,violet)
   if(earth){
    planet(125,134,108,false);planet(276,27,16,true)
    glow(82,33,23,paper);star(82,33,9,paper)
   }else if(flight){
    planet(32,104,56,false);glow(280,24,35,gold);star(280,24,11,paper)
   }else{
    planet(232,68,54,mars)
    arc(232,68,81,13,0,6.29,mars?gold:ice,1,-19)
    planet(25,169,95,!mars)
   }
  })
  if(earth){
   for(const [i,[x,y]] of [[28,106],[57,67],[91,58],[140,42],[176,63],[197,92],[101,103],[217,115],[63,92],[276,27]].entries()){
    const progress=((t+11*i)%40)/40
    for(let j=0;j<=46;j++){
     const u=j/46,X=136+(x-136)*u,Y=80+(y-80)*u-115*u*(1-u)
     r(X,Y,2,1,i===9?gold:mint)
     if(Math.abs(progress-u)<.013)star(X,Y,2,paper)
    }
    glow(x,y,7,mint);star(x,y,2,paper)
   }
   seal(136,80,mint)
   r(0,119,320,9,ink);r(0,118,320,1,ice)
   for(const d of [-1,1])line(160+d*100,119,160+d*164,84,ink,5)
   person(251,121,black,2.4)
  }else if(flight){
   const x=130+Math.round(6*Math.sin(t/12))
   for(let i=0;i<6;i++){
    const y=i?16+i*18:59,a=i?215+i%2*29:x
    c.save();c.translate(a,y);c.scale(i?.32:1,i?.32:1)
    for(let j=0;j<8;j++){
     r(-55-j*7,-5+j*2,75+j*7,1,'#a6fdffaa')
     r(-23+j*8,-10+j,8,21-j,steel)
    }
    r(-23,-5,84,10,paper);r(-25,2,71,5,slate)
    for(let j=0;j<4;j++){r(-29+j*10,-15+j*2,5,31-j*4,night);r(-26+j*10,-15+j*2,2,31-j*4,mint)}
    glow(-36,0,23,ice);star(-35,0,6,paper);c.restore()
   }
  }else{
   for(let j=0;j<6;j++){
    const x=j*22+16,y=88-(j%3)*7
    r(x,y,16,55,ink);oval(x+8,y,8,7,night);r(x,y,16,1,mint)
    for(let k=0;k<4;k++)r(x+2,y+5+k*5,10,2,steel)
   }
   road(112);truck((t*3%200)-43,118,mars?gold:mint,true)
  }
 }
 function mind(){
  cache(()=>{
   sky('#08051b','#6234b2')
   for(let j=0;j<160;j++){
    const u=j*.286
    line(160+72*Math.cos(u),54+45*Math.sin(u),160+220*Math.cos(u),54+140*Math.sin(u),'#a493ee48')
   }
   for(let j=0;j<11;j++)arc(160,51,80+j*2,21+j*2,0,6.29,j%2?violet:ice,1,16-j*3)
   glow(160,52,92,violet);oval(160,52,45,45,violet);oval(160,52,42,42,ink)
   for(let j=0;j<40;j++)arc(160,52,32,32,j*.157,j*.157+.09,j%4?violet:paper,2)
   roof(violet)
  })
  for(let i=0;i<9;i++){
   const a=t/13+i*.7
   star(160+88*Math.cos(a),51+30*Math.sin(a),3,paper)
  }
  seal(160,51,violet,1.5+Math.sin(t/8)*.12)
  person(160,117,black,1.5)
 }
 function capitol(col,ticker){
  cache(()=>{
   skyline(col)
   glow(159,44,71,col)
   oval(160,58,38,37,ink);oval(160,58,35,35,steel)
   for(let i=0;i<8;i++)arc(160,58,3+i*4,35,3.14,6.29,night)
   r(156,11,9,13,ink);r(160,3,1,10,paper);r(161,3,11,5,col)
   r(117,46,86,8,night);r(116,46,88,2,paper)
   r(41,65,238,38,night)
   for(let j=0;j<3;j++){
    const x=50+j*79,y=j===1?56:69
    for(let k=0;k<6;k++){r(x+11*k,y,7,40,steel);r(x+11*k,y,3,40,paper)}
   }
   for(let j=0;j<13;j++)r(106+j*4,64-j,109-j*8,2,slate)
   r(39,66,242,3,paper)
   for(let j=0;j<4;j++)r(41-4*j,96+j*3,238+j*8,2,steel)
   road(108)
   if(ticker)for(const x of [0,241]){
    r(x,29,79,57,black);r(x,29,79,2,col)
    for(let j=0;j<14;j++){
     const h=random(17)+j*2+4
     r(x+j*5+4,79-h,3,h,j%4?col:red)
    }
    line(x+2,65,x+75,36,paper)
   }
  })
  oval(160,63,16,16,black);seal(160,63,col,.8)
  for(let j=0;j<4;j++){
   const x=(t*2+j*105)%420-60
   r(x,108,55,10,ink);r(x+10,104,32,7,ink);r(x+12,105,13,4,steel);r(x+27,105,12,4,steel)
   r(x+52,110,5,2,paper);oval(x+11,118,4,4,black);oval(x+44,118,4,4,black)
  }
 }
 function summit(publicVote){
  const col=publicVote?mint:gold
  cache(()=>{
   skyline(col)
   r(0,0,320,6,ink)
   for(const x of [16,64,246,294]){
    r(x,0,10,112,black);r(x,0,2,110,steel)
    r(x-7,0,24,47,ink);r(x-6,0,22,44,col)
    r(x-4,0,18,43,publicVote?night:'#912646')
    star(x+5,27,5,paper)
   }
   planet(160,46,36,false)
   for(let j=0;j<18;j++)r(122,12+j*4,76,1,'#0c0c4355')
   for(let i=0;i<12;i++){
    const x=28+24*i,y=96+Math.round(12*Math.cos(i*.57))
    person(x,y,[ink,slate,night][i%3],1.6)
    r(x-10,y-7,21,7,ink);r(x-10,y-7,21,1,col);r(x-4,y-5,9,2,paper)
   }
   oval(160,122,144,32,black);oval(160,122,143,30,steel);oval(160,122,140,28,night)
   arc(160,122,118,23,3.14,6.29,col)
   if(!publicVote){
    r(140,90,40,35,ink);r(140,90,40,2,gold);r(144,94,32,32,slate)
    seal(160,109,gold,.75)
   }
  })
  arc(160,46,60,12,t/18,t/18+5.6,col,1,-12)
  if(publicVote)for(let i=0;i<17;i++){
   const x=16+i*18,y=126+i%2*6
   person(x,y,slate,1.3)
   const h=y-22-Math.round(Math.sin(i+t/8)*2)
   r(x+5,h,2,14,paper);r(x+2,h-6,8,9,mint)
  }
 }
 function museum(){
  cache(()=>{
   sky('#100e29','#4f2860')
   for(let j=0;j<36;j++)r(j*9,0,3,110,'#08021b44')
   for(const d of [-1,1]){
    const x=160+59*d,col=d<0?ice:gold
    glow(x,46,64,col)
    r(x-44,8,89,90,night);r(x-42,10,85,86,ink)
    r(x-42,10,85,1,col);r(x-42,10,1,86,col)
    glow(x,49,39,col)
    oval(x,33,16,16,col);oval(x,33,10,10,ink)
    r(x-3,47,7,33,col);r(x,72,13,8,col);r(x,61,10,5,col)
    r(x-49,94,99,34,black);r(x-49,94,99,2,col)
    r(x-17,101,34,9,col);r(x-12,105,24,1,night)
   }
   person(160,126,ink,2.4)
  })
  star(219,17,4+Math.floor(2*Math.sin(t/8)),paper)
 }
 function signal(){
  cache(()=>{
   sky('#130c2e','#e05948')
   for(let i=0;i<45;i++){
    const x=random(320),y=random(53)+44
    r(x,y,15,128-y,night);r(x+2,y-7,4,7,ink);line(x,y,x+16,y-11,ink)
   }
   for(let i=0;i<200;i++)r(random(320),102+random(26),random(23),2,ink)
   for(const x of [28,273]){r(x,31,4,80,ink);line(x,53,x+31,83,ink,3);line(x,43,x-23,76,ink,3)}
   r(130,64,60,47,ink);r(133,67,54,37,slate);r(136,69,48,32,black)
   person(93,121,slate,3);person(207,116,night,2)
  })
  const u=t/5
  glow(160,86,20,red);star(160,86,4,paper)
  for(let i=0;i<4;i++)arc(160,85,12+i*13,12+i*13,3.7,5.72,(i+Math.floor(u))%4?red:paper,2)
 }
 function mintCoin(){
  for(let i=0;i<42;i++){
   const x=8+i*79%310,y=(t*3+i*53)%146-9
   oval(x,y,4,5,gold);r(x,y-4,1,8,paper)
  }
  glow(160,58,80,gold);oval(160,58,51,51,ink);oval(160,58,47,47,gold)
  oval(160,58,44,44,'#933746');oval(160,58,39,39,'#fb8941');seal(160,58,gold,2)
  person(160,124,ink,2)
 }
 function parade(){
  for(let i=0;i<13;i++)mech(5+26*i,61,.65)
  road(104)
  for(let j=0;j<12;j++)line(j*45-90,128,160,80,slate)
  for(const x of [44,276])mech(x,3,2)
  for(const x of [103,217])mech(x,42,1.25)
  person(160,119,ink,2)
  for(let j=0;j<10;j++)r(j*37,123,20,1,red)
 }
 const scenes={
  update:[empire,()=>orbital('earth')],protocol:[mind,()=>orbital('flight')],
  treasury:[()=>capitol(gold,true),()=>capitol(mint,false)],empire:[null,()=>summit(false)],
  abundance:[null,()=>orbital('moon')],commons:[null,()=>orbital('mars')],
  sovereign:[parade,()=>capitol(red,false)],credit:[mintCoin,()=>capitol(gold,false)],
  bonds:[()=>capitol(red,true),null],ticket:[null,signal],amend:[()=>capitol(ice,false),null],
  buyout:[empire,()=>capitol(violet,true)],trust:[mintCoin,()=>summit(true)],joint:[null,museum]
 }
 const shot=scenes[script]?.[+after]
 return shot?frame=>{t=frame;shot()}:null
}
