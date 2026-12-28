// Original 200 × 94 pixel scenes shown on each of the six final milestones.
function futureCanvas(id){
 return '<canvas class="futureArt" data-future="'+id+'" width="200" height="94" aria-label="'+products[id][5][4][0]+'"></canvas>'
}
function futureArt(canvas){
 const id=+canvas.dataset.future
 const {c,r,line,oval,star,sprite}=painter(canvas)
 const [dusk,accent]=[['#65377c','#4efdeb'],['#126f7e','#94ffbb'],['#682e94','#ffa9fd'],['#423460','#ffdf82'],['#9d3b74','#ffb9d4'],['#ae463d','#ffb044']][id-2]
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
 function beam(x,y){
  for(let j=0;j<6;j++)r(x-j,y,j*2+1,94-y,accent+'28')
  line(x,y,x,93,accent)
 }
 function head(x,y){
  oval(x,y,6,7,trim);r(x-4,y-3,8,6,ink);r(x-2,y,5,1,accent)
  oval(x,y+13,10,6,trim);r(x-6,y+10,13,8,ink)
 }
 if(id===2){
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
  for(let i=0;i<3;i++){
   const x=100+(i-1)*65,y=i===1?39:51,h=i===1?30:19
   ring(x,y,h+4,h+4,accent);oval(x,y,h,h,'#1c133c')
   for(let k=0;k<1100;k++){
    const d=rnd(h*10)/10,a=d*.25+(k%3)*2.09+rnd(48)/45+i
    r(x+Math.cos(a)*d,y+Math.sin(a)*d*.72,1,1,k%6?accent+'77':light)
   }
   star(x,y,6,light);beam(x,y+h)
   oval(x,88,25,5,trim);oval(x,86,20,3,ink);oval(x,86,15,1,accent)
  }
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
