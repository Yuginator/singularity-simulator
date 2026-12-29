// Interior kits use the tower's 124-unit floor grid. No screen coordinates,
// market logic or outdoor artwork is required to add another office.
const OfficeArt=(()=>{
 const kits=[
  {name:'创业办公室',floor:['#af7768','#bf866d','#b77e69','#cb9475'],labs:'#48648a',apps:'#91516c',trim:'#ffcf94',wall:'#443b64',sky:'#ffbb90'},
  {name:'花园工作室',floor:['#c39075','#d3a987','#b98068','#cc9b79'],labs:'#276774',apps:'#91576b',trim:'#69b596',wall:'#25566a',sky:'#ffcf97'},
  {name:'研发大厦',floor:['#4c6084','#566b8c'],labs:'#233f68',apps:'#393967',trim:'#548eab',wall:'#22315a',sky:'#4584d5'},
  {name:'云端总部',floor:['#363159','#413a73'],labs:'#27245c',apps:'#51285f',trim:'#a16fbb',wall:'#251c4c',sky:'#af67e8'},
  {name:'天穹宫',floor:['#a68a75','#b1957b'],labs:'#205564',apps:'#543c59',trim:'#c19a60',wall:'#113546',sky:'#4fccc2'}
 ]
 function furnish(tier,{slab,wall,at,r,oval,line,plant,star}){
  const {trim,wall:frame}=kits[tier]
  const dark='#141830',pale='#fff7dd'
  for(const s of [-1,1]){
   const pos=(i,d)=>s<0?[d,i]:[i,d]
   const pillar=(i,h)=>{
    const [u,v]=pos(i,3)
    for(const [z,w,height,color] of [[0,4,4,frame],[4,3,h,frame],[4+h,4,3,trim],[7+h,5,3,frame]]){
     slab(u-w,v-w,w*2,w*2,z,height,frame,color,dark)
    }
    const [x,y]=at(u,v)
    r(x-1,y-h,2,h-2,trim);r(x,y-h,1,h-2,pale+'50')
    if(tier===4)star(x,y-h-9,4,pale)
   }
   if(tier===0){
    for(const i of [34,41]){
     const [u,v]=pos(i,3)
     slab(u,v,6,6,0,10,'#f6c991','#b57c5e','#884450')
     slab(u+2,v,2,6,10,0,'#ffebbd')
    }
   }else if(tier===1){
    for(let j=0;j<3;j++)plant(...pos(37+j*6,5),1.35+j*.3,true)
    for(let i=8;i<120;i+=4){
     const [x,y]=at(...pos(i,1),48)
     line(x,y,x,y+5+(i%13),'#446754')
     oval(x,y+6+i%13,3,3,i%3?'#57bd86':'#98d568')
     if(i%3===0)r(x-2,y+7+i%13,3,2,'#ff9eb0')
    }
   }else{
    for(const i of [49,115])pillar(i,tier===4?61:46)
    const [u,v]=pos(10,1)
    for(const z of [6,49])wall(u,v,z,109,2,s,trim)
    // A paired bank of tall glass compute columns behind the central AI.
    const [a,b]=pos(30,18),[x,y]=at(a+4,b+4)
    slab(a,b,8,8,0,4,frame,dark,dark)
    if(tier===2){
     for(let h=0;h<4;h++)slab(a,b,8,8,4+h*7,5,trim,frame,dark)
     for(let h=0;h<4;h++)r(x-6,y-6-h*7,12,1,trim)
    }else{
     const height=tier===3?39:53
     for(let j=height;j>=0;j--)oval(x,y-j-4,13,4,j%7===0?trim:frame)
     for(let j=-8;j<12;j+=6)r(x+j,y-height-3,2,height,trim+'9c')
     oval(x,y-height-4,11,4,trim)
     line(x,y-height-7,x,y-height-15,trim,2)
     star(x,y-height-16,4,trim)
    }
   }
  }
 }
 return {kits,furnish}
})()
