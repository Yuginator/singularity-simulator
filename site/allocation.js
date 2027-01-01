// Keep full precision for progress and fees. Round only the displayed weeks.
const displayWeeks=weeks=>Math.round(weeks*100)/100
const workTime=weeks=>(weeks>0&&weeks<.01?'&lt;0.01':displayWeeks(weeks))+' 周'
function remaining(i,prefix=''){
 if(i===4)return g.labs[4].run?'维护中':'未投入'
 const weeks=D.eta(g,i)
 return Number.isFinite(weeks)?prefix+weeks+' 周':'等待算力'
}
function workClock(state,i,previous){
 const work=D.workWeeks(state,i),diff=previous==null?0:previous-work
 const load=D.capacity.snapshot(state)
 const status=project(state,i).run&&load.short?B('shop 2','算力不足 · 研发 '+utilization(load.pace)+' · 用户服务 '+utilization(load.service)+' ›','link gold'):''
 if(!Number.isFinite(work))return status+noteLine('研发暂停，空出算力后自动继续。')
 const change=Number.isFinite(diff)&&diff?'<b class="'+(diff>0?'green':'red')+'">'+(diff>0?'节省 ':'增加 ')+workTime(Math.abs(diff))+'</b>':''
 return status+'<div class="workClock" aria-live="polite"><span>'+I('clock')+(project(g,i).run?'剩余工期':'预计工期')+
  '<strong>'+workTime(work)+'</strong></span><span>'+change+'第 '+(state.week+D.eta(state,i)-1)+' 周末结算</span></div>'
}
function unitRow(j){
 const {i,h,c}=draft,limit=D.requirements(g,i)
 const min=j?limit.c:limit.h,max=j?limit.maxC:limit.maxH,value=j?c:h
 const title=j?'算力':robots(g)?'AI 员工':'人力',unit=j?'卡':'人'
 const icon=j?'chip':robots(g)?'child':'people'
 const large=max>9
 const first=large?Math.min(max-8,min+Math.floor((value-min)/9)*9):1
 const number=Math.min(9,max-first+1)
 const floor=title+'至少需要 '+min+' '+unit
 const step=(delta,text)=>B('adjust '+j+' '+delta,text,'step',
  delta<0?value<=min&&floor:value>=max&&title+'已达到上限 '+max+' '+unit,
  title+(delta<0?'减少':'增加')+Math.abs(delta)+unit)
 const slots=Array.from({length:number},(_,k)=>{
  const n=first+k,selected=n===value,target=selected?n-1:n
  return B('unit '+j+' '+target,art(icon,19)+(large?'<small>'+n+'</small>':''),
   'unit'+(n<=value?' filled':'')+(selected?' tip':''),target<min&&floor,
   target<min?'最低 '+min+' '+unit:title+'调至 '+target+' '+unit)
 }).join('')
 return '<div class="unitRow '+(j?'cards':'staff')+'">'+
  '<span class="unitLabel">'+title+' <b>'+value+'</b></span>'+step(-1,'−')+
  '<div class="units">'+slots+'</div>'+step(1,'＋')+
  (large?'<div class="unitJump">'+step(-10,'−10')+'<small>范围 '+min+' – '+max+'</small>'+step(10,'+10')+'</div>':'')+'</div>'
}
function changeUnits(j,n,relative){
 if(!draft||!$('unitRack'))return
 const field=j?'c':'h',limit=D.requirements(g,draft.i)
 const min=limit[field],max=j?limit.maxC:limit.maxH
 const value=cap((relative?draft[field]:0)+n,min,max)
 if(draft[field]===value)return
 const focused=document.activeElement?.dataset.do
 draft[field]=value
 estimate()
 if(focused)$('unitRack').querySelector('[data-do="'+focused+'"]')?.focus({preventScroll:true})
}
// For a fixed headcount, only the highest affordable card count can win.
// Include AI staff and the lead in the same calculation as the launch preview.
function unitPreset(index){
 if(!draft||!$('unitRack'))return
 const {i}=draft,limit=D.requirements(g,i)
 const best={h:limit.h,c:limit.c}
 if(index){
  const copy=structuredClone(g),t=project(copy,i)
  t.humans=null
  let fastest=Infinity
  for(let h=limit.h;h<=limit.maxH;h++){
   t.h=h;t.c=limit.maxC
   const check=D.launchCheck(copy,i)
   t.c-=check.cards
   if(check.people||t.c<limit.c)continue
   const time=D.workWeeks(copy,i,1)
   if(time<fastest){fastest=time;best.h=h;best.c=t.c}
  }
  if(index===1){
   best.h=Math.round((best.h+limit.h)/2)
   best.c=Math.round((best.c+limit.c)/2)
  }
 }
 Object.assign(draft,best)
 estimate()
 $('unitRack').querySelector('[data-do="preset '+index+'"]').focus({preventScroll:true})
}
