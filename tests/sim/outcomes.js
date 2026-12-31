// Each simulation has one terminal code. New endings must remain visible in reports.
const assert=require('node:assert/strict')
module.exports=function outcomes(){
 const counts={won:0,broke:0,lost:0,unfinished:0}
 return {
  add(end){
   const key=end||'unfinished'
   counts[key]=(counts[key]??0)+1
  },
  report(runs){
   const values=Object.values(counts)
   assert.ok(values.every(n=>Number.isSafeInteger(n)&&n>=0))
   assert.equal(values.reduce((a,b)=>a+b,0),runs)
   return {...counts}
  }
 }
}
