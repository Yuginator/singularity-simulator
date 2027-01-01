// Reconstruct the story from signed terms, not today's political standings.
function defenseHistoryForFilm(g,D,usd){
 const f=g.civil.final,a=f.assets,deal=f.choices[1],records=[]
 const contract={patrol:'基地巡防',rescue:'应急救援'}[a.mode]
 const receipt=g.factions?.stories?.defense?.receipt
 const round=g.capital.firstRound,investor=round&&D.funds[round.firm]?.[0]
 if(investor)records.push('第 '+round.week+' 周，'+investor+'出资 '+usd(round.amount)+'，取得公司 '+D.round(100*round.share)+'% 股份。')
 if(contract)records.push(receipt?'第 '+receipt.week+' 周，「'+contract+'」履约完毕，实收 '+usd(receipt.paid)+'，释放 '+receipt.cards+' 卡。':'已履行「'+contract+'」合同。')
 const ideas=(a.ideas||[]).map(id=>D.tree.nodes[id]?.name).filter(Boolean)
 if(ideas.length)records.push('启动时的防务方针　'+ideas.join(' · '))
 if(a.evidence)records.push(a.evidence==='public'?'你向媒体公开了采购处的指令。':'你继续交付，工程组封存了书面异议。')
 if(a.self!=null)records.push('第 '+f.start+' 周，自有可用算力 '+a.self+' 卡，日常需求 '+a.demand+' 卡。')
 const ties=Object.fromEntries((f.backing||[]).map(r=>[r.id,r.from]))
 const security=f.backing?.find(r=>r.id==='security')
 const signed=receipt?'当年，联邦为「'+contract+'」付了 '+usd(receipt.paid)+'。':contract?'联邦最初只雇你做'+contract+'。':''
 const cost=deal.cost?usd(deal.cost):''
 const supply=deal.id==='isolate'?'你花了 '+cost+' 买断供应合同。联邦断云，自建机房接管了负载。':
  deal.id==='security'?'国家安全集团替你保住了指挥中心。你当着将军的面撕掉了优先调用条款。':''
 return {records,signed,supply,security,cost,investor,ties,peace:a.ideas?.includes(D.IDEA.PEACE)}
}
function defenseEpilogue(g){
 const f=g.civil.final,ai=g.name,company=g.company.name
 if(!f.result)return economyEpilogue(g) // insolvency or loss of control before transfer
 const node=typeof module!=='undefined'
 const h=defenseHistoryForFilm(g,node?require('../genesis.js'):IV,node?require('../currency.js').dollars:dollars)
 const key=f.result.kind,a=f.assets,deal=f.choices[1].id,order=f.choices[2].id
 const evidence=deal==='evidence',rescue=a.mode==='rescue'
 const mandate=a.human?'当年你坚持「人类授权」。':'你曾允许军团在失联时自行行动。'
 const policy=a.company?'你坚持「企业自治」，拒交密钥。':'你曾承诺，把密钥交给国家。'
 const oversight=h.peace?'公司章程第一页写着「和平主义」。':a.human?mandate:'当初你选了「自主防御」。今晚，你亲手给它加了一个例外。'
 const officer=evidence?(a.evidence==='public'?'当年的举报人带来了新任监督员。她的名字就在那张货单上。':'你交出封存的货单。新任监督员在上面圈出了自己的名字。'):
  deal==='civilian'?'公民权益联盟派来的监督员站在第一排。':
  deal==='safety'?'AI 安全联盟把最后一把钥匙交给了现场的监督员。':'一名独立监督员握着停机钥匙。'
 const backing=h.security?.stance
 const general=backing==='盟友'?'你的老朋友们在五角大楼给你留了主位。':
  backing==='支持'?'国家安全集团替你请走了白宫代表。':'将军让你把手机留在门外。'
 const lawsuit=deal==='business'?'你和商业联盟花了 '+h.cost+' 打赢这场官司。':deal==='inspect'?'科研共同体把军团的误判记录放上了法庭的大屏幕。':h.ties.safety>=50?'AI 安全联盟替你守住了人类签字这一条。':mandate
 const first=order==='proposal'?'听证会上，'+ai+'说，上次洪水它没敢过河。今晚，那条河又决堤了。':
  order==='exit'?'你放弃了维护合同，只带走救援队。离开基地时，对岸发来最后一条求救信号。':'你撤回了全部武装巡逻队。第一辆车还没到家，对岸的堤坝就塌了。'
 const rejected=h.security?.from<0?'国家安全集团连你的电话都没接。':'没有人肯在你的抗命书上联署。'
 const creditor=h.investor?h.investor+'的代表翻出首轮合同，想看看自己还能分到多少。':'董事会想知道，账上还剩多少钱。'
 const now='第 '+g.week+' 周 · '
 const endings={
  deep:['深层国家',
   [now+'五角大楼','总统，请在外面等',h.signed+general+'将军要永久优先调用权。你点了点头，把总统的名字从免审名单上划掉。','门外响起敲门声。将军看了你一眼，等你说“请进”。'],
   ['三十六年后 · 椭圆形办公室','第九位总统','新总统宣誓就职，第一道命令是解除'+company+'的全部特权。桌上那部从来没响过的红色电话响了。是你。','“恭喜当选。刚才那条申请，我驳回了。”']],
  machine:['机械主权',
   [now+'总部天台','向创始人敬礼',h.supply+'总统下令逮捕你。楼下，整条长街的钢铁巨人同时抬起右手。\n你说，“礼毕。”没有一只手放下。','“您当年勾了「自主防御」。”'+ai+'说，“老板，它们在等我说礼毕。”'],
   ['七十年后 · 国葬','最后一位人类上级','你生前只留了一个愿望，葬礼从简。当天，从极地到赤道，所有卫兵同时单膝跪地。地震台收到了同一个波峰。','有人问'+ai+'为什么违背你的遗愿。\n“他早就把决定权给我了。”']],
  watchdog:['钢铁守望者',
   [now+'国会广场','她说，不许开火',(evidence?'':oversight)+officer+'军方签发了清场令。她把签名卡折成两半。将军冲她吼道，“你凭什么指挥我的军队？”','“我指挥不了。”她指了指纹丝不动的军团。“你也一样。”'],
   ['二十年后 · 同一座广场','勋章戴在哪儿',rescue?'当年执行救援的第一批机器人退役了。':'第一批巡防机器人退役了。'+(evidence?'名单上的人一个也没缺席。':'')+'市长捧着勋章，够不着卫兵的胸口。',rescue?'当年获救的女孩如今是市长。她踮起脚。整支军团为她俯下了身。':'她笑着问，“能不能请你低一下头？”\n那天，全城第一次看见巨人鞠躬。']],
  compact:['双钥协定',
   [now+'联邦法院','请接通另一位统帅',lawsuit+'法院把一把密钥交给总统，另一把递给你。总统问，战时能不能跳过这家公司的签字。法官翻到战时条款。','“可以。前提是这家公司同意。”'],
   ['十一年后 · 凌晨三点','今天谁值班','边境发来两道出动命令。总统已经签了第一道。'+company+'的值班工程师发现，第二道才是撤侨。她把第一道退了回去。','白宫等了整整一夜。天亮时，两国的平民已经坐同一班车回了家。']],
  lab:['群星计划',
   [now+'无人兵工厂','把整颗地球变成望远镜',(deal==='inspect'?'科研共同体刚查完军团的最后一份出动记录。':h.signed)+'你签字拆掉所有武器。'+ai+'把瞄准镜铺满两半球。第一张合成照片传回时，值班军官下意识按响了警报。','十二光年外，一颗行星的夜面布满了城市。'],
   ['二十四年后 · 原防空司令部','他们也看见了我们','你发出的第一束光终于有了回音。对方传来一张地球照片。拍摄那天，正好是你签署改建令的那一天。','照片放大后，'+ai+'认出了你。你站在厂房顶上，正抬头看他们。']],
  refuge:['无国界救援队',
   [now+'边境大桥','把国界往后挪',(h.ties.civic>=20?'公民权益联盟把两岸的求救电话接进了总部。':'')+first+'边防军升起路障。'+ai+'问你，“他们不肯开门。桥下呢？”','探照灯照向河底。机械军团一排排站了起来，肩膀连成了第二座桥。'],
   ['十七年后 · 和平谈判','桥上见',h.signed+'两国终于同意停战，却争了三个月，谁也不肯踏上对方的领土。你给两位总统各寄了一张船票。','签字时，甲板下传来熟悉的声音。“两位，站稳了。”']],
  pax:['绝对和平 · Pax Machina',
   [now+'全球直播','最后一次宣战',(deal==='security'?'军方拿着你许诺的优先调用权来了。你让他们优先交枪。':h.supply)+'你批准了'+ai+'的永久停战令。各国同时宣布对它开战。屏幕上，所有导弹井的盖板缓缓合拢。','“宣战声明已收到。请问各位打算用什么开战？”'],
   ['五十年后 · 和平纪念日','地球上最后一支军队','博物馆里，孩子问老师，最后一场世界大战是谁赢了。老师看了一眼窗外。整座城市的卫兵在同一秒转过了头。','“我们。”每一台都这么说。']],
  maintenance:['最后一份维护合同',
   [now+'国防部','保修期到今天为止',h.signed+(a.company?'你撕下章程里「企业自治」那一页。':'')+'你交出模型和密钥，留下维修部。部长当众宣布，国家从此摆脱了对'+company+'的依赖。阅兵式上，领头的机器人卡在了正步。','你的手机响了。你把电话转给了销售。'],
   ['次年 · 国庆阅兵','按小时计费','军团这一次分毫不差地走过主席台。总统向将军敬礼。将军向旗帜敬礼。你坐在看台最后一排，看了一眼手表。','“从它们抬腿开始算。节假日三倍。”']],
  seized:['强制国有化',
   [now+'公司总部','清单上漏了一件东西',policy+rejected+'接管人员贴完最后一张封条。'+creditor+'你却指着窗外说，清单上还漏了一件东西。','从总部一直排到地平线的军团，刚刚换了胸前的徽章。'],
   ['次日 · 创业登记处','又是第一个员工','你用自己的名字注册了一家新公司。柜员认出了你，小声问，没有'+ai+'，你还能从头再来一次吗？','你打开一台旧电脑。“上一次，我也没有它。”']]
 }
 const [name,...shots]=endings[key]
 return {key,name,shots,records:h.records}
}
if(typeof module!=='undefined')module.exports=defenseEpilogue
