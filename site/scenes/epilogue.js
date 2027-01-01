// Two 320 × 128 compositions per ending. Motion uses the existing room clock.
// A fixed local seed keeps the skyline stable without touching the simulation.
function epilogueScene(canvas,key,after){
 const {c,r,line,oval,star,sprite}=painter(canvas)
 const ink='#0a0e25',night='#191e3b',slate='#394369',steel='#788db2',paper='#fff0c7',gold='#ffbc68',red='#ff534b',mint='#6effdc'
 const colors={
  update:['#23134c','#b53a8b',mint],amend:['#1b3061','#ae787b',gold],
  protocol:['#171030','#3f218a','#b598ff'],credit:['#143938','#41748c',gold],ticket:['#131533','#69364c',red],
  maintenance:['#102951','#428ebb',mint],
  machine:['#211333','#bd425c',red],watchdog:['#215788','#efb177',mint],
  deep:['#0b173b','#345584',gold],compact:['#362757','#787cbd',gold],
  lab:['#241242','#405eb2',mint],refuge:['#113450','#54b2ce',mint],
  seized:['#161930','#864456',red],pax:['#303958','#c5afb4',paper],
  empire:['#27114b','#bd368a','#ff739d'],abundance:['#084574','#40bba8',mint],
  sovereign:['#3a1837','#ec643e',red],joint:['#132646','#4d80ae','#71d6ff'],
  treaty:['#47214a','#e48955',gold],commons:['#222161','#008fbb',mint],
  independent:['#3b3a8a','#ec8a94',gold],nationalized:['#151835','#766d98','#f05464'],
  defeat:['#191440','#7d3eca','#b48fff'],collapse:['#171930','#924d52','#ff885c'],
  broke:['#151632','#524972',gold],lost:['#101336','#505fc8','#96b5ff']
 }
 const [top,haze,neon]=colors[key]
 const day=after&&['watchdog','refuge','pax','machine','abundance','sovereign','independent','nationalized','defeat','commons','treaty'].includes(key)
 let seed,t
 const random=n=>{seed=seed*16807%2147483647;return seed%n}
 function glow(x,y,radius,color){
  const g=c.createRadialGradient(x,y,0,x,y,radius)
  g.addColorStop(0,color+'86');g.addColorStop(1,color+'00')
  r(x-radius,y-radius,radius*2,radius*2,g)
 }
 function city(){
  const g=c.createLinearGradient(0,0,0,91)
  g.addColorStop(0,day?'#416caf':top);g.addColorStop(.67,day?'#ffb48c':haze);g.addColorStop(1,day?'#fff1af':'#ffaf74')
  r(0,0,320,128,g)
  for(let i=0;i<90;i++)r(random(320),random(56),1,1,i%6?'#ffedc75e':paper)
  const x=day?224:87
  glow(x,44,52,gold);oval(x,44,22,22,day?'#fff9cf':'#ffca87')
  for(let y=46;y<67;y+=4)r(x-23,y,46,1,day?'#ffbc94':haze)
  for(let i=0;i<44;i++){
   const a=random(320),b=random(58),w=random(54)
   r(a,b,w,2,'#ffeccc26');r(a+7,b-1,w/2,1,'#ffeccc30')
  }
  for(let j=0;j<3;j++)for(let x=-5;x<320;){
   const w=7+random(13),y=31+random(32)+j*15-Math.round(Math.abs(x-160)/9)
   const color=['#452d5f65','#302849ca',night][j]
   r(x,y,w,104-y,color);r(x+2,y-4,w-6,4,color);r(x,y,1,100-y,'#ffdad645')
   if(random(2))r(x+3,y-11,1,9,color)
   for(let a=x+2;a<x+w-1;a+=4)for(let b=y+3;b<99;b+=5)
    if(random(4)===0)r(a,b,2,2,random(2)?'#ffc78899':neon+'99')
   x+=w+1
  }
  r(0,97,320,31,night)
  for(let i=0;i<240;i++)r(random(320),98+random(30),1+random(14),1,i%5?slate:neon+'60')
 }
 function person(x,y,shirt=slate,s=1){
  c.save();c.translate(x,y);c.scale(s,s)
  sprite(-4,-17,['   ##   ','  ####  ','  #++#  ','  #+++  ','   ++   ','  ****  ',' #****# ',' #****# ',' #****# ',' +****+ ','  ****  ','  ####  ','  ## #  ','  ## #  ','  ## #  ','  ## #  ',' ### ## '],{'#':ink,'+':'#f6b47c','*':shirt})
  c.restore()
 }
 function road(y){
  r(0,y,320,128-y,ink);r(0,y,320,2,steel);r(0,y+3,320,2,slate)
  for(let i=0;i<12;i++)r(i*29,y+9,14,1,'#ead89688')
 }
 function truck(x,y,col,load=false){
  r(x,y-17,34,14,ink);r(x+1,y-16,32,12,col);r(x+1,y-16,32,1,paper)
  for(let j=4;j<31;j+=4)r(x+j,y-14,2,9,'#14142538')
  r(x+34,y-12,10,10,ink);r(x+34,y-6,12,4,col);r(x+35,y-11,6,5,'#77d4fb')
  r(x+44,y-5,2,2,paper);r(x,y-4,44,3,ink)
  for(const a of [6,12,37]){oval(x+a,y-1,3,3,ink);r(x+a-1,y-2,2,2,steel)}
  if(load)star(x+17,y-10,4,paper)
 }
 function tower(x,y,w,light){
  for(let i=0;i<5;i++){
   const a=w+i*5,b=y+i*13
   r(x-a,b,a*2,110-b,ink);r(x-a,b,a*2,2,light);r(x+a-3,b,3,110-b,slate)
   for(let j=4;j<a*2-3;j+=5)r(x-a+j,b+4,2,6,j%3?slate:light)
  }
  r(x-10,y,20,106-y,night);r(x-7,y,2,106-y,light)
  r(x,y-16,1,17,light);star(x,y-16,3,paper)
  oval(x,y+22,14,14,ink);star(x,y+22,10,light);glow(x,y+22,19,light)
 }
 function mech(x,y,k){
  c.save();c.translate(x,y);c.scale(k,k)
  for(const d of [-1,1]){
   c.save();c.scale(d,1)
   r(4,38,10,22,ink);r(6,43,7,12,slate);r(4,57,14,5,ink)
   r(14,20,10,26,ink);r(15,28,7,10,slate);r(14,34,9,2,red)
   r(8,16,19,11,ink);r(9,16,17,2,steel);r(11,19,14,5,slate)
   r(11,21,6,1,red);r(8,4,1,14,ink);r(8,2,1,2,red)
   c.restore()
  }
  r(-14,17,28,20,ink);r(-11,19,22,11,slate);r(-9,31,18,9,night)
  r(-8,5,16,12,ink);r(-6,4,12,3,steel);r(-6,9,12,3,red);r(-4,9,8,1,paper)
  r(-9,21,18,6,ink);r(-5,23,10,2,red);glow(0,11,11,red)
  for(let j=0;j<3;j++)r(-6,32+3*j,12,1,slate)
  c.restore()
 }
 function terminal(x,y,w,h){
  r(x-3,y-3,w+6,h+8,ink);r(x,y,w,h,steel);r(x+2,y+2,w-4,h-4,slate);r(x+6,y+6,w-12,h-12,ink)
  for(let i=9;i<h-6;i+=4)r(x+6,y+i,w-12,1,neon+'22')
  r(x+w-11,y+h-4,5,2,mint)
 }
 function hall(){
  for(let i=0;i<5;i++){r(i*79,0,5,104,ink);r(i*79+5,0,1,104,steel)}
  r(0,0,320,6,ink);r(0,81,320,7,ink);r(0,88,320,40,night)
  r(0,105,320,23,ink);r(0,105,320,2,steel)
 }
 function keycard(x,y,col){
  r(x-2,y+2,50,32,ink);r(x,y,48,30,paper);r(x,y,48,6,col)
  r(x+4,y+9,14,16,steel);oval(x+11,y+14,4,4,ink);r(x+6,y+19,10,6,ink)
  for(let i=0;i<3;i++)r(x+22,y+10+i*4,20-i*4,2,slate)
  for(let i=22;i<44;i+=3)r(x+i,y+22,i%2+1,5,ink)
 }
 function broadcast(){
  for(let j=0;j<3;j++){
   const rad=(t*2+j*24)%72+8
   for(let i=0;i<240;i++)r(160+Math.sin(i*.027)*rad,57+Math.cos(i*.027)*rad*.56,2,1,neon+'80')
  }
  for(let i=0;i<6;i++){
   const x=30+i*52,y=78+(i%2)*14
   line(x,y,160,49,mint);r(x-2,y,4,32,ink);star(x,y,4,paper)
   const u=(t+i*5)%16/16
   star(x+(160-x)*u,y+(49-y)*u,2,paper)
  }
  glow(160,49,36,neon);star(160,49,16,mint);star(160,49,8,paper)
 }
 // The same civic landmarks appear on both sides of the handover.
 function desk(two=false){
  hall();terminal(112,15,96,61);star(160,45,16,neon);glow(160,45,28,neon)
  person(69,105,steel,3);person(251,105,slate,3)
  r(26,86,268,37,ink);r(26,86,268,3,gold);r(30,90,260,6,slate)
  keycard(two?99:136,79,neon);if(two)keycard(173,79,mint)
 }
 function dock(daylight){
  r(0,81,320,47,'#102741')
  for(let j=0;j<46;j++)r((random(320)+t)%320,83+random(45),5+random(13),1,j%5?slate:neon)
  const x=daylight?52:(t%225)-20
  r(x,74,106,11,ink);r(x+6,85,94,5,red);r(x+19,62,34,12,steel)
  for(let i=0;i<4;i++)person(x+58+11*i,74,gold)
  r(215,84,105,9,ink);r(220,92,6,36,ink);r(301,92,6,36,ink)
  if(daylight)for(let i=0;i<6;i++)person(225+16*i,84,i%2?mint:gold)
  else mech(268,22,1)
 }
 function gate(){
  road(103);mech(72,13,1.6);person(213,113,gold,3)
  r(142,39,24,77,ink);r(147,46,14,19,slate);r(149,49,10,9,red)
  glow(154,54,16,red);keycard(159,71,neon)
 }
 function agreement(revised){
  hall();terminal(79,8,162,86)
  r(93,20,133,54,night);star(106,30,6,neon)
  for(let j=0;j<5;j++)r(j?99:120,29+7*j,j?88+random(29):67,3,j===2?gold:steel)
  if(revised)r(96,44,122,2,red)
  r(97,65,125,7,slate);r(97,65,Math.min(125,20+t%140),7,neon)
  for(let j=0;j<10;j++)person(12+j*33,126,slate,2+j%2)
  for(let j=0;j<6;j++){
   const x=24+j*53,y=84+Math.round(3*Math.sin(t/9+j))
   r(x,y,13,22,ink);r(x+2,y+2,9,17,neon);glow(x+6,y+7,11,neon)
  }
 }
 const nightShot={
  update(){agreement(false)},
  amend(){agreement(true);keycard(136,92,gold)},
  protocol(){
   hall();terminal(89,10,142,79);glow(160,44,38,neon)
   star(160,44,15+Math.floor(3*Math.sin(t/6)),neon)
   for(let i=0;i<36;i++)r(107+3*i,70,2,4,steel)
   person(158,129,ink,3)
  },
  credit(){
   tower(160,21,17,gold);road(99)
   for(let i=0;i<12;i++){person(17+i*26,119,slate,2);star(17+i*26,70,5,gold)}
   keycard(136,69,neon)
  },
  ticket(){
   hall();terminal(70,12,180,80)
   for(let i=0;i<12;i++){const a=i*Math.PI/6;r(157+Math.round(20*Math.sin(a)),46+Math.round(20*Math.cos(a)),5,5,i===t%12?paper:red)}
   r(81,76,158,2,slate);r(81,76,3,2,paper);person(150,128,ink,3)
  },
  maintenance(){desk();keycard(60,83,mint)},
  watchdog(){desk();mech(26,55,1);mech(294,55,1)},
  deep(){desk(true);r(0,5,320,5,ink);for(let i=0;i<9;i++)r(5,12+i*8,80,4,ink)},
  compact(){desk(true)},
  machine(){road(98);for(let i=0;i<7;i++)mech(23+46*i,51,.9);mech(160,1,2)},
  pax(){broadcast();mech(50,38,1.3);mech(270,38,1.3)},
  seized(){hall();r(30,70,260,52,ink);for(let i=0;i<4;i++)terminal(37+64*i,38,55,49);keycard(132,89,red)},
  refuge(){dock(false)},
  lab(){for(let x=26;x<310;x+=52){line(x,95,x+26,54,steel,5);line(x+12,45,x+40,63,neon,4);glow(x+26,54,14,neon)}},

  empire(){
    tower(160,20,24,neon)
    for(const x of [24,81,239,296]){tower(x,52,10,neon);line(x,36,160,42,neon)}
    road(108);truck((t*4)%380-48,122,'#d74d95',true)
  },
  abundance(){
    for(const x of [31,250]){
     r(x,20,6,84,ink);r(x-16,20,76,5,ink);line(x+3,2,x+54,20,ink,2)
     r(x+2,1,2,20,ink);r(x+39,24,1,29,ink);r(x+29,52,21,12,gold);r(x+29,53,21,1,paper)
    }
    road(99)
    for(let x=t*5%61-61;x<320;x+=61){
     r(x,70,59,27,ink);r(x,71,59,3,mint);r(x,75,59,2,paper);r(x,89,59,4,slate)
     for(let i=0;i<6;i++)r(x+4+i*9,80,6,5,gold)
     r(x+4,94,51,6,ink)
    }
    for(let i=0;i<9;i++)person(i*38,126,i%2?slate:steel,1.5)
  },
  sovereign(){
    road(98)
    for(const x of [31,76,244,289])mech(x,44,1)
    mech(160,0,2);person(110,121,steel);person(210,121,steel)
  },
  independent(){
    for(const d of [-1,1]){
     for(let i=0;i<56;i++)r(160+d*(i*2)-i*.85,72+i,8+i*1.7,1,ink)
     line(160,73,160+d*109,128,gold)
     const x=160+47*d
     r(x,44,3,41,ink);r(x-18,39,39,16,night);r(x-16,41,35,12,'#147673')
     line(x-9*d,47,x+10*d,47,paper,2)
     for(const j of [-1,1])line(x+10*d,47,x+5*d,47+5*j,paper,2)
    }
    truck(42,117,red);truck(224,117,mint)
  },
  collapse(){
    r(0,0,320,128,'#07091ca6')
    for(let i=0;i<7;i++){
     const x=18+i*47,y=29+i%3*13
     r(x,y,2,72,ink);r(x-8,y+5,18,2,ink)
     if(i<6)line(x,y+6,x+47,35+(i+1)%3*13,ink)
     if(i===6){star(x,y,3,red);glow(x,y,12+t%6,red)}
    }
    road(105);for(let j=0;j<6;j++)truck(2+j*54,103,slate)
    person(159,128,night,1.5)
  },
  joint(){
    hall()
    for(const d of [-1,1]){
     const x=160+d*48,col=d>0?gold:neon
     terminal(x-40,15,80,75)
     oval(x,39,13,13,col);oval(x,39,7,7,ink)
     r(x-3,50,6,27,col);r(x,70,11,6,col);r(x,61,9,5,col);glow(x,39,25,col)
     person(x-d*76,128,d>0?slate:night,3)
    }
  },
  treaty(){
    hall()
    r(58,9,202,125,ink);r(64,12,190,122,'#eeb272');r(67,14,183,122,paper)
    for(let j=0;j<9;j++)r(83,26+j*7,j===0?70:j%3?147:118,j?2:4,'#a47864')
    for(let i=0;i<4;i++)line(87+i*9,108,96+i*9,96+i%2*16,slate,2)
    r(183,86,24,40,red);oval(195,87,23,23,'#96303c');oval(195,85,20,20,red)
    oval(195,85,16,16,gold);oval(195,85,14,14,'#b0313e');star(195,85,10,gold)
    line(247,108,302,35,ink,8);line(249,108,304,35,gold,2)
  },
  nationalized(){
    hall();terminal(156,11,94,91);oval(203,54,27,27,red);r(183,49,41,10,paper)
    glow(203,54,43,red);keycard(79,60,red);person(37,128,slate,3)
  },
  defeat(){
    hall();terminal(57,12,206,82)
    for(let i=0;i<6;i++)for(let j=0;j<3;j++)r(72+i*30,24+j*19,25,14,i===5&&j===2?gold:slate)
    glow(235,69,19,gold);person(145,131,ink,3)
  },
  broke(){
    hall();r(0,0,320,128,'#00041a88')
    terminal(53,24,107,70);r(90,56,36,5,red);glow(108,57,30,red)
    r(177,70,74,36,steel);r(185,63,58,10,ink);r(193,35,43,33,paper)
    for(let i=0;i<5;i++)r(197,40+i*5,29,2,slate)
  },
  lost(){
    hall();terminal(93,10,134,86);oval(160,52,45,25,neon);oval(160,52,22,23,ink)
    star(160,52,11,paper);glow(160,52,38,neon);person(47,129,ink,3)
  },
  commons:broadcast
 }
 function stall(x,y,col){
  r(x,y,79,53,ink);r(x+4,y+7,71,41,night);r(x+6,y+9,67,21,'#bb6c54')
  r(x+3,y+33,73,15,col);r(x+3,y+38,73,10,slate)
  for(let j=0;j<10;j++){
   r(x+j*8,y-7,8,14,j%2?paper:col)
   oval(x+j*8+4,y+7,4,3,j%2?paper:col)
   oval(x+9+j*7,y+29,3,2,gold)
  }
  glow(x+40,y+20,28,gold)
 }
 const laterShot={
  update(){
   hall();r(14,9,132,5,paper);r(205,15,14,45,mint);r(190,30,44,14,mint)
   person(63,112,steel,4);person(171,114,paper,4)
   oval(114,78,27,14,paper);oval(103,76,8,8,'#ecac84')
   r(55,90,102,13,steel);terminal(214,58,68,56)
   for(let j=0;j<2;j++)r(225,73+15*j,45,9,j?slate:neon)
  },
  amend(){tower(151,23,49,gold);road(100);truck(15+t%270,118,steel,true);person(255,116,night,3)},
  protocol(){hall();terminal(131,26,106,68);star(184,59,18,neon);glow(184,59,39,neon);person(91,119,slate,4);keycard(96,89,steel)},
  credit(){hall();for(let j=0;j<4;j++)for(let i=0;i<10;i++){r(i*15,15+j*18,13,16,j%2?gold:slate);r(i*15+3,19+j*18,7,4,paper)}person(186,118,night,4);terminal(231,43,56,46);keycard(215,89,gold)},
  ticket(){road(96);truck(32,97,slate);for(let i=0;i<9;i++)person(88+i*25,113,i%2?slate:night,2);terminal(26,61,38,64);star(45,91,9,red)},
  maintenance(){hall();mech(143,1,2);person(205,114,gold,3);glow(118,41,14,red)},
  watchdog(){road(110);mech(143,12,1.6);for(let j=0;j<6;j++)star(112+j*12,44+Math.abs(3-j)*2,4,j%2?gold:mint);for(let i=0;i<6;i++)person(180+16*i,111,i%2?steel:gold,i?1:2)},
  machine(){gate()},
  seized(){gate();person(275,110,steel,2)},
  deep(){hall();terminal(117,12,86,57);star(160,40,17,gold);glow(160,40,32,gold);r(62,76,196,38,ink);r(62,76,196,4,gold);person(158,126,slate,3)},
  compact(){road(102);mech(57,36,1.2);for(let j=0;j<12;j++){const x=166+j*13;person(x,114,j%3?slate:steel);if(j%3===0){r(x,86,1,19,ink);r(x-9,78,19,11,paper)}}},
  pax(){road(108);for(const x of [27,95,225,293])mech(x,44,1);for(let i=0;i<4;i++)person(132+i*19,119,steel)},
  refuge(){dock(true)},
  lab(){oval(166,42,35,35,slate);oval(159,39,32,32,ink);glow(194,41,28,mint);for(let i=0;i<9;i++)person(70+i*22,118,i%2?steel:slate)},

  empire(){
    hall();terminal(169,9,95,72)
    for(const d of [-1,1])line(216-16,43+16*d,216+16,43-16*d,red,4)
    person(87,107,red,5);r(0,100,320,28,slate);r(0,99,320,3,gold)
    r(124,75,24,30,paper);r(122,74,28,5,ink);r(124,85,24,11,'#be6652')
    keycard(178,89,red)
  },
  abundance(){
    hall()
    for(let x=0;x<320;x+=48)person(x+7,94,[red,mint,steel,gold][x/48%4],x===0?3:2)
    r(0,90,320,38,'#ad6855');r(0,90,320,3,gold)
    for(const x of [6,85,164,243]){
     oval(x,104,36,11,paper);oval(x,101,29,8,'#c87549');oval(x,96,28,10,gold)
     for(let i=-12;i<=12;i+=12)line(x+i,89,x+i-5,99,paper,3)
    }
  },
  sovereign(){
    road(102);mech(46,0,2);mech(263,0,2)
    r(100,48,16,66,ink);r(105,51,6,13,mint);glow(108,60,11,mint)
    for(let j=0;j<12;j++)r(116+j*9,71,9,6,j%2?paper:red)
    person(132,113,gold,2);r(118,79,11,7,paper);r(118,79,11,2,red)
  },
  joint(){
    for(let j=0;j<150;j++){
     const x=random(322),y=(random(128)+t*6)%128
     line(x,y,x-3,y+7,'#a5dcff88')
    }
    for(const x of [68,248]){
     r(x,12,7,108,ink);r(x,12,1,100,steel);star(x+3,11,3,red)
     for(let j=-2;j<=2;j++)line(x+3,12,x+40*j,80,ink,2)
    }
    r(0,80,146,8,ink);r(180,80,140,8,ink);line(144,80,155,102,ink,5);line(180,80,162,119,ink,6)
    truck(89,78,gold);truck(19,78,mint);glow(134,76,13,gold)
  },
  treaty(){
    hall();r(36,80,248,41,ink);r(36,80,248,3,gold)
    for(const x of [55,102,149,196,243]){person(x,78,night,2);r(x-11,90,22,7,paper)}
    for(let j=0;j<5;j++)r(186+j,77-j*3,29,2,paper)
    person(125,132,slate,4);person(86,132,ink,3)
  },
  commons(){
    for(let i=0;i<5;i++){
     const x=i*74+11,y=73+i%2*12
     r(x-28,y,56,23,night);r(x-30,y,60,4,'#c45145');r(x-21,y+7,12,12,gold)
     r(x+7,y-16,3,16,ink);oval(x+6,y-18,13,7,steel);line(x-4,y-30,x+6,y-18,ink,2)
     star(x-4,y-30,3,mint)
    }
    const x=t%86*5-46
    r(x,114,41,6,ink);r(x+9,107,15,7,paper);r(x+14,96,2,12,ink);r(x+16,97,10,5,red)
  },
  independent(){
    road(105);stall(-5,53,red);stall(120,54,'#4785ba');stall(245,52,'#349c7f')
    for(let j=0;j<9;j++)person(12+j*37,110+j%2*14,[slate,night,red][j%3],1+j%2)
  },
  nationalized(){
    hall();terminal(114,11,92,40)
    for(let j=0;j<3;j++){
     const x=129+22*j
     r(x,20,15,21,gold);r(x+4,24,7,13,ink)
     if(j===2)r(x+4,29,7,3,gold)
    }
    for(let i=0;i<9;i++)person(i*39,108,[slate,night,ink][i%3],2+i%2)
    keycard(132,90,gold)
  },
  defeat(){
    road(101)
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
     const x=j*84-6,y=96-i*23,col=[slate,'#66548f','#b9565c'][i]
     r(x,y-20,80,22,ink);r(x+1,y-19,78,20,col)
     for(let k=0;k<11;k++)r(x+5+k*7,y-17,3,16,'#17163166')
    }
    r(123,99,74,29,ink);r(139,91,42,9,gold);r(156,69,8,24,gold)
    oval(160,60,19,18,gold);r(141,42,39,20,gold)
    for(const d of [-1,1]){oval(160+d*20,56,10,12,gold);oval(160+d*22,56,6,8,night)}
    star(160,57,9,paper);glow(157,52,31,gold)
  },
  collapse(){
    r(0,0,320,128,'#1a132555')
    for(let x=0;x<220;x+=11)r(x,46,10,55,slate)
    r(0,43,222,5,ink);r(61,55,108,49,ink)
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){r(68+i*19,60+j*15,18,14,'#b77047');r(75+i*19,60+j*15,4,8,gold)}
    road(104);truck(185,102,'#cc5e43',true);person(42,123,night,2);person(83,119,steel,2)
  },
  broke(){
    hall();terminal(94,25,105,69);r(82,98,133,18,steel)
    for(let i=0;i<3;i++)r(87,100+i*5,122,3,slate)
    line(113,46,125,58,mint,3);line(124,58,113,69,mint,3);r(131,69,12,2,mint)
    r(205,35,31,67,slate);r(209,39,22,6,ink);r(211,87,5,3,red)
  },
  lost(){
    hall();r(66,11,188,4,paper);glow(160,20,78,gold)
    for(let j=0;j<6;j++)r(41+42*j,54,30,42,slate)
    r(18,68,284,9,ink);r(18,68,284,3,steel)
    for(let j=0;j<6;j++){r(49+40*j,81,26,46,ink);r(50+40*j,82,24,2,steel)}
  },
 }
 const shot=(after?laterShot:nightShot)[key]
 function paint(frame){
  t=Math.floor(frame/3);seed=11
  city()
  shot()
  for(let i=0;i<18;i++){
   const x=random(320),y=(random(128)+128-t%128)%128
   r(x,y,1,1,'#fffadc90')
  }
 }
 paint(0)
 return matchMedia('(prefers-reduced-motion: reduce)').matches?null:paint
}
