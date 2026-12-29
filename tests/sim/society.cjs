// One expansion strategy. Count each company once, even after a recovery.
const play=require('./play.cjs')
const n=Number(process.argv[2]||200)
const companies=[]
for(let seed=1;seed<=n;seed++){
 let peak=0,beforeAGI=false
 const [,end,stage]=play(seed,()=>{},g=>{
  peak=Math.max(peak,g.unemployment)
  if(!g.stage&&g.unemployment>10)beforeAGI=true
 })
 companies.push({stage,end,peak,beforeAGI})
}
for(const stage of [0,1,2,3]){
 const group=companies.filter(c=>c.stage>=stage)
 const peaks=[10,20,30,40].map(threshold=>group.filter(c=>c.peak>threshold).length)
 console.log({stageAtLeast:stage,count:group.length,above10:peaks[0],above20:peaks[1],above30:peaks[2],above40:peaks[3]})
}
console.log({above10BeforeAGI:companies.filter(c=>c.beforeAGI).length,won:companies.filter(c=>c.end==='won').length})
