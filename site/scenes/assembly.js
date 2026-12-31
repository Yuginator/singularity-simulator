// A loading bay at dusk. Use the same integer grid as the office and product art.
function assemblyScene(canvas){
 const {c,r,line,oval,star}=painter(canvas)
 const ink='#0d142e',steel='#344672',rim='#7485ae',light='#ffe8ab',signal='#63f8df'
 let seed=419
 const rand=n=>{seed=seed*16807%2147483647;return seed%n}
 const sky=c.createLinearGradient(0,0,0,46)
 ;['#293464','#685689','#d57a88','#ffb278'].forEach((color,i)=>sky.addColorStop(i/3,color))
 r(0,0,288,64,sky)
 for(let j=0;j<53;j++)r(rand(288),rand(23),1,1,'#ffe6b5a0')
 oval(158,28,14,14,'#ffb980')
 oval(158,28,12,12,'#ffedb1')
 for(let j=0;j<35;j++)r(rand(288),12+rand(22),5+rand(30),1,'#ffa99488')
 for(let layer=0;layer<2;layer++){
  for(let x=0;x<288;){
   const w=5+rand(9),y=29+rand(12)+layer*6
   const color=layer?'#32355c':'#725277'
   r(x,y,w,27,color);r(x+1,y-2,w-4,2,color)
   if(rand(2))r(x+2,y-6,1,5,color)
   for(let yy=y+2;yy<50;yy+=3)for(let a=1;a<w-1;a+=3)if(!rand(3))r(x+a,yy,1,1,layer?'#f6a773':'#f8bf93')
   x+=w+1
  }
 }
 // Overhead gantry, factory windows and light strips.
 r(0,0,288,4,ink);r(0,4,288,1,steel)
 for(const x of [4,91,194,277]){
  r(x,0,7,52,ink);r(x+1,4,2,44,steel);r(x+6,6,1,39,rim)
  for(const d of [-1,1])line(x+2,17,x+d*15,2,ink,3)
  r(x-1,18,9,5,ink);r(x+1,19,5,1,signal)
 }
 for(const x of [22,125,228]){
  r(x,3,39,5,ink);r(x+3,6,33,2,light);r(x+5,8,29,1,'#ffbd85')
  for(let i=0;i<23;i++)r(x+4-i/3,9+i,32+i*2/3,1,'rgba(255,219,161,'+(.14-i*.006)+')')
 }
 r(0,46,288,16,ink);r(0,47,288,1,rim)
 for(let x=0;x<288;x+=5)r(x,50,3,1,steel)
 function joint(x,y,size){
  oval(x,y,size+1,size+1,ink);oval(x,y,size,size,rim)
  oval(x,y,size-1,size-1,steel);oval(x,y,1,1,signal)
 }
 function arm(x,y,d){
  // Two links, wrist and gripper. The arms face inwards.
  function link(a,b,u,v){
   for(const [radius,color] of [[5,ink],[4,'#b05346'],[3,'#f99452'],[1,'#ffda8e']])
    line(a-radius,b-radius-(radius===1?2:0),u-radius,v-radius-(radius===1?2:0),color,2*radius+1)
  }
  const elbow=x-9*d,wrist=x+19*d
  r(x-12,43,25,9,ink);r(x-9,45,19,4,steel);r(x-6,46,12,1,signal)
  link(x,41,elbow,y);link(elbow,y,wrist,y+5)
  joint(x,41,6);joint(elbow,y,5);joint(wrist,y+5,4)
  r(wrist-2,y+9,5,6,ink);r(wrist,y+9,2,5,rim)
  r(wrist-6,y+14,13,3,ink);r(wrist-4,y+15,9,1,signal)
  for(const side of [-1,1])r(wrist+side*6-1,y+16,3,6,ink)
 }
 arm(35,17,1);arm(252,22,-1)
 function parcel(x,y){
  r(x,y,14,12,ink);r(x+1,y+1,12,10,'#bc6447');r(x+1,y+1,10,9,'#ed995b')
  r(x+1,y+1,12,1,light);r(x+5,y+1,3,4,'#ffe1a1');r(x+2,y+7,5,2,'#fff0c7')
 }
 r(0,55,288,9,ink);r(0,56,288,2,rim)
 for(let x=1;x<288;x+=8){r(x,59,6,3,steel);r(x+1,59,4,1,rim)}
 for(const x of [4,69,110,165,226,267])parcel(x,43)
 parcel(47,34)
 for(const x of [91,194]){
  r(x-6,37,19,18,ink);r(x-4,39,15,14,steel);r(x-2,41,11,7,ink)
  for(let i=0;i<3;i++)line(x+i*3,42,x+i*3+2,44,signal)
  for(let i=0;i<3;i++)line(x+i*3,46,x+i*3+2,44,signal)
  r(x-1,50,9,1,signal)
 }
 star(61,40,3,light);star(225,39,2,light)
}
