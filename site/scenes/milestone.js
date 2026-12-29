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
  detail='四项能力均 ≥'+(id*30)+'　·　理念点 +2'
  story=['','“我能自己设计实验了。你愿意把项目交给我吗？”','“招聘、采购、发布，我都能安排。你打算交给我多少？”','“我想自己决定下一步。你还会保留最后一票吗？”'][id]
 }
 const picture=company?'<div class="newHQ"><canvas id="newCity"></canvas><canvas id="newOffice"></canvas></div>':'<canvas id="newMind"></canvas>'
 const include=awaitingGuide()&&g.queue.length===1&&!g.unreadQuarter&&!g.premieres?.length&&!g.launchNews?.length
 popup(company?'企业晋级':'智能跃迁','<section class="milestone">'+picture+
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
