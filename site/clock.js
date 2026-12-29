// Time is a view over the current turn. Only crossing a boundary can call
// the simulation. Save files never contain a running clock or partial money.
function weekClock(initial=3){
 const periods=[3000,2000,1000,500]
 let speed=Number.isInteger(initial)?Math.max(1,Math.min(periods.length,initial)):3,running=false,part=0,last=null
 function pause(reset=false){
  running=false;last=null
  if(reset)part=0
 }
 function sample(now,hold=false){
  const elapsed=last===null?0:Math.max(0,now-last)
  last=hold||!running?null:now
  if(last===null)return false
  // Never catch up a hidden tab or skip decisions after a slow frame.
  part+=Math.min(200,elapsed)/periods[speed-1]
  if(part<1-1e-9)return false
  part=Math.max(0,part-1)
  return true
 }
 return {
  periods,pause,sample,
  play(){running=true;last=null},
  set(n){if(Number.isInteger(n))speed=Math.max(1,Math.min(periods.length,n))},
  get speed(){return speed},get running(){return running},get fraction(){return part}
 }
}
if(typeof module!=='undefined')module.exports=weekClock
