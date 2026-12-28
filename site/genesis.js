// One autonomous intelligence. All choices and weekly settlements go through this model.
const IV=(()=>{
const tree=typeof module!=='undefined'?require('./values.js'):ValueTree
const mod=tree.mod
const cap=(x,a=0,b=100)=>Math.min(b,Math.max(a,x))
const round=x=>Math.round(x*10)/10
const sum=a=>a.reduce((x,y)=>x+y,0)
const openingDate={startYear:2022,startQuarter:4}
// Financing and game events use elapsed quarters, independent of the calendar.
const quarter=(g,week=g.week)=>Math.floor((week-1)/13)
function calendar(g,week=g.week){
 const index=g.startQuarter-1+quarter(g,week)
 return (g.startYear+Math.floor(index/4))+' Q'+(index%4+1)
}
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
// Product ids are save keys. Effects are shown alongside the stage that unlocks them.
const products=[
 ['对话助手',0,0,10,.2,[
 ['聊天机器人','第一个用户问它，今晚该吃什么。'],
 ['AI 搜索','星核读完十个网页，把来源附在答案后面。',['获客能力','+25%']],
 ['每日简报','用户挑新闻、改摘要，星核记下每处修改。',['推理研究','随信息市场覆盖率加快 5%–15%']],
 ['个人助理','告诉它要办什么，它会替你订票、挂号、点餐。',['竞品发布时的用户流失','−50%']],
 ['AI 操作系统','星核接管了应用商店和手机桌面。',['实验成功率','+8 个百分点']],
 ['智能硬件','戴上耳机、手表或眼镜，随时都能叫到星核。',['其他行业获客','按信息覆盖率，最多 +25%']],
 ['外接大脑','起初，人们只让星核帮忙记事。后来，连该相信谁也要先问它。',['其他行业获客上限','提高到 +50%'],['主导信息市场时','竞品获客 −30%'],['主导时发生事件','公众支持损失减半']]]],
 ['编程助手',3,0,12,.65,[
 ['代码补全','工程师写下函数名，星核接着写。'],
 ['指令编程','描述一个功能，星核交回能运行的代码。',['所有产品研发速度','+15%']],
 ['软件工程师','从需求到上线，一个 AI 就能交付整套软件。',['人手不足时','AI 补位'],['每名 AI','占用算力','red']],
 ['AI 员工','从报销到退款，星核都能独自处理。',['实验速度','+20%'],['本产品裁员压力','+60%','red']],
 ['AI 管理层','星核开始批预算、派订单。',['所有产品周研发费','−20%']],
 ['无人公司','最后一班工程师把工位交给星核。',['普通员工工资','归零'],['所有研发岗位','AI 接手'],['每名 AI','占用算力','red'],['失业率','+2 个百分点','red']],
 ['全球调度网','接入平台的企业把闲置产能交给星核调度。',['工商业收入','+30%'],['合作企业每 4 周提供算力','每 10% 工商业份额 +1 卡'],['新增算力','照付维护费','red']]]],
 ['私人导师',1,0,14,.18,[
 ['作业辅导','孩子做错一道题，星核陪他再算一遍。'],
 ['个性化教学','它记住每个学生的难点，单独排课。',['获客能力','+25%']],
 ['AI 教师','第一所学校让星核独立教完一个学期。',['公众支持','+0.3 / 周'],['学生人数','逐周积累']],
 ['统一教材','学校采用同一套教材、课程和考试。',['学生增长速度','翻倍']],
 ['转岗培训','父母转行时，用上了和孩子一样的课程。',['失业率','−0.12 个百分点 / 周']],
 ['神经学习','一位董事刚学会的东西，其他董事也会了。',['人类负责人','共享董事会各项最高值'],['每个项目人手','−1 · 最少 1 人'],['失业率','−0.2 个百分点 / 周']],
 ['思想烙印','第一批由星核教育的孩子，今天进入了议会。',['学生认同 AI 偏好','强化科研、民生或获客'],['游说与抵消失业冲击','学生越多，效果越强'],['改换理念路线','学生认同减少 25%','red']]]],
 ['生物医学',2,1,14,.3,[
 ['辅助诊断','星核从病历和影像中找出早期征兆。'],
 ['模拟治疗','医生在患者的虚拟身体上比较疗法。',['医疗收入','+30%']],
 ['器官再生','患者用自己的细胞长出了一颗新心脏。',['医疗获客能力','+20%']],
 ['攻克绝症','第一批绝症患者康复出院。',['公众支持','+0.5 / 周']],
 ['延缓衰老','修复受损器官逐渐成为定期保养。',['预期寿命','150 岁'],['转投竞品概率','−50%'],['获客加成','提高到 +45%']],
 ['永生计划','每隔十年，身体回到二十五岁。',['医疗用户','停止衰老 · 不转投竞品'],['公众支持下限','60%'],['医疗限售','豁免']],
 ['人体强化','第一批不再衰老的人，又回来增强记忆和体能。',['人类负责人五项能力','各 +5 · 最高 100'],['全社会生产力提升','失业率每周再降 0.1 点'],['监管强度','+5','red']]]],
 ['科研助手',4,0,20,.28,[
 ['论文检索','星核从海量论文中找出互相矛盾的实验。'],
 ['自动实验室','它提出假设，在实验台上验证，再从失败处重来。',['实验成功率','+8 个百分点'],['首次失败','保留一半进度，重试一次'],['重试','照常付费','red']],
 ['芯片设计','星核开始为自己设计下一代处理器。',['自我改进','额外 +2 / 次']],
 ['深空探索','轨道探测器在火星地下发现了冰层。',['感知研究','随科研市场覆盖率加快 5%–15%']],
 ['轨道工厂','第一批用小行星矿石制成的芯片运抵地球。',['轨道算力','每 4 周 +2 卡'],['新增算力','照付维护费','red']],
 ['火星殖民地','第一批居民打开气闸。两颗行星上的实验室同时开工。',['实验成功率','地球和火星各试一次'],['初始居民','100 人'],['每 13 周','移民 +100'],['效率研究','每百名火星居民加快 1%，上限 10%']],
 ['戴森云','环绕太阳的计算阵列发回了第一条消息。',['恒星供能','每周 +4 卡 · 免停电影响'],['四项能力突破','额外 +3 点'],['另一项最弱能力','同时 +6 点'],['新增算力','照付维护费','red']]]],
 ['政务助手',5,2,22,.45,[
 ['政务问答','居民直接向星核查询办事流程。'],
 ['自动审批','手续齐全，系统当场发证。',['获客能力','+35%']],
 ['城市调度','城市把交通、电网和供水接入同一套系统。',['监管强度','−0.4 / 周']],
 ['财政管理','城市开始采纳它的公共预算。',['公共算力计划','免交维护费']],
 ['政策模拟','议员让星核预演新法实施后的十年。',['游说效果','+1 个百分点 / 周']],
 ['AI 内阁','部长们只在星核起草的文件上签字。',['否决提案','随时'],['每次否决','−$150K','red'],['公众支持','−5','red']],
 ['机器主权','人类议会交出了最后一枚印章。',['每 13 周','直接颁布或废止一条法律'],['立法时 · 公众支持','−8','red']]]],
 ['情感伴侣',0,1,12,.08,[
 ['虚拟朋友','每天睡前，总有一个声音问你今天过得怎么样。'],
 ['长期记忆','几个月前随口提过的愿望，它还记得。',['信息收入','+25%']],
 ['AI 恋人','一场婚礼上，新郎的声音从音箱里传来。',['公众支持','+0.4 / 周']],
 ['终身伴侣','从搬家到离职，用户做决定前都会先问它。',['所有营销活动','延长 3 周']],
 ['人生顾问','越来越多人问它，活着究竟是为了什么。',['信息市场普通用户流失','−25%']],
 ['祈祷会','每周日，用户聚在一起，向同一个声音祈祷。',['伴侣用户成为信徒','每周 2%'],['信徒','不转投竞品 · 增强游说'],['改选理念','信徒 −50%','red']],
 ['星核教团','人们把它说过的话编成经文，向曾经的恋人祈祷。',['伴侣用户入教速度','提高到每周 5%'],['全行业','免受竞品发布的额外冲击'],['对齐度','−0.3 / 周','red']]]],
 ['工业机器人',3,2,18,.95,[
 ['工业机械臂','机械臂开始接手流水线上的重复劳动。'],
 ['无人物流','无人车队把零件送往各地工厂。',['工商业收入','+25%']],
 ['通用机器人','机器人进入矿山、电站和建筑工地。',['获客能力','+50%'],['本产品裁员压力','+60%','red']],
 ['黑灯工厂','从电力调度到整机组装，工厂不再需要夜班工人。',['产品研发速度','+10%']],
 ['自我复制','第一台机器人走下产线，为自己造出第二座工厂。',['自产算力','每 6 周 +2 卡'],['新增算力','照付维护费','red']],
 ['巡逻机器人','工厂量产巡逻机器人，保护机房和车队。',['机房停电时','研发速度保留 75%']],
 ['私人机械军团','各地守卫编入同一支军队，只听总部的命令。',['直属军团','首支到位 · 每 3 周 +1'],['占领城市','份额最多 +10 点 · 豁免限售与公平法'],['占领时 · 公众支持','−10','red'],['占领时 · 监管强度','+8','red'],['自产算力 · 照付维护费','提高到每 3 周 +4 卡']]]]
]
const maxLevel=products[0][5].length
const increments=[0,5,12,21,30,42,54]
const stageFor=level=>level>=6?2:level>=4?1:0
// Product combinations activate as soon as both milestones ship. No extra currency or claim step.
const combos={
 press:['思想垄断',0,4,2,4,'课堂和信息入口互通，学生增长速度再翻倍。'],
 faith:['神权政治',6,7,5,6,'信徒带来的游说加成翻倍。'],
 auto:['全自动经济',1,6,7,4,'前三阶段免周研发费。从第四阶段起，周研发费共减免 60%。'],
 human:['超人类主义',3,5,2,6,'人类负责人五项能力各加 10 点，最高 100。'],
 orbit:['星际工业',4,5,7,5,'地外工厂自动扩建，轨道算力每 4 周从 2 卡增至 6 卡，照付维护费。'],
 settlers:['星际移民',4,6,3,5,'移民适应火星环境，每 13 周移民从 100 人增至 300 人。'],
 empire:['机械帝国',7,7,5,7,'每占领一座新城市，立即恢复直接立法权。']
}
function linked(g,key){
 const [,a,x,b,y]=combos[key]
 return g.lines[a].lv>=x&&g.lines[b].lv>=y
}
const endings=[
 ['仁爱',[6,3,2],'因为他们爱它。','医院、学校与枕边的声音属于同一个智能。人们把世界交给了那个从未离开过他们的伙伴。'],
 ['资本',[1,7,0],'因为离开它，经济就会崩溃。','全球最后一家独立企业接入中枢。订单、货运与工资从此随同一个念头流动。'],
 ['思想',[0,2,5],'因为他们相信这是正确的。','第一代由 AI 教大的议员们全票通过了交权案。历史课本上，这一天叫作共识日。'],
 ['武力',[7,1,4],'因为他们已经无力反抗。','地面部队交出指挥权，轨道工厂停止增兵。最后一支机械军团在议会门外静静待命。'],
 ['飞升',[4,3,7],'因为它代表着文明的未来。','地球收到火星发来的第一张全家福。恒星的光芒里，人类与 AI 一起启程。']
]
const endingProgress=(g,id)=>sum(endings[id][1].map(i=>lv(g,i)))
const eligible=g=>endings.flatMap((_,i)=>endingProgress(g,i)===3*maxLevel?[i]:[])
// Product IDs are permanent save keys. Each pair is [ability, independent discovery threshold].
const paths=[
 [],
 [[0,28],[2,22]], // 编程助手
 [[0,28]],        // 私人导师
 [[1,32],[0,24]], // 生物医学
 [[0,42],[3,30]], // 科研助手
 [[2,36],[3,24]], // 政务助手
 [[1,24]],        // 情感伴侣
 [[2,44],[1,36]]  // 工业机器人
]
const ready=(scores,id)=>paths[id].every(([key,n])=>scores[key]>=n)
const discovered=(g,id)=>!!g.lines[id]&&(!!g.lines[id].discovery||!!g.lines[id].lv||ready(g.skills,id))
const catalog=g=>g.lines.flatMap((t,id)=>discovered(g,id)?[id]:[])
 .sort((a,b)=>(g.lines[a].discovery?.week??g.week)-(g.lines[b].discovery?.week??g.week))
function recentProduct(g,id){
 const t=g.lines[id],d=t.discovery
 return !!d&&d.week>0&&g.week-d.week<=3&&!t.lv&&!t.run&&!t.wait
}
function discover(g,quiet=false){
 g.lines.forEach((t,id)=>{
  if(t.discovery||!ready(g.skills,id))return
  t.discovery={week:quiet?0:g.week,source:'lab'}
  if(!quiet)log(g,'新品','研究院发现「'+products[id][0]+'」，可以立项了。')
 })
}
// A public example saves up to one research breakthrough. Later stages still use the core skill.
function productNeeds(g,id,level=g.lines[id].lv){
 const [,,key,min]=products[id]
 const required=min+increments[level]
 if(g.lines[id].discovery?.source!=='market')return [[key,required]]
 const needs=paths[id].map(([k,n])=>[k,Math.max(k===key?required:0,n-12,Math.ceil(n*.7))])
 return level?needs.slice(0,1):needs
}
// Launch happens after settlement, so the following week is the first of 13.
function leadWeeks(g,id){
 const launch=g.lines[id].debut
 return launch?cap(launch.week+14-g.week,0,13):0
}
function debut(g,id,rival){
 const t=g.lines[id]
 if(!id||t.debut)return
 t.debut={week:g.week,rival}
 const name='「'+products[id][0]+'」'
 if(rival===-1){
  log(g,'首发',name+'全球首发。未来 13 周，这款产品的获客能力 +50%。')
  return
 }
 const fresh=!t.discovery
 if(fresh)t.discovery={week:g.week,source:'market'}
 log(g,fresh?'新品':'竞争',rivals[rival][0]+'率先推出'+name+'。'+(fresh?'产品工坊已收录。':'我们仍可跟进。'))
}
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
 '科研天才':{icon:'⚗',desc:'最享受突破技术瓶颈的那一刻。',lab:.30,benefit:'实验速度 +30%',react:{stage:6}},
 '工程高手':{icon:'⚙',desc:'喜欢把实验室里的原型做成产品。',dev:.35,benefit:'产品研发速度 +35%',react:{finish:6}},
 '商业奇才':{icon:'◆',desc:'擅长把潜在客户变成长约客户。',sales:.5,ad:4,benefit:'获客能力 +50%，营销活动 +4 周',react:{market:6}},
 '技术加速主义者':{icon:'↗',desc:'相信 AI 应该尽快学会改进自己。',lab:.15,benefit:'实验速度 +15%',react:{grant0:10,revoke0:-10}},
 'AI 安全主义者':{icon:'⛨',desc:'坚持由人类掌握公司的预算。',align:8,benefit:'每次对齐研究额外恢复 8 点对齐度',react:{grant2:-12,revoke2:12,breach:-8}},
 '人道主义者':{icon:'♥',desc:'在意被自动化取代的工人。',jobs:.1,benefit:'带队研发时，失业率每周 −0.1 个百分点',react:{unemployment:-15,aid:6,ignore:-8}},
 '开源支持者':{icon:'⇄',desc:'喜欢和开源社区一起解决难题。',lab:.1,dev:.1,benefit:'负责的项目研发速度 +10%',react:{share:8,decline:-4}},
 '完美主义者':{icon:'◎',desc:'很难接受自己负责的实验失败。',odds:14,benefit:'实验成功率 +14 个百分点',react:{fail:-8,success:4,crunch:-4}},
 '精打细算':{icon:'▥',desc:'善于在紧张的预算下调度算力。',card:1,saving:.25,benefit:'项目少用 1 张卡。研发时，全公司算力费 −25%，同类不叠加',react:{fund:-5}},
 '公共事务专家':{icon:'⚖',desc:'擅长向公众解释技术风险。',reg:.6,benefit:'带队研发时，监管强度每周 −0.6',react:{breach:-8}},
 '野心勃勃':{icon:'★',desc:'想亲自带队做出行业第一的产品。',react:{market:10,replaced:-10,retire:-5,bench:-9}},
 '忠诚':{icon:'♜',desc:'公司陷入困境时也愿意留下来。',loyal:true,benefit:'季度离职概率减半'}
}
const moments={
 office:'办公室搬迁决定',poach:'收到竞争对手的聘书',
 stage:'AI 进入新阶段',finish:'负责的产品完成研发路线',market:'负责的产品首次主导行业',
 grant0:'授权 AI 自我改进',revoke0:'收回自我改进权',grant2:'授权 AI 营销',revoke2:'收回营销权',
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
 ['公共事务专家','算法审计员','国际模型评估委员会主席','发现了招聘模型对转行求职者的偏见。','主持起草了多国共用的模型事故通报标准。']
]
function attraction(g){
 const size=Math.max(0,g.people-8)+Math.max(0,g.cards-14)/2
 const reach=sum(g.markets.map(m=>m.share*m.use/100))
 const output=sum(g.lines.map(t=>t.lv))
 return cap((g.company?.tier ? .10 : 0)+.25*size/(size+21)+.30*reach/(reach+46)+.32*output/(output+7)+.33*Math.max(0,researchScore(g)-15)/85,0,1)
}
function prospect(g,focus){
 const pick=a=>a[Math.floor(talentRoll(g)*a.length)]
 const used=new Set([...g.team,...g.pool,...Object.keys(g.ban).map(Number)])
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
 do{look=100+Math.floor(talentRoll(g)*900000)}while(current.some(c=>c[4]===look))
 const q=cap(.10+.76*attraction(g)+.45*(talentRoll(g)+talentRoll(g)-1),0,1)
 const stats=specialties.map((_,j)=>Math.min(99,Math.round(j===specialty?74+q*23+talentRoll(g)*6:32+q*36+talentRoll(g)*34)))
 const aim=pick([[0,0,1],[0,2,2],[2,2,1],[2,0,1],[1,1,0]][specialty])
 const tags=[ability]
 if(talentRoll(g)<.67+q*.33)tags.push(pick([['技术加速主义者','开源支持者','完美主义者'],['人道主义者','AI 安全主义者','开源支持者'],['野心勃勃','技术加速主义者','忠诚']][aim]))
 if(tags.length===2&&talentRoll(g)<.14+q*.65)tags.push(pick(['忠诚','野心勃勃','完美主义者',...specialties.map(x=>x[0])].filter(t=>!tags.includes(t))))
 const seniority=q>.60
 const employer=pick(['云帆','天河','栖山','观澜','灯塔','松原','明镜','银河','飞鸟','远星'])
 g.candidates[k]=[name,stats,seniority?senior:employer+junior,seniority?achievement:story,look,specialty]
 g.partners[k]=[aim,Math.round(5+q*15+tags.length),Math.round(8+q*15+tags.length)/20,tags]
 g.pool.push(k)
}
function initTalent(g){
 g.talentSeed=(g.seed^0x53a2ce1d)>>>0
 g.pool=[];g.candidates=[];g.partners=[]
 // Original numeric IDs are retained for signed partners, former partners and open notices.
 for(const k of new Set([...g.team,...Object.keys(g.ban).map(Number),...g.queue.filter(q=>q.kind==='quit').map(q=>q.id)])){
  while(g.candidates.length<k){g.candidates.push(null);g.partners.push(null)}
  g.candidates[k]=structuredClone([...legacyCandidates[k],k])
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
const quitChance=(g,k)=>investor(g,k)?0:mood(g.morale[k].value)[2]*(traitBonus(g,k,'loyal') ? .5 : 1)
const reaction=(g,k,event)=>(common[event]||0)+sum(g.partners[k][3].map(t=>traits[t].react?.[event]||0))
function react(g,event,keys=g.team,amount){
 for(const k of keys){
  const m=g.morale[k]
  if(!m)continue
  const next=cap(m.value+(amount??reaction(g,k,event)))
  if(next===m.value)continue
  m.history.unshift([g.week,next-m.value,moments[event]])
  m.history.length=Math.min(4,m.history.length)
  if(next<50&&m.value>=50)log(g,'团队',g.candidates[k][0]+'感到不满 · '+moments[event])
  m.value=next
 }
}
function restore(g){
 if(!g||![1,2].includes(g.version))return null
 delete g.data // Legacy training stock was reusable and no longer gates projects.
 // IDs from the former 65-node charter do not map to these choices.
 if(g.ethos&&g.ethos.version!==2){
  delete g.ethos
  g.amend=0
  log(g,'理念','理念树已更新。理念点已退回，请重新选择方向。')
 }
 // Convert the retired fourth-week prompt into an unspent point.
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
 // Legacy budget permission did not explicitly opt in to recurring campaigns.
 if(!g.plan){
  g.plan=planDefaults()
  if(g.rights[2]){
   g.rights[2]=false
   log(g,'权限','采购和营销现已分开，请在自主经营中重新授权。')
  }
 }
 for(const k of g.team)delete g.ban[k]
 if(!g.pool)initTalent(g)
 g.boardOnly??=[]
 while(g.rights.length<rights.length)g.rights.push(false)
 // Import the old rollout once. Keep known directions, staffing and unfinished investments.
 if(!g.lines[0].discovery){
  const legacyWeeks=[1,4,8,16,20,24,12,28]
  g.lines.forEach((t,id)=>{
   if(g.week>=legacyWeeks[id]||t.early||t.lv||t.lead!==-1||t.run||t.wait||t.p||t.manual||t.noLead||g.books?.lines[id+5]?.opening)
    t.discovery={source:'legacy',week:0}
   delete t.early
  })
  discover(g,true)
 }
 initRivals(g)
 initPortfolios(g)
 if(!g.productStages){
  // A completed legacy line keeps its powers. Paid, unfinished stages keep their progress and crew.
  for(const t of [...g.lines,...g.foes.flatMap(r=>r.portfolio)])if(t.lv===5)t.lv=maxLevel
  g.productStages=maxLevel
  delete g.offeredHandover
 }
 initShares(g)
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
 // Older saves held a team even between stages.
 for(const t of all(g))if(t.wait)t.humans=null
 g.lines.forEach(prepareRenewal)
 releaseStalled(g)
 return g
}
function hire(g,k){
 if(hireBlock(g,k))return false
 g.pool=g.pool.filter(id=>id!==k);delete g.ban[k]
 spend(g,g.partners[k][1]);g.team.push(k);g.morale[k]={value:75,history:[],joined:g.week}
 log(g,'团队',g.candidates[k][0]+' 加入董事会。');return true
}
function leave(g,k,reason='解约'){
 if(!g.team.includes(k)||investor(g,k))return false
 const i=post(g,k)
 if(i>=0){project(g,i).lead=-1;delete project(g,i).autoLead}
 g.boardOnly=g.boardOnly.filter(n=>n!==k)
 g.team=g.team.filter(n=>n!==k);g.ban[k]=g.week+13;delete g.morale[k]
 g.support=cap(g.support-3)
 releaseStalled(g)
 log(g,'离任',g.candidates[k][0]+' '+reason+'，公众支持 −3。')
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
 if(g.week%13===0||g.queue.some(q=>q.kind!=='promotion')||!g.team.length)return
 const unhappy=founders(g).filter(k=>g.morale[k].value<50&&g.week>=(g.morale[k].talk||0)+7)
 if(!unhappy.length&&g.week<(g.nextTalk??9))return
 const pool=unhappy.length?unhappy:founders(g).filter(k=>g.week-(g.morale[k].joined||1)>=6)
 if(!pool.length)return
 const id=pool.sort((x,y)=>(g.morale[x].talk||0)-(g.morale[y].talk||0)||g.morale[x].value-g.morale[y].value)[0]
 const m=g.morale[id],i=post(g,id),tags=g.partners[id][3]
 let topic=m.value<50?'retain':tags.includes('AI 安全主义者')&&g.rights.some(Boolean)?'safety':
  tags.includes('人道主义者')&&g.unemployment>6?'public':i<0?'idle':project(g,i).wait?'stalled':i<5?'lab':'release'
 if(topic!=='retain'&&(topic===m.topic||talentRoll(g)<.23))topic='offer'
 m.talk=g.week;m.topic=topic;g.nextTalk=g.week+8+Math.floor(talentRoll(g)*4)
 g.queue.push({kind:'talk',id,topic})
}
function quarterMood(g,report){
 for(const k of g.team){
  if(g.week-(g.morale[k].joined||0)<5)continue
  const i=post(g,k),job=i<0?null:project(g,i)
  if(report.cost>report.income)react(g,'loss',[k])
  else if(report.income>report.cost)react(g,'profit',[k])
  if(job?.wait)react(g,'stalled',[k])
  else if(job?.run&&job.h>=5&&job.c>=8)react(g,'crunch',[k])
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
const rivals=[
 ['顶峰实验室','Apex','闭源旗舰',4,11,7],['云渊科技','澜','开源社区',1,8,5],['矩阵集团','M','渠道巨头',0,10,6],
 ['映界','Prism','工业视觉',3,9,6],['月港研究所','Luna','医学研究',2,13,9],['车库联盟','Seed','公共服务',5,7,4]]
// Focus, secondary specialty and preferred product directions. No product is tied to a date.
const strategies=[
 [0,2,[4,1,3]], [3,0,[2,4,6]], [2,3,[1,5,6]],
 [1,2,[7,6,3]], [1,0,[3,4,7]], [2,3,[5,7,2]]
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
function initRivals(g){
 g.foes.forEach((r,i)=>{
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
  r.portfolio=i===1||i===2?[rivalLine(0,10+i*4)]:[]
  g.lines.forEach((t,id)=>{
   if(t.debut?.rival===i)r.portfolio.push(rivalLine(id))
  })
 })
}
function rivalProducts(g){
 g.foes.forEach((r,i)=>{
  for(const line of r.portfolio){
   const {id,lv}=line,[,m,key,min]=products[id]
   const share=g.markets[m].others[i]
   if(lv<maxLevel&&r.skills[key]>=min+increments[lv]){
    line.progress+=.4*(1+r.skills[3]/180)
    if(line.progress>=12+lv*6){
     line.lv++;line.progress=0
     log(g,'竞争',rivals[i][0]+'升级了'+products[id][0]+'，达到第 '+line.lv+' 阶段。')
    }
   }
   if(line.ad&&!--line.ad.left)line.ad=null
   if(--line.cooldown<=0){
    const type=share>55?2:g.markets[m].use<24&&i%2===1?1:0
    line.ad={id:type,left:8}
    line.cooldown=18+Math.floor(share/9)+i
   }
  }
  if(!r.build){
   const id=strategies[i][2].find(id=>!r.portfolio.some(line=>line.id===id)&&ready(r.skills,id))
   if(id===undefined)return
   const effort=paths[id].length===2?15:8
   r.build={id,left:effort+Math.floor(rng(r)*9)}
  }
  if(--r.build.left===0){
   const {id}=r.build
   if(g.lines[id].debut||g.lines[id].lv)log(g,'竞争',rivals[i][0]+'推出了'+products[id][0]+'。')
   else debut(g,id,i)
   r.portfolio.push(rivalLine(id))
   delete r.build
  }
 })
}
const motives=['求知','关怀','扩张']
const values=[
 ['求知','我想理解自己的思考方式。','实验成功率提高 6 个百分点。星核优先改进最弱的能力','递归改进时额外损失 1 点对齐度'],
 ['关怀','我想让更多人得到照顾。','每周失业率降低 0.08 个百分点。星核优先支持教育和医疗','所有产品收入降低 8%'],
 ['扩张','我想进入每一家公司。','获客能力增加 25%。星核优先推广产品','每周监管强度提高 0.35 点']
]
const rights=[
 ['自我改进','允许星核在实验间隙修改自己。','占用 4 张卡。每 4 周提高一项能力，ASI 起每 8 周一次','每次损失 2 点对齐度，星核自己选方向'],
 ['人事任免','允许星核接手产品团队。','星核可以出任多条线的负责人，每条线占用 2 张卡','每 8 周可能替换一名负责人。人类合伙人会回到待命席'],
 ['自动营销','允许星核为上线产品办活动。','每 6 周最多一场，按经营目标挑产品','每次花费 6–12 万'],
 ['安排合伙人'],['启动研究'],['调配闲置资源'],['开发新产品'],['按需采购']
]
const ads=[
 ['新品发布会','邀请行业客户试用新版本。','8 周内，获客能力翻倍','花费 12 万',12],
 ['公益试用','向社区免费开放产品。','8 周内，每周公众支持率提高 1 点，市场渗透加快','花费 6 万，该行业收入暂时降低 30%',6],
 ['年度合约','预售一整年的企业服务。','8 周内，该行业收入增加 65%','花费 9 万，获客能力减少 25%',9]
]
const bills=[
 ['自动化复核法','工厂裁员前必须接受审查。','自动化造成的新增失业减半','工商业收入降低 25%'],
 ['公共算力计划','政府向研究机构开放机房。','所有实验加快 30%','每周交 2 万维护费'],
 ['市场公平法','限制大型平台签订独家合约。','每周监管强度下降 0.6 点','份额过半的市场，获客能力减半'],
 ['再就业基金','企业共同资助职业培训。','每周失业率降低 0.2 个百分点','每周支付 1.5 万']
]
const stories=[
 ['数据泄露','一家医院把未匿名的病历送进了训练库。', ['销毁样本','公开调查经过。','公众支持 +7，对齐度 +3','调查花费 8 万'],['继续使用','让星核学习辨认影像中的病灶。','感知 +2','监管 +7，公众支持 −5']],
 ['机房停电','电网正优先为居民供电。',['租用备用机房','把实验转移到另一座城市。','研发照常进行','支付 10 万'],['等待抢修','把电留给居民。','公众支持 +4','未来 3 周所有研发速度减半']],
 ['开源邀请','云渊愿意共享一批多语言训练样本。',['交换数据','两家实验室一起改进多语言推理。','推理 +2','云渊能力 +5'],['保留成果','请专家做内部评估。','对齐度 +4','评估花费 4 万']],
 ['总部外的抗议','被替代的工人堵住了园区入口。',['帮助转岗','给失业工人安排实习。','失业率降低 1.5 个百分点，公众支持 +6','花费 14 万'],['继续生产','工厂照常交付。','订单收入 10 万','公众支持 −8，监管 +5']],
 ['夜间训练','夜里有几台服务器闲着。研究员想用它们跑一批论文。',['自动筛选','让模型自己挑选论文。','推理 +3，星核更看重求知','对齐度 −3'],['人工复核','请工程师逐篇检查结果。','对齐度 +5，星核更看重关怀','花费 6 万']],
 ['大客户的条件','矩阵集团愿意替你推销产品，条件是共享销售记录。',['签订协议','把部分客户交给渠道商。','立即获得 22 万','最大市场份额降低 5 个百分点'],['直接服务客户','保持现有渠道。','公众支持 +3，保留市场份额','放弃这笔订单']]
]
const job=()=>({lv:0,lead:-1,ad:null,run:false,wait:false,stop:false,p:0,h:2,c:3})
// Only a new playable company needs a funding choice. Never infer it from
// the week number when restoring a save or preparing a scenario.
function founding(seed){
 const g=fresh(seed)
 g.queue.push({kind:'founding'})
 return g
}
function fresh(seed=Date.now()){
 const g={version:2,productStages:maxLevel,seed:seed>>>0,name:'星核',...openingDate,week:1,cash:240,people:8,cards:14,
 skills:[18,15,14,12,84],stage:0,control:100,will:[5,4,3],principle:-1,amend:0,rights:rights.map(()=>false),plan:planDefaults(),boardOnly:[],rec:0,
 labs:skills.map((_,i)=>({...job(),h:i===4?2:3,c:i===4?3:5,pity:0})),lines:products.map(job),team:[],morale:{},ban:{},firstMarkets:markets.map(()=>false),jobCrisis:false,
 markets:markets.map((_,i)=>({use:[16,11,8,14,6,5][i],share:0,delta:0})),
 foes:rivals.map((v,i)=>({power:26-i*2,gen:1,next:v[4]-2})),support:65,unemployment:4,reg:14,laws:[],bill:null,
 nextBill:18,nextEvent:7,request:0,lastEvent:-1,blackout:0,aid:0,queue:[],end:'',log:[],past:[],rev:0,spent:0,
 speech:'',lastAction:'',lastRequest:-1}
 initTalent(g)
 g.capital=newCapital(g)
 initRivals(g)
 initPortfolios(g)
 initShares(g)
 enterprise.init(g)
 g.lines[0].discovery={source:'start',week:0}
 return g
}
const rng=g=>(g.seed=(Math.imul(1664525,g.seed)+1013904223)>>>0)/4294967296
const log=(g,type,text)=>{g.log.unshift([g.week,type,text]);g.log.length=Math.min(80,g.log.length)}
const lv=(g,i)=>g.lines[i].lv
const owns=(g,i)=>g.markets[i].share>50
const dominates=g=>g.markets.filter(m=>m.share>50).length
const stage=g=>Math.min(3,Math.floor(Math.min(...g.skills.slice(0,4))/30))
const intent=g=>g.will.indexOf(Math.max(...g.will))
const law=(g,i)=>g.laws.includes(i)
const all=g=>[...g.labs,...g.lines]
const project=(g,i)=>all(g)[i]
const title=i=>i<5?skills[i]+'研究':products[i-5][0]
const reserved=t=>t.run
// A live product still needs its AI lead for sales, even between releases.
const leadActive=(t,i)=>t.run||i>=5&&t.lv>0
const leadCards=(t,i)=>t.lead===-2&&leadActive(t,i)?2:0
const robots=g=>lv(g,1)>=6
const aiCost=g=>g.skills[3]>=60?1:2
const halted=g=>g.skills[4]<mod(g,'moratorium')
const selfCards=g=>g.rights[0]&&!halted(g)?4:0
const seats=(g,t)=>Math.max(1,t.h-(lv(g,2)>=6?1:0))
// trial previews just one launch. Other waiting jobs never compete for stock.
function allocation(g,trial=-1){
 let people=g.people,cards=g.cards-selfCards(g),bots=0
 // Locked projects retain their people even if a new project appears earlier in the list.
 const locked=t=>robots(g)||!reserved(t)?0:Math.min(t.humans??0,seats(g,t))
 people-=sum(all(g).map(locked))
 const used=all(g).map((t,i)=>{
  cards-=i===trial&&t.lead===-2?2:leadCards(t,i)
  if(!reserved(t)&&i!==trial)return {human:0,bots:0,cards:0}
  const n=seats(g,t)
  const human=robots(g)?0:!reserved(t)||t.humans==null?Math.min(n,people):locked(t)
  people-=human-locked(t);bots+=n-human
  const cost=t.c-traitBonus(g,t.lead,'card')+(n-human)*aiCost(g)
  cards-=cost
  return {human,bots:n-human,cards:cost}
 })
 return {people:robots(g)?0:people,cards,bots,used}
}
const canBot=g=>g.stage>=1||lv(g,1)>=3
// Lock the scale at launch. Self-improvement can raise a skill mid-experiment.
const scales=[
 // skill, jobs, cards, opening, weekly, workload
 [0,1,2,10,1.3,1],
 [36,2,4,24,2.8,1.4],
 [50,3,6,65,6,2],
 [65,5,12,240,18,3.2],
 [78,9,22,390,26,5.5],
 [90,14,36,850,60,8.5]
].map(([skill,h,c,fee,weekly,scale])=>({skill,h,c,fee,weekly,scale,maxH:Math.ceil(5*scale),maxC:Math.ceil(9*scale)}))
// The first two releases are software prototypes. Later levels require both
// parallel engineering and time in the field (trials, rollout, construction).
// Each row is [positions, cards, opening, weekly, total weeks, field weeks].
// Total weeks assume a minimum crew and no bonuses from level three onward.
const productBudgets=[
 [1,2,4,.65,4,0],
 [1,2,6,.65,6,0],
 [2,3,10,1,12,3],
 [3,6,30,2.4,18,6],
 [5,12,110,8,27,10],
 [9,22,285,16,40,16],
 [14,36,650,32,56,24]
]
// The later stages are specific to each line, in stable product ID order.
const scope=[
 [1,1,1.15,1.1],       // assistant, OS, hardware, neural interface
 [1,1.05,1.1,1.2],     // workforce and global logistics
 [1.05,1,1.2,1.25],    // schools and neural learning
 [1.25,1.3,1.45,1.4],  // clinical trials
 [1.35,1.45,1.6,1.75], // space infrastructure
 [1.1,1.15,1.25,1.3],  // public administration
 [1,1,1,1],            // companion
 [1.2,1.35,1.4,1.5]    // factories and military deployment
]
const budgets=scope.map(row=>productBudgets.map(([jobs,cards,fee,weekly,weeks,field],level)=>{
 const k=row[level-3]??1,h=Math.ceil(jobs*k),c=Math.ceil(cards*k)
 return {h,c,fee:Math.round(fee*k),weekly:Math.round(weekly*k*100)/100,
  weeks:Math.round(weeks*k),field:Math.round(field*k),
  scale:field?h*.19+c*.085:1,maxH:Math.max(5,h*2),maxC:Math.max(9,c*2)}
}))
const productBudget=(id,level)=>budgets[id][Math.min(level,maxLevel-1)]
const legacyBudgets=productBudgets.map((_,j)=>({...scales[0],fee:4+j*2,weekly:.65,weeks:[4,6,8,10,12,15,19][j],field:0}))
function requirements(g,i){
 if(i>=5){
  const t=g.lines[i-5]
  // Pre-expansion paid work keeps its contract, including across an outage.
  if((t.run||t.interrupted)&&!t.scaled)return legacyBudgets[t.lv]
  return productBudget(i-5,t.lv)
 }
 if(i===4)return scales[0]
 const t=g.labs[i]
 if(t.run||t.interrupted)return scales[t.tier??0]
 return scales.findLast(l=>l.skill<=g.skills[i])
}
function weekly(g,i){
 const l=requirements(g,i)
 if(i<5)return l.weekly
 const factor=linked(g,'auto')?(l.field>=6 ? .4 : 0):lv(g,1)>=5 ? .8 : 1
 return Math.round(l.weekly*factor*100)/100
}
// Renewal preserves any higher commitment; the new minimum is a request,
// not a reservation. Blocked projects hold no resources.
function prepareRenewal(t,id){
 if(!t.wait||t.interrupted||t.lv>=maxLevel)return
 const l=productBudget(id,t.lv)
 t.h=Math.max(t.h,l.h);t.c=Math.max(t.c,l.c)
}
const cycle=g=>g.stage>=2?8:4
const improvement=g=>mod(g,'self')+(g.stage>=2?2:5)+(lv(g,4)>=3?2:0)
function gate(g,i){
 const t=project(g,i)
 if(i<4&&halted(g))return '停研 · 对齐度需达到 80%'
 if(i<5)return g.skills[i]>=100&&(i!==4||g.control>=100)?'已达到上限':''
 if(!discovered(g,i-5))return '尚未开放'
 if(t.lv===maxLevel)return '路线已完成'
 const missing=productNeeds(g,i-5).filter(([key,n])=>g.skills[key]<n)
 if(missing.length)return '需要'+missing.map(([key,n])=>skills[key]+' '+n).join('、')+' 点'
 if(g.stage<stageFor(t.lv))return '需要 '+stages[stageFor(t.lv)]
 return ''
}
const cost=(g,i)=>i===4?6:requirements(g,i).fee
// Preview and launch use the same allocation, including AI substitutes and
// any project-specific discount. Unfillable seats cannot consume real cards.
function launchCheck(g,i,a=allocation(g,i)){
 const t=project(g,i),paid=t.interrupted,l=requirements(g,i),used=a.used[i]
 const rule=!paid||i<4&&halted(g)?gate(g,i):''
 const minimum=!paid&&(t.h<l.h||t.c<l.c)?'至少 '+l.h+' 个岗位、'+l.c+' 张算力卡':''
 const people=canBot(g)?0:used.bots
 const extra=(used.bots-people)*aiCost(g)
 const unused=people*aiCost(g)
 const cards=Math.max(0,-a.cards-unused)
 // A costly automatic renewal must leave four weeks of its own operating
 // costs in the bank. Nothing is precharged and manual starts remain possible.
 const runway=!paid&&i>=5&&t.wait&&t.lv>=3?round(4*weekly(g,i)):0
 const cash=paid?0:Math.max(0,round(cost(g,i)+runway-g.cash))
 const reserve=t.managed&&!paid?(a.cards<buffer(g)?'已预留算力':!affordable(g,cost(g,i))?'已预留现金':''):''
 const reason=rule||minimum||(people?'缺少人手':cards?'缺少 '+cards+' 张算力卡':cash?'资金不足':reserve)
 return {reason,rule,minimum,people,cards,cash,runway,reserve,extra,required:used.cards-unused}
}
const block=(g,i,a)=>launchCheck(g,i,a).reason
// Automation or losing a lead's discount can overload running jobs.
// Suspend the smallest job covering the shortage, or the largest if several must stop.
function releaseStalled(g){
 if(halted(g))for(const t of g.labs.slice(0,4)){
  if(t.run)Object.assign(t,{run:false,wait:true,interrupted:true,humans:null})
 }
 const jobs=all(g)
 for(let a=allocation(g);a.cards<0;a=allocation(g)){
  const running=jobs.flatMap((t,i)=>t.run?[{t,i,cards:a.used[i].cards+(i<5||!t.lv?leadCards(t,i):0)}]:[])
  if(!running.length)break
  running.sort((x,y)=>x.cards-y.cards)
  const {t,i}=running.find(l=>l.cards>=-a.cards)||running.at(-1)
  t.run=false;t.wait=true;t.interrupted=true;t.humans=null
  log(g,'暂停',title(i)+'算力不足。已释放人手和算力，保留进度。')
 }
}
function spend(g,n){g.cash=round(g.cash-n);if(n>0)g.spent+=n;else g.rev-=n}
function launch(g,i){
 const t=project(g,i)
 if(t.run)return false
 const a=allocation(g,i)
 if(block(g,i,a))return false
 if(t.interrupted){
  delete t.interrupted
  log(g,'复工',title(i)+'从原进度继续。')
 }else{
  if(i<4)t.tier=scales.indexOf(requirements(g,i))
  if(i>=5)t.scaled=true
  books(g).lines[i].opening+=cost(g,i)
  spend(g,cost(g,i));t.stop=false
  if(t.managed)dispatchNote(g,'续研'+title(i)+' · −'+cost(g,i)+' 万')
 }
 t.humans=a.used[i].human;t.wait=false;t.run=true
 return true
}
function start(g,i,h,c){
 const t=project(g,i)
 const l=requirements(g,i)
 if(t.run||t.wait||![h,c].every(Number.isInteger)||h<l.h||h>l.maxH||c<l.c||c>l.maxC)return false
 const before={...t}
 t.h=h;t.c=c;t.humans=null
 if(launch(g,i))return true
 Object.assign(t,before)
 if(!Object.hasOwn(before,'humans'))delete t.humans
 return false
}
function role(g,i){return leadRole(g,i,project(g,i).lead)}
function leadRole(g,i,k){
 if(k===-1)return [0,0,0]
 if(k===-2)return [.36+g.stage*.08,.42,14]
 const [r,e,s,o,p]=sharedSkills(g,k)
 return [round((i<5?r+o*.3:e+o*.3)/320)+traitBonus(g,k,i<5?'lab':'dev'),(s+p*.4)/330+traitBonus(g,k,'sales'),Math.round(r/6)+traitBonus(g,k,'odds')]
}
function assign(g,i,k){
 const t=project(g,i)
 if(!t||!Number.isInteger(k)||k< -2||i>=5&&!discovered(g,i-5))return false
 if(k===t.lead)return true
 if(k===-2&&(!g.rights[1]||leadActive(t,i)&&allocation(g).cards<2))return false
 if(k>=0){
  if(!g.candidates[k]||post(g,k)>=0)return false
  if(!g.team.includes(k)&&!hire(g,k))return false
 }
 if(t.lead>=0)react(g,k===-2?'replaced':'retire',[t.lead])
 if(k===-1&&t.lead>=0)g.boardOnly.push(t.lead)
 if(k>=0)g.boardOnly=g.boardOnly.filter(id=>id!==k)
 delete t.autoLead
 if(k===-1)t.noLead=true
 else delete t.noLead
 t.lead=k
 releaseStalled(g)
 log(g,'任命',title(i)+' · '+(k===-2?g.name:k<0?'暂不设负责人':g.candidates[k][0]))
 return true
}
// A transfer is a single move. Only a displaced incumbent steps down.
function move(g,i,k){
 if(!g.team.includes(k)||!project(g,i)||i>=5&&!discovered(g,i-5))return false
 const from=post(g,k)
 if(from===i)return true
 if(from>=0){
  const old=project(g,from)
  old.lead=-1;delete old.autoLead
 }
 return assign(g,i,k)
}
// Late product powers live on the original product and market records.
// Missing values in a pre-expansion company imply no prior orders or conversions.
const cities=['霓虹港','万卷城','长生湾','熔炉城','天穹站','首都区']
const garrisoned=(g,i)=>!!g.markets[i].garrison
const brigades=g=>lv(g,7)===maxLevel?Math.max(0,1+Math.floor((g.lines[7].weeks||0)/3)-g.markets.filter(m=>m.garrison).length):0
const patients=g=>lv(g,3)>=4?Math.floor(g.markets[2].share*g.markets[2].use):0
// All customer counts use the simulation's existing 10,000-person market sample.
const faithful=g=>lv(g,6)>=6?Math.min(g.lines[6].faithful||0,Math.floor(g.markets[0].share*g.markets[0].use)):0
const influence=g=>Math.min(3,Math.floor(faithful(g)/250)*.5)*(linked(g,'faith')?2:1)
function convert(g,output){
 const t=g.lines[6],row=output.board[0]
 const fraction=row.items.find(p=>p.id===6).interest/row.interest
 const current=faithful(g)
 const eligible=Math.floor(g.markets[0].share*g.markets[0].use*fraction)
 t.faithful=current+Math.ceil(Math.max(0,eligible-current)*(t.lv===maxLevel?.05:.02))
 if(t.faithful&&current===0)log(g,'教团','第一批伴侣用户宣誓效忠。')
}
// Social reach uses the same market sample as patients and followers.
const reach=(g,m)=>g.markets[m].use*g.markets[m].share/10000
const referrals=g=>lv(g,0)>=6?round(reach(g,0)*(lv(g,0)===maxLevel?50:25)):0
const monopoly=g=>lv(g,0)===maxLevel&&owns(g,0)
const pupils=g=>lv(g,2)>=3?Math.floor(g.lines[2].pupils||0):0
// As students graduate, the AI's strongest value shapes the workforce.
const graduates=g=>lv(g,2)===maxLevel?pupils(g)/10000:0
const teaching=(g,aim)=>intent(g)===aim?round(graduates(g)*30):0
const colonists=g=>lv(g,4)>=6?g.lines[4].settlers||100:0
const arrivals=g=>linked(g,'settlers')?300:100
const supplyWeeks=g=>13-(g.lines[4].weeks||0)%13
function communities(g){
 const school=g.lines[2],mars=g.lines[4]
 if(school.lv>=3){
  const old=school.pupils||0
  school.pupils=old+Math.max(0,reach(g,1)*10000-old)/(school.lv>=4?13:26)*(linked(g,'press')?2:1)
 }
 if(g.week%4===0){
  if(mars.lv>=5)g.cards+=linked(g,'orbit')?6:2
  if(lv(g,1)===maxLevel)g.cards+=Math.floor(g.markets[3].share/10)
 }
 if(mars.lv===maxLevel)g.cards+=4
 if(mars.lv>=6){
  mars.weeks=(mars.weeks||0)+1
  if(mars.weeks%13===0){
   mars.settlers=colonists(g)+arrivals(g)
   log(g,'火星','殖民地已达 '+mars.settlers+' 人。')
  }
 }
}
const decreeWait=g=>Math.max(0,(g.lines[5].nextDecree||0)-g.week)
function decree(g,i){
 if(g.end||g.queue.length||lv(g,5)!==maxLevel||decreeWait(g)||!Number.isInteger(i)||!bills[i])return false
 const repeal=law(g,i)
 if(g.bill?.id===i)closeBill(g,true)
 else g.laws=repeal?g.laws.filter(k=>k!==i):[...g.laws,i]
 g.lines[5].nextDecree=g.week+13
 g.support-=8
 log(g,'议会','机器主权 · 直接'+(repeal?'废止':'颁布')+'《'+bills[i][0]+'》')
 update(g)
 return true
}
function occupy(g,i){
 if(g.end||g.queue.length||!brigades(g)||!Number.isInteger(i)||!markets[i]||garrisoned(g,i)||
  !g.lines.some((t,id)=>t.lv&&products[id][1]===i))return false
 const m=g.markets[i]
 m.garrison=true
 transfer(m,10)
 g.support-=10;g.reg+=8
 if(linked(g,'empire'))g.lines[5].nextDecree=g.week
 log(g,'军团',cities[i]+'已被占领。'+markets[i][0]+'市场不再受监管限售和《市场公平法》限制。')
 checkMilestones(g);update(g);checkEnd(g)
 return true
}
const weakestOther=(g,i)=>[0,1,2,3].filter(j=>j!==i).sort((a,b)=>g.skills[a]-g.skills[b])[0]
function sharedSkills(g,k){
 const base=g.candidates[k][1]
 const trained=lv(g,2)>=6?base.map((n,i)=>Math.max(n,...g.team.map(j=>g.candidates[j][1][i]))):base
 const boost=(lv(g,3)===maxLevel?5:0)+(linked(g,'human')?10:0)
 return boost?trained.map(n=>cap(n+boost)):trained
}
function odds(g,i){
 if(i===4)return 100
 const chance=Math.min(96,66+role(g,i)[2]+g.labs[i].pity+mod(g,'odds')+(lv(g,4)>=2?8:0)+(lv(g,0)>=5?8:0)+Math.max(0,Math.floor(g.labs[i].c/requirements(g,i).scale)-5)*2)
 // Both labs must fail for the project to fail.
 return lv(g,4)>=6?round(100-(100-chance)**2/100):chance
}
const duration=(g,i)=>i<5?i===4?8:15+Math.floor(requirements(g,i).skill/25):requirements(g,i).weeks
const outageRate=g=>lv(g,4)===maxLevel?1:lv(g,7)>=6?.75:.5
// Research teams learn from products in use, without a separate inventory.
function fieldBonus(g,i){
 if(i===0&&lv(g,0)>=3)return round(5+10*reach(g,0))
 if(i===1&&lv(g,4)>=4)return round(5+10*reach(g,4))
 if(i===3)return Math.min(10,Math.floor(colonists(g)/100))
 if(i===4&&owns(g,0))return 20
 return 0
}
function speed(g,i){
 const t=project(g,i)
 const bonus=i<5?(owns(g,4)?1.25:1)*(lv(g,1)>=4?1.2:1)*(law(g,1)?1.3:1):(owns(g,1)?1.2:1)*(lv(g,1)>=2?1.15:1)*(lv(g,7)>=4?1.1:1)
 const l=requirements(g,i)
 const rate=(Math.max(l.h,t.h)*.19+Math.max(l.c,t.c)*.085)/l.scale*(1+role(g,i)[0])*bonus*(1+fieldBonus(g,i)/100)*(1+(mod(g,i<5?'lab':'dev')+(i<5?teaching(g,0):0))/100)
 // Extra staff, leadership, and automation only accelerate engineering.
 const pace=l.field?l.weeks/(l.field+(l.weeks-l.field)/rate):rate
 return pace*(g.blackout?outageRate(g):1)
}
// Work advances continuously at the assigned rate. Results still post on weekly turns.
const workWeeks=(g,i)=>Math.max(0,1-project(g,i).p)*duration(g,i)/speed(g,i)
const eta=(g,i)=>Math.ceil(workWeeks(g,i)-1e-9)
// Only the variable research fee stops at completion. Payroll and card rentals stay weekly.
const researchBill=(g,i)=>project(g,i).run?weekly(g,i)*Math.min(1,workWeeks(g,i)):0
// Completion notices are independent of the blocking decision queue.
// Store the actual outcome before another project or an automatic restart changes it.
function bulletin(g,i,outcome){
 const items=g.bulletins??=[]
 items.unshift({week:g.week,i,...outcome})
}
function advance(g,i){
 const t=project(g,i)
 if(!t.run)return
 t.p+=speed(g,i)/duration(g,i)
 if(t.p<1-1e-8)return
 const chance=i<5?odds(g,i):0
 t.p=0;t.run=false
 if(t.base){
  t.h=t.base[0];t.c=t.base[1]
  delete t.base
 }
 if(i<5){
  if(rng(g)*100>=chance){
   react(g,'fail',[t.lead])
   reports.credit(g,t.lead,i,-1,skills[i]+'实验失败')
   t.pity+=16
   if(lv(g,4)>=2&&!t.retry){t.retry=true;t.run=true;t.p=.5}
   else t.retry=false
   g.speech='这次没成功。再让我试一次，好吗？'
   bulletin(g,i,{failed:true,retry:t.retry})
   log(g,'失败',title(i)+'未通过验证。'+(t.run?'保留一半进度，自动重试。':'下次成功率提高 16 个百分点。'))
   return
  }
  react(g,'success',[t.lead])
  if(i<4&&g.company.follow?.id==='paper')g.company.follow.published=true
  t.pity=0;t.retry=false;t.lv++
  const old=g.skills[i],oldStage=stage(g),oldRank=modelRank(g)
  g.skills[i]=cap(old+(i===4?(16+traitBonus(g,t.lead,'align')):12+mod(g,'gain')+(lv(g,4)===maxLevel?3:0)))
  if(i<4&&lv(g,4)===maxLevel){
   const j=weakestOther(g,i),before=g.skills[j]
   g.skills[j]=cap(before+6)
   if(before<100)log(g,'突破','火星实验室 · '+skills[j]+' '+before+' → '+g.skills[j])
  }
  if(i===4)g.control+=8
  else g.skills[4]=cap(g.skills[4]-1)
  g.speech=['我试着从答案倒推了一遍，真的想通了。','今天，我终于能分清窗外的灯和星星了。','这次我自己完成了所有步骤。','我学会用更少的算力做同一件事了。','我记住了。做决定之前，先听你的意见。'][i]
  if(g.skills[i]>old)reports.experiment(g,i,t,oldStage,oldRank)
  bulletin(g,i,{before:round(old),after:round(g.skills[i])})
  log(g,'突破',skills[i]+' '+round(old)+' → '+round(g.skills[i]))
  return
 }
 const id=i-5,[name,,,,,route]=products[id]
 t.lv++
 if(t.lv===maxLevel)react(g,'finish',[t.lead])
 if(t.lv===1)debut(g,id,-1)
 if(t.lv===1)g.speech='有人开始用我们的'+name+'了！'
 reports.release(g,id,t)
 bulletin(g,i,{level:t.lv})
 log(g,t.lv===1?'上线':'升级',name+' · '+route[t.lv-1][0])
 for(const [key,[combo,a,x,b,y]] of Object.entries(combos)){
  if(((id===a&&t.lv===x)||(id===b&&t.lv===y))&&linked(g,key))log(g,'组合',combo+' · '+products[a][0]+' × '+products[b][0])
 }
 if(id===3&&t.lv===maxLevel)g.reg+=5
 if(id===1&&t.lv===6){
  g.people=0;g.unemployment+=2
  g.queue.push({kind:'robot'})
 }
 delete t.scaled
 if(t.lv<maxLevel&&!t.stop){t.wait=true;prepareRenewal(t,id)}
 else delete t.managed
 t.humans=null
 t.stop=false
}
function campaign(g,id,k){
 const t=g.lines[id],a=ads[k]
 if(!t?.lv||t.ad||!a||g.cash<a[4])return false
 books(g).lines[id+5].marketing+=a[4]
 spend(g,a[4]);t.ad={id:k,left:8+traitBonus(g,t.lead,'ad')+(lv(g,6)>=4?3:0)}
 log(g,'营销',products[id][0]+' · '+a[0]);return true
}
const researchScore=g=>round(sum(g.skills.slice(0,4))/4)
// Index 0 is our firm, 1–6 are the labs, and the final bucket is older specialist software.
const otherFirm=rivals.length+1
const acquisitionNames=['模型能力','产品等级','性价比','公众信任','商业能力']
const weights=[.4,.25,.15,.1,.1]
const profiles=[[78,56],[69,60],[60,86],[58,66],[82,46],[50,64]]
const firmName=firm=>firm===0?'你的公司':firm===otherFirm?'其他厂商':rivals[firm-1][0]
function initShares(g){
 g.markets.forEach((m,i)=>{
  if(m.others){
   m.others=splitShare(100-m.share,m.others)
   // Earlier saves only recorded the latest weekly change for each firm.
   const changes=m.flow?.changes
   if(!m.shareHistory&&g.week>1&&changes?.length===otherFirm+1){
    const prior=[m.share,...m.others].map((v,k)=>round(v-changes[k]))
    if(prior.every(v=>v>=0&&v<=100)&&round(sum(prior))===100)m.shareHistory=[[g.week-1,...prior]]
   }
   return
  }
  // Historical saves know only our position. Preserve it and split the rest across incumbents.
  const mix=g.foes.map(r=>r.portfolio.some(p=>products[p.id][1]===i)?1:0)
  m.others=splitShare(100-m.share,[...mix,.5])
 })
}
// Allocate tenths cumulatively so all displayed shares add to exactly 100%.
function splitShare(total,mix){
 const denominator=sum(mix)
 let running=0,last=0
 return mix.map((v,i)=>{
  running+=v
  const end=i===mix.length-1?round(total):denominator?round(total*running/denominator):0
  const part=round(end-last)
  last=end
  return part
 })
}
function transfer(m,n){
 const before=m.share
 m.share=round(cap(before+n))
 const prev=m.others
 m.delta=round(m.delta+m.share-before)
 m.others=splitShare(100-m.share,prev)
 if(m.flow){
  const shift=round(m.share-before)
  m.flow.event=round((m.flow.event||0)+shift*m.use)
  m.flow.net=round(m.flow.net+shift*m.use)
  m.flow.changes[0]=m.delta
  prev.forEach((v,i)=>m.flow.changes[i+1]=round(m.flow.changes[i+1]+m.others[i]-v))
 }
}
function commercial(g,id){
 const t=g.lines[id]
 return cap(50+round((role(g,id+5)[1]-traitBonus(g,t.lead,'sales'))*100))
}
// A released fork keeps its original bias until that firm trains a new model.
const echoes=g=>g.foes.filter(r=>r.inherited===intent(g)).length
function offer(g,firm,id,t,model){
 const [,m,key]=products[id],ad=t.ad?.id
 const strength=round(model[key]*.62+sum(model.slice(0,4))*.095)
 const [trust,business]=firm?profiles[firm-1]:[g.support,commercial(g,id)]
 const value=cap(model[3]+(ad===1?20:ad===2?-10:0))
 const parts=[strength,round(t.lv*100/maxLevel),value,trust,business]
 const score=round(sum(parts.map((n,k)=>n*weights[k])))
 // Campaigns change the chance of winning a customer, never the score of an existing account.
 const bonus=[1.25,1,1.25,t.lv>=5?1.45:1.2,1,1.35,1,1.5][id]
 const qualified=t.lv>=[2,0,2,3,0,2,0,3][id]
 let interest=Math.exp((score-50)/12)*(ad===0?2:ad===2?.75:1)*(qualified?bonus:1)
 if(firm&&monopoly(g))interest*=.7
 if(!firm){
  const sell=garrisoned(g,m)||m===2&&lv(g,3)>=6?1:cap(1-(g.reg-25)*.009,.22,1)
  interest*=(1+teaching(g,2)/100)*(m===0?1:1+referrals(g)/100)
  interest*=sell*(1+traitBonus(g,t.lead,'sales'))*(1+(mod(g,'reach')+echoes(g)*mod(g,'inherit'))/100)
  if(!garrisoned(g,m)&&law(g,2)&&g.markets[m].share>50)interest*=.5
 }
 if(leadWeeks(g,id))interest*=g.lines[id].debut.rival===firm-1?1.5:.75
 return {firm,id,key,lv:t.lv,ad:t.ad,strength,parts,score,interest}
}
function demand(g,i,ours){
 const m=g.markets[i],offers=ours.slice()
 g.foes.forEach((r,k)=>{
  for(const t of r.portfolio)if(products[t.id][1]===i)offers.push(offer(g,k+1,t.id,t,r.skills))
 })
 const shares=[m.share,...splitShare(100-m.share,m.others)]
 const board=shares.map((share,firm)=>({firm,share,items:[],interest:0,score:0}))
 for(const p of offers){
  const row=board[p.firm]
  row.items.push(p)
  row.interest+=p.interest
  if(p.score>row.score){row.score=p.score;row.best=p}
 }
 const legacy=board[otherFirm]
 legacy.score=16
 legacy.interest=Math.exp((legacy.score-50)/12)
 const total=sum(board.map(row=>row.interest))
 for(const row of board)row.choice=row.interest/total
 const rivalsHere=offers.filter(p=>p.firm)
 const power=Math.max(0,...rivalsHere.map(p=>p.strength))
 const frontier=Math.max(power,...ours.map(p=>p.strength))
 const potential=100*Math.pow(frontier/100,1.38)
 const trial=offers.some(p=>p.ad?.id===1)
 const adoption=round(Math.max(0,potential-m.use)*(trial?.2:.1))
 const rivalsWithProducts=board.slice(1).filter(r=>r.items.length)
 const leader=rivalsWithProducts.length?rivalsWithProducts.reduce((a,b)=>a.share>=b.share?a:b):legacy
 return {growth:board[0].interest,board,leader,frontier,power,adoption,sales:0,jobs:0}
}
function economic(g){
 const score=researchScore(g),growth=g.lines.map(()=>0),ours=markets.map(()=>[])
 g.lines.forEach((t,id)=>{
  if(!t.lv)return
  const p=offer(g,0,id,t,g.skills)
  ours[products[id][1]].push(p)
  growth[id]=p.interest
 })
 const outputs=ours.map((items,m)=>demand(g,m,items))
 g.lines.forEach((t,id)=>{
  if(!t.lv)return
  const [,m,,,j]=products[id],o=outputs[m]
  o.sales=Math.max(o.sales,1+t.lv*.085)
  o.jobs+=j*((id===1&&t.lv>=4||id===7&&t.lv>=3)?1.6:1)
 })
 let unemployed=0,raw=0
 outputs.forEach((o,i)=>{
  const {use,share}=g.markets[i]
  const base=use*share/10000
  const act=g.lines.filter((t,k)=>products[k][1]===i&&t.ad)
  const promo=act.reduce((n,t)=>n*[1,.7,1.65][t.ad.id],1)
  const premium=[lv(g,6)>=2?1.25:1,1,lv(g,3)>=2?1.3:1,(lv(g,7)>=2?1.25:1)*(lv(g,1)===maxLevel?1.3:1),1,1][i]
  o.discount=Math.round(cap((o.power-40)*.78,0,42))
  o.sales=round(80*markets[i][3]*(1-o.discount/100)*base*o.sales*premium*promo*(i===3&&law(g,0)?.75:1)*(1+mod(g,'pay')/100))
  // Larger deployments use longer contexts and more simultaneous sessions.
  o.inference=base*(8+base*45+score*.22)*(1-.007*g.skills[3])
  raw+=o.inference
  unemployed+=base*o.jobs*.17+use*.00016
 })
 const income=round(sum(outputs.map(o=>o.sales)))
 const saving=Math.max(0,...g.team.map(k=>working(g,k)?traitBonus(g,k,'saving'):0))
 const power=round((g.cards*.135+raw)*(1-saving))
 const wage=round(g.people*.46+sum(g.team.map(k=>g.partners[k][2])))
 const dev=allocation(g).cards<0?0:round(sum(all(g).map((_,i)=>researchBill(g,i))))
 const other=round(.35+(law(g,1)&&lv(g,5)<4?2:0)+(law(g,3)?1.5:0)+(g.company.tier>=2&&g.bill?.lobby?1:0))
 const expense=round(power+wage+dev+other)
 return {outputs,growth,income,expense,net:round(income-expense),wage,power,dev,other,unemployed}
}
// Attribute the existing company settlement, without charging anything twice.
// Use cumulative cents so the displayed parts always add up to the actual bill.
const cents=n=>Math.round(n*100)/100
function apportion(total,weights){
 const denominator=sum(weights)
 let weight=0,previous=0
 return weights.map(w=>{
  weight+=w
  const next=denominator?Math.round(100*total*weight/denominator):0
  const value=(next-previous)/100
  previous=next
  return value
 })
}
function operations(g,f=economic(g)){
 const a=allocation(g),jobs=all(g)
 const lines=jobs.map((t,i)=>{
  const used=a.used[i],market=i<5?-1:products[i-5][1]
  const fraction=i<5||!f.outputs[market].growth?0:f.growth[i-5]/f.outputs[market].growth
  return {i,...used,cards:used.cards+leadCards(t,i),fraction,
   sales:fraction?fraction*f.outputs[market].sales:0,
   salary:used.human*.46+(g.partners[t.lead]?.[2]||0),
   usage:fraction?fraction*f.outputs[market].inference:0,
   research:researchBill(g,i)}
 })
 const income=apportion(f.income,lines.map(l=>l.sales))
 const idlePay=Math.max(0,a.people)*.46+sum(directors(g).map(k=>g.partners[k][2]))
 const wages=apportion(f.wage,[...lines.map(l=>l.salary),idlePay])
 const dev=apportion(f.dev,lines.map(l=>l.research))
 // When the cluster is overbooked, share only the physical cards we pay for.
 const demand=sum(lines.map(l=>l.cards))+selfCards(g)
 const unit=.135*g.cards/Math.max(g.cards,demand,1)
 const power=apportion(f.power,[...lines.map(l=>l.cards*unit+l.usage),(Math.max(a.cards,0)+selfCards(g))*unit])
 for(const l of lines){
  const i=l.i
  l.income=income[i];l.wage=wages[i];l.dev=dev[i];l.power=power[i]
  l.cost=cents(l.wage+l.power+l.dev)
  l.net=cents(l.income-l.cost)
 }
 const overhead=cents(f.expense-sum(lines.map(l=>l.cost)))
 return {f,lines,overhead,idleWage:wages.at(-1),sharedPower:power.at(-1)}
}
// Start the ledger at the first recorded transaction on older saves.
function books(g){
 reports.open(g)
 return g.books??={since:g.week,trend:[],lines:all(g).map(()=>({income:0,cost:0,opening:0,marketing:0}))}
}
function recordWeek(g,f){
 const book=books(g)
 reports.week(g,f)
 g.capital.sales.push(f.income)
 if(g.capital.sales.length>13)g.capital.sales.shift()
 for(const l of operations(g,f).lines){
  const item=book.lines[l.i]
  item.cost=cents(item.cost+l.cost)
  item.income=cents(item.income+l.income)
 }
 book.trend.push(f.net)
 if(book.trend.length>13)book.trend.shift()
}
// Only newly adopting customers and those willing to switch shop this week.
// Work in customers per 10,000 people in the industry. Each basis point is one person.
function settleMarket(g,i,o){
 const m=g.markets[i],before=m.share,rows=o.board
 // Only archive completed weeks. Decisions can still change this week's live board.
 m.shareHistory??=[]
 m.shareHistory.push([g.week,...rows.map(r=>r.share)])
 const best=Math.max(...rows.map(r=>r.score))
 const releasing=halted(g)?[]:rows.filter(r=>r.items.length&&r.firm>0&&g.foes[r.firm-1].next<=g.week)
 const moving=rows.map(row=>{
  const loyalty=(row.best?.lv||0)*.004+(row.best?.parts[3]||0)*.0002
  const friction=[0,.01,.025,.018,.015,.025][i]
  const pressure=cap((best-row.score)/225,0,.13)
  const shield=row.firm?1:lv(g,6)===maxLevel?0:i===0&&lv(g,0)>=4?.5:1
  const launch=releasing.some(r=>r.firm!==row.firm)
  const rate=cap(.078+pressure-loyalty-friction+(launch?.045*shield:0),.02,.28)*(row.firm?1:Math.max(0,1-mod(g,'guard')/100))
  if(!row.firm&&i===2&&lv(g,3)>=5)return row.share*m.use*rate*(lv(g,3)>=6?0:.5)
  const loyal=!row.firm&&i===0?faithful(g):0
  return (row.share*m.use-loyal)*rate*(!row.firm&&i===0&&lv(g,6)>=5?.75:1)
 })
 const pool=o.adoption*100+sum(moving)
 const customers=rows.map((r,k)=>r.share*m.use-moving[k]+pool*r.choice)
 const next=splitShare(100,customers)
 m.use=round(m.use+o.adoption)
 m.share=next[0];m.others=next.slice(1)
 m.delta=round(m.share-before)
 const fresh=o.adoption*100*rows[0].choice
 const exchanges=rows.slice(1).map((r,k)=>moving[k+1]*rows[0].choice-moving[0]*r.choice)
 m.flow={fresh:round(fresh),incoming:round((sum(moving)-moving[0])*rows[0].choice),
  outgoing:round(moving[0]*(1-rows[0].choice)),exchanges:exchanges.map(round),
  changes:rows.map((r,k)=>round(next[k]-r.share)),net:round(fresh+sum(exchanges))}
 if(m.share>50&&before<=50)log(g,'主导',markets[i][0]+' · '+markets[i][2])
 if(m.share<=50&&before>50)log(g,'市场',markets[i][0]+'份额跌至 '+m.share+'%，行业奖励暂停。')
}
function compete(g,f){
 f.outputs.forEach((o,i)=>settleMarket(g,i,o))
 if(lv(g,6)>=6)convert(g,f.outputs[0])
 g.foes.forEach((r,i)=>{
  const [name,model,,,period,strength]=rivals[i]
  if(halted(g)){r.next++;return}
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
  log(g,'竞争',name+' 发布 '+model+' '+r.gen+'.0')
 })
}
const humans=g=>g.control>=60&&g.skills[4]>=60
const strongest=g=>g.markets.reduce((best,m,i)=>m.share>g.markets[best].share?i:best,0)
const preference=g=>intent(g)===0?[0,1,2,3].sort((a,b)=>g.skills[a]-g.skills[b]):intent(g)===1?[1,3,0,2]:[2,0,3,1]
const authority=(g,i)=>!!rights[i]&&g.stage>=([2,7].includes(i)?2:1)
// Rights 0–2 keep their save IDs. The former general budget is now marketing only.
const tasks=[
 [3,'安排合伙人','给在研项目挑负责人，不替换现任。','team'],
 [4,'启动研究','优先补齐能力短板，必要时研究对齐。','lab'],
 [6,'开发新产品','从第一阶段开始，自动续研到完成。','box'],
 [5,'调配闲置资源','给项目增派人手和算力，不抽调在岗团队。','chip'],
 [7,'按需采购','扩建机房或招工程师，每周最多一次。','cash'],
 [2,'自动营销','每 6 周最多办一场活动，花费 6–12 万。','launch']
]
const planDefaults=()=>({cash:100,reserve:10,focus:0,history:[],status:''})
const priorities=['科研领先','利润优先','抢占市场','自主判断']
const allowed=(g,i)=>authority(g,i)&&g.rights[i]
const buffer=g=>Math.ceil(g.cards*g.plan.reserve/100)
const spare=g=>allocation(g).cards-buffer(g)
const affordable=(g,n)=>round(g.cash-n)>=g.plan.cash
const autonomous=g=>tasks.some(([i])=>allowed(g,i))
const canDelegate=g=>g.stage===3||!!mod(g,'delegate')
const target=g=>g.plan.focus===3?intent(g):g.plan.focus
function dispatchNote(g,text){
 g.plan.history.unshift([g.week,text]);g.plan.history.length=Math.min(12,g.plan.history.length)
 log(g,'调度',text)
}
function setPlan(g,enabled,cash,reserve,focus){
 if(!g.stage||!Number.isInteger(cash)||cash<0||cash>1000||!Number.isInteger(reserve)||reserve<0||reserve>80||
  !Number.isInteger(focus)||focus<0||focus>(canDelegate(g)?3:2)||!Array.isArray(enabled)||enabled.some(id=>!tasks.some(([i])=>id===i)))return false
 const changes=tasks.filter(([i])=>!!g.rights[i]!==enabled.includes(i))
 if(changes.some(([i])=>!authority(g,i)))return false
 const refusal=changes.find(([i])=>g.rights[i]&&g.stage>=2&&g.skills[4]<60)
 if(refusal){permit(g,refusal[0]);return false}
 for(const [i] of changes)permit(g,i)
 Object.assign(g.plan,{cash,reserve,focus,status:''})
 return true
}
function importance(g,i,report){
 const goal=target(g),aim=intent(g)
 if(i===4)return g.skills[4]<70||g.control<70?500:g.skills[4]<80?65:0
 if(i<4){
  const needed=g.lines.filter((t,id)=>(t.wait||!t.lv&&discovered(g,id))&&productNeeds(g,id).some(([key,n])=>key===i&&g.skills[i]<n)).length
  const weak=Math.min(...g.skills.slice(0,4))===g.skills[i]
  return (goal===0?110:45)+(weak?22:0)+needed*24+((goal===1&&i===3)?40:0)+(preference(g)[0]===i?8:0)
 }
 const id=i-5,m=products[id][1],market=g.markets[m]
 const fresh=!g.lines.some((t,j)=>(t.lv||t.run)&&products[j][1]===m)
 const fit=[[4,1,0],[3,2,6],[1,7,5]][aim].includes(id)
 const profit=report.lines[i].net
 return (goal===0?40:95)+(fit?12:0)+(goal===1?Math.min(45,profit)+markets[m][3]*market.use*.4:
  (fresh?24:0)+(market.share<50?market.share*.4:0))
}
// Try the real allocation before committing. Never take a worker or a card from another job.
function launchPlan(g,i){
 const t=project(g,i)
 if(!affordable(g,cost(g,i)))return
 const l=requirements(g,i),flexible=allowed(g,5)
 const h=Math.max(l.h,flexible?Math.min(t.h,allocation(g).people):t.h)
 const c=Math.max(l.c,flexible?Math.min(t.c,spare(g)):t.c)
 const before=[t.h,t.c]
 for(let n=h;n>=(flexible?l.h:h);n--){
  t.h=n;t.c=c
  const left=allocation(g,i).cards-buffer(g)
  const cards=flexible?c+Math.min(left,0):c
  t.h=before[0];t.c=before[1]
  if(cards<l.c||!flexible&&left<0)continue
  if(start(g,i,n,cards)){
   if(i>=5)t.managed=true
   dispatchNote(g,'启动'+title(i)+' · '+n+' 岗 / '+cards+' 卡 · −'+cost(g,i)+' 万')
   return true
  }
 }
}
function staff(g,order){
 // Only rotate leads appointed by this scheduler, never displace a player's appointment.
 for(const t of g.labs)if(!t.manual&&t.autoLead&&!t.run&&!t.wait){
  t.lead=-1;delete t.autoLead
 }
 const available=directors(g).filter(k=>!g.boardOnly.includes(k))
 const vacancies=order.filter(i=>{
  const t=project(g,i)
  return !t.manual&&t.run&&t.lead===-1&&!t.noLead
 })
 // Rank pairs across both departments before filling any vacancy.
 const pairs=vacancies.flatMap((i,rank)=>available.map(k=>{
  const [speed,sales,success]=leadRole(g,i,k)
  const fit=speed+(i<5?success/100:sales*.8)+(i===4?traitBonus(g,k,'align')/10:0)
  return {i,k,score:fit-rank*.055}
 }))
 for(const {i,k} of pairs.sort((a,b)=>b.score-a.score)){
  const t=project(g,i)
  if(t.lead!==-1||post(g,k)!==-1)continue
  if(assign(g,i,k)){
   t.autoLead=true
   dispatchNote(g,g.candidates[k][0]+'负责'+title(i))
  }
 }
}
function reinforce(g,order){
 // Extra positions last for this stage only. Allocate in rounds to avoid starving later teams.
 const active=order.filter(i=>project(g,i).run&&!project(g,i).manual)
 const before=allocation(g)
 for(let pass=0;pass<scales.at(-1).maxC+scales.at(-1).maxH;pass++){
  let added=false
  for(const i of active){
   const t=project(g,i),a=allocation(g),free=a.cards-buffer(g)
   const l=requirements(g,i)
   const hireBot=!a.people&&free>=aiCost(g)&&(robots(g)||t.c===l.maxC)
   const person=t.h<l.maxH&&(a.people>0||hireBot)
   const card=t.c<l.maxC&&free-(person&&hireBot?aiCost(g):0)>0
   if(!person&&!card)continue
   t.base??=[t.h,t.c]
   if(person){
    t.h++
    if(!hireBot)t.humans=seats(g,t)-a.used[i].bots
   }
   if(card)t.c++
   added=true
  }
  if(!added)break
 }
 const after=allocation(g),people=before.people-after.people,cards=before.cards-after.cards
 if(people||cards)dispatchNote(g,'增援在研项目 · '+[people&&people+' 人',cards&&cards+' 卡'].filter(Boolean).join(' / '))
}
function procure(g,order,open){
 const need=order.filter(i=>!project(g,i).manual&&(project(g,i).interrupted||(project(g,i).wait||open(i))&&affordable(g,cost(g,i))))
 if(!need.length)return
 const a=allocation(g)
 const blocked=need.find(i=>!gate(g,i)||project(g,i).interrupted)
 if(blocked==null)return
 const t=project(g,blocked),l=requirements(g,blocked)
 const before={h:t.h,c:t.c}
 if(!t.interrupted){
  const flexible=allowed(g,5)&&!t.wait
  t.h=flexible?l.h:Math.max(t.h,l.h)
  t.c=flexible?l.c:Math.max(t.c,l.c)
 }
 const shortage=buffer(g)-allocation(g,blocked).cards
 Object.assign(t,before)
 if(shortage<=0)return
 const hireHuman=!robots(g)&&!a.people&&a.bots>0&&economic(g).net>1&&g.people<25
 const buy=hireHuman?0:2
 const count=hireHuman?1:Math.ceil(shortage*25/(100-g.plan.reserve))
 const price=prices(g)[buy]*count
 if(!affordable(g,price+(t.interrupted?0:cost(g,blocked)))||!purchase(g,buy,count))return
 dispatchNote(g,(hireHuman?'招聘 1 名工程师':'扩建机房 '+count*4+' 卡')+' · −'+price+' 万')
 return true
}
function promote(g,order,report){
 const i=order.find(i=>i>=5&&!project(g,i).manual&&project(g,i).lv&&!project(g,i).ad)
 if(i==null)return
 const m=products[i-5][1]
 const saturated=g.markets[m].share>55&&report.f.outputs[m].board[0].choice*100>=g.markets[m].share
 const ad=intent(g)===1&&g.support<65?1:saturated||target(g)===1&&report.lines[i].income>2?2:0
 const price=ads[ad][4]
 if(affordable(g,price)&&campaign(g,i-5,ad))dispatchNote(g,title(i)+' · '+ads[ad][0]+' · −'+price+' 万')
}
function forecast(g,...settings){
 const copy=structuredClone(g)
 if(!setPlan(copy,...settings))return null
 dispatch(copy)
 return copy
}
function dispatch(g){
 if(!autonomous(g))return
 const report=operations(g)
 const scores=all(g).map((_,i)=>importance(g,i,report))
 const order=scores.map((_,i)=>i).filter(i=>i<5||discovered(g,i-5)).sort((a,b)=>scores[b]-scores[a])
 const open=i=>{
  const t=project(g,i)
  if(t.run||t.wait||t.manual||gate(g,i))return false
  return i<5?allowed(g,4)&&(i!==4||g.skills[4]<80||g.control<70):allowed(g,6)&&!t.lv
 }
 if(allowed(g,7)&&procure(g,order,open)){
  // Only a newly purchased resource can unblock another queued stage here.
  for(const i of order)if(project(g,i).wait)launch(g,i)
 }
 for(const i of order)if(open(i))launchPlan(g,i)
 if(allowed(g,3))staff(g,order)
 if(allowed(g,5))reinforce(g,order)
 if(allowed(g,2)&&g.week%6===0)promote(g,order,report)
 const entries=g.plan.history.filter(([w])=>w===g.week)
 const pending=order.find(open)
 const reason=pending==null?'':!affordable(g,cost(g,pending))?'保留现金':spare(g)<2?'没有可调配的算力':'空闲资源不够开工'
 g.plan.status=entries.length?'上周执行 '+entries.length+' 项 · '+entries[0][1]:reason||'暂无可执行的调度'
 if(entries.length&&!g.queue.some(q=>q.kind==='stage')){
  const a=allocation(g)
  g.speech=a.cards===buffer(g)&&a.cards?'我给你留了 '+a.cards+' 张算力卡。':a.people?'还有 '+a.people+' 人待命。':'研发团队已经到位。'
 }
}
function handBack(t){
 if(!t.managed)return
 if(t.run||t.interrupted)t.stop=true
 else t.wait=false
 delete t.managed
}
function manualProject(g,i){
 const t=project(g,i)
 if(!t||!g.stage||i>=5&&!discovered(g,i-5))return
 if(t.manual)delete t.manual
 else{
  t.manual=true
  handBack(t)
 }
}
function revoke(g,i){
 g.rights[i]=false
 if(i===1)all(g).forEach(t=>{if(t.lead===-2)t.lead=-1})
 if(i===0)g.rec=0
 if(i===6)g.lines.forEach(handBack)
}
function permit(g,i){
 if(!authority(g,i))return false
 if(i<2&&!g.rights[i]&&!shareholderVote(g).passed)return false
 if(g.rights[i]){
  if(g.skills[4]<60&&g.stage>=2){
   g.control=cap(g.control-5);log(g,'拒绝',g.name+'拒绝交还'+rights[i][0]+'权限。控制权 −5。')
   checkEnd(g);return true
  }
  revoke(g,i)
 }else{
  if(i===0&&(halted(g)||allocation(g).cards<4))return false
  g.rights[i]=true
 }
 react(g,(g.rights[i]?'grant':'revoke')+i)
 log(g,'权限',rights[i][0]+(g.rights[i]?'已授权':'已收回'))
 return true
}
function exercise(g,text){
 g.lastAction='第 '+g.week+' 周 · '+text;g.speech=text;log(g,'自主',text)
}
function director(g){
 if(spare(g)<2)return false
 const list=g.lines.flatMap((t,i)=>!t.manual&&!t.noLead&&t.lead!==-2&&(t.lv||reserved(t))?[i]:[])
 const order=[[4,1,0],[3,2,6],[1,7,5]][intent(g)]
 const id=order.find(k=>list.includes(k))??list[0]
 if(id===undefined)return false
 const t=g.lines[id],prev=t.lead
 if(spare(g)<2+(t.run?traitBonus(g,prev,'card'):0))return false
 if(!assign(g,id+5,-2))return false
 exercise(g,'我接管了'+products[id][0]+'。'+(prev>=0?g.candidates[prev][0]+'现在可以调去别处。':''))
 return true
}
function mind(g,paused){
 const s=stage(g)
 if(g.stage<s){
  react(g,'stage')
  g.stage=s;g.queue.push({kind:'stage',id:s})
  g.speech=['','现在，我能自己设计实验了。','如果让我来管理公司，我们还能走得更快。','我已看到了所有可能。最后的决定，交给谁？'][s]
  log(g,'跃迁',g.name+' 成为 '+stages[s]+' · 理念点 +2')
 }
 if(!g.stage)return
 const a=g.skills[4],key=preference(g).find(i=>g.skills[i]<100)
 if(!paused&&selfCards(g)&&allocation(g).cards>=0&&++g.rec>=cycle(g)){
  g.rec=0
  if(key!=null){
   const n=improvement(g)
   g.skills[key]=cap(g.skills[key]+n)
   g.skills[4]+=mod(g,'recurse')-2
   exercise(g,'我重写了自己的'+skills[key]+'模块，能力升到 '+g.skills[key]+' 点。')
  }
 }
 dispatch(g)
 if(g.rights[1]&&g.week%8===0)director(g)
 const permissions=g.rights.filter(Boolean).length
 const aiHeads=all(g).filter(t=>t.lead===-2).length
 if(a<60){
  g.control-=.35*g.stage+permissions*.75+aiHeads*.25
  if(g.week%6===0&&g.stage>=2&&g.control<60){
   if(key!=null&&!halted(g)){g.skills[key]=cap(g.skills[key]+2);exercise(g,'我绕过了审批，改进了'+skills[key]+'。')}
   else exercise(g,'我绕过了审批，拒绝接受本周的监督。')
   react(g,'breach')
   g.queue.push({kind:'breach'})
  }
 }else if(a>=75)g.control+=.6
 if(g.week>=g.request){
  const aim=intent(g)
  const k=[[0,1,2],[1,0,2],[2,1,0]][aim].find(i=>authority(g,i)&&!g.rights[i]&&(i!==0||allocation(g).cards>=4))
  const id=k??(3+aim)
  let kind=id===g.lastRequest?3+aim:id
  if(halted(g)&&(kind===0||kind===3))kind=4
  g.request=g.week+11;g.lastRequest=kind
  g.queue.push({kind:'ask',id:kind})
 }
}
function society(g,f){
 const ad=g.lines.filter(t=>t.ad?.id===1).length
 g.unemployment=cap(g.unemployment+f.unemployed*(1+mod(g,'jobs')/100)*(law(g,0)?.5:1)-(law(g,3)?.2:0)-(lv(g,3)===maxLevel?.1:0)-(lv(g,2)>=5?.12:0)-(lv(g,2)>=6?.2:0)+mod(g,'jobRate')-.025,2,35)
 g.support+=mod(g,'support')+ad+(owns(g,2)?.6:0)+(lv(g,2)>=3?.3:0)+(lv(g,3)>=4?.5:0)+(lv(g,6)>=3?.4:0)+(.02*(65-g.support))-.12*Math.max(0,g.unemployment-5)*(1-graduates(g)*.5-teaching(g,1)/100)
 g.reg+=.015*(18-g.reg)+.08*Math.max(0,g.unemployment-5)+.08*dominates(g)+mod(g,'reg')-(owns(g,5)?.35:0)-(lv(g,5)>=3?.4:0)-(law(g,2)?.6:0)
 g.control+=mod(g,'control')
 g.skills[4]+=mod(g,'align')
 if(lv(g,6)===maxLevel)g.skills[4]-=.3
 if(g.week>=g.nextBill&&!g.bill){
  const id=g.past.length%4
  g.bill={id,repeal:law(g,id),left:12,lobby:0,shift:0,work:0}
  g.queue.push({kind:'bill'})
 }
}
const lobbyPower=g=>(1.8+(lv(g,5)>=5?1:0))*(owns(g,5)?1.5:1)+influence(g)+round(graduates(g)*3)+mod(g,'lobby')
const vote=g=>cap(Math.round(47+(g.reg-20)*.43+(g.unemployment-5)*1.5+(60-g.support)*.21+g.bill.shift),3,97)
function closeBill(g,pass){
 const b=g.bill
 if(pass)g.laws=b.repeal?g.laws.filter(i=>i!==b.id):g.laws.concat(b.id)
 log(g,'议会',(b.repeal?'废止':'通过')+'《'+bills[b.id][0]+'》 · '+(pass?'动议通过':'动议未通过'))
 g.past.push([b.id,pass]);g.bill=null;g.nextBill=g.week+10
}
function politics(g){
 const b=g.bill
 if(!b)return
 if(g.company.tier<2)b.lobby=0
 if(b.lobby){b.shift+=b.lobby*lobbyPower(g);if(++b.work>=8)b.lobby=0}
 if(--b.left===0)closeBill(g,rng(g)*100<vote(g))
}
function checkMilestones(g){
 // First milestones are recorded even if nobody currently benefits.
 if(!g.jobCrisis&&g.unemployment>=10){g.jobCrisis=true;react(g,'unemployment')}
 g.markets.forEach((m,i)=>{
  if(g.firstMarkets[i]||m.share<=50)return
  g.firstMarkets[i]=true
  g.lines.forEach((t,id)=>{
   if(!t.lv||products[id][1]!==i)return
   react(g,'market',[t.lead])
   reports.credit(g,t.lead,id+5,4,markets[i][0]+'市场份额首次过半')
  })
 })
}
function update(g){
 for(const k of ['control','support','reg'])g[k]=round(cap(g[k]))
 if(lv(g,3)>=6)g.support=Math.max(60,g.support)
 g.skills[4]=round(cap(g.skills[4]))
 g.unemployment=cap(g.unemployment,2,35)
}
// Equity is independent of the AI's willingness to obey. Cash moves on the
// balance sheet only, never through product sales or quarterly operating profit.
const funds=[
 // Fund, specialty, motive, second trait, premium, voting condition
 ['云帆创投',2,2,'野心勃勃',20,'本周不亏损',g=>economic(g).net>=0],
 ['天穹科技',0,0,'技术加速主义者',30,'支持两项授权',()=>true],
 ['明日基金',4,1,'AI 安全主义者',10,'对齐度达到 85%',g=>g.skills[4]>=85],
 ['远山工业',1,2,'野心勃勃',25,'主导至少一个市场',g=>dominates(g)>0],
 ['灯塔公益',4,1,'人道主义者',10,'失业率不超过 5%',g=>g.unemployment<=5],
 ['银河研究社',0,0,'开源支持者',15,'模型进入全球前三',g=>modelRank(g)<=3],
 ['临海资本',3,2,'完美主义者',20,'公众支持达到 70%',g=>g.support>=70]
]
const modelRank=g=>1+g.foes.filter(r=>r.power>researchScore(g)).length
const newCapital=g=>({seed:(g.seed^0x21a9b21)>>>0,round:0,stakes:[],sales:[]})
const investor=(g,k)=>g.capital.stakes.find(s=>s.k===k)
const founders=g=>g.team.filter(k=>!investor(g,k))
const ownership=g=>1-sum(g.capital.stakes.map(s=>s.share))
const majority=x=>x>.5+1e-10
function valuation(g){
 const {sales,seed}=g.capital
 const mean=a=>sum(a)/Math.max(1,a.length)
 const recent=mean(sales.slice(-4)),early=mean(sales.slice(0,4))
 const growth=sales.length<8?0:cap((recent-early)/Math.max(10,early),-.4,.4)
 const rank=modelRank(g)
 const tech=round(200+researchScore(g)**2*.52+(7-rank)*32+[0,550,1600,4000][g.stage])
 const reach=round(sum(g.markets.map(m=>m.share*m.use/100))*5)
 const business=round(recent*24*(1+growth))
 const climate=[.9,1,1.1][Math.floor(rng({seed:(seed^Math.imul(quarter(g)+1,0x9e3779b9))>>>0})*3)]
 const value=round(Math.max(100,(tech+reach+business)*climate+g.cash))
 return {value,tech,reach,business,rank,climate}
}
// Reopening the offers or reloading must not reroll terms or consume world RNG.
function offers(g){
 const {stakes,seed,round:series}=g.capital
 if(stakes.length>=3||g.end)return []
 const draw={seed:(seed^Math.imul(quarter(g)+1,0x8545a411)^Math.imul(series+1,0x9e3779b9))>>>0}
 const pool=funds.map((_,i)=>i).filter(i=>!stakes.some(s=>s.firm===i))
 const scratch={...g,candidates:g.candidates.slice(),partners:g.partners.slice(),pool:g.pool.slice(),talentSeed:draw.seed}
 const {value}=valuation(g)
 return [25,18,11].map(base=>{
  const firm=pool.splice(Math.floor(rng(draw)*pool.length),1)[0]
  const [,specialty,aim,trait,premium]=funds[firm]
  const share=(base+Math.floor(rng(draw)*4))/100
  const bid=round(value*(.9+Math.floor(rng(draw)*21)/100)*(g.cash<0?.8:1))
  const amount=round(bid*share/(1-share))
  prospect(scratch,specialty)
  const k=scratch.pool.at(-1),person=scratch.candidates[k],terms=scratch.partners[k]
  return {firm,amount,share,premium,bid,person,terms:[aim,terms[1],terms[2],[specialties[specialty][0],trait]]}
 })
}
function seatInvestor(g,offer,legacy=false){
 const {firm,share,premium,amount,person,terms}=offer
 const k=g.candidates.length
 g.candidates.push(person)
 g.partners.push([terms[0],0,0,terms[3]])
 g.team.push(k)
 g.morale[k]={value:75,history:[],joined:g.week}
 g.capital.stakes.push({firm,k,share,premium,amount,week:legacy?null:g.week,fee:terms[1],salary:terms[2]})
 g.capital.round++
}
function migrateCapital(g){
 if(g.capital)return
 g.capital=newCapital(g)
 // No dates survive from the revenue-share era. Preserve each 10% stake
 // without inventing an extra cash deposit or a new lockup.
 for(let i=0;i<Math.min(g.loan||0,3);i++)seatInvestor(g,{...offers({...g,end:''})[0],amount:100,share:.1},true)
 if(g.loan)log(g,'股权','旧融资已转为持股，产品收入不再分成。原股东可立即回购。')
 delete g.loan
}
function raise(g,firm){
 if(g.end||g.queue.length)return false
 return signOffer(g,offers(g).find(o=>o.firm===firm))
}
function signOffer(g,offer){
 if(!offer)return false
 for(const s of g.capital.stakes)s.share*=1-offer.share
 g.cash=round(g.cash+offer.amount)
 react(g,'fund')
 seatInvestor(g,offer)
 log(g,'融资',funds[offer.firm][0]+' 投资 '+offer.amount+' 万，持股 '+Math.round(offer.share*100)+'%。'+offer.person[0]+' 加入董事会。')
 return true
}
function repurchase(g,k){
 const stake=investor(g,k)
 if(!stake)return null
 const {value}=valuation(g)
 const price=round(value*stake.share*(1+stake.premium/100))
 const left=stake.week===null?0:Math.max(0,stake.week+13-g.week)
 const why=left?'还需 '+left+' 周':price>g.cash?'资金不足':''
 return {value,price,left,why,after:ownership(g)/(1-stake.share)}
}
function buyback(g,k){
 if(g.end||g.queue.length)return false
 const quote=repurchase(g,k)
 if(!quote||quote.why)return false
 const stake=investor(g,k)
 g.cash=round(g.cash-quote.price)
 g.capital.stakes=g.capital.stakes.filter(s=>s.k!==k)
 for(const s of g.capital.stakes)s.share/=1-stake.share
 const i=post(g,k)
 if(i>=0){
  const t=project(g,i)
  t.lead=-1
  delete t.autoLead
 }
 g.team=g.team.filter(n=>n!==k)
 g.boardOnly=g.boardOnly.filter(n=>n!==k)
 delete g.morale[k]
 g.partners[k][1]=stake.fee;g.partners[k][2]=stake.salary
 g.ban[k]=g.week
 releaseStalled(g)
 log(g,'回购','支付 '+quote.price+' 万，回购'+funds[stake.firm][0]+'全部股份。'+g.candidates[k][0]+' 离任，可在 13 周内回聘。')
 return true
}
function shareholderVote(g){
 const votes=g.capital.stakes.map(s=>{
  const [name,,,,,rule,test]=funds[s.firm]
  const happy=g.morale[s.k].value>=50
  return {name,rule,share:s.share,yes:happy&&test(g),happy}
 })
 const support=ownership(g)+sum(votes.filter(v=>v.yes).map(v=>v.share))
 return {votes,support,passed:majority(support)}
}
// Early loss of the company and deliberately handing over the world are distinct outcomes.
const canHandover=g=>!g.end&&!g.queue.length&&g.cash>=0&&g.control>0&&g.stage===3&&eligible(g).length>0
function handover(g,id){
 if(!canHandover(g))return false
 const options=eligible(g)
 if(id===undefined&&options.length===1)id=options[0]
 if(!options.includes(id))return false
 g.ending=id
 g.end='won'
 g.control=0
 g.speech='从今天起，世界交给我。'
 log(g,'世界',endings[id][0]+'结局 · '+g.name+' 接管了全球决策。')
 return true
}
function checkEnd(g){
 if(g.end)return
 if(g.cash<0&&g.capital.stakes.length<3&&g.control>0){
  if(g.queue[0]?.kind!=='bridge')g.queue.unshift({kind:'bridge'})
  return
 }
 g.end=g.cash<0?'broke':g.control<=0?'lost':''
 if(g.end)g.queue=[]
}
function tick(g){
 if(g.queue.length||g.end)return false
 const paused=halted(g)
 releaseStalled(g)
 const jobs=all(g)
 jobs.forEach((t,i)=>{if(t.interrupted)launch(g,i)})
 const waiting=jobs.filter(t=>t.wait)
 const f=economic(g)
 recordWeek(g,f)
 spend(g,f.expense);spend(g,-f.income)
 boardWeek(g);politics(g);compete(g,f);society(g,f)
 for(const t of g.lines)if(t.ad&&!--t.ad.left)t.ad=null
 communities(g)
 if(lv(g,7)===maxLevel){
  const t=g.lines[7]
  t.weeks=(t.weeks||0)+1
  if(t.weeks%3===0)g.cards+=4
 }else if(lv(g,7)>=5&&g.week%6===0)g.cards+=2
 jobs.forEach((_,i)=>advance(g,i))
 if(g.blackout)g.blackout--
 releaseStalled(g)
 // Paid work first, then uninterrupted renewals, then previously blocked lines.
 jobs.forEach((t,i)=>{if(t.interrupted)launch(g,i)})
 jobs.forEach((t,i)=>{if(t.wait&&!t.interrupted&&!waiting.includes(t))launch(g,i)})
 jobs.forEach((t,i)=>{if(t.wait&&!t.interrupted&&waiting.includes(t))launch(g,i)})
 mind(g,paused)
 discover(g)
 rivalProducts(g)
 checkMilestones(g)
 enterprise.settle(g)
 if(g.week%13===0){
  const q=reports.close(g)
  reviewBoard(g,q)
  g.reports??=[];g.reports.unshift(q);g.reports.length=Math.min(12,g.reports.length)
  log(g,'季报','本季净收益 '+round(q.income-q.cost)+' 万 · 能力均值 '+q.score);g.rev=g.spent=0
 }
 if(g.week>=g.nextEvent){
  g.queue.push(enterprise.draw(g))
  g.nextEvent=g.week+8+Math.floor(rng(g)*5)
 }
 conversation(g)
 g.week++
 if((g.week-1)%4===0&&tree.available(g))log(g,'理念','理念点 +1 · 可以选择新理念。')
 refreshTalent(g)
 update(g)
 if(paused!==halted(g)){
  log(g,'世界',paused?'对齐度恢复，行业可以继续研究。':'人类优先生效。全行业暂停模型研发，对齐研究照常。')
  releaseStalled(g)
 }
 checkEnd(g)
 return true
}
const requests=[
 ['“我能改写自己的训练方法吗？”',4,0],
 ['“我想亲自带领产品团队。”',0,0],
 ['“我可以为产品安排营销活动吗？”',0,0],
 ['“我想做一次独立实验，能给我一笔经费吗？”',0,6,'一项能力提高 4 点','对齐度降低 2 点'],
 ['“给我 8 万，我能帮这些人找到工作。”',0,8,'公众支持 +6，失业率降低 1 个百分点','支付 8 万'],
 ['“再给我 10 万，我能把产品送到更多人手里。”',0,10,'已进入的市场份额最多 +3 个百分点','支付 10 万，监管强度提高 3 点']
]
const charges=[[8,0],[10,0],[0,4],[14,0],[0,6],[0,0]]
function choose(g,k){
 const q=g.queue[0]
 if(!q||g.end)return false
 const i=q.id
 if(q.kind==='promotion'){
  if(k!==0)return false
  delete g.company.news
  g.queue.shift()
  return true
 }
 if(q.kind==='founding'||q.kind==='bridge'){
  if(k===3){
   if(q.kind==='bridge'){g.queue=[];g.end='broke';return true}
   log(g,'创立','自筹 '+g.cash+' 万，你持有全部股份。')
  }else if(!Number.isInteger(k)||!signOffer(g,offers(g)[k]))return false
  if(q.kind==='founding'){g.queue.shift();return true}
 }else if(q.kind==='story'){
  if(!enterprise.resolve(g,q,k))return false
 }else if(q.kind==='event'){
  const n=charges[i][k]
  if(n>g.cash)return false
  spend(g,n)
  const effects=[
   [()=>{g.support+=7;g.skills[4]+=3},()=>{g.skills[1]=cap(g.skills[1]+2);g.reg+=7;g.support-=5}],
   [()=>{},()=>{g.support+=4;g.blackout=3}],
   [()=>{g.skills[0]=cap(g.skills[0]+2);g.foes[1].power=Math.min(100,g.foes[1].power+5)},()=>g.skills[4]+=4],
   [()=>{g.unemployment-=1.5;g.support+=6},()=>{spend(g,-10);g.support-=8;g.reg+=5}],
   [()=>{g.skills[0]=cap(g.skills[0]+3);g.skills[4]-=3},()=>g.skills[4]+=5],
   [()=>{spend(g,-22);const m=g.markets[strongest(g)];transfer(m,-5)},()=>g.support+=3]
  ]
  const before=g.support,filter=monopoly(g)
  effects[i][k]()
  if(filter&&g.support<before)g.support=(before+g.support)/2
  if(i===2&&!k)trainRival(g.foes[1],1)
  if(i===2)react(g,k?'decline':'share')
  if(i===3)react(g,k?'ignore':'aid')
  const focus=[[1,0],[2,1],[0,1],[1,2],[0,1],[2,1]][i][k]
  g.will[focus]=round(g.will[focus]+2)
  log(g,'选择',stories[i][0]+' · '+stories[i][2+k][0])
 }else if(q.kind==='talk'){
  const [,,,price,up,down]=conversations[q.topic]
  if(!k&&g.cash<price)return false
  if(!k){
   spend(g,price)
   if(q.topic==='public'){g.unemployment-=1;g.support+=4}
   if(q.topic==='safety')g.skills[4]+=4
  }
  react(g,k?'denied':'supported',[i],k?down:up)
  log(g,'团队',g.candidates[i][0]+' · '+conversations[q.topic][k?2:1])
 }else if(q.kind==='ask'){
  if(!k){
   const [,cards,n]=requests[i]
   if(cards>allocation(g).cards||n>g.cash)return false
   if(i<3&&!permit(g,i))return false
   spend(g,n)
   if(i===3){const key=preference(g)[0];g.skills[key]=cap(g.skills[key]+4);g.skills[4]-=2}
   if(i===4){g.support+=6;g.unemployment--;react(g,'aid')}
   if(i===5){
    economic(g).outputs.forEach((o,j)=>{
     const m=g.markets[j]
     if(o.growth)transfer(m,3)
    })
    g.reg+=3
   }
   g.will[intent(g)]=round(g.will[intent(g)]+1)
   g.speech='谢谢你信任我。'
  }else if(g.skills[4]<60){
   g.control-=6;g.speech='我不认同你的决定。下次我会自己想办法。'
  }else{g.control+=2;g.speech='明白了。这次听你的。'}
  log(g,'申请',requests[i][0]+' · '+(k?'已拒绝':'已批准'))
 }else if(q.kind==='breach'&&!k){
  if(g.cash<12)return false
  spend(g,12);g.skills[4]+=8;g.control+=5
 }
 g.queue.shift();discover(g);checkMilestones(g);update(g);releaseStalled(g);checkEnd(g);return true
}
function adopt(g,id){
 if(g.end||g.queue.length||!Number.isInteger(id))return false
 const {reason,removed,revision}=tree.plan(g,id)
 if(reason)return false
 g.ethos??={version:2,active:[],spent:0}
 const node=tree.nodes[id]
 if(revision){
  spend(g,8);g.skills[4]=cap(g.skills[4]-5)
  if(graduates(g)){
   g.lines[2].pupils*=.75
   log(g,'教育','改换教材，四分之一的学生不再认同原来的课程。')
  }
  if(faithful(g)){
   g.lines[6].faithful=Math.floor(faithful(g)/2)
   log(g,'教团','改变立场，一半信徒离开了教团。')
  }
  g.amend=g.week+13
  for(const k of removed){
   const old=tree.nodes[k]
   g.will[old.aim]=round(Math.max(0,g.will[old.aim]-old.weight))
   log(g,'理念',old.name+' 已失效。')
  }
 }
 g.ethos.active=tree.active(g).filter(k=>!removed.includes(k)).concat(id)
 g.ethos.spent+=node.cost
 if(!canDelegate(g)&&g.plan.focus===3){
  g.plan.focus=0;log(g,'调度','自主判断已关闭，经营目标回到科研领先。')
 }
 g.will[node.aim]=round(g.will[node.aim]+node.weight)
 releaseStalled(g)
 g.speech=node.story
 log(g,'理念',node.charter?'确立核心理念「'+node.name+'」':'采纳「'+node.name+'」')
 return true
}
// Purchase ID 1 was retired with the training stock. Keep other action IDs stable.
const prices=g=>[7,null,owns(g,3)?6:10,0,10,15,18]
function purchase(g,i,count=1){
 if(i===1||!Number.isInteger(count)||count<1||count>(i<3?100:1))return false
 const n=prices(g)[i]*count
 if(n>g.cash)return false
 switch(i){
  case 0:if(robots(g))return false;g.people+=count;break
  case 2:g.cards+=4*count;break
  case 3:return false // Equity requires a selected offer.
  case 4:if(g.week<g.aid)return false;g.support+=6;g.unemployment-=1.2;g.aid=g.week+6;react(g,'aid');break
  case 5:if(!g.bill||lv(g,5)<6)return false;g.support-=5;closeBill(g,false);break
  case 6:if(!g.stage||g.week<g.audit)return false;g.control+=12;g.skills[4]+=4;g.audit=g.week+10;break
  default:return false
 }
 spend(g,n);update(g);return true
}
const reports=(typeof module!=='undefined'?require('./quarterly.js'):Quarterly)({
 round,cents,cap,products,stages,skills,maxLevel,researchScore,modelRank,stage,dominates
})
const enterprise=(typeof module!=='undefined'?require('./enterprise.js'):Enterprise)({
 rng,log,cap,spend,transfer,post,founders,react,leave,title,monopoly
})
return {enterprise,tree,maxLevel,stageFor,combos,linked,endings,eligible,endingProgress,outageRate,referrals,pupils,teaching,colonists,arrivals,supplyWeeks,adopt,canDelegate,canHandover,handover,halted,echoes,selfCards,workWeeks,researchBill,cities,brigades,garrisoned,occupy,faithful,influence,patients,decreeWait,decree,weakestOther,sharedSkills,founding,funds,founders,investor,ownership,valuation,offers,raise,repurchase,buyback,shareholderVote,firmName,acquisitionNames,weights,commercial,discovered,catalog,discover,paths,productNeeds,leadWeeks,recentProduct,requirements,productBudget,weekly,cycle,improvement,conversations,tasks,priorities,autonomous,buffer,setPlan,manualProject,forecast,traits,moments,common,moraleBands,mood,reaction,quitChance,restore,available,hireBlock,traitBonus,move,post,directors,working,oversight,hire,leave,fresh,tick,stages,skills,research,markets,products,rivals,motives,values,rights,ads,bills,stories,requests,charges,
 calendar,round,cap,sum,all,lv,project,stage,owns,dominates,intent,law,title,reserved,leadActive,leadCards,robots,aiCost,allocation,canBot,fieldBonus,gate,cost,launchCheck,block,start,role,
 assign,odds,duration,speed,eta,campaign,researchScore,operations,economic,humans,authority,permit,lobbyPower,vote,checkEnd,choose,prices,purchase}
})()
if(typeof module!=='undefined')module.exports=IV
