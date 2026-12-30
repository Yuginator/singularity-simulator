// Reuse the actual office, projects and skyline, even when the player advances
// time away from HQ. The event owns no simulation state.
function showMilestone(q){
 const company=q.kind==='promotion',id=q.id
 const legend=company?D.enterprise.ranks.map(r=>r.name):stages
 let subtitle,story,detail
 if(company){
  const kit=OfficeArt.kits[id]
  const sectors=q.sectors.map(i=>markets[i][0]).join('、')
  subtitle=g.company.name+' · '+kit.name
  const rank=D.enterprise.ranks[id]
  detail=(rank.accounts?'用户 ≥'+headcount(rank.accounts):sectors+'覆盖率'+(q.sectors.length>1?'均':'')+' ≥'+q.threshold+'%')+' · 年化营收 ≥'+dollars(rank.annual)+' · 连续 '+rank.weeks+' 周'
  story=['','新办公室的花还没摆好，第一批来面试的人已经到了。','前台收到了一封议会听证会的邀请函。','最后一箱设备搬上顶层。透过落地窗，能看见旧办公室的屋顶。','整座城市的灯光映在穹顶上。桌上还留着创业第一天的那本笔记。'][id]
 }else{
  subtitle=g.name+' · '+['','通用人工智能','超级人工智能','自主决策'][id]
  detail='四项能力均 ≥'+(id*30)
  story=['','“我能自己设计实验了。你愿意把项目交给我吗？”','“招聘、采购、发布，我都能安排。你打算交给我多少？”','“我想自己决定下一步。你还会保留最后一票吗？”'][id]
 }
 const picture=company?'<div class="newHQ"><canvas id="newCity"></canvas><canvas id="newOffice"></canvas></div>':'<canvas id="newMind"></canvas>'
 const include=awaitingGuide()&&g.queue.length===1&&!g.unreadQuarter&&!g.premieres?.length&&!g.launchNews?.length
 const first=!company&&g.race[id]?.firms.includes(0)
 const headline=first?'全球首次突破 · '+stages[id]:company?'企业晋级':'智能跃迁'
 if(first)subtitle=firstLabs(id)+' · '+(g.race[id].firms.length>1?'并列第一':'全球首创')
 popup(headline,'<section class="milestone">'+picture+
  '<div class="ascension"><span>'+legend[id-1]+'</span>'+I('arrow')+'<strong>'+legend[id]+'</strong></div>'+
  '<b>'+subtitle+'</b>'+(detail?'<small>'+detail+'</small>':'')+'<p>'+story+'</p>'+
  (include?'<div class="unlockCount">本周解锁 · '+guideItems().length+' 项</div>'+guideCards()+guideFooter('answer 0'):B('answer 0','继续','primary wide'))+'</section>',true)
 if(include)dialog.dataset.layer='unlockMilestone'
 if(company){
  const city=CityArt.mount($('newCity'),g.company.skyline)
  const office=drawTower($('newOffice'),g,id)
  modalFrame=n=>{city(n);office.draw(n)}
 }else modalFrame=observatory($('newMind'),id,g.skills[4]<60,0)
}

function firstLabs(id){
 return g.race[id].firms.map(k=>k?g.foes[k-1].profile.brand[0]:g.company.name).join('、')
}
function showFrontier(id){
 const {week,firms}=g.race[id]
 const who=firms.map(k=>art('r'+k,22)+g.foes[k-1].profile.brand[0]).join('、')
 const story=['','对手开始用算力改进模型。每投入 6 周，就能提升最弱的一项能力。',
  '对手可以让 AI 独立开发第二款产品。即使主力团队在造芯片，也能进军新市场。',
  '对手的四项能力都达到了 90。你仍可按自己的路线推进。'][id]
 const gap=D.skills.slice(0,4).map((n,i)=>[n,round(30*id-g.skills[i])]).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1])
 const short=gap.length?'你的'+gap[0][0]+'还差 '+gap[0][1]+' 点':'你的模型也已达标'
 popup('全球首次突破 · 第 '+week+' 周','<section class="milestone raceEvent"><canvas id="newMind"></canvas>'+
  '<div class="ascension"><span>'+stages[id-1]+'</span>'+I('arrow')+'<strong>'+stages[id]+'</strong></div>'+
  '<b>'+who+(firms.length>1?' 同周达标':' 率先突破')+'</b><small>四项能力均 ≥'+30*id+' · '+short+'</small>'+
  '<p>'+story+'</p><div class="raceActions">'+B('answer 0 2','查看模型榜 ›')+B('answer 0','继续','primary')+'</div></section>',true)
 modalFrame=observatory($('newMind'),id,false,0)
}
