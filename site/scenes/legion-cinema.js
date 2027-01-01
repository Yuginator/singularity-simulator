// 320 × 128 dioramas. Draw the static composition once per canvas. Motion
// uses the shared clock, with a complete still at frame 0 for reduced motion.
function legionCinema(key,after,p){
 const {c,r,line,oval,star,person,random,glow,road,ink,night,slate,steel,paper,gold,mint,red}=p
 const black='#06091b',ice='#64dfff',white='#ecf6ff',rust='#a8333a',violet='#aa8cff'
 let frame=0,plate
 const pulse=()=>Math.sin(frame*.18)
 function place(x,y,s,draw,flip=false){
  c.save();c.translate(x,y);c.scale(flip?-s:s,s);draw();c.restore()
 }
 function gradient(top,bottom){
  const g=c.createLinearGradient(0,0,0,128)
  g.addColorStop(0,top);g.addColorStop(1,bottom);r(0,0,320,128,g)
 }
 function stars(){
  gradient('#04051e','#372770')
  for(let i=0;i<390;i++){
   const x=random(320),y=random(128)
   if(i%27)r(x,y,1,1,i%4?steel:paper)
   else star(x,y,2,white)
  }
 }
 function beacon(x,y,col,n=7){
  glow(x,y,n*(1+.16*pulse()),col);star(x,y,Math.round(n/4+pulse()),paper)
 }
 function stripes(x,y,w,col){
  r(x,y,w,5,black)
  for(let i=0;i<w-4;i+=8)line(x+i,y+4,x+i+4,y,col,3)
 }
 function banner(x,y,s,col){
  place(x,y,s,()=>{
   r(-11,0,22,48,black);r(-10,0,20,46,col);r(-7,0,14,46,night)
   for(let i=0;i<10;i++)r(i-10,46,20-2*i,1,col)
   star(0,24,7,col);star(0,24,3,paper);r(-6,37,13,1,col)
  })
 }
 // Armour is layered from the legs up. Raised forearm crosses the visor.
 function titan(x,y,s,col,pose='',flip=false){
  place(x,y,s,()=>{
   const bow=pose==='kneel'
   for(const d of [-1,1])place(0,0,1,()=>{
    if(bow){
     if(d>0){
      line(6,39,23,50,black,10);r(22,46,20,10,black);r(22,47,18,2,steel)
      r(17,44,13,13,ink);r(18,45,11,9,slate);r(20,49,7,1,col)
     }else{
      line(5,41,23,34,black,10);r(20,34,13,20,ink);r(21,35,11,12,steel)
      r(21,37,11,9,slate);r(22,39,9,2,col);r(19,51,21,5,black)
     }
    }else{
     r(3,38,13,24,black);r(4,40,9,15,slate)
     r(4,46,13,18,ink);r(4,46,12,4,steel);r(5,48,9,8,slate)
     r(7,50,7,1,col);r(3,61,18,5,black);r(4,61,15,1,steel)
    }
    r(14,19,11,25,black);r(17,24,7,14,slate);r(22,26,2,11,steel)
    if((pose!=='salute'||d>0)&&(!bow||d>0)){
     r(15,32,11,18,ink);r(16,33,9,11,slate);r(17,34,2,8,steel)
     r(17,41,7,1,col);r(17,47,7,6,black)
    }
    r(8,13,18,14,black);r(11,11,11,3,ink);r(10,14,15,8,steel)
    r(11,15,13,7,slate);r(12,17,10,3,night);r(13,18,8,1,col)
    r(22,5,2,9,ink);r(22,4,2,1,col)
   },d<0)
   r(-15,18,31,22,black);r(-13,19,27,13,slate)
   for(let i=0;i<5;i++)r(-13+i,20+i,27-2*i,1,i===0?steel:night)
   for(let j=0;j<3;j++)r(-8,33+j*2,17,1,slate)
   r(-5,24,11,7,ink);r(-3,25,7,4,col);star(0,27,2,paper)
   const h=bow?5:0
   r(-9,h+3,19,14,ink);r(-6,h,13,18,black)
   r(-7,h+2,15,6,steel);r(-6,h+3,13,5,slate);r(-3,h+1,7,5,night)
   r(-7,h+8,15,5,black);r(-6,h+9,13,2,col);r(-3,h+9,7,1,white)
   r(-4,h+13,9,5,slate);r(-2,h+13,5,6,ink)
   if(pose==='salute'){
    line(-25,29,-12,8,black,8);line(-25,27,-14,9,steel,5);line(-23,27,-14,11,slate,5)
    line(-21,24,-15,15,col,1);r(-15,8,9,4,black);r(-14,8,8,1,paper)
   }
  },flip)
 }
 function ranks(col,pose=''){
  for(let j=0;j<3;j++)for(const d of [-1,1])for(let i=0;i<6;i++){
   const s=[.29,.5,.84][j],x=160+d*(22+22*j+i*58*s)
   titan(x,91+j*12-66*s,s,col,pose,d<0)
  }
 }
 function avenue(){
  road(89);r(0,92,320,36,night)
  for(let j=-6;j<=6;j++)line(160+j*11,90,160+j*61,128,slate)
  for(const d of [-1,1])line(160+10*d,91,160+56*d,128,gold,2)
 }
 function plaza(){
  for(const d of [-1,1]){
   const x=d<0?0:250
   r(x,0,70,96,ink)
   for(let j=0;j<4;j++){r(x+6+j*15,0,10,95,slate);r(x+6+j*15,0,2,95,steel)}
   banner(x+34,0,1.5,gold)
  }
  avenue()
 }
 function office(){
  for(const x of [0,72,242,312]){r(x,0,8,90,black);r(x,0,1,90,gold)}
  for(const x of [38,279])banner(x,-8,1.45,gold)
  r(0,0,320,4,ink);r(0,80,320,48,ink);r(0,81,320,2,gold)
  for(let i=0;i<10;i++)r(0,86+i*4,320,1,night)
 }
 function phone(x,y,s){
  place(x,y,s,()=>{
   r(-33,-3,68,6,black);r(-29,-11,59,9,rust);r(-24,-19,49,13,red)
   r(-20,-22,41,5,rust);r(-35,-27,70,6,rust);r(-30,-29,60,4,red)
   r(-27,-29,53,1,paper)
   for(const k of [-35,23]){r(k,-26,13,10,red);r(k,-18,13,3,black);r(k,-24,3,5,'#ffae83')}
   oval(0,-12,13,8,black);oval(0,-12,10,6,paper);oval(0,-12,5,3,rust)
   for(let i=0;i<10;i++)r(9*Math.sin(i*.628),-12+5*Math.cos(i*.628),2,2,ink)
   for(let i=0;i<19;i++)oval(30+i*3,-3+Math.round(Math.sin(i*2)*2),2,2,black)
  })
 }
 function vault(){
  gradient('#140a26','#713738')
  for(let i=0;i<12;i++){
   const x=160+(i-6)*30
   line(x,0,160+(i-6)*9,72,ink,4);line(x,127,160+(i-6)*9,72,slate,3)
  }
  for(const x of [4,46,235,277]){
   r(x,0,39,124,ink)
   for(let y=6;y<117;y+=8){
    r(x+3,y,32,6,slate);r(x+4,y+1,24,4,night);r(x+30,y+1,3,2,red)
   }
  }
  r(90,7,142,107,black);r(93,11,136,100,steel);r(97,13,128,96,night)
  for(const [radius,col] of [[49,black],[46,steel],[44,slate],[35,ink],[32,night],[15,black],[13,rust]])oval(160,61,radius,radius,col)
  for(let i=0;i<12;i++)r(158+39*Math.cos(.524*i),59+39*Math.sin(.524*i),5,5,steel)
  r(151,59,19,4,paper);stripes(89,110,144,gold)
 }
 function turnkeys(){
  office()
  for(const d of [-1,1]){
   const x=160+58*d,col=d===1?ice:gold
   person(x+d*56,111,d===1?slate:night,2.8)
   r(x-36,9,73,89,black);r(x-34,11,69,85,night)
   r(x-34,11,69,2,col);glow(x,45,46,col)
   oval(x,36,17,17,col);oval(x,36,9,9,night);r(x-4,50,9,32,col)
   r(x,64,12,5,col);r(x,75,14,7,col)
  }
 }
 function sea(y){
  r(0,y,320,128-y,'#101737')
  for(let i=0;i<170;i++)r(random(320),y+random(127-y),random(17),1,i%4?slate:ice)
 }
 function ferry(x,y){
  for(let j=0;j<10;j++)r(x-55+j,y+j,104-2*j,1,j===1?gold:ink)
  r(x-22,y-7,41,7,steel);r(x-2,y-28,2,25,ink);r(x,y-28,13,7,gold)
  for(let i=0;i<4;i++)person(x-15+i*10,y-6,i%2?night:paper,.95)
 }
 function crossing(){
  sea(84)
  for(const d of [-1,1])for(let i=0;i<3;i++)line(160+155*d,70,160+d*(15+i*73),0,'#e1fff045',6)
  for(let i=0;i<8;i++)titan(i*42+11,50,.76,ice)
  r(0,65,320,4,ink);r(0,65,320,1,gold)
  for(let i=0;i<16;i++)person(i*21,65,i%4?night:gold,.65)
  sea(93)
 }
 function galaxy(){
  stars()
  for(let i=0;i<1400;i++){
   const a=random(700)/100,rad=random(164),j=random(14)-7
   const x=rad*Math.cos(a),y=rad*.22*Math.sin(a)+j
   r(152+x,39+y-x*.21,1,1,i%5?'#dacaff80':paper)
  }
  glow(152,39,50,violet);star(152,39,6,paper)
  for(let i=0;i<11;i++){
   const x=6+i*31,y=85+random(35)
   r(x-5,y,12,59,ink);line(x-5,y+2,x+5,y-19,steel,6)
   oval(x,y-12,14,8,steel);oval(x,y-15,15,8,ice)
   line(x,y-11,x+8,y-24,ink,2);star(x+8,y-24,2,white)
  }
 }
 function world(eclipse=false){
  stars()
  if(eclipse){
   glow(160,62,118,red)
   for(let j=0;j<40;j++){
    const a=j*.157
    line(160+62*Math.cos(a),62+62*Math.sin(a),160+200*Math.cos(a),62+200*Math.sin(a),'#fa486650',2)
   }
   oval(160,62,58,58,red);oval(160,62,55,55,gold);oval(160,62,53,53,black)
   for(let i=0;i<6;i++){
    const x=72+i*35,y=13+Math.abs(i-2.5)*18
    line(x-22,y-9,x+5,y+2,'#ffa29d88',2)
    r(x-5,y,12,3,paper);r(x,y-1,3,6,red)
   }
   star(160,49,19,red);star(160,49,9,paper)
   return
  }
  glow(161,97,119,ice)
  for(let y=-74;y<=31;y++)for(let x=-74;x<=74;x++){
   const k=(x*x+y*y)/5476
   if(k>1)continue
   const u=x+.005*y*y,v=y-.004*x*x
   const land=Math.sin(u*.11)+Math.cos(v*.18)+Math.sin((u+v)*.21)+random(3)*.32>.85
   r(160+x,97+y,1,1,k>.97?white:k>.91?ice:k>.82?'#2859bc':land?(random(7)?'#18386c':gold):'#0a1640')
  }
  for(const d of [-1,1]){
   const x=160+116*d
   for(let i=0;i<6;i++)line(x,24+i*15,160+20*d,63,'#89dbff66')
   r(x-3,24,6,77,slate);r(x-1,24,1,77,ice)
  }
 }
 function hangar(){
  gradient('#0d112d','#6b5077')
  for(let i=0;i<9;i++){
   r(i*41,0,5,120,ink);r(i*41+3,0,1,120,steel)
   line(i*41,0,i*41+41,30,ink,4);r(i*41+7,11,28,3,paper)
   glow(i*41+21,13,20,gold)
  }
  road(109);titan(160,-10,2.05,gold)
  for(const d of [-1,1]){
   const x=160+d*103
   r(x-34,81,68,7,black);stripes(x-34,81,68,gold)
   for(let i=0;i<3;i++)person(x-18+i*16,81,gold,1)
   for(let i=0;i<5;i++)line(x-32+i*16,89,x-20+i*16,120,slate,3)
  }
 }
 const scenes={
  machine:[
   [()=>{avenue();ranks(red,'salute');titan(160,1,1.71,red,'salute');person(160,128,black,1.55)},()=>beacon(160,17,red,12)],
   [()=>{plaza();ranks(gold,'kneel');titan(160,6,1.55,gold,'kneel')
     r(111,106,98,17,black);r(116,104,88,4,gold);star(160,115,5,gold)
     for(let j=0;j<21;j++)oval(117+4*j,102-j%3,2,2,j%4?paper:red)},petals]],
  deep:[
   [()=>{vault();person(53,129,slate,3.5);person(267,129,slate,3.5);person(160,127,black,2.35)},()=>beacon(160,53,red,9)],
   [()=>{office();phone(154,117,2.15)},()=>beacon(116,92,red,12)]],
  watchdog:[
   [()=>{plaza();ranks(ice);titan(160,2,1.5,ice);person(160,124,gold,2.6)},()=>beacon(160,17,ice,10)],
   [()=>{avenue();titan(92,-5,2.1,gold,'kneel');person(191,116,night,2.75);for(let i=0;i<8;i++)person(215+15*i,110,slate,1.2)},()=>{beacon(166,71,gold,8);petals()}]],
  compact:[
   [turnkeys,()=>{beacon(100,35,gold);beacon(220,35,ice)}],
   [()=>{sea(74);for(const x of [60,250]){r(x,9,6,79,night);for(let j=-2;j<=2;j++)line(x+3,9,x+j*34,67,ink,2)}r(0,67,320,5,black)},
    ()=>{for(let j=0;j<4;j++){const x=(frame*2+j*112)%448-84;r(x,47,72,20,ink);r(x+1,48,70,3,gold);for(let i=0;i<9;i++)r(x+3+i*7,53,5,7,paper);r(x+67,62,4,2,white)}waves()}]],
  lab:[
   [galaxy,()=>beacon(152,39,ice,17)],
   [world,()=>{beacon(141,68,gold,11);for(let i=0;i<3;i++){const x=(frame+i*30)%90;line(44+x,63,46+x,63,white,2)}}]],
  refuge:[
   [crossing,()=>{waves();for(let j=0;j<64;j++){const y=(j*17+frame*5)%128;line(j*47%320,y,j*47%320-2,y+5,'#aec9e488')}}],
   [()=>{sea(77);for(let j=0;j<4;j++)titan(90+j*47,79,.85,mint);sea(110)},()=>{ferry(160,81+Math.round(pulse()));waves()}]],
  pax:[
   [()=>{world(true);for(let j=0;j<7;j++){const x=j*49-11;oval(x+18,113,24,9,rust);oval(x+18,111,22,7,black);r(x-4,109,45,3,steel);stripes(x-4,119,45,gold)}},()=>{for(let i=0;i<7;i++)beacon(i*49+6,111,red)}],
   [()=>{plaza();for(let i=0;i<9;i++)titan(15+36*i,49,.72,red);titan(48,-25,2.6,red);titan(272,-25,2.6,red);person(148,127,slate,2);person(175,127,gold,1.3)},()=>{for(let i=0;i<5;i++)beacon(88+i*36,56,red,6)}]],
  maintenance:[
   [()=>{hangar();phone(58,117,.9)},()=>beacon(61,100,red)],
   [()=>{plaza();for(let i=0;i<6;i++)titan(10+i*60,15,1.32,gold);r(0,105,320,23,night);r(0,106,320,2,gold);person(160,132,black,2.4)},petals]],
  seized:[
   [()=>{avenue();ranks(red);r(0,0,320,7,black);for(const x of [0,302])r(x,0,18,128,black);person(160,124,ink,2.8);for(let i=0;i<3;i++)line(0,42+i,320,85+i,rust,6);line(0,95,320,36,red,6)},()=>beacon(159,65,red,8)],
   [()=>{office();r(96,22,128,81,ink);r(99,24,122,76,steel);r(105,30,110,60,black);r(98,105,124,15,slate);for(let j=0;j<3;j++)r(101,107+4*j,118,2,steel);line(122,51,131,60,mint,3);line(131,60,122,69,mint,3);person(251,128,black,3.2)},
    ()=>{glow(141,59,32,mint);if(pulse()>=0)r(140,69,12,3,mint)}]]
 }
 function petals(){
  for(let i=0;i<45;i++)r((i*57+Math.round(6*Math.sin(i+frame*.12)))%320,(i*33+frame*2)%128,3,2,i%2?gold:paper)
 }
 function waves(){
  for(let i=0;i<31;i++)r((frame*2+i*73)%320,106+i*13%22,7,1,ice)
 }
 const pair=scenes[key]?.[+after]
 if(!pair)return null
 return t=>{
  frame=t
  if(!plate){pair[0]();plate=c.getImageData(0,0,320,128)}
  else c.putImageData(plate,0,0)
  pair[1]()
 }
}
