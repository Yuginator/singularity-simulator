// Original 200 × 94 pixel scenes shown on each of the completed projects.
function futureCanvas(id){
 return '<canvas class="futureArt" data-future="'+id+'" width="200" height="94" aria-label="'+products[id][5].at(-1)[0]+'"></canvas>'
}
function futureArt(canvas){
 const project=+canvas.dataset.future
 // Reuse skyline motifs only for matching themes.
 const id=[0,1,2,3,4,5,-1,-1,-1,-1,1,-1,7,5,7,6,-1,-1,4,8,9,-1,-1,-1,-1][project]??-1
 const {c,r,line,oval,star,sprite}=painter(canvas)
 const [dusk,accent]=[['#144889','#62f5ed'],['#404594','#9abaff'],['#65377c','#4efdeb'],['#126f7e','#94ffbb'],['#682e94','#ffa9fd'],['#423460','#ffdf82'],['#9d3b74','#ffb9d4'],['#ae463d','#ffb044']][id]||['#343171',projectColors[D.productJob(project)]]
 const ink='#0a1028',light='#fff4ce',trim='#454870',metal='#8384a2'
 let seed=id+999
 const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
 r(0,0,200,94,ink)
 for(let y=0;y<76;y++){c.globalAlpha=y/75;r(0,y,200,1,dusk)}
 c.globalAlpha=1
 for(let j=0;j<136;j++)r(rnd(200),rnd(60),1,1,j%3?'#ffffff70':light)
 function ring(x,y,w,h,color){
  for(let k=0;k<420;k++)r(x+w*Math.cos(k*.015),y+h*Math.sin(k*.015),1,1,color)
 }
 function city(){
  for(let d=0;d<2;d++)for(let x=0;x<200;){
   const y=39+rnd(27)+d*11,w=4+rnd(9)
   r(x,y,w,94-y,d?ink:'#1a183f99')
   if(x%3)r(x+3,y-6,1,6,ink)
   for(let v=y+2;v<82;v+=4)for(let a=1;a<w-1;a+=3)if(!rnd(4))r(x+a,v,1,2,accent+'ad')
   x+=w+1
  }
 }
 function head(x,y){
  oval(x,y,6,7,trim);r(x-4,y-3,8,6,ink);r(x-2,y,5,1,accent)
  oval(x,y+13,10,6,trim);r(x-6,y+10,13,8,ink)
 }
 if(id===8||id===9){
  // Two cuts of the same film. The headset removes the screen and auditorium.
  const theater=id===8
  for(let y=0;y<65;y++){
   r(0,y,200,1,['#17234b','#323574','#504187','#855295','#c56492','#ec8274','#ffb97d'][Math.floor(y/10)])
  }
  for(let n=0;n<48;n++)r(rnd(200),rnd(31),1,1,light)
  oval(124,37,15,15,'#ffce85');oval(124,36,13,13,'#fff0bc')
  for(let x=0;x<200;x++){
   const h=4+Math.floor(5*Math.sin(x*.11)+4*Math.cos(x*.17))
   r(x,53-h,1,21+h,'#543664')
   r(x,61-Math.floor(Math.abs(x-105)*.28+4*Math.sin(x*.15)),1,42,'#251f46')
  }
  for(let y=60;y<94;y++){
   const w=(y-60)*1.7
   r(112-w,y,2*w,1,'#785996');r(122-rnd(14),y,rnd(14),1,y%2?accent:'#ffdca7')
  }
  if(theater){
   for(const x of [0,181]){r(x,0,19,94,'#641d46');for(let i=0;i<4;i++)r(x+i*5,0,2,94,'#b23859')}
   r(0,0,200,5,ink);r(18,5,164,2,light);r(0,67,200,27,ink);r(18,66,164,1,accent)
   for(let k=0;k<3;k++)for(let x=k%2?9:0;x<200;x+=17){
    const y=71+k*9
    oval(x+6,y-1,5,5,ink);r(x,y,14,9,k?'#542349':'#942957')
    r(x+1,y,12,1,k?'#b23961':accent)
   }
  }else{
   for(let k=0;k<3;k++)ring(100,40,68+k*6,55+k*4,k?trim:accent)
   for(const x of [0,168]){r(x,0,32,94,ink);r(x+6,3,20,88,trim);r(x+14,24,4,47,accent)}
   for(let j=0;j<13;j++){const y=67+j*2;r(93-j*2,y,14+j*4,2,ink);r(93-j*2,y,14+j*4,1,accent)}
   oval(98,46,4,5,ink);r(94,51,9,12,ink);r(94,63,3,7,ink);r(100,63,3,7,ink)
   r(94,49,10,2,'#ff7758');line(93,50,83,46,'#ff7758',2);star(113,53,3,light)
  }
 }else if(id===-1){
  city()
  const emblem=document.createElement('canvas')
  emblem.width=emblem.height=18
  drawProject(emblem,D.productJob(project))
  for(let j=0;j<3;j++)ring(100,67+j*4,48-j*3,10,accent)
  for(let j=0;j<24;j++)star(40+rnd(120),15+rnd(56),1,accent)
  c.imageSmoothingEnabled=false
  c.drawImage(emblem,64,1,72,72)
 }else if(id===0){
  // Every conversation adds a page to the illuminated archive.
  city()
  for(const side of [-1,1]){
   for(let j=0;j<3;j++){
    const x=100+side*(66+14*j),top=26-8*j
    r(x-7,top,14,94-top,ink)
    for(let y=top+3;y<92;y+=10){
     for(let k=0;k<5;k++)r(x-5+2*k,y+rnd(3),1,6,[trim,'#247e97',accent,'#e9b473'][rnd(4)])
     r(x-6,y+7,12,1,'#58607b')
    }
   }
   for(let i=0;i<22;i++){
    const x=100+side*(12+rnd(37)),y=10+rnd(39)
    line(x,y,100+side*4,68,accent+'32')
    r(x-2,y-1,6,4,'#2da2bb');r(x-1,y-1,4,2,light)
   }
   for(let i=0;i<53;i++){
    const y=64-Math.round(Math.sin(i/22)*10),x=100+side*i
    r(x,y+4,1,14,ink);r(x,y+2,1,12,'#2187b7');r(x,y,1,9,accent)
    r(x,y,1,2,light)
    if(i>3&&i%10<8)r(x,y+5,1,1,'#2395c2')
   }
  }
  oval(100,26,23,23,accent+'22')
  ring(100,26,18,18,accent);ring(100,26,21,21,accent+'70')
  r(87,18,27,15,ink);r(89,19,23,12,accent);r(92,30,4,5,accent)
  for(const x of [94,100,106])r(x-1,24,3,3,ink)
  star(114,14,4,light)
  ring(100,84,46,5,accent)
 }else if(id===1){
  // An empty control room. The same autonomous build runs on every terminal.
  city()
  for(const side of [-1,1]){
   for(let i=0;i<4;i++){
    const x=100+side*(49+i*15),y=18-i*5
    r(x-7,y,14,94-y,ink);r(x-6,y,12,2,trim)
    for(let k=y+4;k<76;k+=6){
     r(x-5,k,10,5,'#273153');r(x-4,k+1,6,1,metal)
     r(x+3,k+2,1,1,rnd(3)?accent:'#ffae5a')
    }
   }
   line(100+side*13,60,100+side*80,93,accent)
   line(100+side*28,60,100+side*100,84,trim)
  }
  r(61,11,78,47,ink);r(64,14,72,41,trim);r(66,16,68,37,'#0e1a42')
  for(let i=0;i<8;i++){
   r(69,19+i*4,8+rnd(13),1,'#617ce1')
   r(113,19+i*4,6+rnd(12),1,'#617ce1')
  }
  for(const side of [-1,1]){
   line(100+side*14,34,100+side*7,27,accent,2)
   line(100+side*14,34,100+side*7,41,accent,2)
  }
  line(97,44,103,24,light,2)
  for(let i=0;i<5;i++){
   const x=10+i*39,y=61+Math.abs(i-2)*4
   r(x-4,y+14,34,15,ink);r(x+9,y+10,7,6,metal)
   r(x,y,25,14,trim);r(x+2,y+1,21,12,ink)
   for(let j=0;j<4;j++)r(x+4,y+3+j*2,6+rnd(9),1,j%2?accent:'#9e9bff')
   r(x-4,y+18,34,2,trim);r(x+4,y+16,17,2,metal)
  }
 }else if(id===2){
  city()
  const nodes=[[10,17],[40,35],[53,9],[68,51],[100,21],[109,47],[136,12],[149,38],[182,18],[189,53]]
  for(let j=0;j<9;j++)line(20+j*20,71,...nodes[j],accent+'aa')
  for(const [x,y] of nodes){
   for(const [a,b] of nodes)if(x<a&&a-x<60)line(x,y,a,b,accent+'90')
   ring(x,y,5,5,accent);oval(x,y,2,2,light)
  }
  for(let j=0;j<9;j++)head(20+j*20,70+Math.abs(j-4)*2)
  ring(100,21,14,14,accent);star(100,21,7,light)
 }else if(id===3){
  for(let i=0;i<5;i++){
   const x=i*42+16,y=i===2?5:14
   r(x-17,y,35,82,ink);r(x-14,y+4,29,72,'#174f64')
   for(let j=0;j<10;j++)r(x-14+j,y+5,29-2*j,72,'#66ffbd0b')
   for(let j=0;j<27;j++)r(x-12+rnd(25),y+4+rnd(65),1,1,light)
   for(const side of [-1,1]){
    r(x+side*14,y+4,1,72,accent)
    line(x+side*4,47,x+side*7,58,ink,2)
    line(x+side*2,56,x+side*3,71,ink,2)
   }
   oval(x,39,4,5,ink);r(x-4,44,9,13,ink)
   r(x-13,y+8,2,57,'#ffffff4a');r(x-16,78,33,8,ink);r(x-9,81,18,2,accent)
   r(x-14,32+i*5,29,1,light);r(x-14,33+i*5,29,3,'#afffbe45')
  }
 }else if(id===4){
  // Rings of individual collectors pass behind and in front of the sun.
  for(let i=0;i<14;i++)oval(100,46,44-i,44-i,'#ff6f280d')
  function orbit(front){
   for(const tilt of [-.36,.32])for(let n=0;n<80;n++){
    const a=n*Math.PI/40,x=Math.cos(a)*83,y=Math.sin(a)*17
    if((y>=0)!==front)continue
    const u=100+x,v=46+y+x*tilt
    r(u-3,v-2,6,5,ink);r(u-2,v-1,4,3,'#8166bb')
    r(u-2,v-1,4,1,n%3?accent:light)
   }
  }
  orbit(false)
  oval(100,46,27,27,'#ff713c');oval(99,46,25,25,'#ffbd5b')
  oval(98,45,22,22,'#ffe593')
  for(let j=0;j<85;j++){
   const x=rnd(42)-21,y=rnd(42)-21
   if(x*x+y*y<400)r(98+x,45+y,3,1,j%3?'#ffc55c':light)
  }
  orbit(true)
  star(42,27,4,light);star(149,16,3,light)
  oval(25,98,23,23,'#f4916b');oval(20,102,23,24,'#8e4051')
  r(6,85,13,2,'#bf5350');r(24,89,12,2,'#bf5350')
 }else if(id===5){
  oval(100,41,34,34,accent);city()
  for(let y=0;y<17;y++)r(99-y*3,17+y,3+y*6,1,ink)
  r(47,34,107,5,trim);r(47,34,107,1,light)
  for(let x=52;x<=148;x+=12){r(x-3,39,7,35,ink);r(x-2,39,2,35,accent)}
  for(let j=0;j<6;j++){r(48-j*4,73+j*4,105+j*8,5,ink);r(48-j*4,73+j*4,105+j*8,1,metal)}
  r(84,35,33,39,ink);ring(100,49,14,14,accent);star(100,49,9,light)
  for(const side of [-1,1])for(let k=0;k<4;k++){
   const x=100+side*(60+k*10);r(x,22+k*6,6,32,'#842048');r(x,22+k*6,1,42,accent)
  }
 }else if(id===6){
  for(let j=0;j<30;j++){
   const a=Math.PI*j/15
   line(100+Math.cos(a)*25,33+Math.sin(a)*25,100+Math.cos(a)*54,33+Math.sin(a)*54,accent+'6f')
  }
  for(const rad of [21,24,35])ring(100,33,rad,rad,accent)
  for(let j=0;j<4;j++)for(const x of [12+j*11,187-j*11]){
   r(x-3,8+j*6,7,87,ink);r(x-1,8+j*6,2,71,'#693663');star(x,8+j*6,2,light)
  }
  oval(100,33,18,18,ink);star(100,33,12,light);oval(100,33,6,6,accent);oval(100,33,3,3,ink)
  for(let j=0;j<7;j++)r(85-j*4,57+j*3,31+j*8,1,accent)
  for(let j=0;j<3;j++)for(let x=3+j*4;x<200;x+=10){
   if(Math.abs(x-100)<19-j*6)continue
   const y=62+j*11+rnd(5)
   oval(x,y,4,5,'#391d45');oval(x,y,3,4,ink);r(x-4,y+4,9,10,ink)
   line(x,y+6,x+5,y-2,ink,2);r(x+5,y-4,1,3,light)
  }
 }else{
  oval(148,29,19,19,'#ffe19d');city()
  for(let i=0;i<8;i++){
   const x=rnd(200),y=6+rnd(22)
   line(x,y,x+17,y-6,accent);r(x-4,y,9,2,ink);r(x-1,y-2,3,5,ink)
  }
  const mech=['.H.........H.','.H..SSSSS..H.','.H.SMMMMMS.H.','.H.SXXRXXS.H.','SSSXRRRRRXSSS','SMMSXXXXXSMMH','SMMSSSSSSSMMS','SSXMMMSMMMXSS','XSSXMMRMMXSSX','XMSXSSSSSXSMX','XXXSSXXXSSXXX','..SMS...SMS..','..SSS...SSS..','.XXXX...XXXX.']
  for(let j=1;j<=3;j++){
   const size=j===3?4:j
   for(let x=100-15*size*5;x<210;x+=15*size){
    if(x< -14*size)continue
    c.save();c.translate(x-6*size,85-14*size+j*3);c.scale(size,size)
    sprite(0,0,mech,{H:ink,S:j===1?ink:trim,M:metal,X:ink,R:'#ff6437'});c.restore()
   }
  }
 }
}
