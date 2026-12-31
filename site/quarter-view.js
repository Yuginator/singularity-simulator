'use strict'
// Historical reports only use stored values. All animations are presentation-only.
function quarterPanel(q,reveal=false){
 const history=g.reports.filter(item=>item.week<=q.week).slice(0,6).reverse()
 const prev=history.at(-2)
 const title=D.calendar(g,q.week)+'　季度报告'
 const net=x=>round(x.income-x.cost)
 const margin=x=>x.income?round(100*net(x)/x.income):null
 const finish=B('close',reveal?'进入下一季度　'+I('arrow'):'关闭','primary')
 if(!q.lines)return popup(title,row('营收',money(q.income))+row('支出',money(q.cost))+row('净利润',profit(net(q)))+
  row('模型评分',q.score)+row('主导行业',q.count)+finish)
 const podium=q.people.filter(p=>p.after>p.before).sort((a,b)=>(b.after-b.before)-(a.after-a.before))
 const star=podium[0]
 const highlight=star?.events.reduce((a,b)=>a.delta>=b.delta?a:b)
 const compare=prev?.week===q.week-13&&q.full&&prev.full!==false
 const completed=q.lines.find(t=>t.end===D.limit(t.id)&&t.level<t.end)
 let headline=net(q)<0?'本季亏损':'本季净利润',value=dollars(net(q),true)
 if(!q.full)headline='阶段回顾'
 else if(q.rank===1&&q.start.rank>1){headline='模型登顶全球榜首';value=q.name+' · '+q.score+' 分'}
 else if(completed){headline='全部阶段研发完成';value=products[completed.id][0]}
 else if(compare&&net(q)>0&&net(prev)<0)headline='公司扭亏为盈'
 else if(compare&&net(q)<0&&net(prev)<net(q))headline='公司亏损收窄'
 else if(net(q)>0&&q.week===13)headline='首季盈利'
 const award=star?'<div class="qStar">'+
   '<div class="qMedal">'+art('face'+star.face,62)+'<i>★</i></div>'+
   '<div><small>本季表彰</small><br><b>'+star.name+'</b>　<span>声望 +'+(star.after-star.before)+'</span>'+
   '<div>'+highlight.reason+'</div></div></div>':''
 const banner='<div class="qScene"><div class="qHeadline"><b>'+headline+'</b><strong>'+
  value+'</strong></div>'+award+
  '<div class="qSparks">'+Array.from({length:18},(_,i)=>'<i style="left:'+(3+i*37%94)+'%;top:'+(9+i*31%78)+'%;--i:'+i+'"></i>').join('')+'</div></div>'
 function change(n,invert=false,suffix=''){
  return n===0?'<small>持平</small>':label((n>0?'↑ ':'↓ ')+round(Math.abs(n))+suffix,(invert?n<0:n>0)?'green':'red')
 }
 function ratio(n,b,inv=false){
  return b>0?change(round((n-b)/b*100),inv,'%'):n>0?'新收入':'—'
 }
 function stat(name,value,delta){
  return '<div><small>'+name+'</small><b>'+value+'</b>'+(compare?'<small>'+delta+'</small>':'')+'</div>'
 }
 const cash=stat('营收',money(q.income),compare&&ratio(q.income,prev.income))+
  stat('支出',money(q.cost),compare&&(prev.cost?ratio(q.cost,prev.cost,true):'—'))+
  stat('净利润',profit(net(q)),compare&&changeCash(net(q)-net(prev)))+
  stat('利润率',margin(q)==null?'—':margin(q)+'%',compare&&margin(q)!=null&&margin(prev)!=null?change(round(margin(q)-margin(prev)),false,' 点'):'—')
 function changeCash(n){
  return Math.abs(n)<.001?'持平':shortProfit(n)
 }
 const series=history.filter(v=>v.full!==false)
 const byWeek=series.length<2||!q.full
 const chart=byWeek?q.weekly:series.map(net)
 const finances='<section class="qCash"><div class="qStats">'+cash+'</div><div class="qTrend"><small>'+
  (byWeek?'周经营净利':'近 '+series.length+' 季净利润')+'</small>'+quarterPlot(chart)+'</div></section>'
 const models=history.filter(v=>v.start)
 const scores=models.length===1?[q.start,q]:models
 const gap=round(q.score-q.best)
 const oldGap=round(q.start.score-q.start.best)
 const initial=oldGap===0?'季初并列第一':'季初'+(oldGap>0?'领先':'落后')+Math.abs(oldGap)+' 分'
 const ranking='<section class="qTech"><div><small>全球模型榜</small><div class="qPlace">#'+q.rank+
  ' <small>'+change(q.start.rank-q.rank)+'</small></div></div><div class="qModelNames">'+
  pair('<b>'+q.name+'</b>',label((q.start.score!==q.score?q.start.score+' → ':'')+q.score,'green'))+
  pair('<span>'+(g.foes[q.leader]?.profile.brand?.[0]||'无在营对手')+'</span>',q.best)+'</div>'+
  '<div class="qTrend" data-tip="实线为我们的模型，虚线为各期最强对手">'+quarterPlot(scores.map(v=>v.score),scores.map(v=>v.best))+'</div>'+
  '<div class="qGap" data-tip="'+initial+'"><small>'+(gap>0?'领先第二名':gap<0?'距第一名':'并列第一')+'</small><b>'+Math.abs(gap)+' 分</b></div></section>'
 function priority(t){
  if(t.top)return 6
  if(t.losses>=2||t.badge==='转亏')return 5
  if(t.badge)return 4
  if(t.end>t.level)return 3
  return t.net<0?2:1
 }
 const rows=q.lines.slice().sort((a,b)=>priority(b)-priority(a)||Math.abs(b.net)-Math.abs(a.net)).map(t=>{
  const old=compare?prev.lines?.find(item=>item.id===t.id):null
  const credit=q.people.find(p=>p.k===t.owner?.k&&People.ref(p)===People.ref(t.owner))
  const lead=t.owner?(t.owner.k===-2?I('mind'):art('face'+t.owner.face,24))+t.owner.name+(credit&&credit.after!==credit.before?' '+label('★ '+signed(credit.after-credit.before),credit.after>credit.before?'gold':'red'):''):label('空缺','muted')
  const badge=t.badge||(t.top?'利润第一':'')
  const progress=t.end>t.level?products[t.id][5][t.end-1][0]:t.end?'':'研发中'
  return '<div class="qItem">'+appArt(t.id,29)+'<div data-tip="本季投入 '+dollars(t.cost)+'"><b>'+products[t.id][0]+'</b>'+
   (progress?'<small>'+progress+'</small>':'')+'</div><span class="qLead" data-tip="'+(t.owner?'本季负责 '+t.owner.weeks+' 周':'本季未指派负责人')+'">'+lead+'</span>'+
   '<span class="qBadge '+(t.losses?'red':'gold')+'">'+(t.top?'★ ':'')+badge+'</span>'+
   '<div>'+money(t.income)+(old?'<small>'+ratio(t.income,old.income)+'</small>':'')+'</div><b>'+profit(t.net)+'</b></div>'
 })
 const goods=rows.length?'<section class="qGoods"><div class="qItem qLabels"><b>产品表现</b><span data-tip="本季带队时间最长的人">负责人</span><span></span><span>营收</span><span>净利润</span></div>'+
  rows.slice(0,3).join('')+(rows.length>3?'<details><summary>其余 '+(rows.length-3)+' 条产品线</summary>'+rows.slice(3).join('')+'</details>':'')+'</section>':''
 const launches=q.launches?.length?'<details class="qOther"><summary>发布成绩 · '+q.launches.length+' 场　'+
  D.launches.grades[Math.max(...q.launches.map(x=>x.grade))]+'</summary>'+q.launches.map(premiereSummary).join('')+'</details>':''
 const society=q.tier<2?'':'<section class="qSociety">'+['失业率','公司支持率','对本公司的监管','人类控制权'].map((name,i)=>{
  if(i===3&&q.stage<2&&q.society[3]===100&&!devMode)return ''
  const from=q.start.society[i],to=q.society[i],good=(to>from)===(i%2===1)
  const unit=i===2?' 点':'%'
  return '<div><small>'+name+'</small> '+(to===from?to+unit:from+unit+' → '+label(to+unit,good?'green':'red'))+'</div>'
 }).join('')+'</section>'
 const changes=q.people.map(p=>pair('<span>'+p.name+'　'+p.events.map(e=>e.reason+' '+signed(e.delta)).join('、')+'</span>',
  label(p.before+' → '+p.after,p.after>=p.before?'gold':'red')))
 const notes=changes.length?'<details class="qOther"><summary>声望明细 · '+changes.length+' 人</summary>'+changes.join('')+'</details>':''
 popup(title,'<article class="quarterReview'+(reveal?' reveal':'')+'">'+banner+'<div class="qBody">'+finances+ranking+goods+launches+society+notes+
  '<div class="qFoot"><small>'+(q.full?(compare?'与上季度相比':'第 '+q.since+'–'+q.week+' 周'):'产品与走势从第 '+q.since+' 周起记录')+'　·　季末现金 '+money(q.cash)+'</small>'+finish+'</div></div></article>',false,reveal)
 dialog.dataset.layer='quarter'
}
function quarterPlot(data,opponent){
 const a=opponent?[...data,...opponent]:data
 if(!a.length)return ''
 const min=Math.min(...a),max=Math.max(...a)
 const x=i=>5+i*166/Math.max(1,data.length-1)
 const y=n=>max===min?22:39-34*(n-min)/(max-min)
 function line(values,color,dash=''){
  const points=values.map((v,i)=>x(i)+','+y(v)).join(' ')
  return '<polyline fill="none" stroke="'+color+'" stroke-width="2" '+dash+' points="'+points+'"/>'+
   '<circle cx="'+x(values.length-1)+'" cy="'+y(values.at(-1))+'" r="3" fill="'+color+'"/>'
 }
 const alt=opponent?line(opponent,'#ffce86','stroke-dasharray="4 3"'):min<0&&max>0?
  '<path stroke="#919bc2" stroke-dasharray="3 3" d="M0 '+y(0)+'h176"/>':''
 return '<svg viewBox="0 0 176 44" role="img" aria-label="'+(opponent?'模型评分与各季最强对手':'净利润趋势')+'">'+alt+line(data,!opponent&&data.at(-1)<0?'#ffa08e':'#68f4ce')+'</svg>'
}
