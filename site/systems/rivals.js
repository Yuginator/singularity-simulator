function RivalCompanies({
  PRODUCT, products, paths, step, missing, limit, debut, log, rng, sum, round,
  cap, halted, researchScore, mod, intent, motives, openBooks, researchRate
}) {
  const rivals=[
   ['顶峰实验室','Apex','闭源旗舰',4,11,7],['云渊科技','澜','开源社区',1,8,5],['矩阵集团','M','企业渠道',0,10,6],
   ['映界','Prism','工业视觉',3,9,6],['月港研究所','Luna','医学研究',2,13,9],['车库联盟','Seed','公共服务',5,7,4]]
  const {stageFor,owner,internal,productBudget}=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
  const planner=typeof module!=='undefined'?require('./planner.js'):ResearchPlanner
  // Training bias and commercial destinations in priority order.
  const strategies=[
   [0,2,['X9','X11','X13']],     // frontier labs
   [3,0,['X10','C5','X11']],     // education
   [2,3,['X12','X1','X14']],     // enterprise
   [1,2,['X3','D4','X6','G3']],       // consumer robotics
   [1,0,['X13','X11','X10']],    // medicine
   [2,3,['X14','X1','X12']]      // manufacturing
  ]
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
   const goals=strategies[i][2].filter(k=>!done(k))
   if(!goals.length){delete r.direction;return}
   let best=-Infinity
   for(const key of goals){
    const {id,tier}=owner[key],[,market,skill]=products[id],m=g.markets[market]
    const share=m.others[i],trained=r.skills[skill],progress=level(r,id)
    const rivalsHere=g.foes.filter(f=>f!==r&&level(f,id)>progress).length
    const defend=share>10&&m.flow?.changes[i+1]<0?12:0
    const score=(key===strategies[i][2][0]?19:0)+trained*.25+progress*4+defend+
     Math.min(15,share*.4)-rivalsHere*5-(squeeze?tier*6:0)+rng(r)*33
    if(score>best){best=score;r.direction=key}
   }
   r.review=g.week+26
  }
  function roadmap(r,i){
   const goals=r.direction?[r.direction,'C1']:strategies[i][2].concat('C1')
   return planner.plan(goals,id=>level(r,id),r.skills)
  }
  function trainRival(r,i){
   const [main,secondary]=strategies[i]
   // Forks favor reasoning, perception or execution according to the inherited motive.
   const focus=r.inherited??main
   r.skills??=[0,0,0,0]
   // Keep the four-ability mean equal to the existing model score, even at the cap.
   const gaps=r.portfolio?roadmap(r,i).front.find(p=>p.gaps.length)?.gaps:[]
   const weights=r.skills.map((_,k)=>(k===focus?1.5:k===secondary?1.15:.8)*(gaps?.includes(k)?1.5:1)*(.7+rng(r)*.6))
   let points=Math.round(r.power*40)-Math.round(sum(r.skills)*10)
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
    r.reg??=14
    openBooks(r,i)
    if(r.skills)return
    r.seed=(g.seed+Math.imul(i+1,2654435761))>>>0
    trainRival(r,i)
   })
  }
  function rivalLine(id){
   return {id,lv:1,progress:0}
  }
  function initPortfolios(g){
   g.foes.forEach((r,i)=>{
    if(r.portfolio)return
    r.portfolio=i===1||i===2?[rivalLine(PRODUCT.CHAT)]:[]
    g.lines.forEach((t,id)=>{
     if(t.debut?.rival===i)r.portfolio.push(rivalLine(id))
    })
   })
  }
  function rivalProducts(g){
   g.foes.forEach((r,i)=>{
    const {closed,pace}=r.business
    if(closed)return
    // Settle the work paid for this week even if next week's budget was cut.
    if(r.build&&internal(r.build.id)){
     r.build.left-=r.business.last?.chipWork||0
     if(r.build.left<=1e-8){
      const {id}=r.build,p=step(id,0)
      ;(r.hardware??={})[p.key]=g.week
      delete r.build
      recordMove(g,i,'hardware',id)
      log(g,'竞争',rivals[i][0]+(p.key==='H4'?'建成':'完成')+p.name+'。')
     }
     return
    }
    if(!pace)return
    chooseDirection(g,r,i)
    const owns=id=>level(r,id)
    const blocked=(id,k)=>missing(owns,id,k).length>0
    const {front}=roadmap(r,i)
    const upgrades=r.portfolio.filter(({id,lv})=>lv<limit(id)&&!blocked(id,lv)&&
     r.skills[products[id][2]]>=step(id,lv).skill&&Math.min(...r.skills)>=30*stageFor(id,lv))
    // Reassign a fraction of parallel teams to the bottleneck. Total work stays constant.
    const focus=front.find(p=>p.node.k&&!p.gaps.length)?.node.id
    const shift=focus===undefined?0:Math.min(.42,1/Math.max(1,upgrades.length-1))
    for(const line of upgrades){
      const {id,lv}=line
      const weight=id===focus?1+shift*(upgrades.length-1):1-shift
      line.progress+=pace*.4*(1+r.skills[3]/180)*weight
      if(line.progress>=10+step(id,lv).tier*6){
       line.lv++;line.progress=0
       recordMove(g,i,'upgrade',id,line.lv)
       log(g,'竞争',rivals[i][0]+'推出了「'+step(id,line.lv-1).name+'」。')
      }
    }
    if(!r.build){
     // If the main route is waiting on the model, prepare one secondary branch.
     let next=front.find(p=>!p.node.k&&!p.gaps.length)
     if(!next&&r.direction&&front.some(p=>p.gaps.length)&&pace>=1){
      next=planner.plan(strategies[i][2],owns,r.skills).front.find(p=>!p.node.k&&!p.gaps.length)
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
    if((r.build.left-=pace)<=0){
     const {id}=r.build
     if(g.lines[id].debut||g.lines[id].lv)log(g,'竞争',rivals[i][0]+'推出了「'+step(id,0).name+'」。')
     else debut(g,id,i)
     recordMove(g,i,'launch',id)
     r.portfolio.push(rivalLine(id))
     delete r.build
    }
   })
  }
  // A released fork keeps its original bias until that firm trains a new model.
  const echoes=g=>g.foes.filter(r=>r.inherited===intent(g)).length
  function rivalModels(g){
   g.foes.forEach((r,i)=>{
    const [name,model,,,period,strength]=rivals[i]
    if(r.business.closed)return
    if(halted(g)||!r.business.pace){r.next++;return}
    r.next=round(r.next+1-r.business.pace*researchRate(g,r)*(r.hardware?.H3?1.12:1))
    if(g.week<r.next)return
    const community=i===1||i===5
    const derived=community||r.power<researchScore(g)
    if(derived&&mod(g,'inherit')){
     r.inherited=intent(g)
     log(g,'理念',name+' 的新模型继承了「'+motives[r.inherited]+'」偏好。')
    }else delete r.inherited
    const step=Math.max(0,strength+Math.floor(rng(g)*4)+(i===5&&r.power<researchScore(g)?4:0)+(community?mod(g,'community'):0))
    if(r.power<100)r.power=round(Math.min(100,r.power+step*cap((105-r.power)/115,.12,r.gen<=2?.45:.68)))
    trainRival(r,i)
    r.next+=period;r.gen++
    recordMove(g,i,'model',r.gen)
    log(g,'竞争',name+' 发布 '+model+' '+r.gen+'.0')
   })
  }

  return {
    recordMove, rivals, trainRival, initRivals, initPortfolios, rivalProducts, rivalModels, echoes
  }
}
if (typeof module !== 'undefined') module.exports = RivalCompanies
