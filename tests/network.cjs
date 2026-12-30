const assert=require('node:assert/strict')
const D=require('../site/genesis.js')
const {pos,path}=require('../site/ui/network-layout.js')
const targets=new Map(Object.values(D.owner).map(p=>[p.key,p.deps]))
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
  assert.ok([0,90,-90].includes(edge.angle))
  assert.ok(Math.abs(x-edge.x)===w/2||Math.abs(y-edge.y)===h/2)
  edges++
 }
}
console.log(targets.size+' separate tiles, '+edges+' dependency and outcome arrows')
