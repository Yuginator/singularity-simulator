// The simulation and save files use units of 10,000 dollars.
const compactUSD=new Intl.NumberFormat('en-US',{
 style:'currency',currency:'USD',notation:'compact',maximumSignificantDigits:3
})
const exactUSD=new Intl.NumberFormat('en-US',{
 style:'currency',currency:'USD',maximumFractionDigits:0
})
function dollars(value,signed=false,format=compactUSD){
 const n=Math.round(Math.abs(value)*10000)
 const prefix=!n?'':value<0?'−':signed?'+':''
 return prefix+format.format(n)
}
function money(value,signed=false){
 const exact=dollars(value,signed,exactUSD)
 return '<span data-usd="'+exact+'" aria-label="'+exact+'">'+dollars(value,signed)+'</span>'
}
// Counts use the same compact scale as money, without the currency symbol.
const compactCount=new Intl.NumberFormat('en-US',{notation:'compact',maximumSignificantDigits:3})
function headcount(value,signed=false){
 const n=Math.round(value)
 return (n<0?'−':n&&signed?'+':'')+compactCount.format(Math.abs(n))
}
// Show aggregates compactly, with the full count available on hover.
function userCount(n,signed=false){
 const exact=Math.abs(n).toLocaleString('en-US')
 const prefix=n<0?'−':n&&signed?'+':''
 return '<span data-tip="'+prefix+exact+'">'+headcount(n,signed)+'</span>'
}
// Read existing log lines and narrative amounts without rewriting saved text.
function moneyInText(text,format=money){
 return text.replaceAll(' 个百分点',' 点').replace(/([+−-]?\d+(?:\.\d+)?)(?:–(\d+(?:\.\d+)?))? 万/g,(_,start,end)=>{
  const first=format(Number(start.replace('−','-')),start.startsWith('+'))
  return end?first+'–'+format(Number(end)):first
 })
}
if(typeof module!=='undefined')module.exports={headcount,userCount,dollars,money,moneyInText,exactUSD}
