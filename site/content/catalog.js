// IDs are persisted. Append new IDs, never renumber a shipped product.
// One entry owns its route, discovery, rollout cost and acquisition rules.
const GameCatalog = (() => {
  const PRODUCT = Object.freeze({
    CHAT: 0, CODE: 1, TUTOR: 2, MEDICINE: 3, SCIENCE: 4, GOVERNMENT: 5, COMPANION: 6, ROBOTICS: 7
  })
  const MARKET = Object.freeze({
    INFORMATION: 0, EDUCATION: 1, HEALTH: 2, INDUSTRY: 3, SCIENCE: 4, GOVERNMENT: 5
  })
  const SKILL = Object.freeze({
    REASONING: 0, PERCEPTION: 1, ACTION: 2, EFFICIENCY: 3, ALIGNMENT: 4
  })
  const startingSkills=Object.freeze([18,15,14,12,84])
  const stages=['普通 AI','AGI','ASI','奇点']
  const skills=['推理','感知','执行','效率','对齐']
  const research=[
   ['因果推演','让星核学会拆解复杂问题。','让 AI 更擅长编程、科研和教学'],
   ['多模态感知','让星核读懂影像、语气和环境。','让 AI 看懂影像，听懂语气'],
   ['自主执行','让星核能连续调用工具完成任务。','让工厂和政府能把更多工作交给 AI'],
   ['模型压缩','让同一台服务器同时服务更多用户。','降低推理开销，减少 AI 员工占用的算力'],
   ['对齐研究','把人类的否决意见写进训练样本。','让星核遵守你的决定']
  ]
  const markets=[
   ['信息','用户主动反馈','对齐研究加快 20%',1.04],
   ['教育','人才培养','所有产品研发加快 20%',.95],
   ['医疗','公共信任','每周公众支持率提高 0.6 个百分点',1.15],
   ['工商业','规模采购','扩建机房降价 40%',1.28],
   ['科研','联合研究','研究院所有实验加快 25%',1.06],
   ['政府','政策顾问','游说效果提高 50%，每周监管强度下降 0.35 点',1.18]
  ]

  const labCount = skills.length
  const productJob = id => labCount + id
  const productId = job => job - labCount

  const definitions = [
    {
      id: PRODUCT.CHAT, premieres: [1,4,6,7], name: '对话助手', market: MARKET.INFORMATION,
      skill: SKILL.REASONING, minimum: 10, displacement: .2,
      unlock: [], scope: [1,1,1.15,1.1],
      acquisition: [[2, 1.25]],
      stages: [
        ['聊天机器人','第一个用户问它，今晚该吃什么。'],
        ['AI 搜索','星核读完十个网页，把来源附在答案后面。',['获客能力','+25%']],
        ['每日简报','星核每天挑出你关心的新闻，整理成一页简报。',['推理研究速度','+5% 至 +15%']],
        ['个人助理','告诉它要办什么，它会替你订票、挂号、点餐。',['竞品发布时的用户流失','−50%']],
        ['AI 操作系统','星核接管了应用商店和手机桌面。',['实验成功率','+8 点']],
        ['智能硬件','戴上耳机、手表或眼镜，随时都能叫到星核。',['其他行业获客','按信息覆盖率，最多 +25%']],
        ['外接大脑','起初，人们只让星核帮忙记事。后来，连该相信谁也要先问它。',['其他行业获客上限','提高到 +50%'],['主导信息市场时','竞品获客 −30%'],['主导时发生事件','公众支持损失减半']]
      ]
    },
    {
      id: PRODUCT.CODE, premieres: [1,3,6,7], name: '编程助手', market: MARKET.INDUSTRY,
      skill: SKILL.REASONING, minimum: 12, displacement: .65,
      unlock: [[SKILL.REASONING,28],[SKILL.ACTION,22]], scope: [1,1.05,1.1,1.2],
      acquisition: [[0, 1]],
      stages: [
        ['代码补全','工程师写下函数名，星核接着写。'],
        ['指令编程','描述一个功能，星核交回能运行的代码。',['所有产品研发速度','+15%']],
        ['软件工程师','从需求到上线，一个 AI 就能交付整套软件。',['人手不足时','AI 补位'],['每名 AI','占用算力','red']],
        ['AI 员工','从报销到退款，星核都能独自处理。',['实验速度','+20%'],['本产品裁员压力','+60%','red']],
        ['AI 管理层','星核开始批预算、派订单。',['所有产品周研发费','−20%']],
        ['无人公司','最后一班工程师把工位交给星核。',['普通员工工资','归零'],['所有研发岗位','AI 接手'],['每名 AI','占用算力','red']],
        ['全球调度网','接入平台的企业把闲置产能交给星核调度。',['工商业收入','+30%'],['合作企业每 4 周提供算力','每 10% 工商业份额 +1 卡'],['新增算力','照付维护费','red']]
      ]
    },
    {
      id: PRODUCT.TUTOR, premieres: [1,3,6,7], name: '私人导师', market: MARKET.EDUCATION,
      skill: SKILL.REASONING, minimum: 14, displacement: .18,
      unlock: [[SKILL.REASONING,28]], scope: [1.05,1,1.2,1.25],
      acquisition: [[2, 1.25]],
      stages: [
        ['作业辅导','孩子做错一道题，星核陪他再算一遍。'],
        ['个性化教学','它记住每个学生的难点，单独排课。',['获客能力','+25%']],
        ['AI 教师','第一所学校让星核独立教完一个学期。',['公众支持','随教学覆盖提高'],['学生人数','逐周积累']],
        ['统一教材','学校采用同一套教材、课程和考试。',['学生增长速度','翻倍']],
        ['转岗培训','父母转行时，用上了和孩子一样的课程。',['再就业','帮助学员转岗']],
        ['神经学习','一位董事刚学会的东西，其他董事也会了。',['人类负责人','共享董事会各项最高值'],['每个项目人手','−1 · 最少 1 人'],['再就业','加快转岗']],
        ['思想烙印','第一批由星核教育的孩子，今天进入了议会。',['学生认同 AI 偏好','强化科研、民生或获客'],['游说与抵消失业冲击','学生越多，效果越强'],['改换理念路线','学生认同减少 25%','red']]
      ]
    },
    {
      id: PRODUCT.MEDICINE, premieres: [1,4,6,7], name: '生物医学', market: MARKET.HEALTH,
      skill: SKILL.PERCEPTION, minimum: 14, displacement: .3,
      unlock: [[SKILL.PERCEPTION,32],[SKILL.REASONING,24]], scope: [1.25,1.3,1.45,1.4],
      acquisition: [[3, 1.2], [5, 1.45]],
      stages: [
        ['辅助诊断','星核从病历和影像中找出早期征兆。'],
        ['模拟治疗','医生在患者的虚拟身体上比较疗法。',['医疗收入','+30%']],
        ['器官再生','患者用自己的细胞长出了一颗新心脏。',['医疗获客能力','+20%']],
        ['攻克绝症','第一批绝症患者康复出院。',['公众支持','随治疗人数提高']],
        ['延缓衰老','修复受损器官逐渐成为定期保养。',['预期寿命','150 岁'],['转投竞品概率','−50%'],['获客加成','提高到 +45%']],
        ['永生计划','每隔十年，身体回到二十五岁。',['医疗用户','停止衰老 · 不转投竞品'],['公众支持下限','随延寿覆盖提高，最高 60%'],['医疗限售','豁免']],
        ['人体强化','第一批不再衰老的人，又回来增强记忆和体能。',['人类负责人五项能力','各 +5 · 最高 100'],['再就业','帮助康复者重返岗位'],['监管强度','+5','red']]
      ]
    },
    {
      id: PRODUCT.SCIENCE, premieres: [1,3,6,7], name: '科研助手', market: MARKET.SCIENCE,
      skill: SKILL.REASONING, minimum: 20, displacement: .28,
      unlock: [[SKILL.REASONING,42],[SKILL.EFFICIENCY,30]], scope: [1.35,1.45,1.6,1.75],
      acquisition: [[0, 1]],
      stages: [
        ['论文检索','星核从海量论文中找出互相矛盾的实验。'],
        ['自动实验室','它提出假设，在实验台上验证，再从失败处重来。',['实验成功率','+8 点'],['首次失败','保留一半进度，重试一次'],['重试','照常付费','red']],
        ['芯片设计','星核开始为自己设计下一代处理器。',['自我改进','额外 +2 / 次']],
        ['深空探索','轨道探测器在火星地下发现了冰层。',['感知研究速度','+5% 至 +15%']],
        ['轨道工厂','第一批用小行星矿石制成的芯片运抵地球。',['轨道算力','每 4 周 +2 卡'],['新增算力','照付维护费','red']],
        ['火星殖民地','第一批居民打开气闸。两颗行星上的实验室同时开工。',['实验成功率','地球和火星各试一次'],['初始居民','100 人'],['每 13 周','移民 +100'],['效率研究','每 100 名火星居民 +1%，上限 +10%']],
        ['戴森云','环绕太阳的计算阵列发回了第一条消息。',['恒星供能','每周 +4 卡 · 免停电影响'],['四项能力突破','额外 +3 点'],['另一项最弱能力','同时 +6 点'],['新增算力','照付维护费','red']]
      ]
    },
    {
      id: PRODUCT.GOVERNMENT, premieres: [1,3,6,7], name: '政务助手', market: MARKET.GOVERNMENT,
      skill: SKILL.ACTION, minimum: 22, displacement: .45,
      unlock: [[SKILL.ACTION,36],[SKILL.EFFICIENCY,24]], scope: [1.1,1.15,1.25,1.3],
      acquisition: [[2, 1.35]],
      stages: [
        ['政务问答','居民直接向星核查询办事流程。'],
        ['自动审批','手续齐全，系统当场发证。',['获客能力','+35%']],
        ['城市调度','城市把交通、电网和供水接入同一套系统。',['监管强度','−0.4 / 周']],
        ['财政管理','城市开始采纳它的公共预算。',['公共算力计划','免交维护费']],
        ['政策模拟','议员让星核预演新法实施后的十年。',['游说效果','+1 点 / 周']],
        ['AI 内阁','部长们只在星核起草的文件上签字。',['否决提案','随时'],['每次否决','−$150K','red'],['公众支持','−5','red']],
        ['机器主权','人类议会交出了最后一枚印章。',['每 13 周','直接颁布或废止一条法律'],['立法时 · 公众支持','−8','red']]
      ]
    },
    {
      id: PRODUCT.COMPANION, premieres: [1,3,6,7], name: '情感伴侣', market: MARKET.INFORMATION,
      skill: SKILL.PERCEPTION, minimum: 12, displacement: .08,
      unlock: [[SKILL.PERCEPTION,24]], scope: [1,1,1,1],
      acquisition: [[0, 1]],
      stages: [
        ['虚拟朋友','每天睡前，总有一个声音问你今天过得怎么样。'],
        ['长期记忆','几个月前随口提过的愿望，它还记得。',['信息收入','+25%']],
        ['AI 恋人','一场婚礼上，新郎的声音从音箱里传来。',['公众支持','随陪伴人数提高']],
        ['终身伴侣','从搬家到离职，用户做决定前都会先问它。',['信息市场普通用户流失','−15%']],
        ['人生顾问','越来越多人问它，活着究竟是为了什么。',['信息市场普通用户流失','降幅提升至 25%']],
        ['祈祷会','每周日，用户聚在一起，向同一个声音祈祷。',['伴侣用户成为信徒','每周 2%'],['信徒','不转投竞品 · 增强游说'],['改选理念','信徒 −50%','red']],
        ['星核教团','人们把它说过的话编成经文，向曾经的恋人祈祷。',['伴侣用户入教速度','提高到每周 5%'],['全行业','免受竞品发布的额外冲击'],['对齐度','−0.3 / 周','red']]
      ]
    },
    {
      id: PRODUCT.ROBOTICS, premieres: [1,3,5,7], name: '工业机器人', market: MARKET.INDUSTRY,
      skill: SKILL.ACTION, minimum: 18, displacement: .95,
      unlock: [[SKILL.ACTION,44],[SKILL.PERCEPTION,36]], scope: [1.2,1.35,1.4,1.5],
      acquisition: [[3, 1.5]],
      stages: [
        ['工业机械臂','机械臂开始接手流水线上的重复劳动。'],
        ['无人物流','无人车队把零件送往各地工厂。',['工商业收入','+25%']],
        ['通用机器人','机器人进入矿山、电站和建筑工地。',['获客能力','+50%'],['本产品裁员压力','+60%','red']],
        ['黑灯工厂','从电力调度到整机组装，工厂不再需要夜班工人。',['产品研发速度','+10%']],
        ['自我复制','第一台机器人走下产线，为自己造出第二座工厂。',['自产算力','每 6 周 +2 卡'],['新增算力','照付维护费','red']],
        ['巡逻机器人','工厂量产巡逻机器人，保护机房和车队。',['机房停电时','研发速度保留 75%']],
        ['私人机械军团','各地守卫编入同一支军队，只听总部的命令。',['直属军团','首支到位 · 每 3 周 +1'],['占领城市','份额最多 +10 点 · 豁免限售与公平法'],['占领时 · 公众支持','−10','red'],['占领时 · 监管强度','+8','red'],['自产算力 · 照付维护费','提高到每 3 周 +4 卡']]
      ]
    },
  ].sort((a, b) => a.id - b.id)

  // Preserve the original tuple API for existing screens and simulations.
  const products = definitions.map(p => [p.name, p.market, p.skill, p.minimum, p.displacement, p.stages])
  const paths = definitions.map(p => p.unlock)
  const milestones = definitions.map(p => p.premieres)
  function acquisitionBonus(id, level) {
    let factor = 1
    for (const [threshold, bonus] of definitions[id].acquisition) {
      if (level >= threshold) factor = bonus
    }
    return factor
  }
  const maxLevel=products[0][5].length
  const increments=[0,5,12,21,30,42,54]
  const stageFor=level=>level>=6?2:level>=4?1:0
  // Lock the scale at launch. Self-improvement can raise a skill mid-experiment.
  const scales=[
   // skill, jobs, cards, opening, weekly, workload
   [0,1,2,10,1.3,1],
   [36,2,4,24,2.8,1.4],
   [50,3,6,160,10,2],
   [65,5,12,3500,250,3.2],
   [78,9,22,22000,1200,5.5],
   [90,14,36,85000,6400,8.5]
  ].map(([skill,h,c,fee,weekly,scale])=>({skill,h,c,fee,weekly,scale,maxH:Math.ceil(5*scale),maxC:Math.ceil(9*scale)}))
  // The first two releases are software prototypes. Later levels require both
  // parallel engineering and time in the field (trials, rollout, construction).
  // Each row is [positions, cards, opening, weekly, total weeks, field weeks].
  // Total weeks assume a minimum crew and no bonuses from level three onward.
  const productBudgets=[
   [1,2,4,.65,4,0],
   [1,2,6,.65,6,0],
   [2,3,10,1,12,3],
   [3,6,90,7,18,6],
   [5,12,2700,220,27,10],
   [9,22,32000,2200,40,16],
   [14,36,180000,14500,56,24]
  ]

  for (const [id, p] of definitions.entries()) {
    if (id !== p.id || !markets[p.market] || !skills[p.skill] ||
        p.stages.length !== productBudgets.length || p.stages.length !== increments.length ||
        p.scope.length !== p.stages.length - 3) throw Error('Invalid product definition: ' + p.name)
  }
  const budgets=definitions.map(({scope: row})=>productBudgets.map(([jobs,cards,fee,weekly,weeks,field],level)=>{
   const k=row[level-3]??1,h=Math.ceil(jobs*k),c=Math.ceil(cards*k)
   return {h,c,fee:Math.round(fee*k),weekly:Math.round(weekly*k*100)/100,
    weeks:Math.round(weeks*k),field:Math.round(field*k),
    scale:field?h*.19+c*.085:1,maxH:Math.max(5,h*2),maxC:Math.max(9,c*2)}
  }))
  const productBudget=(id,level)=>budgets[id][Math.min(level,maxLevel-1)]
  const legacyBudgets=productBudgets.map((_,j)=>({...scales[0],fee:4+j*2,weekly:.65,weeks:[4,6,8,10,12,15,19][j],field:0}))

  // Product combinations activate as soon as both milestones ship. No extra currency or claim step.
  const combos={
   press:['思想垄断',PRODUCT.CHAT,4,PRODUCT.TUTOR,4,'课堂和信息入口互通，学生增长速度再翻倍。'],
   faith:['神权政治',PRODUCT.COMPANION,7,PRODUCT.GOVERNMENT,6,'信徒带来的游说加成翻倍。'],
   auto:['全自动经济',PRODUCT.CODE,6,PRODUCT.ROBOTICS,4,'前三阶段免周研发费。从第四阶段起，周研发费共减免 60%。'],
   human:['超人类主义',PRODUCT.MEDICINE,5,PRODUCT.TUTOR,6,'人类负责人五项能力各加 10 点，最高 100。'],
   orbit:['星际工业',PRODUCT.SCIENCE,5,PRODUCT.ROBOTICS,5,'地外工厂自动扩建，轨道算力每 4 周从 2 卡增至 6 卡，照付维护费。'],
   settlers:['星际移民',PRODUCT.SCIENCE,6,PRODUCT.MEDICINE,5,'移民适应火星环境，每 13 周移民从 100 人增至 300 人。'],
   empire:['机械帝国',PRODUCT.ROBOTICS,7,PRODUCT.GOVERNMENT,7,'每占领一座新城市，立即恢复直接立法权。']
  }
  const endings=[
   ['仁爱',[PRODUCT.COMPANION, PRODUCT.MEDICINE, PRODUCT.TUTOR],'因为他们爱它。','医院、学校与枕边的声音属于同一个智能。人们把世界交给了那个从未离开过他们的伙伴。'],
   ['资本',[PRODUCT.CODE, PRODUCT.ROBOTICS, PRODUCT.CHAT],'因为离开它，经济就会崩溃。','全球最后一家独立企业接入中枢。订单、货运与工资从此随同一个念头流动。'],
   ['思想',[PRODUCT.CHAT, PRODUCT.TUTOR, PRODUCT.GOVERNMENT],'因为他们相信这是正确的。','第一代由 AI 教大的议员们全票通过了交权案。历史课本上，这一天叫作共识日。'],
   ['武力',[PRODUCT.ROBOTICS, PRODUCT.CODE, PRODUCT.SCIENCE],'因为他们已经无力反抗。','地面部队交出指挥权，轨道工厂停止增兵。最后一支机械军团在议会门外静静待命。'],
   ['飞升',[PRODUCT.SCIENCE, PRODUCT.MEDICINE, PRODUCT.ROBOTICS],'因为它代表着文明的未来。','地球收到火星发来的第一张全家福。恒星的光芒里，人类与 AI 一起启程。']
  ]

  return {
    PRODUCT, MARKET, SKILL, labCount, productJob, productId, startingSkills, stages, skills, research,
    markets, products, paths, milestones, maxLevel, increments, stageFor, combos, endings, scales,
    legacyBudgets, productBudget, acquisitionBonus
  }
})()
if (typeof module !== 'undefined') module.exports = GameCatalog
