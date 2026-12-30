const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const {pos,path}=require('../site/ui/network-layout.js')
const targets=new Map(Object.values(D.owner).map(p=>[p.key,p.deps]))
for(const [key,[,a,x,b,y]] of Object.entries(D.combos))targets.set(key,[D.step(a,x-1).key,D.step(b,y-1).key])
D.worlds.forEach((_,i)=>{
 const key='W'+(i+1)
 for(const suffix of ['L','R'])targets.set(key+suffix,[key])
})
assert.deepEqual(Object.keys(pos).sort(),[...targets.keys()].sort())
let edges=0
for(const [key,deps] of targets){
 const [x,y,w,h]=pos[key]
 for(const [other,[a,b,c,d]] of Object.entries(pos)){
  if(other===key)continue
  assert.ok(Math.abs(x-a)>(w+c)/2||Math.abs(y-b)>(h+d)/2,key+' overlaps '+other)
 }
 for(const dep of deps){
  const edge=path(dep,key)
  assert.doesNotMatch(edge.d,/NaN|undefined/)
  assert.ok([0,90,-90,180].includes(edge.angle))
  assert.ok(Math.abs(x-edge.x)===w/2||Math.abs(y-edge.y)===h/2)
  for(let i=1;i<edge.points.length;i++){
   const [x1,y1]=edge.points[i-1],[x2,y2]=edge.points[i]
   assert.ok((x1===x2)!==(y1===y2),dep+' → '+key+' has a bad bend')
   for(const [other,[a,b,c,d]] of Object.entries(pos)){
    if(other===key||other===dep)continue
    assert.ok(Math.max(x1,x2)<a-c/2||Math.min(x1,x2)>a+c/2||
              Math.max(y1,y2)<b-d/2||Math.min(y1,y2)>b+d/2,dep+' → '+key+' hits '+other)
   }
  }
  edges++
 }
}
console.log(targets.size+' separate tiles, '+edges+' dependency and outcome arrows')
