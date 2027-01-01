function RivalCompanies({
  PRODUCT, products, paths, step, missing, limit, debut, log, rng, sum, round,
  cap, researchScore, mod, intent, motives, openBooks, researchRate
}) {
 const {IDEA}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
  const rules=typeof module!=='undefined'?require('./model.js'):ModelRules
  const training=typeof module!=='undefined'?require('./research.js'):RivalResearch
  const intelligence=typeof module!=='undefined'?require('./intelligence.js'):Intelligence
  const industry=typeof module!=='undefined'?require('./industry.js'):RivalWorld
  const {stageFor,owner,internal,productBudget}=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
  const planner=typeof module!=='undefined'?require('./planner.js'):ResearchPlanner
  const {level,rivalGoal}=typeof module!=='undefined'?require('./hardware.js'):Hardware
  // Keep a strategic commitment until delivery. A cash squeeze can force a review.
  // Score destinations, not individual prerequisites. Tie-breaking uses the firm's own seed.
  function chooseDirection(g,r,i){
   const hardware=rivalGoal(r,i)
   if(hardware){r.direction=hardware;return}
   if(r.direction&&internal(owner[r.direction].id))delete r.direction
   const done=key=>level(r,owner[key].id)>owner[key].k
   const squeeze=r.business.pace<1
   if(r.direction&&!done(r.direction)&&(!squeeze||r.review>g.week))return
   const goals=r.profile.goals.filter(k=>!done(k))
   // Industrial firms pursue the complementary half of the supply chain.
   if(r.stage>=2&&done('X12')!==done('X1')){
    const complement=done('X1')?'X12':'X1'
    if(!goals.includes(complement))goals.unshift(complement)
   }
   if(!goals.length){delete r.direction;return}
   let best=-Infinity
   for(const key of goals){
    const {id,tier}=owner[key],[,market,skill]=products[id],m=g.markets[market]
    const share=m.others[i],trained=r.skills[skill],progress=level(r,id)
    const rivalsHere=g.foes.filter(f=>f!==r&&level(f,id)>progress).length
    const defend=share>10&&m.flow?.changes[i+1]<0?12:0
    const preference=r.ethos.active.includes(IDEA.RESEARCH)?tier*4:r.ethos.active.includes(IDEA.PRODUCT)?12-tier*3:0
    const score=preference+(key===r.profile.goals[0]?22:0)+trained*.25+progress*4+defend+
     Math.min(15,share*.4)-rivalsHere*5-(squeeze?tier*6:0)+rng(r)*33
    if(score>best){best=score;r.direction=key}
   }
   r.review=g.week+26
  }
  function roadmap(r,i){
   const goals=r.direction?[r.direction,'C1']:r.profile.goals.concat('C1')
   return planner.plan(goals,id=>level(r,id),r.skills)
  }
  function trainRival(r,i,budget){
   const [main,secondary]=r.profile.training
   // Forks favor reasoning, perception or execution according to the inherited motive.
   const focus=r.inherited??main
   r.skills??=[0,0,0,0]
   // Allocate the training budget separately from the public three-skill score.
   const gaps=r.portfolio?roadmap(r,i).front.find(p=>p.gaps.length)?.gaps:[]
   const weights=r.skills.map((_,k)=>(k===focus?1.5:k===secondary?1.15:.8)*(gaps?.includes(k)?1.5:1)*(.7+rng(r)*.6))
   let points=budget??(Math.round(r.power*40)-Math.round(sum(r.skills)*10))
   for(let k=0;points>0&&k<4;k++){
    const open=r.skills.map((v,j)=>v<100?weights[j]:0)
    const total=sum(open),budget=points
    if(!total)break
    for(let j=0;j<4;j++)if(open[j]){
     const add=Math.min(points,Math.round((100-r.skills[j])*10),Math.ceil(budget*open[j]/total))
     r.skills[j]=round(r.skills[j]+add/10)
     points-=add
    }
   }
   r.power=rules.score(r.skills)
  }
  // Keep public moves per company, independent of the player's 80-line log.
  // Save IDs and outcomes, so UI wording and money formatting can change.
  function recordMove(g,i,kind,...args){
   const history=g.foes[i].moves??=[]
   history.unshift([g.week,kind,...args])
   if(history.length>6)history.length=6
  }
  function initRivals(g){
   g.foes.forEach((r,i)=>{
    if(!r.profile){
     const {profile,ethos}=industry.reference(i)
     Object.assign(r,{profile,ethos})
    }
    r.reg??=14
    openBooks(r,i)
    if(r.skills)return
    r.seed=(g.seed+Math.imul(i+1,2654435761))>>>0
    trainRival(r,i)
    r.next=g.week+training.batch(r,1).weeks-1
   })
   intelligence.init(g)
  }
  function rivalLine(id){
   return {id,lv:1,progress:0}
  }
  function initPortfolios(g){
   g.foes.forEach((r,i)=>{
    if(r.portfolio)return
    r.portfolio=r.profile.seller?[rivalLine(PRODUCT.CHAT)]:[]
    g.lines.forEach((t,id)=>{
     if(t.debut?.rival===i)r.portfolio.push(rivalLine(id))
    })
   })
  }
  function launch(g,r,i,id){
   if(g.lines[id].debut||g.lines[id].lv)log(g,'竞争',r.profile.brand[0]+'推出了「'+step(id,0).name+'」。')
   else debut(g,id,i)
   recordMove(g,i,'launch',id)
   r.portfolio.push(rivalLine(id))
  }
  function rivalProducts(g){
   g.foes.forEach((r,i)=>{
    const {closed,pace}=r.business
    if(closed)return
    industry.develop(g,r,i,rng,recordMove)
    const ideas=r.ethos.active
    const delivery=pace*(ideas.includes(IDEA.PRODUCT)?1.22:ideas.includes(IDEA.RESEARCH)?.9:1)*(ideas.includes(IDEA.FIRST)?1.15:ideas.includes(IDEA.QUALITY)?.9:1)
    const owns=id=>level(r,id)
    // An independent commercial team can keep working during chip development.
    if(r.expansion&&r.business.last?.ai?.team&&(r.expansion.left-=delivery)<=0){
     launch(g,r,i,r.expansion.id)
     if(r.expansion.outside)r.diversified=true
     delete r.expansion
    }
    const extra=intelligence.expansion(g,r,owns)
    if(extra)r.expansion={...extra,left:paths[extra.id].length===2?19:12}
    // Settle the work paid for this week even if next week's budget was cut.
    if(r.build&&internal(r.build.id)){
     r.build.left-=r.business.last?.chipWork||0
     if(r.build.left<=1e-8){
      const {id}=r.build,p=step(id,0)
      ;(r.hardware??={})[p.key]=g.week
      delete r.build
      recordMove(g,i,'hardware',id)
      log(g,'竞争',r.profile.brand[0]+(p.key==='H4'?'建成':'完成')+p.name+'。')
     }
     return
    }
    if(!pace)return
    chooseDirection(g,r,i)
    const blocked=(id,k)=>missing(owns,id,k).length>0
    const {front}=roadmap(r,i)
    const upgrades=r.portfolio.filter(({id,lv})=>lv<limit(id)&&!blocked(id,lv)&&
     r.skills[products[id][2]]>=step(id,lv).skill&&r.stage>=stageFor(id,lv))
    // Reassign a fraction of parallel teams to the bottleneck. Total work stays constant.
    const focus=front.find(p=>p.node.k&&!p.gaps.length)?.node.id
    const shift=focus===undefined?0:Math.min(.42,1/Math.max(1,upgrades.length-1))
    for(const line of upgrades){
      const {id,lv}=line
      const weight=id===focus?1+shift*(upgrades.length-1):1-shift
      line.progress+=delivery*.4*(1+r.skills[2]/180)*weight
      if(line.progress>=10+step(id,lv).tier*6){
       line.lv++;line.progress=0
       recordMove(g,i,'upgrade',id,line.lv)
       log(g,'竞争',r.profile.brand[0]+'推出了「'+step(id,line.lv-1).name+'」。')
      }
    }
    if(!r.build){
     // If the main route is waiting on the model, prepare one secondary branch.
     let next=front.find(p=>!p.node.k&&!p.gaps.length&&p.node.id!==r.expansion?.id)
     if(!next&&r.direction&&front.some(p=>p.gaps.length)&&pace>=1){
      next=planner.plan(r.profile.goals,owns,r.skills).front.find(p=>!p.node.k&&!p.gaps.length&&p.node.id!==r.expansion?.id)
     }
     if(!next)return
     const id=next.node.id
     if(internal(id)){
      // This takes the same build slot as a new product. The first
      // installment is billed next week, before any progress is posted.
      r.build={id,left:productBudget(id,0).weeks}
      return
     }
     const effort=paths[id].length===2?15:8
     r.build={id,left:effort+Math.floor(rng(r)*9)}
    }
    if((r.build.left-=delivery)<=0){
     launch(g,r,i,r.build.id)
     delete r.build
    }
   })
  }
  function rivalRate(g,r){
   if(r.business.closed||!r.business.pace||rules.hold(r))return 0
   const plan=r.training||training.batch(r,1)
   return round(plan.pace*(1+rules.boost(r.skills)/100)*r.business.pace*researchRate(g,r))
  }
  // A released fork keeps its original bias until that firm trains a new model.
  const echoes=g=>g.foes.filter(r=>r.inherited===intent(g)).length
  const rivalOutlook=(g,r)=>training.outlook(g,r,rivalRate(g,r))
  function rivalModels(g){
   g.foes.forEach((r,i)=>{
    const [name,model]=r.profile.brand
    if(r.business.closed)return
    const before=sum(r.skills)
    const team=r.business.last?.safety
    const a=r.alignment??84
    r.alignment=rules.safety(r.skills,a,team?.h||0,team?.c||0,team?.quality||1,!!r.business.last?.ai?.self).next
    intelligence.improve(r)
    rules.exposure(r,sum(r.skills)-before,a,()=>rng(r))
    const {rate:speed,plan}=r.business.last.training
    if(!speed){r.next++;return}
    r.training=plan
    r.next=round(r.next+1-speed)
    if(g.week<r.next)return
    const community=r.ethos.active.includes(IDEA.OPEN)
    const inherited=(community||r.power<researchScore(g))&&mod(g,'inherit')?intent(g):undefined
    // Published weights help labs close a gap, never leapfrog the source.
    const growth=cap((101-r.power)/115,.01,r.gen<=2?.40:.56)
    const gap=Math.max(0,researchScore(g)-r.power)
    const diffusion=community?Math.min(gap*.18,mod(g,'community')*growth):0
    delete r.training
    // A release is a portfolio of experiments. Funded teams use the same
    // success curve, failure recovery and outcome distribution as player labs.
    const prev=sum(r.skills)
    const focus=inherited??r.profile.training[0]
    const skill=55+5*r.size.tier+(r.ethos.active.includes(IDEA.RESEARCH)?10:0)
    const odds=rules.chance(r.skills,focus,skill/6+mod(r,'odds'),r.pity||0)
    if(rng(r)*100>=odds){
     r.pity=(r.pity||0)+16
     r.next=g.week+training.batch(r,1).weeks
     r.failures=(r.failures||0)+1
     return
    }
    if(inherited!==undefined){
     r.inherited=inherited
     log(g,'理念',name+' 的新模型继承了「'+motives[r.inherited]+'」偏好。')
    }else delete r.inherited
    r.pity=0
    const gain=rules.result(()=>rng(r),skill)
    trainRival(r,i,Math.round((gain*plan.teams+diffusion)*10))
    rules.exposure(r,sum(r.skills)-prev,a,()=>rng(r))
    r.released=g.week;r.next=g.week+training.batch(r,1).weeks;r.gen++
    recordMove(g,i,'model',r.gen)
    log(g,'竞争',name+' 发布 '+model+' '+r.gen+'.0')
   })
  }

  return {
    recordMove, rivalRate, rivalOutlook, trainRival, initRivals, initPortfolios, rivalProducts, rivalModels, echoes
  }
}
if (typeof module !== 'undefined') module.exports = RivalCompanies
