// Low-resolution sprites and a layered skyline, drawn on integer coordinates.
function painter(canvas){
 const c=canvas.getContext('2d')
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function line(x,y,X,Y,col,size=1){
  const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y))
  for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,size,size,col)
 }
 function oval(x,y,w,h,col){
  for(let j=-h;j<=h;j++){const a=Math.round(w*Math.sqrt(1-(j/h)**2));r(x-a,y+j,2*a+1,1,col)}
 }
 function star(x,y,s,col){
  line(x-s,y,x+s,y,col);line(x,y-s,x,y+s,col)
  if(s>2)r(x-1,y-1,3,3,col)
 }
 function sprite(x,y,rows,palette){
  rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(palette[v])r(x+i,y+j,1,1,palette[v])}))
 }
 return {c,r,line,oval,star,sprite}
}
function skyline(canvas,season,level,frame){
 const {c,r,line,oval,star}=painter(canvas)
 let n=2417
 const rand=()=>((n=n*16807%2147483647)/2147483647)
 const sky=[['#322e67','#80529d','#eb8096','#ffba80'],['#153877','#397fc2','#75c7de','#ffda9c'],['#442855','#a84e78','#f28469','#ffc87a'],['#151e52','#374784','#8876b5','#ebbcdc']][season]
 const gradient=c.createLinearGradient(0,0,0,104)
 sky.forEach((col,i)=>gradient.addColorStop([0,.38,.7,1][i],col))
 r(0,0,660,144,gradient)
 for(let k=0;k<90;k++){
  const x=rand()*660,y=rand()*61
  if(k%10===0)star(x,y,2,'#ffe6cd');else r(x,y,1,1,'#ffede099')
 }
 const sun=season===3?'#ebf7ff':'#ffedac'
 for(let i=40;i>16;i-=4)oval(386,69,i,i,'#ffb47116')
 oval(386,69,17,17,sun)
 for(let i=0;i<16;i++){
  const x=rand()*666-30,y=12+rand()*62
  for(let j=0;j<7;j++){
   const u=x+rand()*64,v=y+rand()*7,w=rand()*35
   r(u,v,w,2,'#ffbab82e');r(u,v+2,w,1,'#ffd0a749')
  }
 }
 for(let i=0;i<10;i++)r(350+rand()*60,72+rand()*14,4+rand()*36,1,'#ffa780')
 for(let i=0;i<2;i++){
  let x=300+i*120;line(x,33-i*10,x+35,21-i*10,'#f5d2cf88');r(x,33-i*10,3,1,'#fff4d5')
 }
 for(let layer=0;layer<3;layer++){
  const col=['#975780','#573e74','#302e59'][layer]
  for(let x=0;x<660;){
   let w=6+Math.floor(rand()*(9+layer*8)),y=77+layer*14+rand()*24
   if(rand()<.25)y-=rand()*32
   r(x,y,w,144-y,col);r(x,y,w,1,'#ffb09888');r(x+w-3,y,3,145-y,'#ff95822a')
   if(rand()<.55){r(x+2,y-4,w*.45,4,col);r(x+3,y-10,1,10,col);r(x+3,y-10,1,1,'#ff877e')}
   for(let j=y+4;j<144;j+=4)for(let k=x+2;k<x+w-1;k+=4)
    if(rand()<.4)r(k,j,2,1,rand()<.6?'#ffcb90aa':'#89cde899')
   x+=w+rand()*3
  }
 }
 function tower(x,y,w){
  r(x+w/2,y-28,1,31,'#372b50');r(x+w/2,y-28,1,2,'#ff7766')
  r(x+5,y-5,w-10,6,'#362c57');r(x+2,y-2,w-4,3,'#574570')
  r(x,y,w,144-y,'#24284b');r(x,y,3,144-y,'#574470')
  for(let j=y+3;j<144;j+=4){r(x+4,j,w-6,2,'#363762');for(let k=4;k<w-2;k+=3)if(rand()>.63)r(x+k,j,2,1,'#ed9f97')}
  r(x+2,y,w-4,1,'#ff9d81');r(x+w-4,y+2,1,27,'#ff8791')
 }
 tower(326,63,17);tower(436,45,19);tower(457,68,15);tower(615,48,26);tower(255,48,26)
 // Raised transit line
 line(180,123,660,85,'#20213e',4);line(180,122,660,84,'#ec8b94')
 for(let i=210;i<660;i+=35)r(i,125-(i-180)*.08,4,48,'#222443')
 for(let i=0;i<4;i++){let x=196+((frame*2+i*12)%457),y=117-(x-180)*.08;r(x,y,11,4,'#e5acac');r(x+1,y+1,9,2,'#504173')}
 // Rooftop office cutaway
 r(470,84,200,70,'#10152d');r(479,68,116,65,'#12172c');r(489,58,82,12,'#282344')
 for(let x=494;x<568;x+=16){r(x,55,14,10,'#494366');r(x,55,14,1,'#fb9e8c');for(let j=0;j<3;j++)r(x+2,58+j*2,10,1,'#25223c')}
 for(let x of [481,487,580]){
  let h=x===481?34:22;line(x,69,x,69-h,'#251e3b',2);r(x,68-h,2,2,frame%4?'#ff7567':'#fff')
  r(x-3,74-h,8,1,'#29243f')
 }
 line(482,36,502,57,'#29213c');line(482,36,468,73,'#29213c')
 // Parabolic antenna
 for(let j=0;j<9;j++)line(547+j,57,541+j,44,'#302846')
 for(let i=-19;i<=19;i++){
  const x=540+i,y=41+Math.round(i*.59-i*i*.032)
  line(x,y,x,y+3,'#2c2445');r(x,y,1,1,'#ffa389')
 }
 line(520,18,549,21,'#e3a0a0');line(559,40,549,21,'#614364');line(540,41,549,21,'#362743',2);r(548,19,4,3,'#ffe1ac')
 function office(x,y,w){
  r(x-4,y-5,w+8,41,'#11172d');r(x-4,y-5,w+8,1,'#ed897f');r(x-4,y-3,w+8,2,'#323053')
  r(x,y,w,30,'#834863')
  for(let j=0;j<30;j++)r(x,y+j,w,1,j<16?'#ffb072':'#e58468')
  for(let u=x;u<x+w;u+=30){
   r(u+6,y+2,17,2,'#fff4be');r(u+3,y+4,23,1,'#ffdb94')
   for(let q=0;q<5;q++)r(u+q*3,y+8+rand()*4,3,8,'#c46e63')
   r(u,y+16,30,1,'#9b535d');r(u+4,y+23,26,2,'#3a2540')
   r(u+7,y+13,10,9,'#27253d');r(u+8,y+14,8,6,level>1?'#69f2dc':'#87c3df')
   r(u+8,y+15,5,1,'#edfff0');r(u+8,y+18,3,1,'#fff')
   let v=y+13+((frame+u)%7===1?1:0)
   r(u+20,v,6,6,'#542d43');r(u+19,v+2,5,4,'#ffc582');r(u+19,v,6,2,'#28243a')
   r(u+20,v+6,6,8,'#434064');r(u+17,v+8,4,2,'#43364d');r(u+24,y+19,4,11,'#232035')
   r(u+1,y,2,30,'#37233e');r(u+2,y+25,18,5,'#43283e')
  }
  r(x,y+29,w,2,'#352341')
 }
 office(480,70,120);office(480,108,120);office(604,88,60)
 for(let x of [473,599])r(x,66,5,80,'#161932')
 for(let x of [470,603])r(x,66,1,79,'#b66773')
 r(581,49,12,52,'#172846');r(582,50,10,50,'#276173')
 for(let y=52;y<99;y+=10)star(587,y+3,3,'#7cffe0')
 for(let x=0;x<660;x+=5){let h=rand()*9+(x<425?3:0);r(x,144-h,6,h,'#111629')}
}
function drawArt(el){
 const id=el.dataset.art,{r,line,oval,star,sprite}=painter(el)
 const col=['#78e9ca','#fda66f','#9cacf9','#ffc868','#ed8aa8','#89c9ff','#cb9dfc','#95de93']
 const ink='#11152b',white='#fff4d8'
 if(id==='lab'||id==='product'){
  const lab=id==='lab',a=lab?'#77cbff':'#c697ff',b=lab?'#426db1':'#7750ad'
  for(let i=26;i>8;i-=4)oval(38,24,i,i-6,lab?'#639aff0a':'#c376ff0a')
  oval(39,44,27,3,ink)
  for(let x of [12,20,61,67])star(x,x%13+9,x%3+1,a)
  if(lab){
   for(let j of [9,38]){
    r(22,j,33,6,ink);oval(38,j+4,16,3,b);oval(38,j+1,16,3,a);oval(38,j,13,2,'#344b86')
   }
   r(23,11,31,27,'#1b3766');oval(38,38,15,3,'#245088')
   for(let x of [23,52])r(x,10,2,29,a)
   r(26,12,2,22,'#4d7bc2');r(50,12,1,24,'#4d7bc2')
   for(let i=0;i<10;i++)r(25+i*3,14+(i*7)%23,1,1,'#86faff')
   for(let i=0;i<2;i++)for(let j=0;j<11;j++){
    const w=[2,4,6,8,9,9,10,9,8,7,4][j]
    r(i?39:38-w,16+j*1.5,w,2,j<4?'#c7faff':j<8?'#75d7ff':'#5796fa')
   }
   for(let x of [32,41]){line(x,20,x+2,22,'#3979c7');line(x+2,22,x,25,'#3979c7');r(x+2,26,2,3,'#3f86db')}
   r(35,32,7,2,'#5c99fb');r(38,34,2,2,a);r(29,12,1,5,white);r(30,43,15,1,'#8eefff')
  }else{
   r(24,36,35,7,ink);r(25,36,32,5,b);r(28,37,15,1,a);r(48,38,5,1,white)
   r(22,11,36,23,ink);r(24,9,32,27,ink);r(24,11,31,23,b);r(25,10,29,23,a)
   r(25,10,27,2,'#f4dcff');r(27,13,24,17,ink);r(29,14,20,15,'#432f72')
   for(let x of [34,42])r(x,19,2,4,'#88ffe4')
   r(37,24,4,1,'#88ffe4');r(46,31,4,1,white)
   for(let j=0;j<4;j++)r(18-j,40+j,30,1,j==3?b:'#e2baff')
   for(let i=0;i<7;i++)r(20+i*4,41,3,1,b)
   star(55,12,4,'#ffdc94')
  }
  return
 }
 if(id.startsWith('face')){
  const k=+id.slice(4),hair=['#3e354e','#54405f','#834a3b','#372e4b','#8f6049','#35547c','#784c4b','#563967','#57586a','#9c5c34','#324879','#713c50','#867583'][k]
  const skin=['#ffce9c','#e99a70','#ffe0ba'][k%3]
  oval(9,17,8,4,col[k%8]);r(6,11,6,4,skin);r(3,4,12,7,hair);r(4,3,10,9,skin);r(5,2,8,2,hair);r(3,3,12,3,hair);r(3,6,2,3,hair)
  if(k%2){r(12,5,3,9,hair);r(3,8,2,6,hair)}else r(4,1,5,2,hair)
  for(let x of [6,11])r(x,7,1,2,ink)
  if(k%3===1){r(5,7,8,1,ink);r(6,7,2,1,white)}
  r(8,10,2,1,'#ae5551');r(7,14,4,4,ink);r(8,14,2,2,white)
  if([1,3,8,11].includes(k)){r(5,1,8,2,hair);r(4,4,3,3,hair);r(5,2,5,1,'#ffffff33')}
  if(k===7||k===10){r(4,3,10,2,'#afb0c4');r(3,5,2,5,'#878aa3');r(13,4,2,6,'#878aa3');r(5,5,8,1,skin)}
  if(k===2||k===6){r(4,10,2,2,hair);r(12,10,2,2,hair);r(6,11,6,2,hair)}
  if(k===4||k===7||k===12){for(const x of [4,10]){r(x,6,5,4,ink);r(x+1,7,3,2,'#91baca');r(x+1,7,1,1,white)}}
  if(k===5||k===9){r(3,6,2,5,hair);r(6,1,8,3,hair);r(12,0,3,4,hair);r(5,10,1,2,'#fddd7d')}
  if(k===8||k===3){r(4,6,8,1,hair);r(4,5,3,2,hair);r(12,11,1,2,white)}
  return
 }
 if(id==='cash'){
  for(let j=0;j<3;j++){const x=j===1?10:8,y=13-j*4;oval(x,y,7,3,'#be652a');oval(x,y-2,7,3,'#ffdd76');oval(x,y-2,4,2,'#ffac38');r(x-2,y-3,4,1,white)}
 }else if(id==='people'){
  for(let i of [0,2,1]){const x=3+i*5,y=i===1?7:5;oval(x,y,3,3,i===1?'#d3edff':'#7e99e4');oval(x,y+7,4,3,i===1?'#8acbff':'#4e67b3')}
 }else if(id==='data'){
  for(let j=0;j<3;j++){oval(9,14-j*5,7,3,'#338d87');oval(9,12-j*5,7,2,'#7ef5ce');r(4,13-j*5,2,1,white)}
 }else if(id==='chip'){
  for(let j=3;j<17;j+=4){r(j,0,2,18,'#8a76ca');r(0,j,18,2,'#8a76ca')}
  r(2,2,14,14,'#c4acff');r(4,4,10,10,'#6853ac');r(6,6,6,6,'#debcff')
 }else if(id==='brand'||id==='r0'){
  for(let i=0;i<9;i++){const w=[1,1,2,2,3,4,6,8,9][i];r(9-w,i,2*w,1,'#ffdc89');r(9-w,17-i,2*w,1,'#ffa765')}
  star(9,9,3,ink);r(14,2,2,2,white)
 }else{
  const k=+id.slice(1),a=col[k]
  for(let i=0;i<3;i++){
   if(k===1){line(1+i*5,13,6+i*5,4,a,2);line(6+i*5,4,10+i*5,13,a,2)}
   if(k===2)oval(5+i*4,9,3,6-i,a)
   if(k===3){r(2+i*5,9-i*3,4,7+i*3,a)}
   if(k===4)line(1,6+i*4,14,2+i*4,a,2)
   if(k===5){oval(8,8,8,8,a);oval(11,5,6,6,'#181e31');star(12,5,3,a)}
   if(k===6){line(1+i*4,14,7+i*4,3,a,2)}
  }
 }
}
