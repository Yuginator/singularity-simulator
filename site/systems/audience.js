// One active account per firm/sector assignment. Accounts in different
// industries can belong to the same person. Dollars are per account-week.
const MarketAudience=(()=>{
 // Addressable accounts, adoption speed, switching rate, initial reach,
 // weekly rollout per existing user, blended subscription, inference cost.
 const sectors=[
  [2e9, .030,.030,26000,.123,.21,.047], // information
  [8e8, .019,.014,9200,.071,.36,.069], // education
  [12e8,.012,.005, 3600,.038,.46,.083], // healthcare
  [4e8, .016,.010,7800,.061,1.45,.28], // business
  [5e7, .014,.008, 1600,.054,4.20,.89], // science
  [18e7,.009,.003, 1100,.029,1.80,.32], // government
  [12e8,.040,.050,34000,.155,.15,.048] // entertainment
 ].map(([size,adoption,switching,seed,growth,price,cost])=>({size,adoption,switching,seed,growth,price,cost}))
 const total=(i,use)=>Math.round(sectors[i].size*use/100)
 const people=(i,basisPoints)=>Math.round(sectors[i].size*basisPoints/10000)
 // Restored scenarios and event previews may supply only percentages.
 function exact(m,i){
  return m.accounts&&m.accounts.reduce((n,x)=>n+x,0)===total(i,m.use)&&
   Math.round(m.accounts[0]*1000/(total(i,m.use)||1))===Math.round(m.share*10)
 }
 function count(m,i,firm=0){
  const share=firm?m.others[firm-1]:m.share
  return exact(m,i)?m.accounts[firm]:people(i,m.use*share)
 }
 // Round cumulative totals only, so splitting a cohort never loses a customer.
 function split(n,weights){
  const sum=weights.reduce((a,b)=>a+b,0)
  let running=0,last=0
  return weights.map(w=>{
   running+=w
   const end=sum?Math.round(n*running/sum):0
   const part=end-last
   last=end
   return part
  })
 }
 return {sectors,total,people,count,split,exact}
})()
if(typeof module!=='undefined')module.exports=MarketAudience
