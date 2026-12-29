// Static headquarters crests, independent of simulation randomness and city art.
function firmSky(canvas){
 const i=Number(canvas.dataset.firmSky)
 const {r,oval,star,line}=painter(canvas)
 const [night,sky,light]=[
  ['#2c285d','#f28081','#ffca88'],['#0c3158','#5fb4cc','#85fff8'],
  ['#262b63','#748ce8','#b3dbff'],['#362153','#d972af','#ffbcde'],
  ['#20194e','#775bb7','#d9beff'],['#113951','#70bb90','#fded9f']
 ][i]
 r(0,0,176,42,night)
 for(let y=0;y<42;y++)r(0,y,176,1,sky+Math.min(255,y*7).toString(16).padStart(2,'0'))
 for(let n=0;n<33;n++)r((43*n+3*i)%176,(11*n+i)%18,1,1,light)
 oval(151-i*6,14,7,7,light)
 if(i===4)oval(124,11,6,6,night)
 const ink='#121735',glass='#353960'
 for(let n=0;n<25;n++){
  const y=21+(n*13+i*5)%14
  r(7*n,y,8,42-y,night+'ae')
  r(7*n+1,y-2,3,2,night+'ae')
 }
 function tower(x,y,w){
  r(x,y,w,42-y,ink);r(x+1,y+1,w-4,41-y,glass)
  r(x+1,y,w-2,1,light)
  for(let a=x+2;a<x+w-3;a+=3)for(let b=y+3;b<42;b+=3)
   r(a,b,2,1,(a*b+i)%5<2?light:sky+'70')
 }
 for(const t of [[87,30,12],[103,25,9],[158,27,15],[172,20,6]])tower(...t)
 if(i===0){
  for(let n=0;n<4;n++)tower(127-n*4,10+7*n,8+n*8)
  line(131,3,131,10,ink);star(131,3,1,light)
 }else if(i===1){
  tower(116,16,13);tower(143,9,12);tower(125,29,22)
  line(122,20,148,16,ink,3);line(122,20,148,16,light)
 }else if(i===2){
  for(let n=0;n<3;n++)tower(115+n*13,6+5*n,11)
  r(113,23,43,4,ink);r(115,24,39,1,light)
 }else if(i===3){
  for(let y=0;y<34;y++){
   const x=111+Math.floor((33-y)/1.5)
   r(x,8+y,1+y,1,ink)
   if(y%3===2)r(x+1,8+y,y-1,1,light)
  }
  tower(147,24,9)
 }else if(i===4){
  oval(142,27,13,12,ink);oval(141,27,10,10,glass)
  line(146,18,133,27,light,2);line(141,22,153,12,ink,3)
  tower(122,27,36);tower(111,34,54)
 }else{
  for(let x=110;x<154;x+=15){
   tower(x,26,14)
   for(let y=0;y<7;y++)r(x+y,25-y,14-y*2,1,ink)
  }
  tower(156,16,5);r(155,14,7,2,light)
 }
 r(0,40,176,2,ink)
}
