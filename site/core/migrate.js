function SaveMigration({leadership,
  log, openingDate, planDefaults, rights, initTalent, discover, initRivals,
  initPortfolios, maxLevel, initShares, migrateCapital, enterprise, all, title,
  job, prepareRenewal, releaseStalled, PRODUCT, MARKET, audience, productJob, products, skills, markets, rivalCount
}) {
 const personKey=typeof module!=='undefined'?require('../core/people.js'):People
  const schema=typeof module!=='undefined'?require('./schema.js'):SaveSchema
  // Refuse truncated saves before migrating or allowing an autosave.
  function compatible(g) {
    const rows = (list, count) => Array.isArray(list) && list.length === count &&
      Array.from(list).every(row => row && typeof row === 'object' && !Array.isArray(row))
    return Number.isInteger(g.week) && g.week > 0 && Number.isFinite(g.cash) &&
      [g.queue, g.team, g.log, g.rights].every(Array.isArray) && schema.accepts(g) && g.rights.length<=rights.length &&
      Array.isArray(g.skills) && g.skills.length === skills.length && g.skills.every(Number.isFinite) &&
      g.lines.length<=products.length && rows(g.lines,g.lines.length) && rows(g.labs, skills.length) &&
      g.markets.length<=markets.length && rows(g.markets,g.markets.length) && rows(g.foes, rivalCount)
  }

  // Old saves tracked sector accounts, not individual subscriptions. Allocate
  // a firm's old customers once, in proportion to its live lines in each group.
  function splitMarkets(g){
   const {INFORMATION,ENTERTAINMENT,INDUSTRY,GOVERNMENT}=MARKET
   const firms=[g.lines.flatMap((t,id)=>t.lv?[id]:[]),...g.foes.map(r=>r.portfolio.map(t=>t.id))]
   g.markets.push({use:markets[ENTERTAINMENT][4],share:0,delta:0,others:[...g.foes.map(()=>0),100]})
   const counts=i=>firms.map((_,k)=>audience.count(g.markets[i],i,k))
   function write(i,users){
    const m=g.markets[i],sum=users.reduce((a,b)=>a+b,0)
    m.use=Math.max(m.use,Math.min(100,Math.ceil(sum*1000/audience.sectors[i].size)/10))
    const total=audience.total(i,m.use)
    const shares=audience.split(1000,[...users,total?Math.max(0,total-sum):1]).map(n=>n/10)
    m.share=shares[0];m.others=shares.slice(1);m.delta=0
    delete m.accounts;delete m.flow;delete m.shareHistory
   }
   function move(from,to,group,keep){
    const source=counts(from),dest=counts(to)
    firms.forEach((ids,k)=>{
     const n=ids.filter(group).length,other=ids.filter(keep).length
     if(!n)return
     const moved=Math.round(source[k]*n/(n+other))
     source[k]-=moved;dest[k]+=moved
    })
    write(from,source);write(to,dest)
   }
   move(INFORMATION,ENTERTAINMENT,id=>[PRODUCT.VIDEO,PRODUCT.CINEMA,PRODUCT.VR].includes(id),
    id=>[PRODUCT.CHAT,PRODUCT.COMPANION,PRODUCT.PARTNER].includes(id))
   move(GOVERNMENT,INDUSTRY,id=>id===PRODUCT.GOVERNMENT,id=>id===PRODUCT.DEFENSE)
   if(g.firstMarkets)g.firstMarkets.push(g.markets[ENTERTAINMENT].share>50)
   for(const {profile} of g.foes){
    if(profile.brand[2]==='企业服务')profile.brand[3]=INDUSTRY
    if(profile.brand[2]==='数字娱乐')profile.brand[3]=ENTERTAINMENT
   }
  }

  function restore(g){
   if(!g||![1,2].includes(g.version)||!compatible(g))return null
   while(g.rights.length<rights.length)g.rights.push(false)
   // V6 ended at SPACE. Preserve the old job indices and any paid VR work.
   if(g.lines.length<products.length){
    const previous=g.lines.length
    while(g.lines.length<products.length){
     g.lines.push(job())
     g.books?.lines.push({income:0,cost:0,opening:0,releaseFees:0})
    }
    if(previous===PRODUCT.VIDEO&&(g.lines[PRODUCT.VR].lv>=4||g.lines[PRODUCT.VR].lv===3&&g.lines[PRODUCT.VR].run)){
     g.lines[PRODUCT.VIDEO].lv=4
     g.lines[PRODUCT.CINEMA].lv=1
    }
    if(g.period)for(const t of g.lines.slice(previous))g.period.lines.push({level:t.lv,base:[0,0],leaders:[]})
   }
   delete g.contest;delete g.lastContest
   delete g.data // Legacy training stock was reusable and no longer gates projects.
   // IDs from the former 65-node charter do not map to these choices.
   if(g.ethos?.version===2){
    const active=g.ethos.active.filter(id=>id<6)
    g.ethos={version:3,active}
   }
   if(g.ethos&&g.ethos.version!==3){
    delete g.ethos
    g.amend=0
    log(g,'理念','请重新选择公司方针。')
   }
   if(g.ethos)delete g.ethos.spent
   if(g.queue.some(q=>q.kind==='charter'))g.queue=g.queue.filter(q=>q.kind!=='charter')
   // Opening the funding screen creates a save before the company is founded.
   if(g.week===1&&g.queue[0]?.kind==='founding')Object.assign(g,openingDate)
   else if(g.startYear==null){g.startYear=2027;g.startQuarter=1}
   else g.startQuarter??=1
   if(g.version===1){
    g.version=2
    g.morale=Object.fromEntries(g.team.map(k=>[k,{value:75,history:[]}]))
    g.firstMarkets=g.markets.map(m=>m.share>50)
    g.jobCrisis=g.unemployment>=10
    g.queue=g.queue.filter(q=>q.kind!=='conflict')
    delete g.warned;delete g.tension
   }
   g.plan??=planDefaults()
   for(const k of g.team)delete g.ban[k]
   initRivals(g)
   if(!g.pool)initTalent(g)
   // Strip generated placeholder employers without inventing ties to a rival.
   for(const person of g.candidates){
    if(person?.length!==6)continue
    person[2]=person[2].replace(/^(云帆|天河|栖山|观澜|灯塔|松原|明镜|银河|飞鸟|远星)(模型架构师|推理引擎工程师|企业产品经理|训练平台负责人|算法审计员)$/,'$2').replace(/^算法审计员$/,'AI 合规顾问')
   }
   g.candidates.forEach(personKey.upgrade)
   g.boardOnly??=[]
   // Import the old rollout once. Keep known directions, staffing and unfinished investments.
   if(!g.lines[PRODUCT.CHAT].discovery){
    const legacyWeeks=[1,4,8,16,20,24,12,28]
    g.lines.forEach((t,id)=>{
     if(g.week>=legacyWeeks[id]||t.early||t.lv||t.lead!==-1||t.run||t.wait||t.p||t.manual||t.noLead||g.books?.lines[productJob(id)]?.opening)
      t.discovery={source:'legacy',week:0}
     delete t.early
    })
    discover(g,true)
   }
   initPortfolios(g)
   // Retired subsidy plans move to the low-price plan without a reprice penalty.
   for(const line of [...g.lines,...g.foes.flatMap(r=>r.portfolio)])if(line.price===1)line.price=2
   if(g.priceNews?.price===1)g.priceNews.price=2
   if(!g.productStages){
    // A completed legacy line keeps its powers. Paid, unfinished stages keep their progress and crew.
    for(const t of [...g.lines,...g.foes.flatMap(r=>r.portfolio)])if(t.lv===5)t.lv=maxLevel
    g.productStages=maxLevel
    delete g.offeredHandover
   }
   initShares(g)
   if(g.markets.length===MARKET.ENTERTAINMENT)splitMarkets(g)
   while(g.markets.length<markets.length){
    const i=g.markets.length
    g.markets.push({use:markets[i][4],share:0,delta:0,others:[...g.foes.map(()=>0),100]})
    g.firstMarkets?.push(false)
   }
   // Occupations no longer bypass regulation. Preserve earned market shares.
   for(const m of g.markets){delete m.garrison;delete m.relief}
   if(g.ethos?.issues?.legion?.reason?.includes('市长请求救援'))delete g.ethos.issues.legion
   g.schema=schema.current
   migrateCapital(g)
   enterprise.init(g)
   // Older saves can have two human posts. Favor work in progress, then tab order.
   const jobs=all(g),assigned=new Map()
   for(const i of jobs.keys()){
    const k=jobs[i].lead
    if(k<0||k==null)continue
    if(!assigned.has(k)){assigned.set(k,i);continue}
    const first=assigned.get(k)
    const [keep,drop]=jobs[i].run&&!jobs[first].run?[i,first]:[first,i]
    assigned.set(k,keep)
    jobs[drop].lead=-1
    delete jobs[drop].autoLead
    log(g,'任命',g.candidates[k][0]+' 继续负责'+title(keep)+'。'+title(drop)+'负责人空缺。')
   }
   const ai=jobs.filter(t=>t.lead===-2).sort((a,b)=>Number(b.run)-Number(a.run))
   for(const t of ai.slice(leadership(g).limit))t.lead=-1
   // Older saves held a team even between stages.
   for(const t of all(g))if(t.wait)t.humans=null
   g.lines.forEach(prepareRenewal)
   releaseStalled(g)
   return g
  }

  return restore
}
if (typeof module !== 'undefined') module.exports = SaveMigration
