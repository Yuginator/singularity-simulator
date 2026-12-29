// Pixel stage in three depths: rehearsal room, auditorium and city broadcast.
function keynoteScene(canvas,show) {
 const {c,r,line,oval,star}=painter(canvas)
 const tier=show.tier??g.company.tier, {host,id}=show
 const ink='#0e1029', gold='#ffda83', accent=projectColors[D.productJob(id)]
 const sprite=document.createElement('canvas')
 sprite.width=sprite.height=18
 sprite.dataset.art='face'+host.face
 if(!host.stage)drawArt(sprite)
 const ai=host.stage?MindArt.mount(c,240,98,host.stage,3,false,.56):null
 const city=tier>=2, room=tier===0
 const back=document.createElement('canvas')
 back.width=340;back.height=118
 const p=painter(back)
 // The skyline is independent of the presenter and remains still during the reveal.
 const sky=city?['#251f5a','#413486','#8f61ab','#f2918d','#ffc793']:['#292951','#373570','#725585','#be797e','#fcb687']
 sky.forEach((color,i)=>p.r(0,i*20,340,20,color))
 for(let x=0;x<340;x+=10){
  const y=40+(x*41)%34
  p.r(x,y,10,100-y,'#252653')
  p.r(x,y,1,100-y,'#715587')
  for(let j=y+5;j<96;j+=5)for(let u=2;u<9;u+=3)if((j+x+u)%4)p.r(x+u,j,1,2,(x+j)%3?'#a59bf9':gold)
 }
 if(city){
  p.oval(289,29,12,12,'#ffeabb')
  for(let x=0;x<340;x+=5)p.r(x,(x*3)%43,1,1,'#ffefc3')
  for(let j=0;j<35;j++){
   const w=1+Math.floor(j*j/180)
   p.r(310-w,20+j*2,w*2,2,'#252348')
   if(j%4===0)p.r(309-w,20+j*2,w*2+2,1,'#ff9078')
  }
  p.r(310,11,1,15,'#e6ad99')
  if(tier>=3)for(let i=0;i<3;i++){
   const x=i*109+12
   p.r(x,13,35,54,'#2cdacf44')
   p.r(x,14,35,1,'#8bfcef')
   for(let j=0;j<16;j++)p.r(x+1,16+j*3,33,1,'#59daff64')
  }
 }else{
  for(let x=0;x<340;x+=36)p.r(x,0,3,99,'#1b1e40')
  for(let y=12;y<35;y+=4)p.r(0,y,340,2,'#44405c')
 }
 p.r(0,0,340,10,ink)
 p.r(0,10,340,1,'#85759f')
 p.r(0,83,340,17,room?'#81525c':'#342c59')
 for(let j=0;j<12;j++)p.line(170+(j-6)*25,83,170+(j-6)*46,100,'#100f2d65')
 p.r(0,99,340,19,ink)
 p.r(0,98,340,1,room?gold:accent)
 for(const x of [4,187,326]){
  if(room)p.r(x,6,6,80,'#292340')
  else for(let i=0;i<11;i++){
   p.r(x,7+i*7,1,7,'#797595');p.r(x+7,7+i*7,1,7,'#918cb0')
   p.line(x,7+i*7,x+7,14+i*7,'#383564');p.line(x+7,7+i*7,x,14+i*7,'#726389')
  }
 }
 if(room){
  for(const x of [19,294]){
   p.r(x-5,77,11,12,'#b86555');p.r(x-6,76,13,3,'#ffa975')
   for(let j=0;j<8;j++){
    p.line(x,78,x-10+j*3,63+(j*7)%10,'#287766')
    p.oval(x-10+j*3,63+(j*7)%10,3,5,j%2?'#4bb490':'#2c827c')
   }
  }
 }
 // Screen, truss and footlights.
 p.r(27,17,150,71,'#13142a');p.r(26,15,150,71,'#565584')
 p.r(28,17,146,67,ink)
 for(let i=0;i<32;i++)p.r(29,18+i*2,144,1,'#34376455')
 p.r(27,15,148,1,accent);p.r(27,85,148,1,accent)
 for(let x=15;x<340;x+=27){
  p.r(x,4,12,4,'#554b71');p.r(x+1,7,10,2,room?'#ffd79e':accent)
  if(!room)p.r(x,95,10,2,'#bdaaff')
 }
 const people=[]
 for(let j=0;j<(city?3:room?1:2);j++)for(let x=7;x<343;x+=room?43:21){
  const u=x+(j%2)*10
  people.push([u,103+j*7+(x*7)%5])
 }
 return frame=>{
  c.imageSmoothingEnabled=false
  c.drawImage(back,0,0)
  for(const x of [209,267]){
   const center=237+Math.sin(frame/8+x)*9
   for(let y=9;y<=90;y++)r(x+(center-x)*(y-9)/81-y*.28,y,6+y*.56,1,'#fff3bb22')
  }
  oval(240,90,42,5,ink);oval(240,87,42,5,'#a49bbb');oval(240,87,38,4,'#5f558a')
  if(ai)ai(frame,0)
  else{
   const bob=Math.round(Math.sin(frame/3))
   const shirt=appearance(host.face).shirt
   r(231,68,19,19,ink);r(239,80,3,8,'#696887')
   r(229,59,23,14,shirt)
   c.drawImage(sprite,213,12+bob,54,54)
   r(219,66,43,22,ink);r(220,68,41,19,'#30315e')
   r(217,65,47,3,'#9185af');r(218,65,45,1,gold)
   line(222,65,229,56,ink,2);r(228,55,5,3,ink)
   star(240,77,4,accent)
   if(frame%26===3)r(237,42+bob,6,3,'#7b374c')
  }
  for(const [x,y] of people){
   oval(x,y+10,11,7,'#07091d')
   oval(x,y,7,7,'#4e4268');oval(x,y+1,7,7,'#0c0d26')
   if(x%3===1){
    r(x+6,y-8,6,10,ink);r(x+7,y-7,4,7,accent);r(x+8,y-5,2,4,'#655994')
   }
  }
  for(const x of room?[45]:[26,293]){
   line(x,88,x-8,117,ink,2);line(x,88,x+8,117,ink,2)
   r(x-9,80,18,11,ink);r(x-6,82,11,6,'#53597c');r(x+6,81,2,2,'#ff787b')
  }
  if(!reducedMotion)for(let j=0;j<2+tier;j++){
   const t=(frame+j*13)%31
   if(t<3)star(12+(j*89+Math.floor(frame/31)*47)%315,92+j*3,4-t,'#fffce1')
  }
 }
}
