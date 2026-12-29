// The order is part of the simulation. Settle last week's contracts before
// applying new abilities, then let automation use whatever remains free.
function WeeklyCycle({
  arrive, halted, releaseStalled, all, launch, advance, deadlines, settleOperations, settleWorld,
  mind, discover, rivalProducts, checkMilestones, enterprise, closeQuarter,
  conversation, tree, log, refreshTalent, update, checkEnd
}) {
  function resumePaid(g, jobs) {
    jobs.forEach((t, i) => { if (t.interrupted) launch(g, i) })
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
    if (g.week >= g.nextEvent && (g.company.follow || (!g.queue.length && g.week % 13))) {
      const story = enterprise.draw(g)
      if (story) {
        g.queue.push(story)
        g.nextEvent = g.week + 13
      }
    }
    g.week++
    arrive(g)
    if ((g.week - 1) % 4 === 0 && tree.available(g)) log(g, '理念', '理念点 +1 · 可以选择新理念。')
    refreshTalent(g)
    update(g)
    if (paused !== halted(g)) {
      log(g, '世界', paused ? '对齐度恢复，行业可以继续研究。' : '人类优先生效。全行业暂停模型研发，对齐研究照常。')
      releaseStalled(g)
    }
    checkEnd(g)
  }

  return function tick(g) {
    if (g.queue.length || g.end) return false
    const paused = halted(g)
    releaseStalled(g)
    const jobs = all(g)
    resumePaid(g, jobs)
    const waiting = new Set(jobs.filter(t => t.wait))

    const accounts = settleOperations(g)
    settleWorld(g, accounts)
    finishProjects(g, jobs, waiting, accounts.load.pace)
    deadlines(g)
    mind(g, paused, accounts.load.pace)
    discover(g)
    rivalProducts(g)
    checkMilestones(g)
    enterprise.settle(g)
    if (g.week % 13 === 0) closeQuarter(g)
    nextWeek(g, paused)
    return true
  }
}
if (typeof module !== 'undefined') module.exports = WeeklyCycle
