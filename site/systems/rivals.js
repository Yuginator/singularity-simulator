function RivalCompanies({
  PRODUCT, products, paths, step, missing, limit, debut, log, rng, sum, round,
  cap, halted, researchScore, mod, intent, motives, openBooks, researchRate
}) {
  const rivals=[
   ['顶峰实验室','Apex','闭源旗舰',4,11,7],['云渊科技','澜','开源社区',1,8,5],['矩阵集团','M','企业渠道',0,10,6],
   ['映界','Prism','工业视觉',3,9,6],['月港研究所','Luna','医学研究',2,13,9],['车库联盟','Seed','公共服务',5,7,4]]
  const {stageFor}=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
  const planner=typeof module!=='undefined'?require('./planner.js'):ResearchPlanner
  // Training bias and commercial destinations in priority order.
  const strategies=[
   [0,2,['F4','X9','X13','C1']],      // space
   [3,0,['C4','X10','C5','X11']],     // education
   [2,3,['A4','X12','X1','X14','C1']],      // enterprise
   [1,2,['B3','X3','D4','C1']],       // consumer robotics
   [1,0,['E3','X13','X11','C1']],     // medicine
   [2,3,['X14','X12','C1']]      // manufacturing
  ]
  function roadmap(r,i){
   return planner.plan(strategies[i][2],id=>r.portfolio.find(t=>t.id===id)?.lv||0,r.skills)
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
    const owns=id=>r.portfolio.find(t=>t.id===id)?.lv||0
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
       log(g,'竞争',rivals[i][0]+'升级了'+products[id][0]+'，达到第 '+line.lv+' 阶段。')
      }
    }
    if(!pace)return
    if(!r.build){
     const next=front.find(p=>!p.node.k&&!p.gaps.length)
     if(!next)return
     const id=next.node.id
     const effort=paths[id].length===2?15:8
     r.build={id,left:effort+Math.floor(rng(r)*9)}
    }
    if((r.build.left-=pace)<=0){
     const {id}=r.build
     if(g.lines[id].debut||g.lines[id].lv)log(g,'竞争',rivals[i][0]+'推出了'+products[id][0]+'。')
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
    r.next=round(r.next+1-r.business.pace*researchRate(g,r))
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
