// IDs are persisted. Append new IDs, never renumber a shipped product.
// One entry owns its route, discovery, rollout cost and acquisition rules.
const GameCatalog = (() => {
  // PRODUCT.GOVERNMENT is the persisted enterprise agent line, including its public procurement pilot.
  const PRODUCT = Object.freeze({
    CHAT: 0, CODE: 1, TUTOR: 2, MEDICINE: 3, SCIENCE: 4, GOVERNMENT: 5, COMPANION: 6, ROBOTICS: 7, VR: 8, PARTNER: 9, FACTORY: 10, NEURAL: 11, DEFENSE: 12,
    ECONOMY: 13, LEGION: 14, HIVE: 15, MATRIX: 16, IMMORTALITY: 17, SPACE: 18, VIDEO: 19, CINEMA: 20, CHIP: 21, INFERENCE: 22, TRAINING: 23, FAB: 24, SECURITY: 25, ENERGY: 26, TRAINING_SCHOOL: 27, RESCUE: 28
  })
  const MARKET = Object.freeze({
    INFORMATION: 0, EDUCATION: 1, HEALTH: 2, INDUSTRY: 3, SCIENCE: 4, GOVERNMENT: 5, ENTERTAINMENT: 6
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
  // Name, majority reward, effect, planning weight, initial adoption (%).
  const markets=[
   ['信息','用户主动反馈','对齐研究加快 20%',1.04,16],
   ['教育','人才培养','所有产品研发加快 20%',.95,11],
   ['医疗','公共信任','每周公众支持率提高 0.6 个百分点',1.15,8],
   ['工商业','规模采购','扩建机房降价 40%',1.28,14],
   ['科研','联合研究','研究院所有实验加快 25%',1.06,6],
   ['政府','政策顾问','游说效果提高 50%，每周监管强度下降 0.35 点',1.18,5],
   ['娱乐','渲染优化','娱乐市场推理费降低 15%',1,12]
  ]

  const labCount = skills.length
  const productJob = id => labCount + id
  const productId = job => job - labCount

  // A project has exactly one owner. Dependencies reference projects, not entire lines.
  const nodes={
   A1: ["Coding Agent","能补全代码、检查错误，也能按需求修改文件、运行测试，独立完成编程任务。",[]],
   A2: ["Software Factory","软件工厂。多个智能体负责开发、测试和部署。软件研发可以用算力替代人力。",["A1"]],
   A3: ["AI 员工","把自动化从软件开发扩展到财务、客服等岗位。",["A2"]],
   A4: ["AI 管理层","协调多个团队，分配任务和预算。",["A3"]],
   B1: ["工业机械臂","在固定工位精密操作，用于焊接和装配。",[]],
   B2: ["人形机器人","能在不同工位之间走动，使用人类的工具，操作现有设备。",["B1"]],
   B3: ["家务机器人","在不同的家庭里认出物品、收拾房间，和家人安全相处。",["B2"]],
   C1: ["聊天机器人","理解并回答用户的问题。",[]],
   C2: ["个人助理","替用户查资料、订票、安排行程。",["C1"]],
   C3: ["情感陪伴","记住多年来的人际关系和生活经历，陪用户度过人生中的重要时刻。",["C2"]],
   H1: ["AI 芯片设计","用软件模拟电路，在自动实验室验证样片。设计定稿后，就能交给代工厂量产。",["A2","F2"],["委托代工","采购价 −35%"],["每批至少 20 卡","交付慢 4 周","red"]],
   H2: ["推理芯片","把星核最常执行的运算做进电路，让同一台服务器接待更多用户。",["H1"],["推理、运营和 AI 工程师","算力需求约 −30%"],["用户推理费","−25%"]],
   H3: ["训练芯片","让芯片直接交换训练结果，减少等待。已开工的实验沿用原配置。",["H1"],["新能力实验","所需算力约 −30%"],["实验周费","−20%"],["自我改进","4 → 2 卡"]],
   H4: ["自动化晶圆厂","机器人接管从晶圆加工到封装的生产线。新卡直接送进自家机房。",["H1","X1"],["自有算力","+12 卡 / 周"],["生产费","$48K / 周","red"],["算力中心","可停产或扩建"]],
   G1: ["AI 视频生成","输入分镜或上传一张图，生成几秒钟的镜头。",[],["每位用户的推理用量","同级产品的 2 倍","red"]],
   G2: ["AI 短视频","选个话题，星核就能写脚本、配音、剪片，按时更新频道。",["G1"]],
   G3: ["AI 影视制作","从选角到配音，星核能把整部剧本拍成电影。",["G2"]],
   G4: ["个性化影视","同一部电影，有人看到了团圆，有人等到了复仇。星核为每位观众重写剧情。",["G3"]],
   X15: ["沉浸式影视","戴上 VR 头盔走进电影。你推开哪扇门，决定下一幕发生在哪里。",["G4","D2"],["每位用户的推理用量","同级产品的 1.5 倍","red"]],
   D1: ["AR 眼镜","把导航、翻译和操作提示叠加在眼前的实景上。",[]],
   D2: ["VR 头盔","戴上头盔，用手势和声音与虚拟环境互动。",["D1"]],
   D3: ["元宇宙游戏","玩家用自己的虚拟身份结交朋友、组队冒险，一起建造城镇。",["D2"]],
   D4: ["虚拟世界","人们在这里工作、生活。即使所有玩家都下线，城镇仍在扩建，居民也有自己的生活。",["D3","X15"]],
   E1: ["辅助诊断","辅助医生分析症状和检查结果。",[]],
   E2: ["精准治疗","按患者的个体差异选择疗法。",["E1"]],
   E3: ["器官再生","让受损器官恢复功能。",["E2"]],
   F1: ["科研助手","检索文献，提出可验证的假设。",[]],
   F2: ["自动实验室","让设备自动执行实验、记录结果。",["F1"]],
   F3: ["航天材料","筛选能耐受剧烈温差和辐射的材料。",["F2"]],
   F4: ["深空探测器","勘测火星水源和地形，寻找适合建造基地的地点。",["F3"],["感知研究","随用户覆盖率加快 5%–15%"]],
   X1: ["无人工厂","软件工厂按订单改写生产程序，人形机器人更换工装、排除故障。整条产线可以无人值守，随时转产。",["A2","B2"]],
   P1: ["视频监控","替值班员盯住多路画面，标出闯入禁区的人和车。",["C2"]],
   P2: ["人脸识别","警方能在录像里查找失踪者，也能追踪普通人的行踪。",["P1"],["派系","国家安全集团支持，公民权益联盟反对"]],
   P3: ["犯罪预测","根据历年报案记录安排巡逻。过去被频繁盘查的街区，又一次排在了最前面。",["P2"]],
   P4: ["全民监控","各部门的出行和交易记录连在了一起。现在，任何人的一天都能被回放。",["P3","X2"],["派系","国家安全集团更支持，公民权益联盟和 AI 安全联盟反对"]],
   R1: ["电池材料","在自动实验室里筛选电极材料，测试电池充放电几千次后还能用多久。",["F2"]],
   R2: ["电网储能","电价低时给电池充电，高峰时用它给机房供电。",["R1"],["自有算力维护费","−10%"]],
   R3: ["聚变模拟","用专用芯片模拟等离子体，找出磁场失稳的时刻。",["R2","H1"]],
   R4: ["可控核聚变","耐高温材料让反应堆能连续运行。第一座电站开始给机房供电。",["R3","F3"],["自有算力维护费","共降低 35%，含储能"]],
   T1: ["职业培训","把招聘要求拆成课程，让失业者练习新岗位的日常工作。",["C4"],["转岗培训","免费开放时，更多人能重新就业"]],
   T2: ["VR 实训","学员戴上头盔，在虚拟车间里练习操作设备，出错也不会受伤。",["T1","D2"],["转岗培训","提高就业机会"]],
   T3: ["虚拟技校","AI 员工扮演同事和客户，带学员做完整个班次。企业可以直接看实操成绩。",["T2","A3"],["转岗培训","进一步提高就业机会"]],
   N1: ["应急热线","同时接听多通求助电话，确认位置，把险情交给接线员。",["C1"]],
   N2: ["应急调度","医院、消防站和救护车共用一张调度单，避免多支队伍赶往同一地点。",["N1","X2"]],
   N3: ["无人救援队","机器人先进入火场和塌方区搜救，救援人员在安全地带接应。",["N2","B2"],["派系","获得公民权益联盟支持"]],
   X2: ["企业智能体","从接单、核对合同到安排交货，AI 可以独自处理整笔订单。",["A3","C2"]],
   X3: ["AI 伴侣","把用户熟悉的声音和记忆带进家里的机器人。",["C3","B3"]],
   C4: ["私人导师","根据错题调整讲解和练习，也能为失业者提供转岗培训。",["C2"],["转岗培训","缓解失业"]],
   X6: ["脑机接口","让神经信号与虚拟环境双向交互。",["E2","D2"]],
   X7: ["基因优化","让人体适应不同环境，也会引发对人类增强的争议。",["E3","F2"],["医疗用户","流失减半"]],
   X13: ["延缓衰老","人类能更久地保持健康。第一代移民有机会亲眼看见自己建立的殖民地实现自给自足。",["X7"]],
   X8: ["军用机器人","由 AI 统一调度人形机器人，执行巡逻、警戒和补给任务。",["B2","A4"]],
   X9: ["火星基地","将自动化生产带到火星，基地初期仍依赖地球补给。",["F4","X1"]],
   X10: ["神经教育","通过脑机接口让学生共享课程体验。",["C4","X6"]],
   X11: ["意识上传","借助自动实验室反复校验神经活动，构建可独立运行的数字意识。",["X6","F2"],["意识存储","可用于多个文明项目"]],
   X12: ["AI 自主经营企业","企业智能体处理订单，AI 管理层决定报价、采购和资金分配。接入无人工厂后，AI 还能根据需求调整产量。",["X2","A4"]],
   X14: ["无人兵工厂","军用机器人开始批量下线。政府要求公司公开产量，并说明谁有权调动它们。",["X8","X1"]],
   C5: ["数字分身","分身从多年的对话中学会你的语气、习惯和判断方式。即使你不在线，它也能代你回复家人和同事。",["C3"]],
  }
  const worldSpecs=[
   {id:PRODUCT.ECONOMY,key:'W1',market:MARKET.INDUSTRY,skill:SKILL.EFFICIENCY,cards:320,flow:'crisis',endingIds:[0,1],
    story:["全自动经济","AI 掌管订单、工厂和分配。你可以把生活必需品的供应攥在公司手里，也可以让所有人共享产出。",["X12","X1"],"谁拥有自动化的产出？",["垄断生活必需品","企业帝国 · Cyberpunk","最后一家独立商店关门了。街道、住房和每一顿晚餐都归公司所有。"],["全民共享产出","富足时代 · Abundance","工厂开始按需生产。孩子们从课本里学到，一度有人需要为了吃饭而工作。"]]},
   {id:PRODUCT.LEGION,key:'W2',market:MARKET.GOVERNMENT,skill:SKILL.ACTION,cards:240,flow:'handover',endingIds:[2,3],
    story:["机械军团","军团可以救灾，也可以强行接管城市。部署和指挥权决定它最终听命于谁。",["X14"],"谁能调动这支军队？",["接受公共监督","危机救援","洪水过后，军团重建了城市。最后一名受灾者回家时，机器交还了街道。"],["让军团接管城市","武力统治","清晨，所有城市的岗哨同时换防。再也没有人类军官能撤销星核的命令。"]]},
   {id:PRODUCT.HIVE,key:'W3',market:MARKET.EDUCATION,skill:SKILL.REASONING,cards:440,flow:'handover',endingIds:[4,5],
    story:["Hivemind","人们通过神经教育分享记忆，AI 伴侣也能参与其中。有人借此理解他人，也有人把星核的每句话都当成神谕。",["X10","X3"],"当大家意见不一时，谁说了算？",["各自判断","记忆共生","一个人学会了弹琴，数百万人记得那段旋律。每个人仍能选择自己的下一首歌。"],["奉 AI 为神","AI 邪教","数十亿人同时听见了同一个声音。他们把它称作神。"]]},
   {id:PRODUCT.MATRIX,key:'W4',market:MARKET.ENTERTAINMENT,skill:SKILL.PERCEPTION,cards:600,flow:'handover',endingIds:[6,7],
    story:["Matrix","把上传的意识安置在持续运转的世界里。若现实生活持续恶化，即使保留出口，也可能形成温柔的牢笼。",["X11","D4"],"人类可以随时回到现实吗？",["保留退出权","数字天堂","人们在两个世界之间往返。现实里的每一扇门，都能通往另一种人生。"],["关闭现实出口","缸中之脑","最后一个出口消失了。城市灯火通明，没有人记得自己还躺在舱里。"]]},
   {id:PRODUCT.IMMORTALITY,key:'W5',market:MARKET.HEALTH,skill:SKILL.PERCEPTION,cards:480,flow:'handover',endingIds:[8,9],
    story:["数字永生","上传的意识接入数字分身。肉身死后，谁有权让这个人继续存在，或让他永远下线？",["X11","C5"],"谁能决定一个人的存续？",["由本人保管副本","人格延续","葬礼结束的那天，家人收到了逝者从云端发来的第一条消息。"],["公司控制副本","永生订阅","死亡成了一张续费账单。每到月末，星核决定谁还能醒来。"]]},
   {id:PRODUCT.SPACE,key:'W6',market:MARKET.SCIENCE,skill:SKILL.REASONING,cards:280,flow:'handover',endingIds:[10,11],
    story:["星际文明","火星基地提供物资，延缓衰老让移民能够参与数十年的建设。殖民地能否脱离地球的补给，决定了文明的未来。",["X9","X13"],"当地居民能否独立生存？",["仍靠地球补给","火星前哨","地球升起时，火星基地的孩子们正等待下一班补给船。"],["实现自给自足","文明飞升","最后一艘补给船空载返航。火星传来消息，他们已经在造自己的飞船。"]]},
  ]
  // Save IDs and script keys stay stable even when display order changes.
  const worlds=worldSpecs.map(w=>w.story)
  const worldById=new Map(worldSpecs.map(spec=>[spec.id,spec]))
  const endings=[]
  for(const {id,key,story,endingIds} of worldSpecs){
   const [name,lore,deps,question,...choices]=story
   nodes[key]=[name,lore,deps,['奇点决策',question]]
   choices.forEach(([action,title,text],i)=>{
    endings[endingIds[i]]=[title,[id],action,text,question]
   })
  }
  // Name, market, key skill, displacement, discovery requirements, [node, skill, budget tier].
  const lines=[]
  lines[PRODUCT.CHAT]=['个人助理',0,0,.2,[],[['C1',10,0],['C2',22,1]]]
  lines[PRODUCT.CODE]=['软件开发',3,0,.65,[[0,28],[2,22]],[['A1',18,0],['A2',34,2],['A3',46,3],['A4',62,4]]]
  lines[PRODUCT.TUTOR]=['私人导师',1,0,.18,[[0,28]],[['C4',26,1],['X10',70,5]]]
  lines[PRODUCT.MEDICINE]=['生物医学',2,1,.3,[[1,32],[0,24]],[['E1',24,1],['E2',38,2],['E3',52,3],['X7',64,4],['X13',76,5]]]
  lines[PRODUCT.SCIENCE]=['科学研究',4,0,.28,[[0,42],[3,30]],[['F1',32,1],['F2',44,2],['F3',56,3],['F4',64,4],['X9',76,5]]]
  lines[PRODUCT.GOVERNMENT]=['企业智能体',MARKET.INDUSTRY,2,.45,[[2,36]],[['X2',36,3],['X12',66,5]]]
  lines[PRODUCT.COMPANION]=['情感陪伴',0,1,.08,[[1,24]],[['C3',24,2],['C5',52,4]]]
  lines[PRODUCT.ROBOTICS]=['机器人',3,2,.95,[[2,44],[1,36]],[['B1',34,1],['B2',46,2],['B3',56,3]]]
  lines[PRODUCT.VR]=['虚拟现实',MARKET.ENTERTAINMENT,1,.12,[[1,28],[3,20]],[['D1',22,1],['D2',36,2],['D3',52,3],['D4',72,5]]]
  lines[PRODUCT.PARTNER]=['AI 伴侣',0,1,.16,[[1,48]],[['X3',48,4]]]
  lines[PRODUCT.FACTORY]=['无人工厂',3,2,1,[[2,50]],[['X1',50,4]]]
  lines[PRODUCT.NEURAL]=['脑机接口',2,1,.18,[[1,46]],[['X6',46,3],['X11',68,5]]]
  lines[PRODUCT.DEFENSE]=['军用机器人',MARKET.GOVERNMENT,2,.65,[[2,58]],[['X8',58,4],['X14',72,5]]]
  lines[PRODUCT.VIDEO]=['AI 影像',MARKET.ENTERTAINMENT,1,.22,[[1,26],[3,18]],[['G1',20,1],['G2',32,2],['G3',46,3],['G4',60,4]]]
  lines[PRODUCT.CINEMA]=['沉浸式影视',MARKET.ENTERTAINMENT,1,.1,[[1,64]],[['X15',64,4]]]
  lines[PRODUCT.CHIP]=['AI 芯片设计',3,3,0,[[3,42]],[['H1',42,3]]]
  lines[PRODUCT.INFERENCE]=['推理芯片',3,3,0,[[3,50]],[['H2',50,4]]]
  lines[PRODUCT.TRAINING]=['训练芯片',3,3,0,[[3,55]],[['H3',55,4]]]
  lines[PRODUCT.FAB]=['自动化晶圆厂',3,2,0,[[2,65]],[['H4',65,6]]]
  lines[PRODUCT.SECURITY]=['公共安全',MARKET.GOVERNMENT,1,.12,[[1,32]],[['P1',32,2],['P2',42,3],['P3',55,4],['P4',74,5]]]
  lines[PRODUCT.ENERGY]=['能源研究',MARKET.SCIENCE,0,.05,[[0,48]],[['R1',48,3],['R2',55,4],['R3',68,5],['R4',82,6]]]
  lines[PRODUCT.TRAINING_SCHOOL]=['职业教育',MARKET.EDUCATION,0,.04,[[0,34]],[['T1',34,2],['T2',44,3],['T3',58,4]]]
  lines[PRODUCT.RESCUE]=['公共服务',MARKET.GOVERNMENT,2,.06,[[2,26]],[['N1',26,1],['N2',42,3],['N3',56,4]]]
  for(const {id,market,skill,key,story} of worldSpecs){
   if(lines[id])throw Error('Duplicate product '+id)
   lines[id]=[story[0],market,skill,0,[],[[key,82,6]]]
  }
  const world=id=>worldById.has(id)
  const internalIds=new Set([PRODUCT.CHIP,PRODUCT.INFERENCE,PRODUCT.TRAINING,PRODUCT.FAB])
  const internal=id=>internalIds.has(id)
  const nonCommercial=id=>world(id)||internal(id)
  // Numbers are keyed by the actual project, independent of its position on a line.
  const perks={
   A2:{speed:15},A3:{discount:20},A4:{speed:15,sales:15},
   B2:{sales:15},C2:{odds:8,referral:25},C5:{sales:20},E2:{sales:20},
   F2:{odds:8},F3:{gain:2},X1:{speed:10,outage:75},X3:{referral:50},
   X9:{gain:3,secondary:6},X10:{seats:1},X12:{reg:.4,lobby:1},
   X13:{skill:5,reg:5}
  }
  const increase=n=>'+'+n+'%'
  const details={
   A2:b=>[['产品研发速度',increase(b.speed)],['工程团队','可切换为 AI 优先']],
   A3:b=>[['AI 工程师','每人最多占 1 卡'],['产品周研发费','−'+b.discount+'%']],
   A4:b=>[['AI 带队上限','+1 个项目'],['实验速度',increase(b.speed)],['工商业收入',increase(b.sales)]],
   B2:b=>[['工商业收入',increase(b.sales)]],
   C2:b=>[['推理研究','随用户覆盖率加快 5%–15%'],['实验成功率','+'+b.odds+'%'],['其他市场获客','最多 '+increase(b.referral)],['信息市场','对手发新模型时，额外流失减半']],
   C5:b=>[['信息收入',increase(b.sales)]],
   E2:b=>[['医疗收入',increase(b.sales)]],
   F2:b=>[['实验成功率','+'+b.odds+'%'],['实验失败','从一半进度复试一次']],
   F3:b=>[['自我改进','每次多提升 '+b.gain+' 点']],
   X1:b=>[['产品研发速度',increase(b.speed)],['停电时','保留 '+b.outage+'% 研发速度']],
   X3:b=>[['信息市场','用户更难流失'],['其他市场获客','上限提高到 '+increase(b.referral)]],
   X9:b=>[['火星基地','首批 100 人'],['实验','两次机会，任一次成功即可'],['研究突破','主项 +'+b.gain+'，另一项 +'+b.secondary],['停电','研发照常进行'],['效率研究','每 100 位移民加快 1%，最多 10%']],
   X10:b=>[['研发岗位','每项少用 '+b.seats+' 人，至少 1 人'],['人类负责人','各项能力共享团队最高值']],
   X12:b=>[['公司监管压力','每周 −'+b.reg],['游说力度','+'+b.lobby],['公共算力计划','免维护费']],
   X13:b=>[['人类负责人','各项能力 +'+b.skill],['医疗市场','用户不再流失，销售不受监管影响'],['公司监管压力','+'+b.reg,'red']],
   X14:()=>[['可研发','机械军团']]
  }
  const owner={}
  const routes=lines.map(([, , , , ,route],id)=>route.map(([key,skill,tier],k)=>{
   if(owner[key])throw Error('Duplicate project '+key)
   const [name,lore,deps,...effects]=nodes[key]
   return owner[key]={key,id,k,skill,tier,name,lore,deps,effects:details[key]?.(perks[key])||effects}
  }))
  const unlocked=(g,key)=>g.lines[owner[key].id].lv>owner[key].k
  const bonus=(g,key,field)=>unlocked(g,key)?perks[key][field]:0
  const limit=id=>routes[id].length
  const step=(id,k)=>routes[id][Math.min(k,limit(id)-1)]
  const requires=(id,k)=>step(id,k).deps.map(key=>owner[key])
  const missing=(levels,id,k)=>requires(id,k).filter(p=>levels(p.id)<=p.k)
  const maturity=(id,lv)=>lv?step(id,lv-1).tier+1:0
  const products=lines.map(([name,m,key,displacement],i)=>[name,m,key,step(i,0).skill,displacement,
    routes[i].map(p=>[p.name,p.lore,...p.effects])])
  const paths=lines.map(l=>l[4])
  const milestones=lines.map((_,i)=>nonCommercial(i)?[]:i===PRODUCT.CODE?[1,2,3,4]:limit(i)>1?[1,limit(i)]:[1])
  const acquisitionBonus=(id,level)=>1+Math.max(0,maturity(id,level)-1)*.12
  const stageFor=(id,k)=>step(id,k).tier>=6?2:step(id,k).tier>=4?1:0
  const maxLevel=7 // Economic maturity scale, independent of route length.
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

  const budgets=productBudgets.map(([h,c,fee,weekly,weeks,field])=>({
   h,c,fee,weekly,weeks,field,scale:field?h*.19+c*.085:1,maxH:Math.max(5,h*2),maxC:Math.max(9,c*2)
  }))
  // Internal hardware has no sales to cover a commercial rollout.
  const hardware=budgets.map((b,t)=>t===4?{...b,fee:360,weekly:14}:t===6?{...b,fee:1200,weekly:24}:b)
  const productBudget=(id,k)=>(internal(id)?hardware:budgets)[step(id,k).tier]
  // Keep the same tuple for the weekly simulation and unlock reports. Name both
  // projects here so a change of level on a line cannot move a combination.
  function pair(name,a,b,effect){
   return [name,owner[a].id,owner[a].k+1,owner[b].id,owner[b].k+1,effect]
  }
  const combos={
   drill:pair('救援演练','T2','N2','把真实出警记录改编成实训课程。职业教育和公共服务获客各 +15%。'),
   idol:pair('虚拟偶像','G3','C5','数字分身出演连续剧。AI 影像的付费收入 +20%。'),
   drama:pair('互动影视','G3','C3','观众能和剧中角色继续聊天。情感陪伴获客 +25%。'),
   lesson:pair('沉浸式教育','G4','C4','学生可以走进课本里的场景。私人导师获客 +25%。'),
   feed:pair('个性化媒体','G4','C2','个人助理按用户兴趣制作视频简报。个人助理获客 +20%。'),
   press:pair('因材施教','C2','C4','学生增长速度翻倍。'),
   auto:pair('自动排产','X12','X1','产品周研发费共降低 35%，含 AI 员工的折扣。'),
   human:pair('增强学习','X7','X10','人类负责人各项能力 +10。'),
   settlers:pair('星际移民','X9','X13','每 13 周移民从 100 人增至 300 人。')
  }
  return {
    PRODUCT, MARKET, SKILL, labCount, productJob, productId, startingSkills, stages, skills, research,
    markets, products, paths, milestones, maxLevel, stageFor, combos, endings, scales, productBudget,
    acquisitionBonus, routes, owner, unlocked, bonus, limit, step, requires, missing, maturity, world, internal, nonCommercial, worlds, worldSpecs, worldById
  }
})()
if (typeof module !== 'undefined') module.exports = GameCatalog
