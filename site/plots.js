// The same miniature identifies a project on the floor, in pickers and in reports.
const projectColors=['#ff97bf','#83ccff','#ffa656','#ffdc5e','#5bf1c3',
 '#69eeea','#92acff','#fbc166','#78f6a7','#cda1ff','#ffdf9c','#ff7897','#ff986a',
 '#c3a3ff','#ff93b8','#73dfd5','#86dbff','#ff917e','#ffce60','#ff765b','#da96ff','#6ef2b6','#adbcff','#ffb883','#ff84a0','#9be3ff','#63eee2','#ffbc71','#aea5ff','#97d9ff','#9dc9ff','#a1ec72','#ffd379','#ff787a']
const projectIcon=(i,size=30)=>art('project'+i,size)
function drawProject(el,i){
 const {r,oval,line,star,sprite,c}=painter(el)
 const dark='#13172f',white='#fff9e2',a=projectColors[i]
 const shade=['#b74e86','#4272db','#bc593e','#e08a2b','#189d97','#269eb7','#525fbe',
  '#ad562e','#0bad9f','#8852ca','#cf7c52','#db3867','#b84940'][i]||'#5364a3'
 const palette={w:white,d:dark,a,s:shade}
 c.clearRect(0,0,18,18)
 switch(i){
  case 0: // Brain
   sprite(2,2,[
    '..saaa..aaas..','.sawwaa.aaaas.','.aawaaa.aaaaa.','saaaaas.saaaaa',
    'awassaa.aasaaa','aaaaaaa.aaaaas','saasaaa.aaasaa','.saaasa.asaaas',
    'awaaaaa.aaaaaa','aaassaa.aasaaa','saaaaas.saaaas','.saasaa.aasas.',
    '..saaas.saaas.','...sss...sss..'],palette);break
  case 1: // Iris
   for(let x=-7;x<=7;x++){
    const h=5-Math.floor(Math.abs(x)*.7)
    r(9+x,9-h,1,2*h+1,white)
   }
   oval(9,9,5,5,shade);oval(9,9,4,4,a);oval(9,9,2,3,dark);r(7,6,2,2,white);break
  case 2: // Articulated arm
   line(5,12,9,5,shade,4);line(5,11,9,4,a,3);line(9,4,4,6,a,2)
   oval(11,5,3,3,a);oval(11,5,1,1,dark);r(10,3,2,1,white)
   r(2,6,5,2,shade);r(2,8,1,3,white);r(6,8,1,3,white)
   r(8,12,6,2,a);r(6,14,10,2,shade);r(7,14,8,1,white);break
  case 3:
   sprite(3,1,['......aaaaa','.....awaaa.','....awaaa..','...awaaa...','..awaaa....','.awaaa.....','awaaaaaaaaa','sssssaaaaas','....saaaas.','....aaaas..','...aaaas...','...aaas....','..aaas.....','..aas......','.aas.......','.s.........'],palette);break
  case 4:
   for(let y=0;y<13;y++){
    const w=6-Math.max(0,y-7)
    r(9-w,y+2,2*w+1,1,y<2?white:y<8?a:shade)
   }
   r(5,4,9,6,shade);line(5,7,8,10,white,2);line(8,10,12,5,white,2);break
  case 5:
   r(2,4,14,9,shade);r(3,3,12,9,a);r(2,5,14,6,a);r(4,12,5,2,shade);r(4,14,2,1,shade)
   r(4,4,7,1,white);for(const x of [5,8,11])r(x,7,2,2,dark);break
  case 6:
   r(1,3,16,12,shade);r(2,5,14,9,dark);r(3,3,2,1,white)
   line(4,6,7,9,a,2);line(7,9,4,12,a,2);r(10,11,4,2,white);break
  case 7:
   r(5,8,9,6,shade);r(6,10,7,3,a)
   for(let y=-3;y<=3;y++){
    const w=7-Math.abs(y)*2
    r(9-w,7+y,2*w+1,1,y<0?white:a)
   }
   r(15,7,1,6,white);r(14,12,2,3,shade);break
  case 8:
   for(let y=2;y<=15;y++){
    const x=Math.round(4*Math.cos((y-2)*.48))
    if(y%2===0)line(8-x,y,8+x,y,shade)
    r(7-x,y,3,1,a);r(7+x,y,3,1,white)
   }
   break
  case 9:
   r(6,2,6,2,white);r(7,4,4,5,a)
   for(let y=0;y<8;y++){const w=Math.min(6,2+y);r(9-w,y+8,w*2,1,y>5?shade:y>1?a:white)}
   r(6,10,2,3,white);r(10,12,2,2,white);star(14,5,1,a);break
  case 10:
   for(let j=0;j<5;j++)r(8-j*1.5,2+j,2+3*j,1,j===4?shade:a)
   for(let x=4;x<=13;x+=3){r(x,7,2,6,shade);r(x,7,1,6,white)}
   r(3,13,12,1,a);r(2,14,14,2,shade);break
  case 11:
   sprite(2,3,['..aaaa..aaaa..','.awwawaaaaaaa.','aawaaaaaaaaaas','aaaaaaaaaaaaas','aaaaaaaaaaaass','saaaaaaaaaaass','.saaaaaaaaass.','..saaaaaaass..','...saaaaass...','....saaass....','.....sass.....','......ss......'],palette);break
  case 12:
   r(8,3,2,3,white);r(7,2,4,2,a);r(1,7,16,5,shade);r(3,5,12,9,a)
   r(4,7,10,5,dark);r(6,8,2,3,white);r(11,8,2,3,white);r(5,14,8,2,shade);break
  case 13: // VR visor
   r(1,6,16,6,shade);r(3,4,12,9,a);r(4,6,10,5,dark);r(5,7,3,2,white);r(10,7,3,2,white);r(8,11,2,3,dark);break
  case 14: // Companion
   oval(9,9,7,7,a);r(3,6,12,6,dark);r(5,7,2,3,white);r(11,7,2,3,white);r(8,11,2,1,a);r(8,1,2,4,a);break
  case 15: // Production line
   r(2,9,14,7,shade);r(3,2,3,9,a)
   for(const x of [2,7,12]){line(x,9,x+3,6,a,2);r(x+1,11,2,3,white)}break
  case 16: // Neural link
   for(const x of [4,14])for(const y of [4,14]){line(9,9,x,y,a,2);oval(x,y,2,2,white)}
   oval(9,9,4,4,shade);oval(9,9,2,2,a);break
  case 17: // Shield
   for(let j=0;j<11;j++){const w=Math.min(6,11-j);r(9-w,4+j,2*w+1,1,a)}
   r(5,7,9,3,dark);r(8,7,3,2,white);break
  case 18:
   for(const x of [2,7,12]){r(x,14-x/2,4,x/2+1,a);r(x,13-x/2,4,1,white)}
   line(2,9,13,2,white,2);r(10,2,5,2,white);break
  case 19:
   for(const x of [2,10,6]){const y=x===6?8:3;r(x,y,6,7,x===6?white:a);r(x,y+2,6,3,dark);r(x+1,y+3,4,1,a)}break
  case 20:
   for(let j=0;j<6;j++){const t=j*Math.PI/3;line(9,9,9+6*Math.sin(t),9+6*Math.cos(t),a,2);oval(9+6*Math.sin(t),9+6*Math.cos(t),2,2,a)}
   oval(9,9,3,3,white);break
  case 21:
   for(let x=3;x<17;x+=4){const y=x%3*2+2;r(x,y,2,10,shade);r(x,y+5,2,4,a);r(x,y+9,2,2,white)}break
  case 22:
   for(const x of [5,13]){oval(x,9,4,5,a);oval(x,9,2,3,dark)}r(8,8,3,2,white);break
  case 24: // Film slate
   r(2,6,14,10,shade);r(2,6,14,8,a)
   for(let j=0;j<7;j++)r(2+j*2,4-Math.floor(j/2),2,2,j%2?white:dark)
   for(let j=0;j<3;j++)r(7+j*2,7+j,2,6-j*2,dark)
   break
  case 25: // Headset with a panoramic screen
   r(1,4,16,9,shade);r(2,3,14,9,a);r(3,5,12,6,dark)
   for(let j=0;j<5;j++)r(4+j*2,9-j%3,2,2+j%3,shade)
   r(11,6,2,2,white);r(8,11,2,3,dark);star(3,3,2,white);break
  case 26:case 27:case 28:
   for(const x of [4,8,12]){r(x,1,2,16,a);r(1,x,16,2,a)}
   r(3,3,12,12,a);r(5,5,8,8,dark)
   if(i===26){r(6,6,6,6,shade);r(6,6,3,3,white)}
   if(i===27)for(let j=0;j<3;j++)r(6+j*2,6+j,2,6-2*j,white)
   if(i===28)for(const x of [6,10])for(const y of [6,10])r(x,y,2,2,white)
   break
  case 30:
   r(6,11,6,4,shade);r(3,14,12,2,a);r(1,4,16,7,shade);r(2,3,14,7,a)
   oval(10,7,4,4,dark);oval(10,7,2,2,'#40d9ec');r(9,5,2,2,white);r(3,5,2,2,'#ff687a');break
  case 31:
   r(6,1,6,2,white);r(3,3,12,14,a);r(5,5,8,10,dark)
   sprite(6,5,['...aww','..aww.','.aww..','awwww.','aaaaww','...ww.','..ww..','.ww...','.w....'],palette);break
  case 32:
   r(1,3,16,11,shade);r(2,4,14,8,dark);r(7,13,4,2,a);r(4,15,10,1,white)
   line(7,6,4,8,a);line(4,8,7,10,a);line(10,6,13,8,white);line(13,8,10,10,white);break
  case 33:
   r(6,2,6,2,a);r(2,4,14,11,white);r(1,6,16,7,white);r(7,5,4,9,a);r(4,8,10,3,a);break
  case 29:
   r(2,5,3,10,shade);r(2,2,3,4,a);r(1,10,16,6,a)
   for(let j=0;j<3;j++){r(5+j*4,9,3,2,a);r(6+j*4,7,2,2,a);r(3+j*5,12,3,2,dark)}
   star(11,3,2,white);break
  case 23:
   oval(9,9,6,6,a);line(1,13,16,5,white,2);r(5,5,4,2,shade);star(14,2,2,white);break
 }
 // A single-pixel keyline keeps pale shapes legible against windows and people.
 const copy=document.createElement('canvas')
 copy.width=copy.height=18
 const ctx=copy.getContext('2d')
 ctx.drawImage(el,0,0);ctx.globalCompositeOperation='source-in'
 ctx.fillStyle=dark;ctx.fillRect(0,0,18,18)
 c.save();c.globalCompositeOperation='destination-over'
 for(const [x,y] of [[-1,0],[1,0],[0,1],[0,-1]])c.drawImage(copy,x,y)
 c.restore()
}

// A lead keeps their post between experiments. Only live work gets a lit pad.
function researchPaused(g,load){
 return D.allocation(g).cards<0||(load??D.capacity.snapshot(g)).pace<=0
}
function projectActivity(g,i,paused){
 const t=project(g,i)
 if(t.paused)return {text:'已暂停',tone:'gold',held:true}
 if(i===4&&t.run)return {text:'维护中',tone:'green',running:true}
 if(t.wait)return {text:t.interrupted?'已暂停':'待续研',tone:'gold',held:true}
 if(t.run)return (paused??researchPaused(g))?{text:'暂停 · 缺算力',tone:'gold',held:true}:{text:'在研',tone:'green',running:true}
 if(i<D.labCount){
  if(i!==4&&g.skills[i]>=100)return {text:'已达上限',tone:'muted'}
 }else{
  if(D.leadActive(t,i))return {text:'运营中',tone:'blue'}
  if(t.lv===D.limit(D.productId(i)))return {text:'已完成',tone:'muted'}
 }
 return {text:'待开工',tone:'muted',assigned:t.lead!==-1}
}
function wingProjects(g,lab){
 return lab?g.labs.map((_,i)=>i).filter(i=>i!==4||D.tree.progress(g).alignment):D.catalog(g).map(id=>D.productJob(id))
}
// Keep projects in place across weeks without adding display state to saves.
const floorOrder=new WeakMap()
function floorPlots(g,lab){
 const ids=wingProjects(g,lab)
 const active=ids.filter(i=>{const t=project(g,i);return t.run||t.wait})
 const room=ids.some(i=>!active.includes(i)&&(!lab?project(g,i).lv<D.limit(D.productId(i)):!gate(g,i)))
 if(!floorOrder.has(g))floorOrder.set(g,[[],[]])
 const wing=lab?0:1,order=floorOrder.get(g)
 const count=active.length+Number(room)
 const slots=Array.from({length:count},(_,k)=>{
  const previous=order[wing][k]
  return active.includes(previous)?previous:null
 })
 for(const i of active)if(!slots.includes(i))slots[slots.indexOf(null)]=i
 order[wing]=slots
 return slots
}

// Projectors fill the middle, outside and inside positions in that order.
// Keep the screen, staff sprite and click target on the same physical slot.
function wingLayout(g,lab,staff){
 const slots=floorPlots(g,lab),compact=slots.length>3
 // Additional product lines can exceed the original eight positions.
 const packed=slots.length>8
 const cols=Math.ceil(Math.sqrt(slots.length))
 const pads=packed?slots.map((_,k)=>[136+(k%cols-(cols-1)/2)*35,143+Math.floor(k/cols)*25]):
  slots.length>6?
  [[158,192],[116,212],[200,171],[116,161],[74,180],[158,141],[74,230],[200,120]]:
  [[160,207],[107,231],[211,182],[131,162],[79,188],[183,136]]
 return pads.slice(0,compact?slots.length:3).map(([x,y],k)=>{
  const i=slots[k],t=i==null?null:project(g,i)
  let worker=null
  if(t){
   if(t.lead>=0)worker=g.candidates[t.lead][4]
   else if(t.lead===-2)worker=-1
   else if(t.run)worker=staff.used[i].human?1300+i*1769:-1
  }
  return {i,x,y,worker,compact,packed,v:compact?null:[88,110,66][k]}
 })
}

// Each projector occupies a patch of the isometric floor. Its lit edge measures
// the current stage. The image grows, lifts off, then blooms as the work matures.
function projector(g,lab,i,x,y,compact,shortage){
 const empty=i===null,t=empty?null:project(g,i)
 const blocked=t?.wait||t?.run&&shortage
 const progress=i===4?g.skills[4]/100:Math.max(0,Math.min(1,t?.p||0))
 const gain=i!==4&&t?.run&&!blocked?D.speed(g,i)/D.duration(g,i):0
 const length=compact?30:40
 const color=empty?lab?'#8cdaff':'#ffcd89':blocked?'#ffb151':projectColors[i]
 const tile=document.createElement('canvas')
 tile.width=64;tile.height=76
 const {r,oval,line,c}=painter(tile)
 const ink='#10152f',w=compact?18:23
 // A bevel, lit rim and a shallow glass well.
 oval(32,61,w+2,11,'#1010257d')
 for(const [z,a,b,fill] of [[61,w,10,ink],[59,w-1,10,'#494469'],[55,w,10,ink],
  [54,w-1,9,color],[54,w-3,8,'#213256'],[54,w-6,6,'#101b3a']])oval(32,z,a,b,fill)
 if(empty){
  r(24,52,17,5,ink);r(30,46,5,17,ink)
  r(25,53,15,3,color);r(31,47,3,15,color)
 }else{
  const icon=document.createElement('canvas')
  icon.width=icon.height=18
  drawProject(icon,i)
  const phase=Math.min(4,Math.floor(progress*5))
  const size=(compact?24:30)+phase*(compact?2:3)
  const bottom=56-phase
  glow(c,32,40,32,color+'91')
  for(let j=-2;j<=2;j++)r(31+j*4,bottom-10,2,65-bottom,color+'59')
  oval(32,54,10,3,color+'98')
  c.imageSmoothingEnabled=false
  c.drawImage(icon,32-size/2,bottom-size,size,size)
  // Keep a precise filling gauge independent of the five growth steps.
  r(30-length/2,60,length+4,8,ink)
  r(32-length/2,62,length,4,'#4c5373')
  r(32-length/2,62,Math.floor(length*progress),4,blocked?color:'#66ffe2')
  for(let j=1;j<5;j++)r(32-length/2+j*length/5,62,1,4,ink)
  if(blocked||t.stop){
   const bx=compact?45:49,by=bottom-size+4
   oval(bx,by,7,7,ink);oval(bx,by,6,6,blocked?'#ffb151':'#fff0be')
   if(blocked)for(const k of [-3,1])r(bx+k,by-3,2,7,ink)
   else r(bx-3,by-3,6,6,ink)
  }
 }
 function draw(p,n,fraction){
  if(gain&&fraction){
   const filled=Math.floor(length*Math.min(.999,progress+gain*fraction))
   r(32-length/2,62,filled,4,'#66ffe2')
   for(let j=1;j<5;j++)r(32-length/2+j*length/5,62,1,4,ink)
  }
  p.c.drawImage(tile,x-32,y-61)
  if(empty||blocked)return
  for(let k=0;k<1+Math.floor(progress*5);k++){
   const age=(n+19*k+i*5)%47
   const dx=(k%2?-1:1)*(12+k*2)
   if(age<36)p.star(x+dx,y-10-age,age>13&&age<23?2:1,age<20?color:'#fff7c4')
  }
 }
 return {draw,x,y,i,lab,compact}
}
