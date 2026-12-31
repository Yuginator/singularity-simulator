// Publish actual changes synchronously. A capped stat never awards a phantom gain.
function Reputation({cap, products, nonCommercial, skills, stages, markets, limit, stage, modelRank, productJob, onChange}) {
 const personKey=typeof module!=='undefined'?require('../core/people.js'):People
  function credit(g, k, project, change, reason) {
    if (k < 0 || !g.team.includes(k)) return
    const stats=g.candidates[k][1],personId=personKey.id(g,k)
    const before = stats[4]
    const after = cap(before + change)
    if (after === before) return
    stats[4] = after
    const event = {week: g.week, project, reason, delta: after - before}
    onChange(g, k, before, after, event)

    const history = g.reputation ??= {}
    if (!personKey.matches(g,k,history[k])) history[k] = {personId, events: []}
    const events = history[k].events
    events.unshift(event)
    if (events.length > 5) events.pop()
  }

  function experiment(g, i, t, oldStage, oldRank) {
    const next = stage(g)
    const first = oldRank > 1 && modelRank(g) === 1 && !g.firstModelLead
    if (first) g.firstModelLead = true
    if (next > oldStage) credit(g, t.lead, i, 10, '突破至' + stages[next])
    else if (first) credit(g, t.lead, i, 6, '模型登顶全球榜首')
    else credit(g, t.lead, i, 2, skills[i] + '研究成功')
  }

  function release(g, id, t) {
    const first = t.lv === 1 && t.debut?.rival === -1
    const points = first ? 3 : t.lv === limit(id) ? 2 : t.lv === 1 ? 1 : 0
    if (!points) return
    const [name, , , , , route] = products[id]
    const reason = nonCommercial(id) ? '建成' : first ? '全球首发' : t.lv === 1 ? '上线' : ' · ' + route[t.lv - 1][0]
    credit(g, t.lead, productJob(id), points, name + reason)
  }

  function profitLeader(g, {id, owner}) {
    if (!owner || owner.weeks < 7 || owner.k < 0 || !personKey.matches(g,owner.k,owner)) return
    credit(g, owner.k, productJob(id), 2, products[id][0] + '季度利润第一')
  }

  function failure(g, i, lead) {
    credit(g, lead, i, -1, skills[i] + '实验失败')
  }

  function marketLead(g, id, lead, market) {
    credit(g, lead, productJob(id), 4, markets[market][0] + '市场份额首次过半')
  }

  function review(g,k,id,change,grade) {
    credit(g,k,productJob(id),change,products[id][0]+' · '+grade)
  }

  return {credit, experiment, release, failure, marketLead, profitLeader, review}
}
if (typeof module !== 'undefined') module.exports = Reputation
