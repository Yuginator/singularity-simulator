function Partners({
  cap, sum, round, researchScore, all, allocation, founders, investor, log, spend,
  project, releaseStalled, rng, intent, motives, values, labCount, departure, requirements, employers, onExit, canDismiss
}) {
 const personKey=typeof module!=='undefined'?require('../core/people.js'):People
  const legacyCandidates=[
   ['沈知微',[99,95,46,94,76],'极光研究院前院长','用全院一年的算力，训练出首个跨学科推理模型。'],
   ['陆野',[81,99,94,88,65],'智能编程平台创始人','创办的编程平台曾有百万付费用户。第一版由他独立开发。'],
   ['林朝',[95,76,42,92,96],'机器行为实验室创办人','带领哲学家和工程师，把人类偏好引入模型训练。'],
   ['许衡',[83,52,78,93,99],'国际模型评估公约起草人','说服六家竞争对手公开各自的模型事故记录。'],
   ['乔安',[75,62,88,84,99],'全球算力观察站创办人','靠卫星图和用电记录，估算出全球模型训练规模。'],
   ['周谨',[68,86,98,97,63],'北辰计算联合体发起人','芯片断供期间，促成十余所大学共享一座超算中心。'],
   ['陈弈',[99,98,51,67,72],'深层网络可解释性先驱','首次定位到模型说谎时活跃的神经回路。'],
   ['江麦',[84,92,72,99,87],'开放模型联盟联合创始人','召集五千名志愿者，用闲置显卡拿下开源模型榜首。'],
   ['向宁',[61,86,99,81,94],'企业 AI 服务商创始人','说服三家跨国银行按模型解决的工单数付费。'],
   ['温澜',[89,79,98,82,79],'推理成本曲线提出者','创办首家按毫秒结算的算力交易所。'],
   ['方珂',[76,69,89,99,95],'百亿级科研基金创始理事','为基础研究筹得百亿资金，首批项目获十年资助。'],
   ['季白',[91,66,54,91,98],'独立模型安全委员会创始主席','叫停自己主持的模型发布，推动首份独立安全评估标准出台。']
  ]
  // Static traits drive both the simulation and the help text on the roster.
  const traits={
   '科研天才':{icon:'⚗',desc:'最享受突破技术瓶颈的那一刻。',lab:.30,benefit:'实验速度 +30%，更容易取得大幅突破',react:{stage:6}},
   '工程高手':{icon:'⚙',desc:'喜欢把实验室里的原型做成产品。',dev:.35,benefit:'产品研发速度 +35%',react:{finish:6}},
   '商业奇才':{icon:'◆',desc:'擅长把潜在客户变成长约客户。',sales:.5,benefit:'获客能力 +50%',react:{market:6}},
   '技术加速主义者':{icon:'↗',desc:'相信 AI 应该尽快学会改进自己。',lab:.15,benefit:'实验速度 +15%',react:{grant0:10,revoke0:-10}},
   'AI 安全主义者':{icon:'⛨',desc:'坚持由人类掌握公司的预算。',align:8,benefit:'带领安全团队时效能 +40%',react:{grant4:-12,revoke4:12,breach:-8}},
   '人道主义者':{icon:'♥',desc:'在意被自动化取代的工人。',jobs:.1,benefit:'带队研发时，失业率每周 −0.1 点',react:{unemployment:-15,aid:6,ignore:-8}},
   '开源支持者':{icon:'⇄',desc:'喜欢和开源社区一起解决难题。',lab:.1,dev:.1,benefit:'负责的项目研发速度 +10%',react:{share:8,decline:-4}},
   '完美主义者':{icon:'◎',desc:'很难接受自己负责的实验失败。',odds:14,benefit:'实验成功率 +14 点',react:{fail:-8,success:4,crunch:-4}},
   '精打细算':{icon:'▥',desc:'善于在紧张的预算下调度算力。',card:1,saving:.25,benefit:'项目少用 1 张卡。研发时，全公司算力费 −25%，同类不叠加',react:{fund:-5}},
   '公共事务专家':{icon:'⚖',desc:'擅长向公众解释技术风险。',reg:.6,benefit:'带队研发时，监管强度每周 −0.6',react:{breach:-8}},
   '野心勃勃':{icon:'★',desc:'想亲自带队做出行业第一的产品。',react:{market:10,replaced:-10,retire:-5,bench:-9}},
   '忠诚':{icon:'♜',desc:'公司陷入困境时也愿意留下来。',loyal:true,benefit:'季度离职概率减半'}
  }
  const moments={
   referral:'向客户推荐产品',achieved:'达成个人目标',kept:'兑现入职承诺',delayed:'入职承诺延期',broken:'未兑现入职承诺',
   office:'办公室搬迁决定',poach:'收到竞争对手的聘书',
   stage:'AI 进入新阶段',finish:'负责的产品完成研发路线',market:'负责的产品首次主导行业',
   grant0:'授权 AI 自我改进',revoke0:'收回自我改进权',grant4:'授权 AI 管理财务',revoke4:'收回财务管理权',
   breach:'AI 绕过审批',unemployment:'失业率首次达到 10%',aid:'资助工人转岗',ignore:'抗议时选择继续生产',
   share:'与云渊交换数据',decline:'拒绝共享数据',fail:'负责的实验失败',success:'负责的实验成功',
   loss:'季度亏损',stalled:'季末项目仍受阻',crunch:'高负荷赶工',bench:'季末没有带队',supported:'提议获批',denied:'提议被拒',
   fund:'公司融资',replaced:'被 AI 接替',retire:'卸任负责人',profit:'本季度盈利'
  }
  const common={stage:4,market:12,finish:8,replaced:-26,retire:-8,profit:3,fail:-9,success:4,loss:-8,stalled:-12,crunch:-7}
  // Pre-randomization saves use these IDs for assigned partners and returning directors.
  const legacyPartners=[
   [0,16,.85,['科研天才','技术加速主义者','完美主义者']],
   [2,14,.8,['工程高手','野心勃勃']],
   [1,12,.6,['AI 安全主义者','人道主义者']],
   [1,10,.6,['公共事务专家','忠诚']],
   [2,12,.65,['商业奇才','公共事务专家','野心勃勃']],
   [0,15,.8,['精打细算','技术加速主义者']],
   [0,16,.9,['开源支持者','完美主义者']],
   [1,10,.55,['科研天才','开源支持者','完美主义者']],
   [2,14,.8,['商业奇才','野心勃勃']],
   [2,13,.75,['精打细算','工程高手','商业奇才']],
   [1,9,.5,['人道主义者','忠诚','公共事务专家']],
   [1,14,.8,['AI 安全主义者']]
  ]
  // The roster has a private random stream. Reading a profile cannot reroll a person or a world event.
  function talentRoll(g){
   g.talentSeed=(Math.imul(1664525,g.talentSeed)+1013904223)>>>0
   return g.talentSeed/4294967296
  }
  const specialties=[
   ['科研天才','模型架构师','前沿实验室首席科学家','让小模型学会了分步验证自己的答案。','主导了首个能独立设计实验的基础模型。'],
   ['工程高手','推理引擎工程师','万卡集群总架构师','重写了推理引擎，让老显卡也能跑实时语音。','在一次跨区断电中保住了整场万卡训练。'],
   ['商业奇才','企业产品经理','跨国软件公司创始人','说服第一批工厂按实际节省的工时付费。','把一套内部工具卖进了三十个国家。'],
   ['精打细算','训练平台负责人','算力交易所创始人','让三个团队在同一座机房错峰训练。','把分散各地的闲置机房连成了算力交易网。'],
   ['公共事务专家','AI 合规顾问','国际模型评估委员会主席','发现了招聘模型对转行求职者的偏见。','主持起草了多国共用的模型事故通报标准。']
  ]
  function attraction(g){
   const size=Math.max(0,g.people-8)+Math.max(0,g.cards-14)/2
   const reach=sum(g.markets.map(m=>m.share*m.use/100))
   const output=sum(g.lines.map(t=>t.lv))
   const fame=Math.max(0,...g.team.map(k=>g.candidates[k][1][4]))
   const network=fame>=90?.14:fame>=70?.08:0
   return cap(network+(g.company?.tier ? .10 : 0)+.25*size/(size+21)+.30*reach/(reach+46)+.32*output/(output+7)+.33*Math.max(0,researchScore(g)-15)/85,0,1)
  }
  function prospect(g,focus){
   const pick=a=>a[Math.floor(talentRoll(g)*a.length)]
   const used=new Set([...g.team,...g.pool,...Object.keys(g.ban).map(Number),...(g.capital?.grants||[]).map(s=>s.k)])
   let k=0
   while(used.has(k))k++
   const current=[...used].map(j=>g.candidates[j])
   const recent=(g.week===1?g.pool:g.pool.slice(-2)).map(j=>g.candidates[j][5])
   const options=specialties.map((_,j)=>j).filter(j=>!recent.includes(j))
   const specialty=focus??pick(options.length?options:[0,1,2,3,4])
   const [ability,junior,senior,story,achievement]=specialties[specialty]
   const names='沈叶刘何董孟温杜祝谢唐陈章周程林乔顾张傅李陆梁宋赵安王邵魏秦韩夏杨许严邱方丁苏段葛钟施白萧阮黎柳'
   let name,look
   do{
    name=pick(names)+(talentRoll(g)<.53?pick('知时之亦以嘉映若怀沐明书听清思安向文云星子一景'): '')+pick('羽晴川禾遥宁竹舟朔岚辰文朗衡谦秋野越澜语白夏珂弈然青晓冉言乔墨淮望瑜尧洋棠')
   }while(current.some(c=>c[0]===name))
   do{look=100+Math.floor(talentRoll(g)*900000)}while(current.some(c=>c[7]===look||c[4]===look)||g.candidates[k]?.[7]===look)
   const q=cap(.10+.76*attraction(g)+.45*(talentRoll(g)+talentRoll(g)-1),0,1)
   const stats=specialties.map((_,j)=>Math.min(99,Math.round(j===specialty?74+q*23+talentRoll(g)*6:32+q*36+talentRoll(g)*34)))
   // New specialists can be exceptional at their job before they are widely known.
   stats[4]=Math.round(stats[4]*(.65+.35*q))
   const aim=pick([[0,0,1],[0,2,2],[2,2,1],[2,0,1],[1,1,0]][specialty])
   const tags=[ability]
   if(talentRoll(g)<.67+q*.33)tags.push(pick([['技术加速主义者','开源支持者','完美主义者'],['人道主义者','AI 安全主义者','开源支持者'],['野心勃勃','技术加速主义者','忠诚']][aim]))
   if(tags.length===2&&talentRoll(g)<.14+q*.65)tags.push(pick(['忠诚','野心勃勃','完美主义者',...specialties.map(x=>x[0])].filter(t=>!tags.includes(t))))
   const seniority=q>.60
   const firm=pick(employers(g).map((_,j)=>j+1))
   const bio=seniority?senior:'前'+employers(g)[firm-1][0]+' · '+junior
   g.candidates[k]=[name,stats,bio,seniority?achievement:story,look,specialty,seniority?0:firm,look]
   g.partners[k]=[aim,Math.round(5+q*15+tags.length),Math.round(8+q*15+tags.length)/20,tags]
   g.pool.push(k)
  }
  function initTalent(g){
   g.talentSeed=(g.seed^0x53a2ce1d)>>>0
   g.pool=[];g.candidates=[];g.partners=[]
   // Original numeric IDs are retained for signed partners, former partners and open notices.
   for(const k of new Set([...g.team,...Object.keys(g.ban).map(Number),...g.queue.filter(q=>q.kind==='quit').map(q=>q.id)])){
    while(g.candidates.length<k){g.candidates.push(null);g.partners.push(null)}
    g.candidates[k]=personKey.upgrade(structuredClone([...legacyCandidates[k],k]))
    g.partners[k]=structuredClone(legacyPartners[k])
   }
   while(g.pool.length<5)prospect(g)
  }
  function refreshTalent(g){
   for(const k of Object.keys(g.ban))if(g.week>=g.ban[k]+13)delete g.ban[k]
   if(g.week%3!==1)return
   if(g.pool.length>=5)g.pool.shift()
   prospect(g)
  }
  function available(g){
   return [...g.pool,...Object.keys(g.ban).map(Number).filter(k=>g.week>=g.ban[k])]
  }
  const traitBonus=(g,k,key)=>g.partners[k]?.[3].reduce((n,t)=>n+Number(traits[t][key]||0),0)||0
  const post=(g,k)=>all(g).findIndex(t=>t.lead===k)
  const directors=g=>g.team.filter(k=>post(g,k)<0)
  const working=(g,k)=>all(g).some(t=>t.lead===k&&t.run)&&allocation(g).cards>=0
  const oversight=g=>directors(g).length
  function hireBlock(g,k){
   if(g.team.includes(k))return '已加入'
   if(g.week<g.ban[k])return '第 '+g.ban[k]+' 周可回聘'
   if(!available(g).includes(k))return '已离开人才市场'
   return founders(g).length>=6?'创始席位已满':g.cash<g.partners[k][1]?'资金不足':''
  }
  const moraleBands=[[90,'忠心耿耿',0],[70,'满意',0],[50,'一般',0],[30,'不满',12],[10,'非常不满',35],[0,'心灰意冷',70]]
  const mood=value=>moraleBands.find(([min])=>value>=min)
  const quitChance=(g,k)=>mood(g.morale[k].value)[2]*(traitBonus(g,k,'loyal') ? .5 : 1)
  const reaction=(g,k,event)=>(common[event]||0)+sum(g.partners[k][3].map(t=>traits[t].react?.[event]||0))
  function react(g,event,keys=g.team,amount,reason=moments[event]){
   for(const k of keys){
    const m=g.morale[k]
    if(!m)continue
    const next=cap(m.value+(amount??reaction(g,k,event)))
    if(next===m.value)continue
    m.history.unshift([g.week,next-m.value,reason])
    m.history.length=Math.min(4,m.history.length)
    if(next<50&&m.value>=50)log(g,'团队',g.candidates[k][0]+'感到不满 · '+reason)
    if(next>=50&&m.topic==='retain')delete m.topic
    m.value=next
   }
  }
  function hire(g,k){
   if(hireBlock(g,k))return false
   g.pool=g.pool.filter(id=>id!==k);delete g.ban[k]
   spend(g,g.partners[k][1]);g.team.push(k);g.morale[k]={value:75,history:[],joined:g.week}
   log(g,'团队',g.candidates[k][0]+' 加入董事会。');return true
  }
  function leave(g,k,reason='解约'){
   const seat=investor(g,k)
   if(!g.team.includes(k)||seat&&reason!=='辞职'||reason==='解约'&&!canDismiss(g,k))return false
   if(seat){g.partners[k][1]=seat.fee;g.partners[k][2]=seat.salary}
   if(reason==='解约')react(g,'dismiss',g.team.filter(n=>n!==k),-6,'董事被解约')
   const loss=departure(g,k)
   if(g.morale[k].marketPay!=null)g.partners[k][2]=g.morale[k].marketPay
   if(g.careerNews)delete g.careerNews[k]
   const i=post(g,k)
   if(i>=0){delete project(g,i).tenure;delete project(g,i).reviewWeeks;project(g,i).lead=-1;delete project(g,i).autoLead}
   if(g.morale[k]?.promise)g.queue=g.queue.filter(q=>q.kind!=='promise'||q.id!==k)
   g.boardOnly=g.boardOnly.filter(n=>n!==k)
   g.team=g.team.filter(n=>n!==k);g.ban[k]=g.week+13;delete g.morale[k]
   onExit(g,k,seat)
   g.support=cap(g.support-loss.support)
   for(const id of loss.products)g.lines[id].prLossWeeks=8
   releaseStalled(g)
   log(g,'离任',g.candidates[k][0]+' '+reason+'，公众支持 −'+loss.support+'。'+(loss.products.length?'相关产品获客能力下降 8 周。':''))
   return true
  }
  const conversations={
   retain:['我最近干得不太开心，已经在考虑辞职了。','给留任奖金','接受离职风险',20,20,-10],
   lab:['这周我们又在排队等机房。我想租个独立测试环境。','批准测试经费','继续共用机房',9,10,-14],
   release:['团队连着赶了几个版本。我想把这次的奖金发下去。','发项目奖金','这次不发',12,12,-16],
   idle:['让我一直坐在董事会，我怕自己跟不上了。我想带人做个小实验。','资助实验','暂缓实验',8,8,-13],
   safety:['把这么多决定交给 AI，我不放心。我想请人做独立评估。','请外部专家','维持现状',14,12,-16],
   offer:['有家公司请我去带队，开价比这里高。我想先听听你的意见。','给留任奖金','不加价',16,14,-17],
   public:['我们替掉了不少岗位。我想出钱让这些人重新学一门手艺。','出资转岗','暂不出资',12,12,-16],
   stalled:['项目卡住了。能给团队发一笔留任奖金吗？','发放奖金','继续等',6,9,-13]
  }
  function conversation(g){
   if(g.week%13===0||g.queue.length)return
   const unhappy=founders(g).filter(k=>{
    const m=g.morale[k]
    return m.value<50&&m.topic!=='retain'&&g.week>=(m.talk||0)+7
   })
   if(!unhappy.length)return
   const id=unhappy.sort((a,b)=>g.morale[a].value-g.morale[b].value)[0]
   g.morale[id].talk=g.week
   g.morale[id].topic='retain'
   g.queue.push({kind:'talk',id,topic:'retain'})
  }
  function quarterMood(g,report){
   for(const k of g.team){
    if(g.week-(g.morale[k].joined||0)<5)continue
    const i=post(g,k),job=i<0?null:project(g,i)
    if(report.cost>report.income)react(g,'loss',[k])
    else if(report.income>report.cost)react(g,'profit',[k])
    if(job?.wait)react(g,'stalled',[k])
    else if(job?.run&&job.h>=5&&job.c>=8){
     const base=requirements(g,i)
     if(job.h>=base.h*2&&job.c>=base.c*2)react(g,'crunch',[k])
    }
    else if(!job)react(g,'bench',[k])
   }
  }
  function reviewBoard(g,report){
   quarterMood(g,report)
   for(const k of [...g.team]){
    const chance=quitChance(g,k)
    if(chance&&rng(g)*100<chance){
     const {value,history}=g.morale[k]
     leave(g,k,'辞职')
     g.queue.push({kind:'quit',id:k,value,reason:history.find(x=>x[1]<0)?.[2]})
    }
   }
  }
  function boardWeek(g){
   const independent=oversight(g),old=intent(g)
   g.control+=independent*.2;g.support+=independent*.2
   for(const k of g.team){
    if(!working(g,k))continue
    const aim=g.partners[k][0]
    g.will[aim]=round(g.will[aim]+.3)
    g.reg-=traitBonus(g,k,'reg')
    g.unemployment-=traitBonus(g,k,'jobs')
   }
   if(old!==intent(g)){
    log(g,'偏好',g.name+'现在更看重'+motives[intent(g)]+'。')
    g.speech=values[intent(g)][1]
   }
  }

  return {
    traits, moments, common, moraleBands, mood, reaction, quitChance, available,
    hireBlock, traitBonus, post, directors, working, oversight, hire, leave, react,
    reviewBoard, conversation, boardWeek, conversations, prospect, specialties,
    initTalent, refreshTalent
  }
}
if (typeof module !== 'undefined') module.exports = Partners
