// Product IDs, market IDs and permission IDs are persisted array indexes.
// Add a revision for each new shape. Never reinterpret a truncated tagged save
// as an older one. Untagged releases predate these revisions.
const SaveSchema=(()=>{
 const revisions=[
  {lines:29,markets:7,rights:5}
 ]
 const current=revisions.length
 const legacy={lines:[19,21,25,29],markets:[6,7],rights:[5]}
 function accepts(g){
  const version=g.schema
  if(version!==undefined&&(!Number.isInteger(version)||version<1||version>current))return false
  return Object.keys(legacy).every(key=>Array.isArray(g[key])&&
   (version===undefined?legacy[key].includes(g[key].length):revisions[version-1][key]===g[key].length))
 }
 return {current,accepts,shape:revisions[current-1]}
})()
if(typeof module!=='undefined')module.exports=SaveSchema
