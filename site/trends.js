'use strict'
// The last observation stays live until the turn closes, including event decisions.
let showTrends=location.hash==='#trends'
function trendData(m,out,span=0){
 const history=m.shareHistory||[]
 const first=access().wide?0:history.findIndex(row=>row[1]>0)
 const rows=history.slice(first<0?history.length:first).slice(span?1-span:0)
 rows.push([g.week,...out.board.map(r=>r.share)])
 const firms=out.board.map(r=>r.firm).filter(f=>!f||rows.some(row=>row[f+1]>0))
 return {rows,firms}
}
function weekPosition(rows,w){
 const first=rows[0][0],last=rows.at(-1)[0]
 return first===last?100:100*(w-first)/(last-first)
}
const trendColor=f=>f===g.foes.length+1?'#96a5bd':firmColors[f]
const weekLabel=w=>'第 '+w+' 周'
function trendPlot({rows,firms},detail=false){
 const first=rows[0][0],last=rows.at(-1)[0]
 const grid=[100,75,50,25,0].map(n=>'<span class="plotRule level'+n+'" style="top:'+(100-n)+'%">'+
  (n%50?'':'<span>'+n+'%</span>')+'</span>').join('')
 // Draw the player last so it remains visible in a tie.
 const lines=firms.slice().reverse().map(f=>{
  const points=rows.map(r=>weekPosition(rows,r[0]).toFixed(2)+','+(100-r[f+1]).toFixed(1)).join(' ')
  return '<polyline data-curve="'+f+'" points="'+points+'" stroke="'+trendColor(f)+'" vector-effect="non-scaling-stroke"'+
   (f===g.foes.length+1?' stroke-dasharray="4 4"':'')+'/>'
 }).join('')
 const markers=firms.map(f=>'<i data-curve="'+f+'" style="background:'+trendColor(f)+';top:'+(100-rows.at(-1)[f+1])+'%"></i>').join('')
 return '<span class="sharePlot" '+(detail?'tabindex="0" role="slider" aria-label="查看每周市场份额" aria-valuemin="'+first+'" aria-valuemax="'+last+'"':'aria-hidden="true"')+'>'+
  grid+'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'+
  '<span class="plotCursor">'+markers+'</span></span>'+
  '<span class="plotDates"><span>'+(first===last?'':weekLabel(first))+'</span><span>'+weekLabel(last)+'</span></span>'
}
function trendLegend(firms,now){
 return '<div class="plotLegend">'+firms.map(f=>'<button type="button" data-firm="'+f+'" aria-pressed="false" style="--firm:'+trendColor(f)+'">'+
  '<i></i>'+D.firmName(g,f)+(now?'<b>'+now[f+1]+'%</b>':'')+'</button>').join('')+'</div>'
}
function trendOverview(sectors){
 const data=sectors.map(s=>trendData(s.m,s.out))
 const firms=[...new Set(data.flatMap(d=>d.firms))].sort((a,b)=>a-b)
 return '<div class="trendOverview">'+trendLegend(firms)+
  (data[0].rows.length===1?'<small class="plotStart">下周生成曲线</small>':'')+
  '<div class="districts">'+sectors.map(({i,m,out},index)=>{
   const leader=out.board.reduce((a,b)=>b.share>a.share?b:a)
   return B('sector '+i,'<span class="plotHeader"><canvas data-district="'+i+'" width="176" height="72" aria-hidden="true"></canvas><b>'+markets[i][0]+'</b><strong>'+shareText(m,i)+' '+shareDelta(m.share,m.delta)+'</strong></span>'+
    trendPlot(data[index])+'<span class="plotLeader">领先 <b style="color:'+trendColor(leader.firm)+'">'+D.firmName(g,leader.firm)+'</b> '+leader.share+'%</span>',
    'district trendCard',false,markets[i][0]+'市场 · 你的份额 '+m.share+'% · 查看每周变化')
  }).join('')+'</div></div>'
}
function trendDetails(){
 return '<details class="trendDetails" '+(showTrends?'open':'')+'><summary>市场份额走势</summary><div class="trendBody"></div></details>'
}
// Keep the player's line visible when comparing with a single rival.
document.addEventListener('click',e=>{
 const button=e.target.closest('.plotLegend button')
 if(!button)return
 const root=button.closest('.trendBody,.trendOverview')
 const focus=button.getAttribute('aria-pressed')==='true'?null:button.dataset.firm
 for(const item of root.querySelectorAll('[data-firm]'))item.setAttribute('aria-pressed',item.dataset.firm===focus)
 for(const line of root.querySelectorAll('[data-curve]')){
  const f=line.dataset.curve
  line.classList.toggle('faded',focus!==null&&f!=='0'&&f!==focus)
 }
})
function mountTrend(m,out,span=0){
 const body=document.querySelector('#content .trendBody')
 const data=trendData(m,out,span),{rows,firms}=data
 const periods=[13,52,0].map(n=>'<button type="button" data-period="'+n+'" aria-pressed="'+(n===span)+'">'+(n?n+' 周':'全部')+'</button>').join('')
 body.innerHTML='<div class="plotHeader"><b></b><div class="plotSpan">'+periods+'</div></div>'+
  trendPlot(data,true)+trendLegend(firms,rows.at(-1))+
  '<small>'+(rows.length===1?'下周生成曲线':'选择公司对比')+'</small>'
 const plot=body.querySelector('.sharePlot'),cursor=plot.querySelector('.plotCursor')
 const label=body.querySelector('.plotHeader b')
 const values=body.querySelectorAll('[data-firm] b')
 let index
 function select(k){
  k=Math.min(rows.length-1,Math.max(0,k))
  if(k===index)return
  index=k
  const row=rows[k],w=row[0]
  label.textContent=weekLabel(w)
  cursor.style.left=weekPosition(rows,w)+'%'
  firms.forEach((f,i)=>{
   cursor.children[i].style.top=(100-row[f+1])+'%'
   values[i].textContent=row[f+1]+'%'
  })
  plot.setAttribute('aria-valuenow',w)
  plot.setAttribute('aria-valuetext',weekLabel(w)+'，'+firms.map(f=>D.firmName(g,f)+row[f+1]+'%').join('，'))
 }
 select(rows.length-1)
 function scrub(e){
  const r=plot.getBoundingClientRect()
  select(Math.round((e.clientX-r.left)/r.width*(rows.length-1)))
 }
 plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);scrub(e)}
 plot.onpointermove=scrub
 plot.onkeydown=e=>{
  const move={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:rows.length-1}
  if(!Object.hasOwn(move,e.key))return
  e.preventDefault();select(move[e.key])
 }
 for(const b of body.querySelectorAll('[data-period]'))b.onclick=()=>{
  mountTrend(m,out,Number(b.dataset.period))
  body.querySelector('[data-period="'+b.dataset.period+'"]').focus({preventScroll:true})
 }
}
