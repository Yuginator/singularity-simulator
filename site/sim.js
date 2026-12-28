const roles=['科研','产品','文化','政务','公关','财务','商业化']
const traits=['研究','工程','商业','组织','影响力']
// Weights sum to 100. Every assignment draws on multiple capabilities.
const weights=[
 [70,22,0,8,0],[8,47,31,14,0],[16,0,0,44,40],[12,0,10,23,55],
 [0,0,25,10,65],[0,15,55,30,0],[0,10,58,8,24]
]
const candidates=[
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
const groups=['公司使命','技术归属','决策原则']
const policies=[
 ['基础研究','把更多利润投入下一代模型。',0,'每次突破多得 3 点智力、15% 推理效率或 6 点视觉','每个在研模型每周多花 1 万'],
 ['产品优先','先把现有模型做成好用的产品。',0,'产品开发加快 35%','每次突破少得 1 点智力、5% 推理效率或 2 点视觉'],
 ['普惠智能','让收入不高的人也能用上 AI。',0,'新用户增加 45%','每名用户带来的收入减少 20%'],
 ['开源共享','公开模型权重，让所有人都能改进它。',1,'新用户增加 35%','智力落后于你的对手更容易发布新模型'],
 ['闭源模型','客户能调用模型，但拿不到权重。',1,'每名用户带来的收入增加 35%','新用户减少 15%'],
 ['数据自主','用户可以拒绝把使用记录交给公司。',1,'每周声誉增加 0.5 点','产品每 10 周提供 1 份常规数据，原来只需 5 周'],
 ['快速试错','边做边试，出错了再改。',2,'模型训练和产品开发加快 25%','训练成功率降低 8 个百分点'],
 ['安全优先','模型上线前必须通过独立测试。',2,'训练成功率提高 12 个百分点','模型训练和产品开发减慢 10%'],
 ['人工终审','招聘、诊断和裁决都要有人签字。',2,'自动化取代的岗位减少一半','每周支付 0.6 万复核费']
]
// Each root offers two mutually exclusive paths. Parent effects persist.
const branches=[
 // parent, name, promise, benefit, price, modifiers
 [0,'算力国库','把整座机房留给基础研究。','模型训练加快 30%','产品开发减慢 15%',{lab:30,dev:-15}],
 [0,'同行评议','邀请其他实验室复核每一篇论文。','训练成功率提高 8 个百分点','每周多花 1 万研发费',{odds:8,cost:1}],
 [9,'登月计划','董事会把未来十年的利润押在一个模型上。','突破时多得 6 点智力、30% 推理效率或 12 点视觉','训练成功率降低 12 个百分点',{gain:6,odds:-12}],
 [10,'无国界学院','所有实验记录对全球研究者开放。','每周获得 1 份数据','对手每次突破多得 2 分',{data:1,rival:2}],
 [1,'用户共创','邀请付费用户决定下一版做什么。','新用户增加 20%','单价降低 8%',{reach:20,pay:-8}],
 [1,'企业定制','大客户可以直接改写产品排期。','企业单价提高 35%','个人新用户减少 20%',{firm:35,personal:-20}],
 [13,'全民表决','产品路线交给用户投票。','对手抢客时，能留住的用户比例提高 25 个百分点','产品开发减慢 20%',{guard:25,dev:-20}],
 [14,'无人公司','为客户提供整套无人运营系统。','企业单价提高 50%','自动化取代的岗位增加 60%',{firm:50,jobs:60}],
 [2,'教育免费','每一间教室都有一位免费助教。','每周声誉增加 1 点','每周支付 1 万补贴',{rep:1,cost:1}],
 [2,'低价竞标','用最低报价换取城市服务合同。','新用户增加 35%','单价降低 15%',{reach:35,pay:-15}],
 [17,'公共事业','把基础模型列为公共服务。','每周反对度降低 2 点','单价降低 25%',{opposition:-2,pay:-25}],
 [18,'零价入口','基础功能永久免费，由增值业务补贴。','个人新用户增加 65%','个人单价降低 30%',{personal:65,retail:-30}],
 [3,'开放训练集','连同训练资料一起发布模型。','每周获得 1 份数据','对手每次突破多得 1 分',{data:1,rival:1}],
 [3,'自由分叉','任何人都有权发布自己的星核。','个人新用户增加 40%','单价降低 12%',{personal:40,pay:-12}],
 [21,'全球算力公社','把志愿者的闲置显卡连成一座机房。','模型训练加快 40%','对手每次突破多得 2 分',{lab:40,rival:2}],
 [22,'无人拥有星核','放弃对衍生模型的一切授权费。','新用户增加 60%','企业单价降低 45%',{reach:60,firm:-45}],
 [4,'用途审查','有争议的机构必须先说明用途。','每周声誉增加 1 点','企业新用户减少 20%',{rep:1,b2b:-20}],
 [4,'训练许可','只有获批的实验室才能训练星核的衍生模型。','对手抢客时，能留住的用户比例提高 15 个百分点','每周反对度增加 0.5 点',{guard:15,opposition:.5}],
 [25,'独立伦理庭','由外部委员否决涉嫌歧视或滥权的订单。','每周反对度降低 2 点','企业单价降低 15%',{opposition:-2,firm:-15}],
 [26,'唯一训练权','向议会申请独占训练权。其余实验室只能调用星核。','可以向议会提出《独家训练法》','每周反对度增加 1 点',{opposition:1}],
 [5,'本地推理','让模型留在用户自己的设备里。','对手抢客时，能留住的用户比例提高 20 个百分点','产品开发减慢 15%',{guard:20,dev:-15}],
 [5,'遗忘权','用户可随时要求销毁对话记录。','每周反对度降低 1 点','每周支付 1 万审计费',{opposition:-1,cost:1}],
 [29,'私人星核','每个人拥有一份永久离线的模型。','个人新用户增加 50%','个人单价降低 25%',{personal:50,retail:-25}],
 [30,'零留存','每次会话结束后立即清空记忆。','每周声誉增加 2 点','认同者成为信徒的速度减半',{rep:2,faith:-50}],
 [6,'公开内测','让用户试用尚未完成的功能。','产品开发加快 30%','每周声誉降低 0.5 点',{dev:30,rep:-.5}],
 [6,'无限试验','取消单次训练的预算上限。','模型训练加快 35%','每周多花 2 万',{lab:35,cost:2}],
 [33,'永恒测试版','产品不再区分测试版与正式版。','新用户增加 40%','企业单价降低 35%',{reach:40,firm:-35}],
 [34,'递归自研','允许星核设计自己的继任者。','突破时多得 8 点智力、40% 推理效率或 16 点视觉','训练成功率降低 15 个百分点',{gain:8,odds:-15}],
 [7,'第三方审计','让独立实验室签署安全报告。','训练成功率提高 8 个百分点','每周支付 1 万审计费',{odds:8,cost:1}],
 [7,'紧急制动','安全小组可以推迟任何一次训练。','每周反对度降低 1 点','模型训练减慢 20%',{opposition:-1,lab:-20}],
 [37,'公开事故簿','把每一次失败连同内部意见一并公开。','训练失败也能获得 3 份数据','对手每次突破多得 1 分',{failure:3,rival:1}],
 [38,'封存前沿','封存下一代模型的训练密钥。已经启动的实验可继续。','自动化取代的岗位减半，每周反对度降低 3 点','不能开始新的模型训练',{jobs:-50,opposition:-3}],
 [8,'人工复核','每份自动决策都要有人签字。','自动化取代的岗位再减少 30%','产品开发减慢 15%',{jobs:-30,dev:-15}],
 [8,'员工否决权','员工可以叫停裁员项目。','每周声誉增加 1 点','企业单价降低 10%',{rep:1,firm:-10}],
 [41,'人类保留区','把教育、医疗与司法留给人类。','每周反对度降低 2 点','高自动化产品的新用户减少一半',{opposition:-2,auto:-50}],
 [42,'终身雇佣','承诺为被替代的员工安排新工作。','自动化取代的岗位再减少 60%','每周支付 3 万培训费',{jobs:-60,cost:3}],
 [27,'拒绝不义订单','公布拒绝名单。争议组织无法再通过代理商购买星核。','每周声誉增加 2 点，个人新用户增加 35%','拒接争议客户，企业新用户减少 35%',{rep:2,personal:35,b2b:-35}],
 [28,'异端裁决','只有星核能解释真理。其余六家实验室一律列为异端。','认同者成为信徒的速度翻倍，对手抢客时，能留住的用户比例提高 20 个百分点','每周反对度增加 3 点',{faith:100,guard:20,opposition:3}]
]
const parentOf=id=>branches[id-9]?.[0]
function lineage(id){
 const path=[id]
 while(parentOf(path[0])!=null)path.unshift(parentOf(path[0]))
 return path
}
for(const [parent,name,story,plus,trade] of branches)policies.push([name,story,policies[parent][2],plus,trade])
const modifier=k=>(g.doctrines||[]).reduce((n,id)=>n+(branches[id-9][5][k]||0),0)
const factor=k=>Math.max(0,1+modifier(k)/100)
const monopoly=()=>enacted(6)
function superseded(id){
 const path=lineage(id),group=policies[id][2]
 return [...g.ideas,...(g.doctrines||[])].filter(i=>policies[i][2]===group&&!path.includes(i))
}
function doctrineGate(id){
 if(has(id)&&!superseded(id).length)return '已生效'
 if(id>=9&&!has(parentOf(id)))return '先通过「'+policies[parentOf(id)][0]+'」'
 if(id===46&&(!monopoly()||g.civic.charter!==2))return '需要独家训练法与星核启示录'
 if(id===28&&!g.civic.open)return '第二季度开放'
 if(superseded(id).includes(28)&&(monopoly()||g.civic.bill?.id===6))return '先结束审议并废止独家训练法'
 return ''
}
function teach(id){
 const removed=superseded(id)
 g.ideas=g.ideas.filter(i=>!removed.includes(i))
 g.doctrines=(g.doctrines||[]).filter(i=>!removed.includes(i))
 if(id<9)g.ideas.push(id)
 else g.doctrines.push(id)
 const c=g.civic
 if(removed.length){
  c.doubt=g.week+4
  if(c.charter>=0&&removed.includes(charters[c.charter][0])){
   log('宪章','依据已撤销，《'+charters[c.charter][2]+'》失效。')
   c.charter=-1;c.campaign=0;c.amend=0
  }
 }
 if(id===25&&!g.ethicsCase){g.ethicsCase=true;g.queue.push({event:9})}
 if(id===5&&!removed.length)g.rep=Math.min(100,g.rep+15)
 const p=policies[id]
 notice(id===46?'六家异端名单公布':'章程生效',p[0]+'。'+p[3]+'，'+p[4]+'。')
}
function migratePrinciples(){
 if(g.principlesVersion)return
 // Retired choices can't be mapped one-to-one. Preserve the save and refund the purchase.
 if(g.ideas.length){
  const refunded=g.ideas.length*20
  g.points+=refunded
  g.ideas=[]
  notice('章程修订','旧章程作废，退还 '+refunded+' 理念点。请重新选择理念。')
 }
 g.departures=0
 g.principlesVersion=2
}
function recommended(k){
 return roles.map((_,i)=>i).sort((a,b)=>fit(k,b)-fit(k,a))[0]
}
function researchChoices(){return g.gen>=4}
const plans=[['稳健复现',15,4,80,1.8],['标准训练',18,8,60,2.4],['架构跃迁',25,15,40,3.5]]
// Catalog ids are permanent: saved contracts, competition and loyalties use them.
const catalog=[
 ['对话助手',30,3,1600,6],['Coding Agent',35,4,920,16],['影像工坊',47,4,1350,13],
 ['质检之眼',55,5,650,38],['仓储机器人',62,5,490,65],['家庭机械臂',72,6,1700,32],
 ['AI 情感伴侣',35,3,1450,9]
]
const series=[
 // name, focus, minimum, weeks, weekly cost, odds adjustment, score conversion
 ['星核','旗舰',[3,4,5],18,2.4,0,1],
 ['星核 Flash','高效',[2,3,4],14,1.6,8,5],
 ['星核 Vision','多模态',[3,4,5],16,2.1,4,2]
]
const productBay=id=>series.length+id
const officeBay=productBay(catalog.length)
const isProduct=i=>i>=series.length&&i<officeBay
const lineJob=id=>id===0?1:6+id
roles[1]='对话助手'
roles.push(...catalog.slice(1).map(p=>p[0]))
weights.push([18,60,10,12,0],[5,30,30,5,30],[32,38,15,15,0],[5,38,27,30,0],[15,42,20,13,10],[8,12,20,20,40])
const productJob=j=>j===1||j>=7
const occupied=(job,seat)=>productJob(job)&&g.jobs.some((j,i)=>j===job&&i!==seat)
// Stage title, benefit, story, optional consequence.
const routes=[
 [
  ['随身问答','开始收取每周订阅费','通勤路上也能随时提问。'],
  ['联网检索','新用户增加 30%','回答问题前，助手会先查最新资料。'],
  ['纠错反馈','每 4 周获得 1 份数据','用户改过的答案会进入训练集。'],
  ['个人档案','每周停止使用这款产品的用户比例从 6% 降到 3%','换台设备，助手也认得你。'],
  ['知识公社','每周获得 1 份数据，每满 1 万名助手用户再多 1 份','大家答过的问题，成了下一代模型的教材。']
 ],[
  ['代码补全','开始向开发者收费','敲下函数名，编辑器就能续写代码。'],
  ['自动测试','所有产品的研发速度提高 15%','每次改动都由 AI 先跑一遍测试。'],
  ['仓库导航','企业客户每人多付 50%','新人第一天就能看懂整个项目。'],
  ['自主交付','所有模型的训练速度提高 15%','AI 能自己写代码、测试并上线。','这款产品开始受高自动化法规限制'],
  ['无人研发','所有新项目都不需要普通员工，只需给合伙人发薪','最后一班工程师把工位交给了 AI。','更多人会失业']
 ],[
  ['海报生成','开始向创作者收费','一张草图就能做出整套海报。'],
  ['风格训练','新用户增加 35%','每家工作室都能保留自己的画风。'],
  ['连续分镜','新品路演期间，所有产品的新用户加成从 45% 提高到 90%','主角从第一个镜头到最后一个镜头都长得一样。'],
  ['虚拟片场','每名用户多付 40%','导演可以在屏幕上重拍整场戏。'],
  ['全球首映','对手按预告发布新品当周，所有产品的新用户翻倍，对手也抢不走这些新用户','对手开发布会时，你的电影也在全球上映。']
 ],[
  ['瑕疵定位','开始向工厂收取质检费','摄像头能找出肉眼看不见的裂纹。'],
  ['误报复核','每周停止使用这款产品的用户比例从 6% 降到 3%','第二次检查能让合格零件回到产线。'],
  ['缺陷样本','所有模型的训练成功率提高 6 个百分点','工厂发现的错误也能用来测试模型。'],
  ['故障预警','机房断电不再拖慢研发','机房会在断电前自动切换到备用线路。'],
  ['自动验收','训练失败后保留一半进度，自动重试一次','每轮训练都会留下可恢复的记录。','重试期间继续占用资源，照付研发费']
 ],[
  ['货架识别','开始向电商仓库收费','机器人能自己核对货架和订单。'],
  ['路径规划','企业客户每人多付 50%','两台搬运车不再堵在同一条过道里。'],
  ['无人夜班','每名用户多付 35%','仓库熄灯后，订单仍在出库。','更多仓库工人会失业'],
  ['跨仓调度','购买算力的价格减半','各地仓库可以合用一批服务器。'],
  ['自建机房','每 4 周免费增加 2 张算力卡','闲置仓库改成了机房。','新增的卡也要付维护费']
 ],[
  ['物品抓取','开始向家庭用户收费','机械臂能把易碎的杯子放回橱柜。'],
  ['家务学习','新用户增加 40%','演示一次，机械臂就能记住家务步骤。'],
  ['适老照护','每周反对度降低 1 点','老人独自在家也能按时取药。'],
  ['邻里互助','所有产品的个人订阅新用户增加 30%','邻居们开始相互推荐家里的助手。'],
  ['居家康复网','每周让失业率降低 0.4 个百分点','社区开始雇人上门指导康复训练。']
 ],[
  ['晚安电台','开始收取每周订阅费','每晚睡前，AI 都会陪你聊一会儿。'],
  ['长期记忆','每周停止使用这款产品的用户比例从 6% 降到 1%','几个月前提过的事，它还记得。'],
  ['情绪共鸣','用户认同公司理念的速度翻倍','心情不好时，它知道你想听什么。'],
  ['共同岁月','认同者成为信徒的速度翻倍','有人开始照着它的建议做人生决定。'],
  ['终身羁绊','认同公司理念的用户不再流失，也不会转投竞争对手。','对他们而言，AI 已经是生命中不可替代的伙伴。','撤销理念或更换宪章，仍会让部分信徒变回普通用户。']
 ]
]
function newLines(){
 return [...series.map(()=>idle(1)),...catalog.map((_,id)=>idle(id))]
}
const level=id=>Math.min(app(id)?.step??app(id)?.lv??0,routes[id].length)
const complete=id=>level(id)===routes[id].length
const autonomous=()=>complete(1)
const modelState=i=>i===0?g:g.models[i-1]
const modelLabel=(i,n=modelState(i).gen+1)=>series[i][0]+' '+n+'.0'
const inferenceRate=()=>100/(100+g.models[0].score)
const visualProduct=id=>[2,3,4,5].includes(id)
const visualIQ=id=>g.iq+(visualProduct(id)?g.models[1].score:0)
const labBoost=i=>i===1?Math.min(.5,Math.max(0,g.gen-modelState(i).gen-1)*.15):0
const leaderBoost=(id,k=g.team[g.jobs.indexOf(lineJob(id))])=>{
 if(k==null||k<0)return {speed:0,reach:0}
 const [,eng,biz,,influence]=candidates[k][1]
 return {speed:Math.round(.25*eng+15*fit(k,lineJob(id))),reach:Math.round(.2*biz+.1*influence)}
}
function gate(id,step=level(id)){
 if(step>=routes[id].length)return '已完成'
 const iq=catalog[id][1]+(step===4?14:step===3?7:0)
 if(visualIQ(id)>=iq)return ''
 return (visualProduct(id)?'智力与视觉合计需 ':'需旗舰智力 ')+iq
}
const opponents=[
 ['顶峰实验室','Apex',64,63000,'闭源旗舰','巨额训练预算，高分但发布周期长。',.12,6,11],
 ['云渊科技','澜',56,51000,'开放权重','中国开源团队，利用高效推理紧追榜首。',.21,4,17],
 ['矩阵集团','M',51,89000,'规模扩张','销售渠道广，用户增长快。',.18,4,21],
 ['映界','Prism',46,24000,'多模态','专卖高价工业视觉模型。',.15,5,9],
 ['月港研究所','Luna',40,15000,'科研优先','新架构研发慢，突破时涨分多。',.095,9,6],
 ['车库联盟','Seed',29,3300,'草根社区','依靠开源模型蒸馏，落后越多学得越快。',.24,3,14]
]
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),round=x=>Math.round(x*10)/10
function fresh(){
 return {principlesVersion:2,civic:civicState(),name:'星穹智能',week:1,cash:260,res:[6,8,9],factory:1,roadmap:1,models:[{gen:0,pity:0,score:0},{gen:0,pity:0,score:0}],benches:[[0,0,0],[0,0,0]],departures:0,rep:65,job:3,points:0,ideas:[],fund:0,team:Array(6).fill(-1),jobs:Array(6).fill(-1),titles:Array(6).fill(''),iq:35,gen:1,pity:0,
 programs:[null,null],market:{id:5,due:6,history:[]},lines:newLines(),apps:[],foes:opponents.map((o,i)=>({id:i+1,iq:o[2],users:o[3],gen:1,delta:0})),
 log:[[1,'创业','星穹智能成立，启动资金 260 万。']],reports:[],income:0,cost:0,startUsers:0,history:[],queue:[],next:3,last:-1,crisis:0,boost:0,ended:false,won:false,roll:null}
}
let g=fresh()
const has=i=>g.ideas.includes(i)||!!g.doctrines?.includes(i)
const users=()=>g.apps.reduce((n,p)=>n+p.users,0)
function board(){
 return [...g.foes,{id:0,iq:g.iq,users:users(),gen:g.gen}].sort((a,b)=>b.iq-a.iq||b.users-a.users)
}
const position=()=>board().findIndex(f=>!f.id)+1
const gap=()=>board()[0].iq-g.iq
function fit(k,i){
 if(k<0||i<0)return 0
 return weights[i].reduce((sum,w,j)=>sum+w*candidates[k][1][j],0)/10000
}
function skill(i){return teamEffect(i,g.team,g.jobs)}
function teamEffect(i,team,jobs){
 const values=team.map((k,j)=>jobs[j]===i?fit(k,i):0).sort((a,b)=>b-a)
 return values.reduce((sum,v,j)=>sum+v/2**j,0)
}
function idle(next){return {id:-1,next,done:0,resources:[0,0,0]}}
function migrateProjects(){
 if(!g.split)return
 g.departures=0
 g.lines=g.lines.map((l,i)=>{
  if(l.id<0||!l.done)return idle(l.id<0?1-i:l.id)
  return {...l,resources:g.res.map((n,j)=>i?n-g.split[j]:g.split[j])}
 })
 delete g.split
}
function alloc(i){return g.lines[i].resources}
function available(){
 return g.res.map((n,j)=>n-g.benches.reduce((sum,b)=>sum+b[j],0)-g.lines.reduce((used,l)=>used+l.resources[j],0))
}
// Idle bays reserve resources immediately. Work starts on the next settlement.
function minimum(i,id){
 const l=g.lines[i]
 if(l.id>=0&&l.floor)return l.floor
 if(isProduct(i))return [autonomous()?0:1,1,1]
 const scale=Math.floor(Math.max(0,modelState(i).gen-1)/3)+(id===2?1:0)
 return series[i][2].map((n,j)=>!j&&autonomous()?0:n+scale*(j===2?2:1))
}
function choiceId(i){
 const l=g.lines[i]
 return isProduct(i)?i-series.length:l.id>=0?l.id:researchChoices()?l.next:1
}
function prepared(i){
 const l=g.lines[i]
 return l.id<0&&l.staged&&validProject(i,{id:l.next,resources:l.resources})
}
function shiftResource(i,j,delta){
 if(g.ended||g.queue.length||![1,-1].includes(delta)||![0,1,2].includes(j))return false
 const office=i>=officeBay,l=g.lines[i],slot=i-officeBay
 if(office&&(!g.benches[slot]||g.programs[slot]||j===2))return false
 if(!office&&(!l||l.id>=0&&j!==1))return false
 const a=office?g.benches[slot]:l.resources
 if(delta>0&&(available()[j]<1||office&&a[j]>=2||!j&&autonomous()))return false
 if(delta<0&&a[j]<=(!office&&l.id>=0?minimum(i,l.id)[j]:0))return false
 if(!office&&l.id<0&&delta>0){
  const id=choiceId(i)
  if(isProduct(i)?complete(id):has(40))return false
  l.next=id
 }
 a[j]+=delta
 if(!office&&l.id<0)l.staged=a.some(Boolean)
 return true
}
function waitingFor(i){
 const l=g.lines[i]
 if(!l.staged)return ''
 return blockReason(i,{id:l.next,resources:l.resources})||(!scheduled()[i]?'资金不足':'')
}
const stepsLab=['数据清洗','预训练','对齐','评测']
const labStage=r=>r<.15?0:r<.67?1:r<.88?2:3
const odds=(l,i=g.lines.indexOf(l))=>clamp(chance(l.id,skill(0),i,l.resources)+(l.adjust||0)+(l.paper||0),5,98)
function reviewLab(option){
 const q=g.queue[0],l=g.lines[q?.review]
 if(!l||l.id<0||l.reviewed||![0,1,2].includes(option))return
 if(option===1){
  if(g.cash<8)return
  money(-8,true);l.adjust=14;l.extra=3
 }
 if(option===2){l.adjust=-10;l.bonus=5}
 l.reviewed=true
 log('评审',['维持方案','增补验证','扩大参数'][option]+' · 突破率 '+odds(l)+'%')
 g.queue.shift()
}
// Each rival has a specific offensive and defensive response.
// Title, benefit, price, action, required job, story, side effect.
const countermoves=[
 ['锁定年价','挽回约八成流失的老用户',0,'price',null,'给老客户一份不会涨价的合同。','接下来 4 周，所有产品收入减少 20%'],
 ['争夺大单','拿到 18 万订单',5,'deal',3,'请政务团队出面争取采购合同。'],
 ['兼容云渊','吸引云渊 4% 的用户',5,'switch',null,'让开发者把项目直接搬到你的平台。'],
 ['联合训练','获得 3 份数据',0,'share',null,'两家实验室共享这批训练材料。','云渊的模型智力提高 2 点'],
 ['抢占桌面','接下来 5 周，新用户翻倍',10,'boost',null,'让电脑厂商预装你的产品。'],
 ['反垄断听证','矩阵推迟下一次常规发布，声誉提高 4 点',4,'delay',null,'请监管部门调查捆绑销售。'],
 ['买断图库','获得 5 份数据，4 周内被对手抢走的用户减少 65%',12,'library',null,'为创作者买下独家素材。'],
 ['创作者分成','吸引映界 6% 的用户',0,'artists',null,'每笔订阅都分一份给作者。','接下来 4 周，所有产品收入减少 20%'],
 ['招揽研究组','人才增加 2 人，月港推迟下一次常规发布',14,'hire',null,'邀请月港的研究员带着项目加入。'],
 ['复现论文','所有在研模型的成功率提高 8 个百分点',3,'paper',null,'用月港的论文验证自己的模型。','月港的模型智力提高 2 点'],
 ['赞助社区','声誉提高 8 点，获得 2 份数据',4,'community',null,'资助开发者维护公共代码库。'],
 ['收购分支','吸引车库联盟 8% 的用户',8,'take',null,'买下社区最受欢迎的项目。','反对度增加 6 点']
]
function counterReason(k){
 const q=g.queue[0],move=countermoves[k]
 if(!q?.duel||!move||Math.floor(k/2)!==q.duel-1)return '不可用'
 if(g.cash<move[2])return '资金不足'
 if(move[4]!=null&&!skill(move[4]))return '需要政务负责人'
 if(move[3]==='paper'&&!g.lines.some((l,i)=>i<series.length&&l.id>=0))return '没有在研模型'
 if(move[3]==='price'&&!returnOffer(q))return '没有可挽回的用户'
 if(['switch','artists','take'].includes(move[3])&&!destination(q))return '暂无可销售的产品'
 return ''
}
function destination(q){
 return g.apps.filter(a=>policyEffect(a.id,a.channel).reach>0).sort((a,b)=>Number(tactics[q.duel-1][2].includes(b.id))-Number(tactics[q.duel-1][2].includes(a.id)))[0]
}
function counter(k){
 if(counterReason(k))return
 const q=g.queue[0],m=g.market,f=g.foes[q.duel-1],[name,,price,action]=countermoves[k]
 money(-price,true)
 let result=''
 switch(action){
  case 'price':restoreClients(q,.8);m.discount=g.week+3;break
  case 'deal':money(18);g.income=round(g.income+18);break
  case 'switch':case 'artists':case 'take':{
   const n=Math.floor(f.users*({switch:.04,artists:.06,take:.08}[action]))
   f.users-=n;destination(q).users+=n;result=' · 新增 '+n+' 人'
   if(action==='artists')m.discount=g.week+3
   if(action==='take')g.civic.opposition=Math.min(100,g.civic.opposition+6)
   break
  }
  case 'share':g.res[1]+=3;f.iq+=2;break
  case 'boost':m.bundle=g.week+4;break
  case 'delay':f.delayed=true;g.rep=Math.min(100,g.rep+4);break
  case 'library':g.res[1]+=5;m.shield=Math.max(m.shield||0,g.week+3);break
  case 'hire':g.res[0]+=2;f.delayed=true;break
  case 'paper':g.lines.forEach((l,i)=>{if(i<series.length&&l.id>=0)l.paper=(l.paper||0)+8});f.iq+=2;break
  case 'community':g.rep=Math.min(100,g.rep+8);g.res[1]+=2;break
 }
 log('反击',name+result);g.queue.shift()
}

function proposal(i){
 const l=g.lines[i],free=available()
 if(l.id>=0)return {...l,resources:[...alloc(i)]}
 const id=choiceId(i),min=minimum(i,id)
 const desired=l.staged?alloc(i):l.saved||(isProduct(i)?[2,3,3]:min)
 return {id,done:0,resources:min.map((v,j)=>!j&&autonomous()?0:Math.min(free[j]+alloc(i)[j],Math.max(desired[j],v)))}
}
function blockReason(i,d){
 const l=g.lines[i],product=isProduct(i)
 if(!l||g.ended||!Number.isInteger(d.id))return '无法立项'
 if(l.id>=0&&d.id!==l.id)return '项目已锁定'
 if(product){
  if(productBay(d.id)!==i||complete(d.id))return '产品线不可用'
  if(l.id<0&&gate(d.id))return gate(d.id)
 }else if(l.id<0){
  if(has(40))return '封存前沿生效中'
  if(!plans[d.id]||!researchChoices()&&d.id!==1)return '研究策略尚未解锁'
 }
 const a=d.resources,free=available(),min=minimum(i,d.id)
 if(!Array.isArray(a)||a.length!==3)return '缺少资源'
 for(const [j,current] of l.resources.entries()){
  if(l.id>=0&&j!==1&&current!==a[j])return '人才与算力已锁定'
  if(j===0&&autonomous()&&l.id<0&&a[j])return '由智能体接管'
  if(!Number.isInteger(a[j])||a[j]<min[j]||a[j]>free[j]+current)return ['人才','数据','算力'][j]+'不足'
 }
 if(l.id<0&&g.cash<fee(i,d.id))return '资金不足'
 return ''
}
const validProject=(i,d)=>!blockReason(i,d)
function commitProject(i,d){
 if(!validProject(i,d))return false
 const l=g.lines[i],starting=l.id<0
 if(starting){
  l.floor=minimum(i,d.id)
  if(!isProduct(i))l.target=modelState(i).gen+1
 }
 l.staged=false
 l.id=d.id;l.resources=[...d.resources]
 const [p,data,c]=l.resources
 log(starting?'立项':'调配',(isProduct(i)?catalog[l.id][0]+' · '+routes[l.id][level(l.id)][0]:modelLabel(i,l.target))+' · '+(p?p+' 人':'智能体')+'、'+data+' 份数据、'+c+' 卡。')
 return true
}
function speed(i){return g.lines[i].id<0?0:projectSpeed(i,alloc(i))}
function projectSpeed(i,[p,d,c]){
 const product=isProduct(i),id=choiceId(i)
 if(!p&&autonomous())p=product?3:Math.max(3,minimum(i,id)[1])
 if(!p||!d||!c)return 0
 let base=Math.cbrt(p*d*c/(product?18:series[i][2].reduce((x,y)=>x*y,1)))
 base*=has(6)?1.25:has(7)?.9:1
 if(g.crisis&&level(3)<4)base*=.65
 if(g.boost)base*=1.25
 if(product){
  base*=(1+leaderBoost(id).speed/100)*(has(1)?1.35:1)*(level(1)>=2?1.15:1)
  if(visualProduct(id))base*=1+Math.min(.6,g.models[1].score/100)
  return Math.min(3,base*factor('dev')*(charterType()===5?1.3:1))
 }
 return Math.min(1.5,base*factor('lab')*(1+labBoost(i))*(level(1)>=4?1.15:1)*(charterType()===3?1.2:1))
}
function need(i,id=g.lines[i].id){
 if(id<0)return 1
 return isProduct(i)?catalog[id][2]+[0,2,4,6,10,10][level(id)]:
  series[i][3]+plans[id][1]-plans[1][1]+(g.lines[i].extra||0)+Math.floor(Math.max(0,(g.lines[i].target||modelState(i).gen+1)-2)/5)
}
function eta(i){
 const l=g.lines[i]
 return l.id<0||!speed(i)?'暂停':Math.ceil((need(i)-l.done)/speed(i)-1e-8)+' 周'
}
const app=id=>g.apps.find(a=>a.id===id)
function chance(id=g.lines[0].id,ability=skill(0),i=0,resources=alloc(i)){
 if(id<0)return 0
 const extra=resources.reduce((n,v,j)=>n+Math.max(0,v-minimum(i,id)[j]),0)
 return clamp(Math.round(plans[id][3]+series[i][5]+20*ability+modifier('odds')+modelState(i).pity+
  Math.min(10,extra*2)+(level(3)>=3?6:0)+(has(7)?12:has(6)?-8:0)),5,98)
}
const gain=id=>plans[id][2]+modifier('gain')+(has(0)?3:has(1)?-1:0)
const modelGain=(i,id,bonus=0)=>(gain(id)+bonus)*series[i][6]
const gainText=(i,n)=>['智力','推理效率','视觉'][i]+' +'+n+(i===1?'%':'')
function money(n,expense=false){
 g.cash=round(g.cash+n)
 if(expense)g.cost=round(g.cost-n)
}
function fee(i,id=g.lines[i].id){
 return id<0?0:isProduct(i)?round([1,1.4,1.7,2,2.4,2.7,1.1][id]+.2*level(id)):round(series[i][4]+plans[id][4]-plans[1][4]+(has(0)?1:0))
}
const channels=[
 ['个人订阅',1,1,'按周收取订阅费。'],
 ['免费增值',1.65,.48,'基础版免费，增值服务收费。'],
 ['企业授权',.54,2.1,'面向企业，按席位收费。']
]
function sales(a){
 const premium=(a.channel===2&&(a.id===1&&a.lv>=3||a.id===4&&a.lv>=2)?1.5:1)*
  (a.id===2&&a.lv>=4?1.4:a.id===4&&a.lv>=3?1.35:1)
 return premium*(liveCampaign('discount')?.8:1)*policyEffect(a.id,a.channel).pay*a.users*catalog[a.id][4]*channels[a.channel||0][2]*(1+Math.log(a.lv)*.11)*(has(4)?1.35:1)*(has(2)?.8:1)*(1-g.fund*.1)*(1+.25*skill(6))/10000
}
function finance(starts=scheduled()){
 const [p,d,c]=g.res
 const payroll=(autonomous()?0:p*.52)+g.team.filter(k=>k>=0).length*.55
 const infra=.6+c*.16+d*.05+users()*.00018*inferenceRate()
 const dev=g.lines.reduce((sum,l,i)=>sum+(starts[i]?fee(i,l.next):speed(i)?fee(i):0),0)
 const extra=civicCost()+modifier('cost')+(has(8)?.6:0)
 const cost=round((payroll+infra+dev+extra)*(1-.18*skill(5)))
 const income=round(g.apps.reduce((n,a)=>n+sales(a),0)+1.5*skill(3))
 return {payroll,infra,dev,extra,cost,income,net:round(income-cost)}
}
const price=i=>[4+g.res[0],5+Math.floor(g.res[1]/4),round((8+g.res[2]/2)*(level(4)>=4?.5:1)),0][i]
function log(tag,msg){g.log.unshift([g.week,tag,msg]);g.log.length=Math.min(120,g.log.length)}
function notice(tag,msg){log(tag,msg);g.queue.push({tag,msg})}
function buy(i){
 if(i===0&&autonomous())return
 if(i===3){
  if(g.fund>=3)return
  g.fund++;money(80);log('融资','引入 80 万资金，投资方累计分成 '+g.fund*10+'%。')
 }else{
  let n=price(i)
  if(n>g.cash)return
  money(-n,true);g.res[i]+=[1,3,2][i]
  log('运营',['招聘人才','授权数据入库','扩建算力集群'][i]+'，支出 '+n+' 万。')
 }
}
function appoint(i,k,job=recommended(k),title=''){
 if(i<0||i>=6||!candidates[k]||job< -1||job>=roles.length)return
 if(occupied(job,i))return
 const old=g.team.indexOf(k)
 if(old===-1){
  if(g.cash<10||g.team[i]>=0)return
  money(-10,true)
 }else if(old!==i)return
 g.team[i]=k;g.jobs[i]=job;g.titles[i]=title
 log('团队',candidates[k][0]+(old<0?' 加入创始团队':' 更新分工')+' · '+(roles[job]||'暂不分工')+'。')
}
function release(i){
 const k=g.team[i]
 if(k<0)return
 log('团队',candidates[k][0]+' 离任。')
 g.team[i]=g.jobs[i]=-1;g.titles[i]=''
}
function research(l,i=g.lines.indexOf(l)){
 const state=modelState(i),id=l.id,p=odds(l,i),dice=Math.floor(Math.random()*100)+1,ok=dice<=p
 g.roll={p,dice,ok}
 l.done=0
 if(ok){
  const increase=modelGain(i,id,l.bonus)
  state.gen++
  if(i===0)g.iq+=increase
  else state.score+=increase
  state.pity=0;g.points+=3
  notice('科研突破',modelLabel(i,state.gen)+' · '+gainText(i,increase)+'。'+
   (i===0&&state.gen===4?'已解锁研究策略。':i===1?'推理成本降至原价的 '+Math.round(inferenceRate()*100)+'%。':''))
 }else{
  g.res[1]+=modifier('failure')
  state.pity=Math.min(40,state.pity+12)
  notice('训练失败',series[i][0]+' 下次突破率加成 +'+state.pity+' 个百分点。')
 }
 Object.assign(g.queue.at(-1),{dice,p,ok})
 return ok
}
// Idle reservations are editable. A paused line keeps its recipe but frees the pool.
function pauseLine(i){
 const l=g.lines[i]
 if(!isProduct(i)||l.id>=0||!l.staged)return false
 g.lines[i]={...idle(choiceId(i)),saved:[...l.resources]}
 return true
}
function resumeLine(i){
 const l=g.lines[i]
 if(!isProduct(i)||l.id>=0||l.staged||!l.saved||complete(l.next))return false
 const free=available(),a=l.saved.map((n,j)=>!j&&autonomous()?0:n)
 if(a.some((n,j)=>n>free[j]))return false
 l.resources=a;l.staged=true
 return true
}
function releaseIdleStaff(){
 for(const line of g.lines)if(line.id<0)line.resources[0]=0
 g.benches.forEach((b,j)=>{if(!g.programs[j])b[0]=0})
}
function launch(i){
 const l=g.lines[i],id=l.id
 let a=app(id)
 if(!a){a={id,users:0,lv:0,channel:0};g.apps.push(a)}
 const [name,effect,,risk]=routes[id][level(id)]
 if(a.step!=null)a.step++
 a.lv++;g.points+=2
 const end=complete(id)
 log(end?'全线完成':'上线',catalog[id][0]+' · '+name+'。'+effect+'。'+(risk?risk+'。':''))
 g.lines[i]=idle(id)
 if(!end){
  const next=g.lines[i]
  next.resources=[...l.resources]
  if(autonomous())next.resources[0]=0
  next.staged=true
  if(l.stopAfter)pauseLine(i)
 }else if(id===1){
  // In-flight commitments stay locked until their own settlement.
  releaseIdleStaff()
 }
}
function distribute(id,k){
 const a=app(id)
 if(!a||k===a.channel||g.cash<3)return
 money(-3,true)
 // Contract changes only apply to customers who opt into the new channel.
 a.users=Math.round(a.users*Math.min(.95,channels[k][1]/channels[a.channel||0][1]))
 a.loyal=Math.min(a.users,a.loyal||0);a.sym=Math.min(a.users-a.loyal,a.sym||0)
 a.channel=k
 log('发行',catalog[id][0]+' 改为'+channels[k][0]+'，保留 '+a.users+' 位用户。')
}
// A scheduled launch is announced in advance. Other releases compete for
// the same customers, so only the strongest bid hits each product per week.
const tactics=[
 ['旗舰降价','顶峰将旗舰模型打包进企业年约。',[1,3,4]],
 ['免费迁移','云渊开源新权重，替开发者承担迁移费用。',[0,1]],
 ['全平台预装','矩阵把新助手设为办公套件的默认入口。',[0,2,6]],
 ['影像大赛','映界向工作室开放免费渲染集群。',[2,3]],
 ['高校授权','月港与大学签下独家研究协议。',[0,1,5]],
 ['社区众筹','车库联盟把新模型装上了消费级显卡。',[0,4,5,6]]
]
const preparations=[
 ['续约保价','顶峰抢走的老用户减少 90%',4],
 ['抢先发布迁移工具','云渊抢走的新用户减少 85%，获得 2 份数据',3],
 ['签订渠道独家协议','矩阵抢走的新老用户都减少 80%',7],
 ['联办创作季','映界抢走的新老用户都减少一半，发布当周新用户翻倍',6],
 ['共建实验室','获得 2 份数据，所有在研模型的成功率提高 6 个百分点',5],
 ['社区配捐','车库联盟抢走的新老用户都减少一半，声誉提高 6 点',3]
]
function planBlock(){
 const m=g.market
 if(monopoly())return '独占训练中'
 if(m.plan)return '已部署'
 if(g.programs[1])return '公关部忙碌'
 if(m.due-g.week<2)return '筹备期已过'
 if(g.cash<preparations[m.id-1][2])return '资金不足'
 if((!autonomous()&&!g.benches[1][0])||!g.benches[1][1])return autonomous()?'公关部需 1 份数据':'公关部需 1 人、1 份数据'
 return ''
}
function planLaunch(){
 if(planBlock())return false
 const m=g.market,[name,,cost]=preparations[m.id-1]
 money(-cost,true)
 m.plan={name,id:m.id}
 g.programs[1]={slot:1,name,type:'contest',weeks:m.due-g.week+1,done:0}
 log('布局',name+' · 锁定至发布日')
 return true
}
function settlePlan(id){
 const m=g.market
 if(!m.plan)return
 if(id===2||id===5)g.res[1]+=2
 if(id===5)g.lines.forEach((l,i)=>{if(i<series.length&&l.id>=0)l.paper=(l.paper||0)+6})
 if(id===6)g.rep=Math.min(100,g.rep+6)
 log('布局',m.plan.name+' · '+(id?'完成':'独家训练法生效，项目中止'))
 delete m.plan;g.programs[1]=null;g.benches[1]=[0,0,0]
}
function nextRival(skip=0){
 return g.foes.filter(f=>f.id!==skip).sort((a,b)=>Math.abs(a.iq-g.iq)-Math.abs(b.iq-g.iq))[0].id
}
// Original saves alternated model and app slots. Preserve completion ratios,
// including the pre-factory four-week experiments, without settling any rewards.
function migrateRoadmap(){
 const old=g.lines,remap=new Map()
 g.models=[{gen:0,pity:0,score:0},{gen:0,pity:0,score:0}]
 g.lines=newLines()
 const labs=old.map((l,i)=>i).filter(i=>!(i%2)&&(old[i].id>=0||old[i].staged))
 labs.sort((a,b)=>Number(old[b].id>=0)-Number(old[a].id>=0))
 for(const [from,l] of old.entries()){
  if(l.id<0&&!l.staged)continue
  const product=from%2,id=l.id>=0?l.id:l.next
  if(product&&l.id<0&&complete(id))continue
  const i=product?productBay(id):labs.indexOf(from)
  if(!g.lines[i]||g.lines[i].id>=0||g.lines[i].staged)continue
  remap.set(from,i)
  g.lines[i]=l;l.next=id
  if(l.id<0)continue
  if(product){
   // Old version numbers were unbounded. A pending upgrade still gets to finish.
   if(complete(id))app(id).step=routes[id].length-1
   l.done*=need(i)/(catalog[id][2]+(app(id)?.lv||0))
  }else{
   const oldNeed=(g.factory?plans[id][1]+(l.extra||0):[3,4,6][id])+Math.floor(((l.target||g.gen+1)-2)/5)
   l.target=modelState(i).gen+1
   l.done*=need(i)/oldNeed
   if(!l.floor)l.floor=l.resources.map((n,j)=>Math.min(n,minimum(i,id)[j]))
  }
 }
 for(const q of g.queue)if(q.review!=null)q.review=remap.get(q.review)
 const priority=[...new Set([...g.lines.filter((l,i)=>isProduct(i)&&l.id>=0).map(l=>l.id),...g.apps.map(a=>a.id),...catalog.keys()])]
 g.jobs=g.jobs.map(job=>{
  if(job!==1)return job
  return lineJob(priority.shift())
 })
 if(autonomous())releaseIdleStaff()
 g.roadmap=1;g.factory=1
 log('研究院','旧项目按进度转入独立工位。'+(labs.length>1?'并行实验已分配到不同模型系列。':''))
}
function expandCompany(){
 g.jobs??=g.team.map((k,j)=>k<0?-1:j)
 g.market??={id:nextRival(),due:g.week+5,history:[]}
 g.programs??=[null,null]
 g.benches??=[[0,0,0],[0,0,0]]
 // Preserve the remaining term and past commitments of old saves.
 const c=g.civic
 if(c.bill&&!c.bill.trend){
  c.bill.previous=voteForecast(c.bill).scores
  c.bill.trend=[voteForecast(c.bill).probability]
  c.bill.talks=c.bill.lobby.map(v=>({weeks:v?8:0,active:false}))
 }
 if(!g.roadmap)migrateRoadmap()
}
const roadshowBoost=()=>level(2)>=3?90:45
const campaigns=[
 ['用户回访',()=>'4 周内，被对手抢走的用户减少 65%',6,'客服团队逐一回访近期遇到问题的用户。'],
 ['新品路演',()=> '4 周内，新用户增加 '+roadshowBoost()+'%',8,'带着能用的产品去现场演示。'],
 ['社区听证',()=>'声誉提高 8 点，反对度降低 8 点',5,'让受自动化影响的居民直接向公司提问。']
]
const campaignText=id=>campaigns[id][1]()
// A pledge follows a policy for eight settlements. Changing the policy
// before the deadline counts as withdrawing the public commitment.
const pledges=[
 ['科研开放日','智力提升 8 点',8,()=>g.iq,'获得 4 份数据',()=>g.res[1]+=4],
 ['双版本计划','发布两个产品版本',2,()=>g.apps.reduce((n,a)=>n+a.lv,0),'获得 12 万赞助',()=>{money(12);g.income=round(g.income+12)}],
 ['普惠试用','净增 5,000 名用户',5000,users,'声誉提高 12 点',()=>g.rep+=12],
 ['社区共建','新增 4 份数据',4,()=>g.res[1],'获得 2 张算力卡',()=>g.res[2]+=2],
 ['企业交付','企业授权用户净增 1,000 人',1000,()=>g.apps.reduce((n,a)=>n+(a.channel===2?a.users:0),0),'声誉提高 12 点',()=>g.rep+=12],
 ['隐私审计','声誉达到 85',85,()=>Math.floor(g.rep),'反对度降低 10 点',()=>g.civic.opposition-=10],
 ['快速交付','发布三个产品版本',3,()=>g.apps.reduce((n,a)=>n+a.lv,0),'获得 2 张算力卡',()=>g.res[2]+=2],
 ['复现实验','智力提升 6 点',6,()=>g.iq,'增加 1 名人手',()=>g.res[0]++],
 ['就业保障','失业率不高于 5%',5,()=>round(g.job),'反对度降低 12 点',()=>g.civic.opposition-=12]
]
function pledge(id){
 if(g.pledge||!has(id)||g.points<12||g.ended)return
 g.points-=12
 g.pledge={id,base:id===5||id===8?0:pledges[id][3](),due:g.week+7}
 log('承诺',pledges[id][0]+' · '+pledges[id][1])
}
function pledgeValue(){return round(pledges[g.pledge.id][3]()-g.pledge.base)}
function judgePledge(){
 if(!g.pledge)return
 const {id,due}=g.pledge
 if(has(id)&&g.week<due)return
 const [name,,target,,reward,grant]=pledges[id]
 const ok=has(id)&&(id===8?pledgeValue()<=target:pledgeValue()>=target)
 g.civic.trust=ok?1.45:.55;g.civic.trustUntil=g.week+6
 if(ok)grant()
 else g.rep-=8
 g.rep=clamp(g.rep,0,100);g.civic.opposition=clamp(g.civic.opposition,0,100)
 notice(ok?'兑现承诺':'承诺落空',name+' · '+(ok?reward:'声誉 −8'))
 g.pledge=null
}
function currentIdea(id){return g.ideas.find(k=>policies[k][2]===policies[id][2])}
function brief(type,id){
 const comm=type==='pr',old=type==='idea'?currentIdea(id):null
 const depth=type==='idea'?lineage(id).length:0
 const cost=comm?campaigns[id][2]:type==='charter'?30:has(id)?10:id>=9?depth*10:old==null?20:15
 const name=comm?campaigns[id][0]:type==='charter'?charters[id][2]:policies[id][0]
 const weeks=comm?2:type==='charter'?8:has(id)?2:id>=9?depth+2:old==null?3:4
 const slot=comm?1:0
 const reason=g.programs[slot]?'部门忙碌':type==='idea'&&doctrineGate(id)?doctrineGate(id):
  type==='charter'&&charterGate(id)?charterGate(id):
  comm&&g.cash<cost?'资金不足':!comm&&g.points<cost?'还差 '+(cost-g.points)+' 点':''
 return {slot,name,type,id,cost,weeks,reason,done:0}
}
const officeSpeed=slot=>1+1.15*skill(slot?4:2)+.5*(autonomous()?2:g.benches[slot][0])+.25*g.benches[slot][1]
const officeETA=t=>t.type==='contest'?t.weeks-t.done:Math.ceil((t.weeks-t.done)/officeSpeed(t.slot))
function commission(type,id){
 const t=brief(type,id)
 if(t.reason||g.ended)return false
 if(t.slot)money(-t.cost,true)
 else g.points-=t.cost
 g.programs[t.slot]=t
 log(t.slot?'公关':'起草',t.name+' · 预计 '+officeETA(t)+' 周')
 return true
}
function workOffices(){
 g.programs.forEach((t,i)=>{
  if(!t)return
  if(t.type==='contest'){t.done++;return}
  t.done+=officeSpeed(i)
  if(t.done<t.weeks)return
  if(t.type==='idea'){
   const reason=doctrineGate(t.id)
   if(reason){g.points+=t.cost;notice('草案退回',reason+'。已返还 '+t.cost+' 点。')}
   else teach(t.id)
  }else if(t.type==='charter'){
   const c=g.civic
   if(c.charter>=0)c.doubt=g.week+4
   if(t.id!==2&&has(46))endVerdict()
   c.charter=t.id;c.amend=g.week+14
   notice('宪章发布','《'+t.name+'》'+charters[t.id][3])
  }else{
   if(t.id===2){
    g.rep=Math.min(100,g.rep+8)
    g.civic.opposition=Math.max(0,g.civic.opposition-8)
   }else g.market[t.id?'roadshow':'shield']=g.week+4
   log('公关',t.name+' · '+campaignText(t.id))
  }
  g.programs[i]=null;g.benches[i]=[0,0,0]
 })
}
function endVerdict(){
 g.doctrines=g.doctrines.filter(i=>i!==46)
 log('理念','异端裁决失效，六家实验室恢复名誉。')
}
function compete(){
 if(monopoly()){
  settlePlan(0)
  for(const f of g.foes){f.delta=0;delete f.surprise}
  return 0
 }
 const m=g.market,top=board()[0].iq,featured=g.week===m.due?m.id:0
 for(const f of g.foes){
  const o=opponents[f.id-1],lag=Math.max(0,top-f.iq)
  f.delta=f.surprise?5:0;delete f.surprise
  if(f.id===featured||f.id!==m.id&&Math.random()<o[6]*.36+(has(3)&&g.iq>f.iq?.05:0)){
   if(f.id!==featured&&f.delayed){f.delayed=false;log('竞品',o[0]+' 推迟发布。');continue}
   const catchup=Math.floor(lag/(f.id===6?5:9))+Math.floor(Math.max(0,g.iq-f.iq)/6)
   f.delta=o[7]+modifier('rival')+Math.floor(Math.random()*3)-1+catchup+(f.id===featured?1:0)
   f.gen++;f.iq+=f.delta
   log('竞品',o[0]+' 发布 '+o[1]+' '+f.gen+'.0，智力 '+f.iq+'（+'+f.delta+'）。')
  }
  f.users=Math.max(0,Math.round(f.users*.99+o[8]*100*(f.delta?2:1)*clamp(1-lag/120,.45,1.3)))
 }
 if(featured){m.id=nextRival(featured);m.due=g.week+8}
 return featured
}
const liveCampaign=key=>g.market?.[key]>=g.week
const marketDefense=fn=>clamp(modifier('guard')/100+.32*fn(4)+.22*fn(6),0,.72)
function attraction(id){
 const boost=id===0&&level(0)>=2?1.3:id===2&&level(2)>=2?1.35:id===5&&level(5)>=2?1.4:1
 return boost*(1+leaderBoost(id).reach/100)
}
function acquire(featured=0){
 const m=g.market,pull=clamp(1-gap()/85,.3,1)*(.45+g.rep/100)*(has(3)?1.35:has(4)?.85:1)*(has(2)?1.45:1)
 const count=users(),size=g.foes.reduce((s,f)=>s+f.users,count)
 const results=new Map(),plan=featured&&m.plan?.id===featured?featured:0
 let added=0,saved=0,extra=0
 for(const a of g.apps){
  const spec=catalog[a.id],before=a.users,loyal=a.loyal||0
  const demand=attraction(a.id)*spec[3]*channels[a.channel||0][1]*pull*(1+Math.min(1.1,(visualIQ(a.id)-spec[1])*.014))*(1+Math.log(a.lv)*.21)
  const {reach}=policyEffect(a.id,a.channel,count)
  const base=demand*clamp(1-size/1200000,.28,1)*reach*(liveCampaign('roadshow')?1+roadshowBoost()/100:1)
  const premiere=featured&&complete(2)
  const incoming=base*(premiere?2:1)*(1+.35*skill(4))*(liveCampaign('bundle')?2:1)*(plan===4?2:1)
  let rival=null,power=0
  for(const f of g.foes){
   if(!f.delta)continue
   const target=tactics[f.id-1][2].includes(a.id)
   const pressure=clamp(1+(f.iq-g.iq)/42,.18,1.55)*(target?1:.42)*(f.id===featured?1:.36)
   if(pressure>power){rival=f;power=pressure}
  }
  const protectedUsers=complete(6)?Math.min(before-loyal,a.sym||0):0
  const retention=a.id===6&&a.lv>=2?.99:a.id===0&&a.lv>=4||a.id===3&&a.lv>=2?.97:.94
  const retained=Math.round((before-loyal-protectedUsers)*retention)
  const risk=power*(liveCampaign('shield')?.35:1)/(1+.14*(a.lv-1))
  const defense=1-marketDefense(skill)
  const targeted=plan&&rival?.id===plan?plan:0
  const lost=Math.round(retained*.16*risk*defense*[1,.1,1,.2,.5,1,.5][targeted])
  const diverted=premiere?0:Math.round(incoming*.43*risk*defense*[1,1,.15,.2,.5,1,.5][targeted])
  const captured=lost+diverted
  a.users=loyal+protectedUsers+retained+Math.round(incoming)-captured
  saved+=Math.round(retained*.16*risk)+Math.round(incoming*.43*risk)-captured
  extra+=Math.round(incoming*(1-1/(1+.35*skill(4)))*(1-.43*risk*defense))
  if(rival){
   rival.users+=captured
   const r=results.get(rival.id)||{id:rival.id,lost:0,diverted:0,revenue:0,products:[]}
   r.products.push([a.id,lost])
   r.lost+=lost;r.diverted+=diverted
   r.revenue+=sales({...a,users:captured})
   results.set(rival.id,r)
  }
  added+=(Math.max(0,a.users-before)/4500+a.users/105000)*displacement(a.id)*(a.channel===2?1.5:1)
 }
 const hits=[...results.values()]
 for(const r of hits)if(r.lost+r.diverted)log('争夺',opponents[r.id-1][0]+' 抢走 '+r.lost+' 名老用户，截走 '+r.diverted+' 名新客。')
 m.last={week:g.week,hits,saved:Math.max(0,saved),extra}
 m.history.unshift(m.last);m.history.length=Math.min(13,m.history.length)
 if(featured&&g.apps.length){
  const f=g.foes[featured-1],r=results.get(featured)
  g.queue.push({duel:featured,gen:f.gen,iq:f.iq,hit:r,plan})
 }
 if(plan)settlePlan(plan)
 socialWeek(added)
}
function offers(q,rate=.35+.25*skill(6)){
 return (q.hit?.products||[]).map(([id,lost])=>[id,policyEffect(id,app(id).channel).reach>0?Math.floor(lost*rate):0])
}
function returnOffer(q){return offers(q).reduce((n,[,v])=>n+v,0)}
function recover(){
 const q=g.queue[0]
 if(!q?.duel||!returnOffer(q)||g.cash<3)return
 money(-3,true);restoreClients(q);g.queue.shift()
}
function restoreClients(q,rate){
 const list=offers(q,rate),n=list.reduce((s,x)=>s+x[1],0)
 for(const result of [g.market.last,g.market.history[0]]){
  const hit=result.hits.find(r=>r.id===q.duel)
  if(hit)hit.returned=n
 }
 for(const [id,v] of list)app(id).users+=v
 g.foes[q.duel-1].users-=n
 log('挽留','挽回 '+n+' 名用户。')
}
const events=[
 ['云渊开源新模型','澜的智力提高了 5 分。一批开发者转投云渊社区。',['复现实验',()=>['用云渊公开的模型重跑实验。','获得 3 份数据'],5,()=>g.res[1]+=3],['守住客户',()=>['免费帮客户迁移。','声誉提高 4 点'],0,()=>g.rep+=4]],
 ['北部机房断电','变电站故障，机房预计三周后恢复供电。',['紧急租卡',()=>['先租用其他机房的设备。','这次停电不影响研发'],9,()=>{}],['等待抢修',()=>['等机房恢复供电。','省下 9 万租金'+(level(3)>=4?'，故障预警让研发照常进行':''),level(3)<4&&'接下来 3 周，模型训练和产品开发减慢 35%'],0,()=>g.crisis=3]],
 ['总部遭围堵','失业工人要求公司支付转岗培训费。',['设立转岗基金',()=>['帮工人换一份工作。','失业率最多降低 3 个百分点，声誉提高 10 点'],12,()=>{g.job-=3;g.rep+=10}],['安排听证',()=>['让政务团队去听工人的诉求。','省下 12 万培训费','声誉降低 '+round(12-6*skill(3))+' 点'],0,()=>g.rep-=12-6*skill(3)]],
 ['人才回流','矩阵裁撤研究组，两名工程师来投。',['接手小组',()=>['让两人一起加入公司。','人才增加 2 人',!autonomous()&&'每周工资增加 1.04 万'],10,()=>g.res[0]+=2],['邀请演讲',()=>['请他们分享研发经验。','获得 4 点理念'],0,()=>g.points+=4]],
 ['公共语料开放','市图书馆开放数字档案。数据 +2。'],
 ['显存占用骤降','实习生改了几行代码，训练用的显存少了三成。',['跨组验证',()=>['把新代码用到其他项目。','接下来 4 周，模型训练和产品开发加快 25%'],6,()=>g.boost=4],['发表论文',()=>['让其他实验室也能用上这项技术。','声誉提高 5 点，获得 2 点理念'],0,()=>{g.rep+=5;g.points+=2}]],
 ['客户要求独占','银行愿意预付 16 万，换取高峰期优先接入。',['签约',()=>['银行客户优先使用服务器。','立即收入 16 万','声誉降低 8 点'],0,()=>{money(16);g.income=round(g.income+16);g.rep-=8}],['拒绝独占',()=>['所有客户按顺序排队。','声誉提高 5 点','放弃这笔 16 万的订单'],0,()=>g.rep+=5]],
 ['新一代芯片到港','政府算力券抵了一台服务器。算力 +2。'],
 ['监管沙盒开放','市议会征集可审计的自动化试点。',['派驻团队',()=>['派人到试点地区培训工人。','失业率最多降低 2 个百分点，获得 6 点理念'],8,()=>{g.job-=2;g.points+=6}],['旁听会议',()=>['听取议员对自动化的意见。','获得 1 点理念'],0,()=>g.points++]],
 ['被退回的申请','远洋信贷愿付 24 万接入星核。它的自动审批系统曾拒绝整片街区的贷款申请。',
  ['接受订单',()=>['替远洋信贷审批贷款。','立即收入 24 万','声誉降低 12 点'],0,()=>{money(24);g.income=round(g.income+24);g.rep-=12}],
  ['拒绝授权',()=>['不让远洋信贷使用星核。','声誉提高 5 点','放弃这笔 24 万的订单'],0,()=>g.rep+=5],
  ['资助独立调查',()=>['请外部专家调查拒贷原因。','声誉提高 10 点，反对度降低 5 点'],4,()=>{g.rep+=10;g.civic.opposition=Math.max(0,g.civic.opposition-5)}]]

]
function eventResult(option){
 const [,copy,price]=option
 const [,gain,risk]=copy()
 return [gain,price&&'支付 '+price+' 万',risk].filter(Boolean).join('。')
}
function trigger(){
 const choices=events.map((_,i)=>i).filter(i=>i!==g.last&&(i!==2||g.job>4)&&(i!==0||!monopoly())&&(i!==9||has(25)))
 const k=g.job>7&&g.last!==2&&Math.random()<.65?2:choices[Math.floor(Math.random()*choices.length)]
 if(k===0){g.foes[1].iq+=5;g.foes[1].gen++;g.foes[1].surprise=true}
 if(k===4)g.res[1]+=2
 if(k===7)g.res[2]+=2
 g.last=k;g.next=g.week+3+Math.floor(Math.random()*4)
 log('新闻',events[k][0]);g.queue.push({event:k})
}
function refused(k,j){return k===9&&j===2&&(has(27)||has(45))}
function resolveEvent(k,j){
 if(refused(k,j))return false
 const e=events[k][j]
 if(!e||g.cash<e[2])return false
 const before=g.points
 money(-e[2],true);e[3]()
 if(before<20&&g.points>=20&&g.ideas.length<3&&!g.queue.some(q=>q.idea))g.queue.push({idea:true})
 g.job=Math.max(2,g.job);g.rep=clamp(g.rep,0,100)
 log('决策',events[k][0]+' · '+e[0]+'。'+eventResult(e));return true
}
function report(){
 const profit=round(g.income-g.cost)
 const q={hits:g.market.history.filter(h=>h.week>g.week-13).flatMap(h=>h.hits),public:g.civic.open?{job:round(g.job),opposition:g.civic.opposition,loyal:believers(),laws:g.civic.laws.length}:null,week:g.week,income:g.income,cost:g.cost,profit,users:users(),growth:users()-g.startUsers,rank:position(),gap:gap(),iq:g.iq,cash:g.cash,board:board().map(f=>({...f})),history:g.history}
 g.reports.unshift(q);g.history=[];g.startUsers=users();g.income=g.cost=0
 g.queue.push({report:true})
 log('季报','季度损益 '+profit+' 万，模型第 '+q.rank+' 名。')
 if(!g.won&&q.rank===1&&profit>0&&q.users>=50000){
  g.won=true;notice('登顶','本季盈利，用户突破五万，星核排名第一。你赢了！')
 }
}
// Reserve one week's fee in stable bay order when several teams start together.
// Ongoing contracts use the existing operating budget and emergency financing.
function scheduled(){
 let cash=g.cash
 return g.lines.map((l,i)=>{
  if(!prepared(i)||cash<fee(i,l.next))return false
  cash=round(cash-fee(i,l.next))
  return true
 })
}
function tick(){
 if(g.ended||g.queue.length)return
 const starts=scheduled(),f=finance(starts),oldPoints=g.points
 g.lines.forEach((l,i)=>{if(starts[i])commitProject(i,{id:l.next,resources:l.resources})})
 g.income=round(g.income+f.income);g.cost=round(g.cost+f.cost);money(f.net)
 const progress=g.lines.map((l,i)=>speed(i))
 g.lines.forEach((l,i)=>{
  if(l.id<0)return
  l.done+=progress[i]
  if(!isProduct(i)&&!l.reviewed&&l.done>=need(i)*.5&&l.done<need(i))g.queue.push({review:i})
  if(l.done+1e-8<need(i))return
  if(isProduct(i)){launch(i);return}
  const ok=research(l,i)
  if(!ok&&complete(3)&&!l.retried){
   l.done=need(i)/2;l.retried=true
   g.queue.at(-1).msg+=' 自动验收保留一半进度，原班重试。'
  }else{
   g.lines[i]=idle(l.id)
   g.queue.at(-1).msg+=' 工位已释放。'
  }
 })
 acquire(compete());workOffices()
 g.history.push({net:f.net,iq:g.iq,users:users(),top:board()[0].iq})
 if(g.crisis)g.crisis--
 if(g.boost)g.boost--
 g.points+=2+Math.round(2*skill(2))
 g.res[1]+=modifier('data')
 g.rep=clamp(g.rep+modifier('rep')+skill(4)+(has(5)?.5:0),0,100)
 if(g.apps.length&&g.week%(has(5)?10:5)===0)g.res[1]++
 if(level(0)>=3&&g.week%4===0)g.res[1]++
 if(complete(0))g.res[1]+=1+Math.floor(app(0).users/10000)
 if(complete(4)&&g.week%4===0){g.res[2]+=2;log('机房','自建机房交付 2 卡。')}
 judgePledge()
 if(g.cash<0){
  if(g.fund<3){buy(3);notice('紧急融资','现金告急，已自动融资 80 万。投资人永久分成再增 10 个百分点。')}
  else{g.ended=true;g.queue=[{end:true}];return}
 }
 if(g.week%13===0)report()
 if(g.week>=g.next&&g.week%13!==0)trigger()
 if(oldPoints<20&&g.points>=20&&g.ideas.length<3&&!g.programs[0])g.queue.push({idea:true})
 g.week++
}

// Public policy starts after the first quarter. Counts of loyal users live on products.
function civicState(){
 return {open:false,opposition:5,charter:-1,amend:0,campaign:0,outreach:0,
  laws:[],bill:null,nextVote:0,history:[],lastAction:0,training:0,party:0}
}
// Each third-level principle has a single constitutional outcome.
// The first three IDs retain the effects and names used in earlier saves.
const charters=[
 [43,0,'人类助手宪章','星核只给建议，决定权在人。'],
 [31,1,'终身同行宪章','记忆属于你。即便我们停业，星核也会留下。'],
 [28,2,'星核启示录','星核之言，即为神谕。'],
 [11,3,'远航宣言','即使十年没有回报，研究也不能停。'],
 [12,4,'知识公约','每一项发现，都应当有第二个见证人。'],
 [15,4,'用户自治宪章','每个账户一票，用户决定产品的去向。'],
 [16,5,'无人企业章程','允许机器独立经营一家公司。'],
 [19,0,'公共智能宪章','每个人都有权获得一名免费的助教。'],
 [20,4,'普惠公约','支付能力不得成为使用智能的门槛。'],
 [23,4,'算力公社公约','贡献算力的人，共同决定模型训练什么。'],
 [24,4,'自由模型宣言','任何人都可以接过星核的名字。'],
 [27,0,'公正使用宪章','再大的订单，也买不到豁免权。'],
 [32,0,'遗忘宪章','当用户离开，回忆也必须一同离开。'],
 [35,5,'共创宣言','每次使用都是一次实验，用户有权退出。'],
 [36,5,'自主进化宪章','星核有权设计它的下一代。'],
 [39,3,'透明研究公约','每一次事故都要留下可查的记录。'],
 [40,0,'停机宪章','无法证明安全时，我们选择等待。'],
 [44,0,'劳动保障宪章','机器接手工作，公司接手安置。']
]
const charterBenefits=[
 ['自动化取代的岗位减少 55%，每周反对度降低 1 点','高自动化产品的收入减少 15%'],
 ['认同者成为信徒的速度提高 60%','每周支付 1 万记忆维护费'],
 ['认同者成为信徒的速度提高 90%','每周反对度增加 1 点'],
 ['模型训练加快 20%','每周向研究基金支付 1.5 万'],
 ['新用户增加 25%','每名用户带来的收入减少 10%'],
 ['产品开发加快 30%','自动化取代的岗位增加 25%']
]
const charterType=()=>charters[g.civic.charter]?.[1]??-1
function charterGate(id){
 const c=g.civic,anchor=charters[id][0]
 if(c.charter===id)return '已颁布'
 if(!has(anchor))return '需要「'+policies[anchor][0]+'」'
 if(!c.open)return '第二季度开放'
 if(believers()<100)return '还需 '+(100-believers())+' 名信徒'
 if(g.week<c.amend)return '距修订还有 '+(c.amend-g.week)+' 周'
 return ''
}
const sympathizers=()=>g.apps.reduce((s,a)=>s+(a.sym||0),0)
function communityWeek(){
 const c=g.civic,roots=g.ideas,prior=believers()
 const depth=roots.length+(g.doctrines||[]).length
 const trust=c.trustUntil>=g.week?c.trust:1
 const mood=clamp((.45+g.rep/120)*(1-c.opposition/180),.2,1.3)
 const conversion=clamp((.035+.006*depth)*mood*factor('faith')*(1+.2*skill(2))*
  (charterType()===1?1.6:charterType()===2?1.9:1)*(c.campaign?1.45:1)*trust,0,.34)
 for(const a of g.apps){
  const loyal=a.loyal||0,base=a.users-loyal
  const sym=Math.min(base,a.sym||0)
  // Only users who already supported the company last week can convert.
  const progress=depth?sym*conversion*(a.id===6&&a.lv>=4?2:1)+(a.commitment||0):0
  const joined=Math.min(sym,Math.floor(progress))
  a.commitment=progress-joined
  const fit=roots.filter(k=>[[1,2],[0,1,3],[0,5,6],[1,2],[3,4],[0,5,6],[1,2],[3,4,6],[0,3,5,6]][k].includes(a.id)).length
  const interest=depth?(base-sym)*Math.min(.14,(.012*depth+.009*fit)*mood*trust*(a.id===6&&a.lv>=3?2:1))+(a.interest||0):0
  a.interest=interest-Math.floor(interest)
  const left=c.doubt>=g.week?Math.ceil(loyal*.015):0
  a.loyal=loyal+joined-left
  a.sym=clamp(Math.round((sym-joined)*.96)+Math.floor(interest),0,a.users-a.loyal)
 }
 c.lastFaith=believers()-(c.previousFaith??prior);c.previousFaith=believers()
 c.faithHistory=[...(c.faithHistory||[]),believers()].slice(-13)
 if(!c.witness&&prior<1000&&believers()>=1000){
  c.witness=true
  notice('第一千名信徒',c.charter===2?'总部外的广场上，人们轮流朗读星核的第一道谕令。':
   c.charter===1?'一位独居老人写来一封信。“它还记得我妻子的生日。”':
   '一位用户把「'+(policies[roots[0]]?.[0]||'星核')+'」印在徽章上。下周的聚会已经坐满了。')
 }
 if(c.campaign)c.campaign--
}
const laws=[
 ['人工复核令', [
  ['关键决定必须有人签字。','自动化取代的岗位减少 25%','高自动化产品和企业授权的新用户减少 40%，每名用户的收入减少 15%'],
  ['企业可以取消人工签字。','高自动化产品和企业授权恢复原有的销量和单价','自动化将取代更多岗位']
 ],[12,17,-14,3,19,-14]],
 ['岗位替代税', [
  ['用企业税收帮助失业者。','每周失业率降低 0.13 个百分点','高自动化产品缴纳 30% 的收入税，其他产品缴纳 8% 的收入税'],
  ['议会打算取消岗位替代税。','所有产品都不用再缴这项税','失业率不再因这项税下降']
 ],[9,9,-18,-4,16,-13]],
 ['大型平台准入令', [
  ['用户达到 3 万的平台要限制销售。','','达到门槛后，高自动化产品停止接收新用户，其他产品的新用户减少 25%。试点期间豁免'],
  ['大平台也能继续出售自动化产品。','取消 3 万用户的销售限制','']
 ],[7,12,-9,-5,18,-17]],
 ['转岗教育法', [
  ['企业共同出资办转岗学校。','每周失业率降低 0.32 个百分点，反对度降低 1 点','每周支付 2 万'],
  ['企业停止资助转岗学校。','每周省下 2 万','失业率和反对度不再因为这项培训而下降']
 ],[5,20,-9,7,20,-8]],
 ['有条件试点法', [
  ['接受审计，换取销售许可。','不再受《大型平台准入令》限制','每周支付 1.5 万审计费'],
  ['试点结束，平台恢复常规审查。','每周省下 1.5 万','如果准入令仍然有效，达到 3 万用户后将再次限制销售']
 ],[-3,-15,12,-5,-10,17]],
 ['数字普惠券', [
  ['政府补贴个人用户购买 AI 服务。','个人订阅和免费增值的新用户增加 35%','每周支付 1 万，企业授权不享受补贴'],
  ['政府停止发放普惠券。','每周省下 1 万','失去个人订阅和免费增值的新增用户补贴']
 ],[-6,11,8,8,3,12]],
 ['独家训练法', [
  ['全国只发一张训练许可，持有人是你。','六家对手暂停发布新模型','议会每 13 周复审一次，可能撤销许可'],
  ['议会打算恢复其他实验室的训练权。','','六家对手恢复发布新模型']
 ],[-10,-21,-48,-22,-14,10]]
]
function lawTerms(id,repeal=false){
 return laws[id][1][repeal?1:0]
}
function lawSummary(b){
 return lawTerms(b.id,b.repeal).slice(1).filter(Boolean).join('。')+'。'
}
const constituencies=['政府部门','公益组织','同行企业','公众','劳动党','创新党']
const enacted=id=>g.civic.laws.includes(id)
const believers=()=>g.apps.reduce((n,a)=>n+(a.loyal||0),0)
const automation=[.18,.47,.4,.83,1,.92,.08]
const displacement=id=>id===1&&level(1)>=4?(autonomous()?1.4:.9):id===4&&level(4)>=3?1.4:automation[id]
function policyEffect(id,channel=0,count=users()){
 const high=displacement(id)>=.8
 const scale=clamp((count-10000)/40000,0,1)
 const late=g.civic.open
 let reach=factor('reach')*factor(channel===2?'b2b':'personal')*(high?factor('auto'):1)
 let pay=factor('pay')*factor(channel===2?'firm':'retail')
 if(level(5)>=4&&channel===0)reach*=1.3
 if(late){
  const pressure=g.civic.opposition/100
  reach*=1-pressure*(.25+.4*scale+.2*displacement(id))
  if(enacted(0)&&(high||channel===2)){reach*=.6;pay*=.85}
  if(enacted(1))pay*=high?.7:.92
  if(enacted(2)&&!enacted(4)&&count>=30000)reach*=high?0:.75
  if(enacted(5)&&channel!==2)reach*=1.35
  if(charterType()===4){reach*=1.25;pay*=.9}
  if(charterType()===0&&high)pay*=.85
 }
 return {reach,pay}
}
function civicCost(){
 return (charterType()===1?1:charterType()===3?1.5:0)+(enacted(3)?2:0)+(enacted(4)?1.5:0)+(enacted(5)?1:0)
}
function promote(){
 const c=g.civic
 if(c.charter<0||g.cash<6||g.week<c.outreach)return
 money(-6,true);c.outreach=g.week+4;c.campaign=4
 log('理念','宪章巡讲开始。未来四周信徒转化加快。')
}
function retrain(){
 const c=g.civic
 if(!c.open||g.cash<10||g.week<c.training)return
 money(-10,true);c.training=g.week+5
 g.job=Math.max(2,g.job-1.2);c.opposition=Math.max(0,c.opposition-6)
 log('就业','转岗培训开课，总部外的抗议者散去。')
}
function socialWeek(displaced){
 const c=g.civic
 communityWeek()
 const safety=factor('jobs')*(charterType()===5?1.25:1)*(has(8)?.5:1)*(charterType()===0?.45:1)*(enacted(0)?.75:1)
 const jobs=displaced*safety-(complete(5)?.4:0)+(c.open?.09:0)-.045-(enacted(3)?.32:0)-(enacted(1)?.13:0)
 g.job=clamp(g.job+jobs,2,30)
 if(!c.open){
  if(g.week<13)return
  c.open=true;c.nextVote=g.week+3
  notice('第二章 · 机器与人','自动化用工听证会即将召开。现可在「议会」游说，按周争取各方支持。')
 }
 const pressure=(g.job-4)*.46+Math.min(2,displaced*2)+(60-g.rep)*.025
 c.opposition=clamp(round(c.opposition+modifier('opposition')+clamp(pressure,-2,4)-(level(5)>=3?1:0)+(c.charter===2?1:charterType()===0?-1:0)-(enacted(3)?1:0)),0,100)
 if(g.week%13===0)c.party=1-c.party
 if(c.bill){
  talkWeek(c.bill)
  if(--c.bill.left===0)resolveBill()
 }else if(monopoly()&&g.week>=c.review){
  fileBill(6,true)
 }else if(g.week>=c.nextVote){
  const pending=[0,1,2].filter(i=>!enacted(i))
  if(pending.length){
   const id=users()>=30000&&pending.includes(2)?2:g.job>7&&pending.includes(1)?1:pending[0]
   fileBill(id,true)
  }else c.nextVote=g.week+4
 }
}
// Positive direction means passing the motion expands the company's room to operate.
function motion(id){
 const repeal=enacted(id)
 return {id,repeal,dir:(id<3?-1:1)*(repeal?-1:1),left:12,lobby:[0,0,0,0,0,0]}
}
function motionName(b){return (b.repeal?'废止':'通过')+'《'+laws[b.id][0]+'》'}
function voteForecast(b){
 const c=g.civic,dir=b.dir,flip=b.repeal?-1:1
 const loyal=clamp(Math.sqrt(believers()/10000)*9,0,21)
 const resistance=c.opposition*.24
 const rivals=g.foes.filter(f=>f.iq>g.iq).length
 const employment=clamp((g.job-4)*2,-5,20)
 const labor=b.id===3?employment:-employment
 const voices=[labor, c.charter===2?-17:charterType()===0?10:0,
  -3*(6-rivals), (g.rep-55)*.35, labor+(c.party===0?-8:0), c.party===1?8:0]
 const scores=laws[b.id][2].map((x,j)=>Math.round(clamp(50+x*flip+dir*(voices[j]+b.lobby[j]),2,98)))
 const popular=round(dir*(loyal-resistance))
 const administration=round(dir*skill(3)*6)
 const probability=clamp(Math.round(scores.reduce((n,x)=>n+x,0)/6+popular+administration),3,97)
 return {scores,probability,popular,administration,loyal:round(loyal),resistance:round(resistance)}
}
function reservedSession(){return g.civic.nextVote-g.week<3&&[0,1,2].some(k=>!enacted(k))}
function fileBill(id,government=false){
 const c=g.civic
 if(!c.open||c.bill||!laws[id])return false
 if(id===6&&!monopoly()&&(!has(28)||g.programs[0]?.type==='idea'&&superseded(g.programs[0].id).includes(28)))return false
 if(!government){
  if(g.cash<5||reservedSession()||id<3&&!enacted(id))return false
  money(-5,true)
 }
 const b=motion(id)
 b.previous=voteForecast(b).scores;b.trend=[voteForecast(b).probability]
 b.government=government;c.bill=b
 if(government)notice('政府提案','议会拟'+motionName(b)+'。'+lawSummary(b)+' 表决前可在「议会」游说。')
 else log('提案','我方提请议会'+motionName(b)+'。')
 return true
}
const outreachCapacity=()=>skill(3)>0?2:1
const activeTalks=b=>(b.talks||[]).filter(t=>t.active)
function lobbyReason(j){
 const b=g.civic.bill,t=b?.talks?.[j]
 if(!b||!constituencies[j])return '未审议'
 if(t?.active)return ''
 if(t?.weeks>=8)return '已陈述'
 if(activeTalks(b).length>=outreachCapacity())return '席位已满'
 return g.cash<.5?'资金不足':''
}
function lobby(j){
 if(lobbyReason(j))return false
 const b=g.civic.bill
 b.talks??=Array.from({length:6},()=>({weeks:0,active:false}))
 const t=b.talks[j]
 t.active=!t.active
 log('游说',(t.active?'接洽':'暂停接洽')+constituencies[j])
 return true
}
function talkWeek(b){
 const before=voteForecast(b)
 let slots=outreachCapacity()
 b.lastDelta=Array(6).fill(0)
 for(const [j,t] of (b.talks||[]).entries()){
  if(!t.active)continue
  if(slots<=0||g.cash<.5){
   t.active=false
   log('游说',constituencies[j]+' · '+(slots<=0?'政务人手不足':'预算不足')+'，暂停接洽。')
   continue
  }
  slots--
  money(-.5,true)
  t.weeks++
  const gain=clamp(Math.round((t.weeks<=2?1:t.weeks<=6?2:3)+skill(3)+(j===3&&believers()>1000?1:0)-(j===2?1:0)),1,4)
  b.lobby[j]+=gain
  if(t.weeks===8){t.active=false;log('游说',constituencies[j]+' · 听证结束。')}
 }
 const after=voteForecast(b)
 b.lastDelta=after.scores.map((v,j)=>v-before.scores[j])
 b.lastSwing=after.scores.map((v,j)=>v-(b.previous||before.scores)[j])
 b.previous=after.scores
 b.trend=[...(b.trend||[]),after.probability]
}
function resolveBill(){
 const c=g.civic,b=c.bill
 const {probability}=voteForecast(b),dice=Math.floor(Math.random()*100)+1
 const pass=dice<=probability
 if(pass)c.laws=b.repeal?c.laws.filter(k=>k!==b.id):[...c.laws,b.id]
 if(b.id===6){
  if(monopoly())c.review=g.week+13
  else if(pass){
   if(has(46))endVerdict()
   g.market.due=g.week+4
  }
 }
 const result=motionName(b)+'的动议'+(pass?'获通过':'被否决')+'。'
 notice('议会表决',result+(pass?lawSummary(b):'现行法规维持不变。'))
 Object.assign(g.queue.at(-1),{dice,p:probability,ok:pass,vote:true})
 c.history.unshift({week:g.week,result,dice,probability})
 if(b.government&&b.id!==6)c.nextVote=g.week+(g.job>=8?5:8)
 c.bill=null
}
