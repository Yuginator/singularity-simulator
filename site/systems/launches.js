// A premiere belongs to a shipped version. Later assignments and upgrades cannot
// transfer the credit. Mode 0 is also the fallback for unattended simulations.
function ProductLaunches({audience,products, productJob, milestones, maturity, nonCommercial, pricing, cap, round, economic, books,
  spend, log, reputation, dispatchNote, canPublish, target, tree, PRODUCT}) {
 const personKey=typeof module!=='undefined'?require('../core/people.js'):People
 const {IDEA}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
  const modes = ['低调上线', '技术演示', '全球发布会']
  const grades = ['发布翻车', '不及预期', '反响平平', '表现良好', '大获成功', '现象级产品']
  const fame = n => n >= 90 ? '行业传奇' : n >= 70 ? '明星合伙人' :
    n >= 50 ? '行业名人' : n >= 30 ? '业内人士' : '初出茅庐'
  function portfolio(g, k) {
    const record = g.credits?.[k]
    return personKey.matches(g,k,record) ? record : null
  }
  function departure(g,k) {
    const star=g.candidates[k][1][4]>=70
    const works=Object.keys(portfolio(g,k)?.works||{}).map(Number)
    if (star) {
      const current=g.lines.findIndex((t,id)=>!nonCommercial(id)&&t.lead===k&&t.lv)
      if (current>=0 && !works.includes(current)) works.push(current)
    }
    return {products:works, support:star||works.length?5:3}
  }
  function host(g, id) {
    const k = g.lines[id].lead
    if (k >= 0) {
      const stats=g.candidates[k][1]
      return {...personKey.snapshot(g,k), fame: stats[4], signature: !!portfolio(g,k)?.works[id]}
    }
    if (k === -2 && g.stage) {
      const hits = g.lines.filter((t,id) => !nonCommercial(id)&&t.lv === products[id][5].length).length
      const reach = Math.round(cap([0,12,40,68][g.stage] + g.support*.32 + hits*2))
      return {k, name:g.name, stage:g.stage, fame:reach}
    }
    return {k:-1, name:'创始人', face:12, fame:15}
  }
  function queue(g,id) {
    const line = g.lines[id]
    if (!milestones[id].includes(line.lv) || line.premiere?.level === line.lv ||
        line.lastPremiere?.level === line.lv || g.premieres?.some(d=>d.id===id && d.level===line.lv)) return
    const scale = (1 + g.company.tier*.45) * [1,1,1.25,1.6,2,3,5][maturity(id,line.lv)-1]
    const draft = {id, level:line.lv, host:host(g,id), tier:g.company.tier, week:g.week,
      fees:[0, Math.round(6*scale), Math.round(25*scale)]}
    if (line.premiere) line.nextPremiere = draft
    else (g.premieres ??= []).push(draft)
  }
  function standing(board,id) {
    const own = board[0].items.find(item => item.id === id)
    const best = Math.max(...board.slice(1).map(r => r.score))
    return {score:own.score, gap:round(own.score-best)}
  }
  // The draft survives minimizing and reloading. Only a successful launch
  // commits the subscription terms, together with the publicity cost.
  function choosePrice(g,id,price){
    const draft=g.premieres?.[0]
    if(g.end||g.queue.length||!draft||draft.id!==id||draft.level!==1||!pricing.modes.includes(price))return false
    draft.price=price
    return true
  }
  function preview(g, draft) {
    const m=products[draft.id][1]
    if(draft.level===1&&draft.price!=null){
      g={...g,lines:g.lines.slice()}
      g.lines[draft.id]={...g.lines[draft.id],price:draft.price}
    }
    return standing(economic(g).outputs[m].board,draft.id)
  }
  function present(g,id,mode,auto=false) {
    const index = g.premieres?.findIndex(d=>d.id===id)
    const draft = g.premieres?.[index]
    if (!draft || (!auto && index!==0) || !Number.isInteger(mode) || !modes[mode] || g.end) return false
    const line = g.lines[id], cost = draft.fees[mode]
    if ((cost && g.cash < cost) || line.premiere || (mode===2 && draft.host.stage===1)) return false
    if(draft.level===1){
      line.price=draft.price??pricing.tier(line)
      line.reprice=g.week+4
    }
    g.premieres.splice(index,1)
    if (!g.premieres.length) delete g.premieres
    if (cost) {
      books(g).lines[productJob(id)].releaseFees += cost
      spend(g,cost)
    }
    const {host, level} = draft
    line.premiere = {id, level, host, tier:draft.tier, mode, auto, cost, start:g.week, samples:[],
      baseline:line.recentCustomers?.slice() || [], gap:0, choice:0}
    const message = products[id][0]+' · '+(level===1?pricing.tiers[line.price][0]+' · ':'')+modes[mode]+(cost?' · −'+cost+' 万':'')
    if (auto) dispatchNote(g,message)
    else log(g,'发布',message)
    return true
  }
  function automate(g) {
    if (!canPublish(g) || g.end || g.cash<0) return
    for (const draft of [...(g.premieres || [])]) {
      if (g.lines[draft.id].manual) continue
      if(draft.level===1&&draft.price==null&&[PRODUCT.TUTOR,PRODUCT.MEDICINE,PRODUCT.TRAINING_SCHOOL,PRODUCT.RESCUE].includes(draft.id)){
        if(tree.has(g,IDEA.ACCESS))draft.price=0
        if(tree.has(g,IDEA.TUITION))draft.price=4
      }
      const {gap} = preview(g,draft)
      const budget = g.cash-g.plan.cash
      const global = g.stage >= 2 && draft.host.stage!==1 && gap >= 0 && draft.host.fame >= 65 && target(g)!==1
      const mode = global && budget >= draft.fees[2] ? 2 :
        (tree.has(g,IDEA.FIRST)||gap >= (tree.has(g,IDEA.QUALITY)?0:-5)) && budget >= draft.fees[1] ? 1 : 0
      if (!present(g,draft.id,mode,true)) break
    }
  }
  // Paid reach competes for customers through the existing market model.
  function promotion(g,id,base,score) {
    const line=g.lines[id], run=line.premiere
    if (run) {
      const {mode,host,samples}=run
      const bonus=mode===2 ? .55+host.fame*.021 : mode===1 ? .22+score*.015+host.fame*.003 : 0
      const pulse=(bonus+(mode && host.signature ? .25 : 0))*[1,.68,.39,.16][samples.length]
      base=Math.min(3.5,base+pulse)
    }
    return line.prLossWeeks > 0 ? base*.75 : base
  }
  const mean = a => a.length ? a.reduce((n,x)=>n+x,0)/a.length : 0
  function finish(g,line,run) {
    const {host,id,mode,samples,baseline,level,cost}=run
    const gap=round(run.gap/4), customers=round(mean(samples)*4)
    const seed=audience.sectors[products[id][1]].seed
    const lift=baseline.length ? cap((mean(samples)-mean(baseline))/Math.max(seed,mean(baseline)),-1,1) : 0
    const demand=run.choice/4
    // Grade relative performance and real customers. Expensive shows raise expectations.
    const merit=gap*.95+lift*6+Math.min(9,customers/Math.max(seed*2,mean(baseline)))+demand*18-
      (host.fame-45)*.16-[0,2,6][mode]-Math.min(5,cost/55)
    let grade=merit>=26?5:merit>=14?4:merit>=6?3:merit>=-5?2:merit>=-15?1:0
    if (customers<1) grade=Math.min(grade,1)
    if (!mode) grade=cap(grade,2,3)
    if (mode===1) grade=Math.max(1,grade)
    const name=products[id][0], k=host.k
    const result={id,level,host,tier:run.tier,mode,cost,week:g.week,grade,gap,customers,samples,delta:0}
    if (baseline.length) result.before=round(mean(baseline)*4)
    if (k>=0 && g.team.includes(k) && personKey.matches(g,k,host)) {
      const all=g.credits ??= {}
      const record=all[k]=portfolio(g,k) || {personId:personKey.ref(host),works:{},shows:0,hits:0}
      record.shows++
      if (grade===5) record.hits++
      if (grade>=4) {
        result.signature=!record.works[id]
        record.works[id]=(record.works[id]||0)+1
      }
      const previous=g.candidates[k][1][4]
      reputation.review(g,k,id,[-12,-4,0,3,6,12][grade],grades[grade])
      result.delta=g.candidates[k][1][4]-previous
    }
    if (grade===0) {
      result.support=cap(g.support-4)-g.support
      g.support+=result.support
    }
    line.lastPremiere=result
    delete line.premiere
    if (line.nextPremiere) {
      (g.premieres ??= []).push(line.nextPremiere)
      delete line.nextPremiere
    }
    ;(g.period.launches ??= []).push(result)
    if (mode && !run.auto) (g.launchNews ??= []).push(result)
    log(g,'发布',name+' · '+grades[grade]+' · '+host.name+(result.delta?' 声望 '+(result.delta>0?'+':'')+result.delta:''))
  }
  function settle(g,outputs) {
    for (const [id,line] of g.lines.entries()) {
      if (line.prLossWeeks && !--line.prLossWeeks) delete line.prLossWeeks
      if (!line.lv || !milestones[id].length) continue
      const m=products[id][1], {board}=outputs[m], flow=g.markets[m].flow
      // Same attribution as the ledger. Products sharing a market split its acquisitions.
      const own=board[0], item=own.items.find(p=>p.id===id)
      const fraction=own.interest ? item.interest/own.interest : 0
      const acquired=Math.round((flow.fresh+flow.incoming)*fraction)
      const recent=line.recentCustomers ??= []
      recent.push(acquired)
      if (recent.length>4) recent.shift()
      const run=line.premiere
      if (!run) continue
      run.samples.push(acquired)
      run.gap+=standing(board,id).gap
      run.choice+=own.choice*fraction
      if (run.samples.length===4) finish(g,line,run)
    }
  }
  return {modes,grades,fame,departure,portfolio,queue,choosePrice,present,preview,automate,promotion,settle}
}
if (typeof module!=='undefined') module.exports=ProductLaunches
