function RivalCompanies({
  PRODUCT, products, paths, increments, maxLevel, ready, debut, log, rng, sum, round,
  cap, halted, researchScore, mod, intent, motives, openBooks
}) {
  const rivals=[
   ['顶峰实验室','Apex','闭源旗舰',4,11,7],['云渊科技','澜','开源社区',1,8,5],['矩阵集团','M','企业渠道',0,10,6],
   ['映界','Prism','工业视觉',3,9,6],['月港研究所','Luna','医学研究',2,13,9],['车库联盟','Seed','公共服务',5,7,4]]
  // Focus, secondary specialty and preferred product directions. No product is tied to a date.
  const strategies=[
   [0,2,[PRODUCT.SCIENCE, PRODUCT.CODE, PRODUCT.MEDICINE]], [3,0,[PRODUCT.TUTOR, PRODUCT.SCIENCE, PRODUCT.COMPANION]], [2,3,[PRODUCT.CODE, PRODUCT.GOVERNMENT, PRODUCT.COMPANION]],
   [1,2,[PRODUCT.ROBOTICS, PRODUCT.COMPANION, PRODUCT.MEDICINE]], [1,0,[PRODUCT.MEDICINE, PRODUCT.SCIENCE, PRODUCT.ROBOTICS]], [2,3,[PRODUCT.GOVERNMENT, PRODUCT.ROBOTICS, PRODUCT.TUTOR]]
  ]
  function trainRival(r,i){
   const [main,secondary]=strategies[i]
   // Forks favor reasoning, perception or execution according to the inherited motive.
   const focus=r.inherited??main
   r.skills??=[0,0,0,0]
   // Keep the four-ability mean equal to the existing model score, even at the cap.
   const weights=r.skills.map((_,k)=>(k===focus?1.5:k===secondary?1.15:.8)*(.7+rng(r)*.6))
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
    openBooks(r,i)
    if(r.skills)return
    r.seed=(g.seed+Math.imul(i+1,2654435761))>>>0
    trainRival(r,i)
   })
  }
  // A firm can follow another launch, keep improving its own version and run a campaign.
  function rivalLine(id,age=0){
   return {id,lv:1,progress:0,cooldown:age,ad:null}
  }
  function initPortfolios(g){
   g.foes.forEach((r,i)=>{
    if(r.portfolio)return
    r.portfolio=i===1||i===2?[rivalLine(PRODUCT.CHAT,10+i*4)]:[]
    g.lines.forEach((t,id)=>{
     if(t.debut?.rival===i)r.portfolio.push(rivalLine(id))
    })
   })
  }
  function rivalProducts(g){
   g.foes.forEach((r,i)=>{
    const {closed,pace}=r.business
    if(closed)return
    for(const line of r.portfolio){
     const {id,lv}=line,[,m,key,min]=products[id]
     const share=g.markets[m].others[i]
     if(lv<maxLevel&&r.skills[key]>=min+increments[lv]){
      line.progress+=pace*.4*(1+r.skills[3]/180)
      if(line.progress>=12+lv*6){
       line.lv++;line.progress=0
       recordMove(g,i,'upgrade',id,line.lv)
       log(g,'竞争',rivals[i][0]+'升级了'+products[id][0]+'，达到第 '+line.lv+' 阶段。')
      }
     }
     if(line.ad&&!--line.ad.left)line.ad=null
     if(--line.cooldown<=0&&pace>=1&&(line.price??3)>=3){
      const type=share>55?2:g.markets[m].use<24&&i%2===1?1:0
      line.ad={id:type,left:8}
      recordMove(g,i,'campaign',id,type)
      line.cooldown=18+Math.floor(share/9)+i
     }
    }
    if(!pace)return
    if(!r.build){
     const id=strategies[i][2].find(id=>!r.portfolio.some(line=>line.id===id)&&ready(r.skills,id))
     if(id===undefined)return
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
    r.next=round(r.next+1-r.business.pace)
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
