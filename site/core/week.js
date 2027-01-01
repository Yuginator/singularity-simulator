// The order is part of the simulation. Settle last week's contracts before
// applying new abilities, then let automation use whatever remains free.
function WeeklyCycle({
  arrive, halted, releaseStalled, all, launch, advance, deadlines, settleOperations, settleWorld,
  maintain, trackGrowth, mind, discover, rivalProducts, settleRace, checkMilestones, enterprise, closeQuarter,
  conversation, log, refreshTalent, update, checkEnd,
  launches, hearing, factions, careers, tree, civilization
}) {
  function resumePaid(g, jobs) {
    jobs.forEach((t, i) => { if (t.interrupted && !t.paused) launch(g, i) })
  }

  function finishProjects(g, jobs, waiting, ratio) {
    jobs.forEach((_, i) => advance(g, i, ratio))
    if (g.blackout) g.blackout--
    releaseStalled(g)
    resumePaid(g, jobs)
    // Uninterrupted renewals have priority over previously blocked lines.
    for (const blocked of [false, true]) {
      jobs.forEach((t, i) => {
        if (t.wait && !t.interrupted && waiting.has(t) === blocked) launch(g, i)
      })
    }
  }

  function nextWeek(g, paused) {
    // Honor existing follow-ups on their promised date. New situations
    // wait for a quiet week and never fill a slot just because time passed.
    conversation(g)
    if (g.week >= g.nextEvent && (g.company.follow || (!g.civil?.final && !g.queue.length && g.week % 13))) {
      const story = enterprise.draw(g)
      if (story) {
        g.queue.push(story)
        g.nextEvent = g.week + 13
      }
    }
    g.week++
    arrive(g)
    refreshTalent(g)
    update(g)
    if (paused !== halted(g)) {
      log(g, '世界', paused ? '对齐度恢复，团队可以继续研究。' : '人类优先生效。公司暂停模型研发，安全团队照常。')
      releaseStalled(g)
    }
    checkEnd(g)
  }

  function advanceWeek(g, onSettlement) {
    if (g.queue.length || g.end) return false
    const paused = halted(g)
    releaseStalled(g)
    const jobs = all(g)
    resumePaid(g, jobs)
    const waiting = new Set(jobs.filter(t => t.wait))

    const before = g.skills.slice(0,4).reduce((x,y)=>x+y,0), alignment=g.skills[4]
    const accounts = settleOperations(g)
    onSettlement?.(g,accounts)
    maintain(g,accounts.load.pace)
    settleWorld(g, accounts)
    finishProjects(g, jobs, waiting, accounts.load.pace)
    deadlines(g)
    mind(g, paused, accounts.load.pace)
    trackGrowth(g,before,alignment)
    discover(g)
    rivalProducts(g)
    settleRace(g)
    checkMilestones(g)
    enterprise.settle(g)
    if (g.week % 13 === 0) closeQuarter(g)
    nextWeek(g, paused)
    return true
  }
  // Interactive clients select a launch before advancing. Headless callers
  // that advance without a selection always take the no-spend option.
  return function tick(g, onSettlement){
   if(g.end||g.queue.length)return false
   while(g.premieres?.length && launches.present(g,g.premieres[0].id,0)){}
   if(!advanceWeek(g, onSettlement))return false
   launches.automate(g)
   if(!g.end){
    if(hearing.ready(g))hearing.open(g)
    if(hearing.law(g)!=null){
     if(g.hearing.due===g.week)log(g,'议会','《国家算力保障法》生效，云卡每周 $2K。')
     releaseStalled(g)
    }
    factions.weekly(g)
    careers.weekly(g)
    tree.discover(g,log)
    civilization.weekly(g)
   }
   return true
  }
}
if (typeof module !== 'undefined') module.exports = WeeklyCycle
