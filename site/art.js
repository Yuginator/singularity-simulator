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
// Face numbers are permanent identity keys for interviews, careers and credits.
// Keep dress, inherited features and hardware separate. All scenes use this renderer.
const CharacterArt=(()=>{
 const hair=['#3e354e','#54405f','#834a3b','#372e4b','#8f6049','#35547c','#784c4b','#563967','#57586a','#9c5c34','#324879','#713c50','#867583']
 const skin=['#ffce9c','#e99a70','#ffe0ba','#c58767','#edb489']
 const shirts=['#78e9ca','#fda66f','#9cacf9','#ffc868','#ed8aa8','#89c9ff','#cb9dfc','#95de93']

 // The saved face seed also determines the haircut. Augmentations are
 // derived from the current team, so a rejected link never changes a portrait.
 const hardware=new Map()
 function sync(g,tree){
  hardware.clear()
  for(const mode of [12,13]){
   for(const k of tree.linkedPeople(g,mode))hardware.set(g.candidates[k][4],mode)
  }
 }
 function appearance(id){
  const k=id<100?id:id%12
  return {k,implant:hardware.get(id),cut:id<100?k:Math.floor(id/6240)%12,
   hair:hair[id<100?k:Math.floor(id/12)%13],skin:skin[id<100?k%3:Math.floor(id/156)%5],
   shirt:shirts[id<100?k%8:Math.floor(id/780)%8]}
 }
 function draw(el,id){
  const {oval,r,c}=painter(el)
  c.clearRect(0,0,el.width,el.height)
  const {k,hair,skin,shirt,cut,implant}=appearance(id)
  const ink='#11152b',white='#fff4d8'
  oval(9,17,8,4,shirt);r(6,11,6,4,skin);r(3,4,12,7,hair);r(4,3,10,9,skin);r(5,2,8,2,hair);r(3,3,12,3,hair);r(3,6,2,3,hair)
  if(cut%2){r(12,5,3,9,hair);r(3,8,2,6,hair)}else r(4,1,5,2,hair)
  for(let x of [6,11])r(x,7,1,2,ink)
  if(k%3===1){r(5,7,8,1,ink);r(6,7,2,1,white)}
  r(8,10,2,1,'#ae5551');r(7,14,4,4,ink);r(8,14,2,2,white)
  if([1,3,8,11].includes(cut)){r(5,1,8,2,hair);r(4,4,3,3,hair);r(5,2,5,1,'#ffffff33')}
  if(cut===7||cut===10){r(4,3,10,2,'#afb0c4');r(3,5,2,5,'#878aa3');r(13,4,2,6,'#878aa3');r(5,5,8,1,skin)}
  if(k===2||k===6){r(4,10,2,2,hair);r(12,10,2,2,hair);r(6,11,6,2,hair)}
  if(k===4||k===7||k===12){for(const x of [4,10]){r(x,6,5,4,ink);r(x+1,7,3,2,'#91baca');r(x+1,7,1,1,white)}}
  if(cut===5||cut===9){r(3,6,2,5,hair);r(6,1,8,3,hair);r(12,0,3,4,hair);r(5,10,1,2,'#fddd7d')}
  if(cut===8||cut===3){r(4,6,8,1,hair);r(4,5,3,2,hair);r(12,11,1,2,white)}

  if(implant)drawInterface(r,implant,ink)
 }
 function drawInterface(r,implant,ink){
  if(implant===12){
   for(const x of [2,14]){r(x,6,3,5,ink);r(x,7,3,3,'#30849b');r(x+1,7,1,2,'#8affed')}
   r(4,4,10,1,'#6befde');r(8,3,2,3,'#fff4c7')
  }
  if(implant===13){
   r(3,5,12,5,ink);r(4,6,10,3,'#56368c');r(5,7,8,1,'#eb9aff')
   r(8,6,2,3,'#fcf2ff');r(2,6,2,5,'#aaa9ed');r(14,6,2,5,'#aaa9ed')
   r(5,10,2,3,'#5b517e');r(11,10,2,3,'#5b517e');r(8,14,2,3,'#df84fa')
  }
 }
 return {sync,appearance,draw}
})()
const appearance=CharacterArt.appearance
function productArt(id){return 'project'+(id+5)}
// Open book shared by the meeting table and the culture department.
function cultureBook(r,x,y){
 r(x,y+4,18,11,'#6346a5')
 r(x+1,y+3,16,11,'#bc93ff')
 r(x+2,y+2,6,10,'#fff3ce')
 r(x+10,y+2,6,10,'#ffe2ac')
 r(x+8,y+3,2,10,'#c08364')
 for(const left of [x+3,x+11])for(let j=0;j<3;j++)r(left,y+4+j*2,4-j%2,1,'#a26768')
 r(x+11,y+9,2,7,'#f36072')
}
function drawArt(el){
 if(el.dataset.shop!=null)return shopScene(el)
 const id=el.dataset.art,{r,line,oval,star,sprite}=painter(el)
 const col=['#78e9ca','#fda66f','#9cacf9','#ffc868','#ed8aa8','#89c9ff','#cb9dfc','#95de93']
 const ink='#11152b',white='#fff4d8'
 if(id.startsWith('project'))return drawProject(el,+id.slice(7))
 if(id.startsWith('app')){
  const k=+id.slice(3),light=col[[0,5,3,2,1,7,4,0,3][k]]
  r(1,1,16,16,ink);r(0,3,18,12,ink);r(3,0,12,18,ink)
  r(2,2,14,13,'#244456');r(3,2,12,1,'#3c5b71')
  if(k===0){
   r(3,5,12,7,light);r(5,11,3,3,light);r(5,7,8,1,ink);r(5,9,5,1,ink)
  }else if(k===1){
   line(6,6,3,9,light);line(3,9,6,12,light);line(12,6,15,9,light);line(15,9,12,12,light);line(10,4,8,14,white)
  }else if(k===2){
   r(3,4,12,10,light);r(4,5,10,8,'#8cb6d9');r(10,6,2,2,white)
   for(let x=4;x<14;x++)r(x,12-Math.abs(3-(x%6)),1,1+Math.abs(3-(x%6)),ink)
  }else if(k===3){
   oval(9,9,6,4,white);oval(9,9,4,4,light);oval(9,9,2,2,ink);r(9,7,2,2,white)
  }else if(k===4){
   r(3,5,12,8,light);r(4,6,10,5,ink);r(6,7,2,3,white);r(11,7,2,3,white);r(8,3,2,2,light);r(5,13,8,1,white)
  }else if(k===5){
   line(3,9,9,3,white);line(9,3,15,9,white);r(5,9,9,5,light);r(8,10,3,4,ink);r(8,7,2,2,light)
  }else if(k===7){
   for(let y=4;y<=14;y++){
    const x=Math.round(4*Math.cos((y-4)*.62))
    if(y%2===0)line(8-x,y,8+x,y,'#4d9b94')
    r(8-x,y,2,1,light);r(8+x,y,2,1,white)
   }
  }else if(k===8){
   for(let j=0;j<4;j++)r(8-j*2,4+j,2+j*4,1,light)
   for(let j=0;j<4;j++)r(4+3*j,8,1,5,white)
   r(3,13,12,1,light)
  }else{
   sprite(3,5,['.PPP...PPP.','PPPP.PPPPPP','PPPPPPPPPPP','PPPPPPPPPPP','.PPPPPPPPP.','..PPPPPPP..','...PPPPP...','....PPP....','.....P.....'],{P:light})
   r(5,6,2,1,white)
  }
  return
 }
 if(id.startsWith('face'))return CharacterArt.draw(el,+id.slice(4))
 if(id==='office'){
  r(2,5,9,12,'#636baf');r(4,2,7,14,'#a0b7ff');r(5,1,6,2,white)
  r(10,7,6,10,'#8b99dc');r(2,16,14,1,ink)
  for(let x=5;x<15;x+=3)for(let y=x<10?4:9;y<14;y+=3)r(x,y,2,2,y%2?'#ffe77c':'#383869')
  r(6,14,3,3,ink)
 }else if(id==='flask'){
  r(6,1,6,2,white);r(7,3,4,6,'#a9efff')
  for(let y=0;y<8;y++){const a=Math.min(y+2,7);r(9-a,8+y,2*a,1,y>2?'#469bde':'#b8faff')}
  r(4,15,10,1,white);r(5,11,8,2,'#4affde');r(6,10,2,3,white);r(13,5,2,2,white)
 }else if(id==='parcel'){
  r(2,6,14,10,'#c06947');r(3,7,12,7,'#f2a25d')
  r(1,3,16,5,'#ffc673');r(1,3,16,1,white);r(7,3,4,13,'#f28871');r(8,3,1,12,white)
  r(3,8,4,1,'#c25a4a');r(11,8,4,1,'#c25a4a')
 }else if(id==='earth'){
  oval(9,9,8,8,'#456ad2');oval(8,8,7,7,'#69bcff')
  r(3,5,6,4,'#66e094');r(6,8,5,3,'#6cda88');r(9,10,3,4,'#51b983');r(12,4,3,4,'#a9ec80');r(6,2,5,1,white)
 }else if(id==='child'){
  oval(9,9,8,8,ink)
  for(let j=-7;j<=7;j++){
   const w=Math.floor(8/(Math.abs(j)+1))
   r(9-w,9+j,2*w+1,1,'#64e8ff')
  }
  star(9,9,4,white);star(15,3,2,'#b8a1ff')
 }else if(id==='hall'){
  for(let y=0;y<5;y++)r(8-y*1.5,1+y,2+y*3,1,y===4?white:'#ffce86')
  for(let j=3;j<16;j+=5){r(j,7,2,7,'#ffe3b5');r(j+2,7,1,7,'#b68676')}
  r(1,14,16,2,white)
 }else if(id==='culture'){
  cultureBook(r,0,0)
 }else if(id==='journal'){
  r(3,1,13,16,'#9c5063');r(4,1,11,14,'#e28778');r(5,14,11,2,white)
  r(4,2,2,12,'#ba5960');r(7,4,6,4,'#ffd895');r(10,13,2,4,'#73e6eb')
 }else if(id==='cash'){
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

// A coastal research campus, drawn in layers so the horizon can crop on phones.
function campus(season){
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const teal='#23505a',ink='#183c4c',paper='#fff5d9',red='#e96436'
 const sky=['#77c7cd','#62b9d1','#efad79','#95b4cd'][season]
 let seed=913
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const pine=(x,y,h,color)=>'<path fill="'+color+'" transform="translate('+x+' '+y+') scale('+h/100+')" d="M0 0L-11 32 -6 29 -19 55 -12 51 -26 79 -18 76 -30 100H30L17 76 26 79 13 52 20 55 6 30 11 33Z"/>'
 function trees(x,y,w,n,color){
  return many(n,i=>pine(x+i*w/n,y+16*rand()-i/n*12,18+52*rand(),color))
 }
 function city(x,y,w,n){
  return many(n,i=>{
   const h=5+rand()*32,a=x+i*w/n,b=y-h,d=4+rand()*11
   return '<path fill="#78a4a5" d="M'+a+' '+y+'v-'+h+'h'+d+'v'+h+'Z"/><path fill="#f6deae" d="M'+a+' '+y+'v-'+h+'h'+d*.35+'v'+h+'Z"/><path stroke="#598893" stroke-dasharray="1.5 2" d="M'+(a+d*.7)+' '+(b+2)+'V'+y+'"/>'
  })
 }
 function building(x,y,w,h,rows){
  return '<g transform="translate('+x+' '+y+')" stroke="'+ink+'" stroke-width="1.4"><rect width="'+w+'" height="'+h+'" fill="#ffe3b2"/><path fill="#51808a" d="M'+w+' 0l32 8v'+h+'h-32z"/><rect x="-3" y="-4" width="'+(w+6)+'" height="5" fill="#fff3ce"/>'+
   many(rows,i=>'<rect x="5" y="'+(6+i*14)+'" width="'+(w-10)+'" height="8" fill="#254957"/><path stroke="#85bcbd" stroke-width="6" stroke-dasharray="7 3" d="M7 '+(9+i*14)+'h'+(w-15)+'"/>')+'</g>'
 }
 return `<svg viewBox="0 0 1100 235" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".72" stop-color="#ffedc0"/></linearGradient>
 <linearGradient id="mist"><stop offset=".05" stop-color="#fcf6e6"/><stop offset=".26" stop-color="#fcf6e6" stop-opacity=".98"/><stop offset=".48" stop-color="#fcf6e6" stop-opacity=".25"/><stop offset=".62" stop-color="#fcf6e6" stop-opacity="0"/></linearGradient>
 <pattern id="print" patternUnits="userSpaceOnUse" width="4" height="4"><circle cx="2" cy="2" r=".78" fill="#162f3e" opacity=".16"/></pattern>
 <pattern id="lines" patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(23)"><path stroke="#234d55" stroke-width="1.5" d="M1 0v4"/></pattern>
 <g id="cloud" fill="#fff6d9"><path d="M0 32q23-5 38-5 15-15 34-9Q95-14 122 6q15 0 28 13 13-7 33 3l58 10z"/><path d="M48 36h90l-72 2zM157 36h110l-40 2z"/></g>
 <g id="gull"><path d="M0 0q8-2 12 5 4-9 15-10-8 3-14 14Q6 2 0 0" fill="${ink}"/></g>
 </defs>
 <rect width="1100" height="235" fill="url(#sky)"/>
 <path d="M370 181L580 0H336M510 176L730 0h-34M814 167L1020 0h-73" fill="#fffbdb" opacity=".14"/>
 <circle cx="697" cy="83" r="56" fill="#ff8849"/>
 <circle cx="697" cy="83" r="62" fill="none" stroke="#fff4d7" stroke-width="1.3"/>
 <path stroke="#fff4d7" stroke-width="1.4" fill="none" opacity=".92" d="M510 85Q692-16 936 14M660 0Q797 12 822 119"/>
 <g fill="#fffae3"><circle cx="607" cy="42" r="4"/><circle cx="769" cy="10" r="3"/></g>
 <use href="#cloud" transform="translate(382 54) scale(.89 .69)"/><use href="#cloud" transform="translate(886 5) scale(1.3 .96)"/>
 <use href="#cloud" transform="translate(565 88) scale(.85 .33)"/><use href="#cloud" transform="translate(708 70) scale(.76 .48)"/>
 <path fill="#92b7b4" d="M190 161L397 82 430 92 483 70 550 117 585 100 629 120 694 101 739 130 810 101 885 112 1042 62 1100 89V187H190Z"/>
 <path fill="#5d969c" d="M223 158L450 92 505 120 530 106 600 148 680 124 706 136 805 99 857 136 969 104 1100 55V187H223Z"/>
 <path fill="#bad1bd" d="M462 100l67 7-20 12zM727 128l78-29-24 20zM984 105l116-50-50 50Z"/>
 ${city(393,169,374,55)}
 <path fill="#386d79" d="M306 180l116-36 92 23 92 10 95-16 49-17 78-13 68 48Z"/>
 <path fill="#7dc3c3" d="M150 177H850V235H150Z"/>
 ${many(49,i=>'<rect fill="#fff2ca" opacity=".78" x="'+(345+rand()*370)+'" y="'+(179+rand()*54)+'" width="'+(7+rand()*43)+'" height="1.4"/>')}
 <g fill="none" stroke="#38606c"><path d="M361 166l351 6" stroke-width="4"/><path d="M489 187v-71m6 71v-71M638 186v-70m6 70v-70" stroke-width="3"/>
 <path d="M385 164Q455 153 492 119Q569 197 641 119Q677 155 710 160" stroke-width="1.8"/>
 ${many(17,i=>'<path d="M'+(497+i*8.5)+' 170V'+(123+35*Math.sin(Math.PI*i/16))+'"/>')}</g>
 <path fill="#275568" d="M577 197h36l-8 5h-24z"/><path fill="${paper}" d="M582 196l14-24v24zm16 0v-17l10 17z"/>
 <use href="#gull" transform="translate(542 48) scale(.82)"/><use href="#gull" transform="translate(571 31) scale(.5)"/><use href="#gull" transform="translate(527 28) scale(.4)"/>
 <path fill="#336874" d="M600 235l63-33 45-7 64-52 114-28 126 33 88-29v116z"/>
 ${trees(692,160,441,48,'#2c5960')}
 <g stroke="${ink}" fill="none" stroke-width="1.4">
 <path d="M1012 157l12-119 14 119-23-29 18-20-14-15 10-14-8-10 5-10M1024 39V8M1011 78h26m-31 32h36M780 153V89m-10 16h19m-16 8h13m-3-18v49"/>
 <path stroke="${red}" stroke-width="4" d="M1024 21v13m0 9v12m0 10v12m0 12v13"/>
 <path d="M960 100q42 20 64-38 21 45 95 37M916 134q38 32 108-25 46 43 105 3"/>
 </g>
 <g transform="translate(866,85)" stroke="${ink}" stroke-width="2" stroke-linejoin="round">
 <path fill="#e99759" d="M-41 74l30-63h17l30 63z"/><path fill="${teal}" d="M-12 66L0 26l24 40z"/>
 <path fill="#ffe3ac" d="M-51 57h90v15h-90z"/><path fill="url(#lines)" d="M-20 58h56v13h-56z"/>
 <g transform="rotate(-32)">
 <path d="M-101-28Q-45 79 75 4L102-28Z" fill="#487b86"/>
 <path d="M-100-27Q-66 33 0 28Q63 27 100-27Z" fill="#f4bd82"/>
 ${many(11,i=>'<path d="M'+(-97+i*19.4)+'-27Q'+(-73+i*14.6)+' 16 0 28" fill="none" stroke-width="1.4"/>')}
 <ellipse cy="-29" rx="103" ry="19" fill="#fff4ce"/>
 <ellipse cy="-29" rx="92" ry="13" fill="#d59b68"/>
 <path fill="#cf6034" d="M-91-27Q0-52 91-27Q0-4-91-27Z"/>
 <path d="M-83-30L0-87 82-30M-74-26L0-77 72-26M0-26v-65" fill="none"/>
 <rect x="-6" y="-96" width="12" height="17" fill="#e75731"/><path d="M-9-94H9M-9-80H9M0-96v-10"/>
 </g><circle r="12" cy="25" fill="${ink}"/><circle r="6" cy="25" fill="${red}"/></g>
 ${building(953,148,112,70,4)}
 <g stroke="${ink}" stroke-width="2"><path d="M942 144a38 38 0 0176 0Z" fill="${paper}"/><path fill="#60909a" d="M979 107Q1014 121 1000 144H1018Q1015 110 979 107"/><path d="M950 144q4-32 30-37l10 37z" fill="#ea7941"/><path d="M940 144h81v9h-81z" fill="#fbd69a"/></g>
 ${building(756,159,161,60,3)}
 ${building(701,193,98,43,2)}
 ${building(848,203,143,34,2)}
 <path fill="${red}" d="M759 162h17v34h-17zM858 206h16v29h-16z"/>
 ${trees(577,214,262,28,'#193f49')}${trees(945,186,174,28,ink)}${trees(1035,121,105,14,'#193d43')}
 ${trees(216,193,256,26,'#24545c')}
 <rect width="1100" height="235" fill="url(#print)" opacity=".54"/>
 <rect width="1100" height="235" fill="url(#mist)"/></svg>`
}
function illustration(product){
 const circuit=Array.from({length:6},(_,i)=>'<path d="M'+(42+i*9)+' 91l-13 8v7" stroke-width="2"/>').join('')
 const nodes=[[46,29],[80,15],[113,30],[115,61],[80,78],[46,61],[80,44]]
 return `<svg viewBox="0 0 160 115" aria-hidden="true">
 <g fill="none" stroke="#193e47" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">
 <path stroke-width="1" stroke-dasharray="2 4" opacity=".45" d="M10 62l70-38 70 38-70 38zM81 4v107M10 80l69-40 70 40M12 49l70 38 66-38"/>
 <ellipse cx="84" cy="97" rx="54" ry="8" fill="#193e47" opacity=".11" stroke="none"/>
 ${product?`<path fill="#cb693a" d="M56 20l71 5-2 53-25 12L37 71z"/>
 <path fill="#ffe5b8" d="M40 11l62 8 25 6-56 10-36-13z"/>
 <path fill="#ff9957" d="M38 11l62 8q6 1 6 8l-3 59q0 6-7 5l-62-10q-5-1-5-8l3-57q1-6 6-5Z"/>
 <path fill="#ffe5ae" d="M41 19l54 7q5 1 4 7l-2 33q-1 6-6 5l-55-8 1-39q0-5 4-5Z"/>
 <path fill="#193e47" d="M48 22l42 6q6 1 5 8l-2 28q0 5-6 4l-43-7q-6-1-5-6l2-28q1-6 7-5Z"/>
 <g stroke="#98f3d6"><path stroke-width="4" d="M57 36v6m20-3v6"/><path stroke-width="3" d="M58 50q8 10 17 2"/></g>
 <path d="M43 70l27 4m12 2l9 1M113 37l8-3m-8 8 8-3m-8 8 8-3"/>
 <circle cx="75" cy="77" r="2" fill="#fff4ce"/>
 <path fill="#ce7950" d="M16 91l18-11 63 10v7l-18 9-63-10z"/>
 <path fill="#fff0ca" d="M16 91l18-11 63 10-18 10z"/>
 <path stroke-dasharray="3 3" d="M33 85l51 8M27 89l48 7"/>
 <path d="M128 54q25 6 7 23t-10 16"/>
 <ellipse cx="121" cy="95" rx="10" ry="6" fill="#ffb877"/>
 <path fill="#ffc264" d="M135 9l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/>`:`
 <g stroke="#559792">${circuit}<path d="M104 82l32 18m-23-23 31 17m-94-12L13 97m35-23L9 88"/></g>
 <path fill="#376970" d="M22 71l57-28 59 28v11l-58 27-58-28Z"/>
 <path fill="#83c8bc" d="M22 71l57-28 59 28-58 27Z"/>
 <path fill="#e0f5d9" d="M37 70l42-20 44 20-43 20z"/>
 <path stroke-dasharray="3 4" stroke-width="5" stroke="#d1e6c6" d="M28 79l46 22m13 0 44-21"/>
 <ellipse cx="80" cy="45" rx="37" ry="34" fill="#63bfb4"/>
 <path fill="#b4ecd2" d="M44 44Q52 7 85 12L113 30 80 42Z"/>
 ${nodes.map(([x,y],i)=>'<path fill="none" stroke-width="1.5" d="M'+x+' '+y+'L80 44 '+nodes[(i+2)%6].join(' ')+' '+x+' '+y+'"/>').join('')}
 <path fill="none" d="M46 29l34-14 33 15 2 31-35 17-34-17z"/>
 ${nodes.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===6?7:4)+'" fill="'+(i===6?'#ffac4e':'#fffae3')+'"/>').join('')}
 <path stroke="#478b88" d="M127 15v13m-6-6h12M25 37h10m-5-5v10M130 47h6m-3-3v6"/>`}
 </g></svg>`
}

// Cutaway floors. Draw on a small integer grid to match the founder sprites.
function shopScene(el,frame=0){
 const {c,r,line,oval}=painter(el)
 const kind=+el.dataset.shop,live=+el.dataset.live,count=+el.dataset.count
 const [wall,tile,edge,bright]=[
  ['#47828a','#6aabb0','#255365','#69ffe1'],
  ['#cd7852','#e69d65','#86483e','#ffdc72'],
  ['#977143','#c39663','#694545','#ffde8a'],
  ['#62669b','#9194bb','#444872','#ff8a94']
 ][kind]
 const phase=live?frame:0
 const ink='#1b3044',steel='#416076',white='#fff1ce',cool='#91bac4',blue='#2e495f',gold='#ffb049',light=live?bright:cool
 function box(x,y,w,h,a,b){
  r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,b);r(x+1,y+1,w-5,h-3,a);r(x+1,y+1,w-5,1,white)
 }
 function plant(x,y){
  oval(x,y,8,2,edge)
  box(x-4,y-7,10,8,'#e28556','#9e5242')
  for(let j=-1;j<=1;j++){
   line(x,y-6,x+j*5,y-14,ink)
   oval(x+j*5,y-15+Math.abs(j)*2,3,4,'#245859')
   oval(x+j*5-1,y-17+Math.abs(j)*2,2,3,'#81ce82')
  }
 }
 function display(x,y,w,h){
  box(x,y,w,h,steel,ink);r(x+2,y+2,w-6,h-4,ink)
  for(let j=0;j<w-11;j+=3)r(x+4+j,y+h-5-((j*13)% (h-8)),2,2,light)
  r(x+3,y+3,w/3,1,white)
 }
 function table(x,y,w){
  oval(x+w/2,y+15,w/2+3,3,edge)
  for(const j of [x+3,x+w-6])r(j,y+3,3,13,ink)
  box(x,y,w,5,white,steel)
 }
 function worker(x,y,k){
  const jacket=[white,'#ff994a','#72ddd1','#f29194'][k%4]
  oval(x,y,8,2,edge)
  r(x-4,y-7,3,7,ink);r(x+1,y-7,3,7,ink)
  r(x-5,y-13,10,9,ink);r(x-4,y-13,8,8,jacket);r(x-2,y-9,6,1,white)
  r(x-5,y-22,10,10,ink);r(x-3,y-21,8,8,'#f7ab78')
  r(x-6,y-22,11,5,ink);r(x-4,y-24,7,2,ink);r(x-5,y-19,3,5,ink)
  r(x+2,y-17,1,2,ink);r(x+3,y-10-(phase+k)%3,5,3,jacket)
  if(kind===1){r(x-6,y-22,13,4,gold);r(x-5,y-23,8,2,white)}
 }
 r(0,0,240,84,wall)
 for(let x=0;x<240;x+=30){r(x,0,1,58,edge);r(x+1,0,1,58,tile);r(x+4,44,1,1,tile)}
 r(0,50,240,7,edge);r(0,57,240,27,tile)
 for(let x=-40;x<270;x+=20)line(x,57,x+(x-120)/5,83,wall)
 for(let y of [61,68,79])r(0,y,240,1,wall)
 r(0,0,240,5,ink);r(0,6,240,2,edge);r(0,81,240,3,ink)
 for(const x of [3,230]){box(x,0,7,59,steel,blue);for(let y=10;y<58;y+=9)r(x+1,y,4,2,cool)}
 for(const x of [28,101,175]){
  for(const u of [x+4,x+29])r(u,0,1,10,ink)
  r(x,9,34,4,ink);r(x+2,11,30,2,white);r(x+3,13,28,1,bright)
  c.globalAlpha=.09
  for(let j=0;j<40;j++)r(x+3-j/3,14+j,28+j*.66,1,white)
  c.globalAlpha=1
 }
 if(kind===0){
  for(let x of [14,39,177,202]){
   box(x,18,24,43,blue,ink)
   for(let j=0;j<6;j++){
    const y=21+j*6
    r(x+2,y,17,5,ink);r(x+3,y+1,9,1,steel);r(x+3,y+3,8,1,steel)
    r(x+14,y+1,2,2,(j+phase+x)%3?light:gold)
   }
  }
  display(78,17,81,31);r(82,21,71,22,'#13374b')
  for(let j=0;j<3;j++)for(let h=0;h<4;h++){
   const x=90+j*18,y=24+h*5
   for(let v=-1;v<2;v++)line(x,y,x+18,y+v*4,'#377d84')
   oval(x,y,1,1,(phase+j)%3?bright:white);oval(x+18,y,1,1,white)
  }
  table(72,51,94)
  for(let x of [79,135])display(x,39,24,14)
  for(let x of [64,161]){line(x,60,x+4,72,ink);line(x+4,72,x+26,72,ink)}
 }else if(kind===1){
  for(let x of [15,193])for(let j=0;j<3;j++){box(x,21+j*14,30,14,'#bd7544',edge);r(x+10,23+j*14,6,8,'#ffe0a0');r(x+2,29+j*14,6,3,white)}
  for(let x of [53,152]){
   box(x,17,35,23,white,steel);display(x+3,20,20,13);r(x+25,24,4,6,light)
  }
  for(const x of [58,163])r(x,55,6,12,ink)
  box(39,50,161,10,steel,blue)
  for(let x=45+phase*2%8;x<195;x+=8)oval(x,55,3,3,cool)
  for(let x of [65,109,151]){
   x=45+(x-45+phase*2)%126
   box(x,35,20,16,white,steel);r(x+2,38,13,9,ink)
   r(x+5,40,2,4,bright);r(x+11,40,2,4,bright);r(x+7,45,4,1,light)
  }
  box(88,12,48,6,steel,blue);box(110,16,15,12+phase%4,gold,edge)
  for(let d of [-1,1]){line(117,26,117+d*12,31,ink);r(116+d*12,31,3,6+phase%4,ink)}
 }else if(kind===2){
  for(let x of [14,181]){
   box(x,16,45,45,edge,ink)
   for(let j=0;j<3;j++)for(let a=0;a<9;a++){
    const h=6+(a*7+j)%6
    r(x+3+a*4,29+j*14-h,3,h,[cool,gold,white,'#c7604c','#438879'][(a+j)%5])
   }
  }
  box(80,18,79,28,'#356562',ink)
  for(let x of [91,115,139]){r(x,32,12,8,white);line(121,25,x+6,32,bright)}
  r(92+24*(Math.floor(phase/3)%3),33,9,6,light);r(114,21,16,7,gold);table(69,51,103)
  for(let x of [79,103,133,146])box(x,46,14,6,white,cool)
  plant(65,62)
 }else{
  box(62,16,109,39,blue,ink);r(66,19,98,32,'#252d56')
  for(let x=70;x<161;x+=3){let h=Math.abs(Math.sin(x/6+phase*.5)*Math.cos(x/13+phase*.2))*12;r(x,34-h,2,h*2+1,x<120?bright:cool)}
  for(let x of [24,184]){box(x,20,32,21,edge,ink);display(x+3,22,26,16)}
  table(79,51,82);box(84,54,72,12,steel,blue)
  for(let x of [96,137]){line(x,51,x+4,42,ink);oval(x+4,42,2,3,ink)}
  for(let x of [44,187]){for(let dx of [-8,0,8])line(x,53,x+dx,72,ink);box(x-5,44,14,10,steel,ink);r(x-2,41,6,3,bright)}
 }
 plant(221,73);plant(17,73)
 for(let j=0;j<Math.min(6,count);j++)worker([94,148,49,194,121,72][j]+(live?Math.round(5*Math.sin(phase*.3+j)):0),j%2?75:70,j+kind)
}

if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let frame=0
 setInterval(()=>{
  if(document.hidden||document.querySelector('dialog[open]'))return
  frame=(frame+1)%252
  for(const canvas of document.querySelectorAll('[data-shop][data-live="1"]')){
   const rect=canvas.getBoundingClientRect()
   if(rect.bottom>0&&rect.top<innerHeight)shopScene(canvas,frame)
  }
 },190)
}
