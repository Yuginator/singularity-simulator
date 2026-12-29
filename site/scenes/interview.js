// The same portraits, office lighting and project sprites used in headquarters.
function interviewScene(canvas,face,job){
 const {c,r,oval,line,star}=painter(canvas)
 const ink='#171933',wood='#a76b60',gold='#ffcf84'
 function sprite(art){
  const el=document.createElement('canvas')
  el.width=el.height=18
  el.dataset.art=art
  drawArt(el)
  return el
 }
 const person=sprite('face'+face),founder=sprite('face12'),icon=sprite(job<0?'child':'project'+job)
 const room=document.createElement('canvas')
 room.width=300;room.height=82
 const p=painter(room)
 p.r(0,0,300,82,'#353456')
 ;['#585593','#906db0','#d37c9f','#f79586','#ffce83'].forEach((t,i)=>p.r(47,6+i*9,202,9,t))
 p.oval(211,28,10,10,'#ffebad')
 for(let x=46;x<249;x+=7){
  const y=26+(x*13)%18
  p.r(x,y,8,51-y,'#57507f')
  p.r(x+6,y,1,51-y,'#b77997')
  for(let j=y+3;j<49;j+=4)p.r(x+2,j,3,1,j%3?'#ae98ca':gold)
 }
 for(let x=46;x<=246;x+=40){
  p.r(x,3,3,50,ink);p.r(x+3,3,1,50,'#786596')
 }
 p.r(45,49,205,4,ink);p.r(43,48,210,2,'#a386a2')
 p.r(0,0,300,6,ink);p.r(0,6,300,1,'#7472a2')
 p.r(0,59,300,23,'#725060')
 for(let i=-6;i<=6;i++)p.line(150+i*23,59,150+i*31,82,'#563853')
 for(const x of [5,255]){
  p.r(x,12,40,47,ink);p.r(x+3,15,34,44,'#252542')
 }
 for(let j=0;j<3;j++){
  p.r(8,27+j*13,34,2,wood)
  for(let x=10;x<40;x+=4)p.r(x,17+j*13+x%3,3,10-x%3,['#5d85b5','#bc796c','#8082bb','#d4a77d','#4ca09b'][x%5])
 }
 p.r(260,16,29,43,'#51456b');p.r(263,19,23,38,'#413b61');p.r(262,38,4,2,gold)
 for(const x of [83,219]){
  p.r(x,2,1,14,ink);p.r(x-5,13,11,3,ink);p.r(x-8,16,17,2,ink);p.r(x-6,18,13,2,gold)
  for(let i=0;i<31;i++)p.r(x-6-i/2,20+i,13+i,1,'#ffd66e19')
  p.r(x-9,42,19,25,ink);p.r(x-8,43,17,21,'#53668a')
 }
 p.r(126,12,49,31,ink);p.r(128,14,45,27,'#242546');p.r(129,15,43,1,'#6ed8de')
 p.c.drawImage(icon,141,18)
 let step=reducedMotion?20:0
 return n=>{
  c.imageSmoothingEnabled=false
  c.drawImage(room,0,0)
  step=Math.min(20,step+2)
  const x=215+Math.round(57*(1-step/20)),walking=step<20
  oval(x,68,16,3,'#382e49')
  for(const offset of [-5,5])r(x+offset-3,54,7,walking?12+Math.sign(offset)*Math.round(2*Math.sin(step)):13,ink)
  c.drawImage(person,x-18,walking?19+Math.round(Math.sin(step)):24+Math.round(Math.sin(n/6)),36,36)
  c.drawImage(founder,68,23+Math.round(Math.sin(n/6+2)),36,36)
  r(78,63,147,19,ink);r(80,63,143,18,'#614052')
  for(let j=0;j<13;j++)r(92-j*2,52+j,118+j*4,1,j%4?wood:'#bb7969')
  r(66,65,170,2,gold);r(66,67,170,3,'#653c45')
  for(const a of [105,197]){
   r(a-4,49,8,9,'#e8d8c2');r(a-3,50,6,2,'#503338')
   r(a-5,57,10,2,'#fff1d5')
   r(a+Math.sin(n/2),45-n%5,1,3,'#ffffff80')
  }
  r(134,54,30,9,'#fbda93');r(138,53,22,9,'#fff4ce')
  for(let j=0;j<3;j++)r(141,55+j*2,13-j*3,1,'#a48685')
  line(153,61,161,55,'#2b294e',2)
  star(150,76,4,gold)
 }
}
