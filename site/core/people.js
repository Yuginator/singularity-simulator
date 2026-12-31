// Candidate tuples are persisted. Slot 4 is a mutable portrait. Slot 7 is the
// stable numeric person ID, seeded once without consuming another random draw.
// Legacy records saved identity as "face". New snapshots keep both values.
const People=(()=>{
 const id=(g,k)=>g.candidates[k]?.[7]??g.candidates[k]?.[4]
 const portrait=(g,k)=>g.candidates[k]?.[4]
 const ref=record=>record?.personId??record?.face
 const matches=(g,k,record)=>record!=null&&id(g,k)!=null&&ref(record)===id(g,k)
 const snapshot=(g,k)=>({name:g.candidates[k][0],face:portrait(g,k),personId:id(g,k),k})
 function upgrade(person){
  if(person&&person[7]==null){
   person[5]??=null
   person[6]??=0
   person[7]=person[4]
  }
  return person
 }
 return {id,portrait,ref,matches,snapshot,upgrade}
})()
if(typeof module!=='undefined')module.exports=People
