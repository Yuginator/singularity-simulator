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
 ['基础研究','利润优先投入下一代模型。',0,'每次突破额外 +3 智力','科研费 +1 万 / 周'],
 ['产品优先','先把现有模型用好，再追求更高的分数。',0,'产品开发提速','每次突破少 1 点智力'],
 ['普惠智能','收入高低不该决定谁能用上新模型。',0,'用户增长加快','人均收入降低'],
 ['开源共享','公开权重，允许任何人改进模型。',1,'用户增长加快','落后的对手更容易追上'],
 ['闭源模型','只提供调用接口，不公开模型权重。',1,'人均收入提高','新客户减少'],
 ['数据自主','用户有权拒绝将使用记录用于训练。',1,'声誉逐周提高','数据积累减慢'],
 ['快速试错','允许团队在验证完成前投入开发。',2,'研发提速','突破率降低'],
 ['安全优先','模型上线前必须通过独立安全测试。',2,'突破率提高','研发放缓'],
 ['人工终审','招聘、诊断和裁决必须由人签字。',2,'岗位替代减半','复核费 0.6 万 / 周']
]
// Each root offers two mutually exclusive paths. Parent effects persist.
const branches=[
 // parent, name, promise, benefit, price, modifiers
 [0,'算力国库','把整座机房留给基础研究。','科研提速 30%','产品开发减速 15%',{lab:30,dev:-15}],
 [0,'同行评议','邀请其他实验室复核每一篇论文。','突破率 +8 个百分点','研发开支 +1 万 / 周',{odds:8,cost:1}],
 [9,'登月计划','董事会把未来十年的利润押在一个模型上。','突破时智力 +6','突破率 −12 个百分点',{gain:6,odds:-12}],
 [10,'无国界学院','所有实验记录对全球研究者开放。','每周 +1 份数据','对手每次突破多得 2 分',{data:1,rival:2}],
 [1,'用户共创','邀请付费用户决定下一版做什么。','新客 +20%','单价 −8%',{reach:20,pay:-8}],
 [1,'企业定制','大客户可以直接改写产品排期。','企业单价 +35%','个人新客 −20%',{firm:35,personal:-20}],
 [13,'全民表决','产品路线交给用户投票。','分流减免 +25 个百分点','产品开发减速 20%',{guard:25,dev:-20}],
 [14,'无人公司','为客户提供整套无人运营系统。','企业单价 +50%','岗位替代 +60%',{firm:50,jobs:60}],
 [2,'教育免费','每一间教室都有一位免费助教。','声誉 +1 / 周','补贴 1 万 / 周',{rep:1,cost:1}],
 [2,'低价竞标','用最低报价换取城市服务合同。','新客 +35%','单价 −15%',{reach:35,pay:-15}],
 [17,'公共事业','把基础模型列为公共服务。','反对度 −2 / 周','单价 −25%',{opposition:-2,pay:-25}],
 [18,'零价入口','基础功能永久免费，由增值业务补贴。','个人新客 +65%','个人单价 −30%',{personal:65,retail:-30}],
 [3,'开放训练集','连同训练资料一起发布模型。','每周 +1 份数据','对手每次突破多得 1 分',{data:1,rival:1}],
 [3,'自由分叉','任何人都有权发布自己的星核。','个人新客 +40%','单价 −12%',{personal:40,pay:-12}],
 [21,'全球算力公社','把志愿者的闲置显卡连成一座机房。','科研提速 40%','对手每次突破多得 2 分',{lab:40,rival:2}],
 [22,'无人拥有星核','放弃对衍生模型的一切授权费。','新客 +60%','企业单价 −45%',{reach:60,firm:-45}],
 [4,'用途审查','有争议的机构必须先说明用途。','声誉 +1 / 周','企业新客 −20%',{rep:1,b2b:-20}],
 [4,'训练许可','只有获批的实验室才能训练星核的衍生模型。','分流减免 +15 个百分点','反对度 +0.5 / 周',{guard:15,opposition:.5}],
 [25,'独立伦理庭','由外部委员否决涉嫌歧视或滥权的订单。','反对度 −2 / 周','企业单价 −15%',{opposition:-2,firm:-15}],
 [26,'唯一训练权','向议会申请独占训练权。其余实验室只能调用星核。','解锁《独家训练法》','反对度 +1 / 周',{opposition:1}],
 [5,'本地推理','让模型留在用户自己的设备里。','分流减免 +20 个百分点','产品开发减速 15%',{guard:20,dev:-15}],
 [5,'遗忘权','用户可随时要求销毁对话记录。','反对度 −1 / 周','审计费 1 万 / 周',{opposition:-1,cost:1}],
 [29,'私人星核','每个人拥有一份永久离线的模型。','个人新客 +50%','个人单价 −25%',{personal:50,retail:-25}],
 [30,'零留存','每次会话结束后立即清空记忆。','声誉 +2 / 周','信徒转化减半',{rep:2,faith:-50}],
 [6,'公开内测','让用户试用尚未完成的功能。','产品开发提速 30%','声誉 −0.5 / 周',{dev:30,rep:-.5}],
 [6,'无限试验','取消单次训练的预算上限。','科研提速 35%','开支 +2 万 / 周',{lab:35,cost:2}],
 [33,'永恒测试版','产品不再区分测试版与正式版。','新客 +40%','企业单价 −35%',{reach:40,firm:-35}],
 [34,'递归自研','允许星核设计自己的继任者。','突破时智力 +8','突破率 −15 个百分点',{gain:8,odds:-15}],
 [7,'第三方审计','让独立实验室签署安全报告。','突破率 +8 个百分点','审计费 1 万 / 周',{odds:8,cost:1}],
 [7,'紧急制动','安全小组可以推迟任何一次训练。','反对度 −1 / 周','科研减速 20%',{opposition:-1,lab:-20}],
 [37,'公开事故簿','把每一次失败连同内部意见一并公开。','训练失败也能获得 3 份数据','对手每次突破多得 1 分',{failure:3,rival:1}],
 [38,'封存前沿','封存下一代模型的训练密钥。已经启动的实验可继续。','岗位替代减半，反对度 −3 / 周','暂停新科研立项',{jobs:-50,opposition:-3}],
 [8,'人工复核','每份自动决策都要有人签字。','岗位替代再减 30%','产品开发减速 15%',{jobs:-30,dev:-15}],
 [8,'员工否决权','员工可以叫停裁员项目。','声誉 +1 / 周','企业单价 −10%',{rep:1,firm:-10}],
 [41,'人类保留区','把教育、医疗与司法留给人类。','反对度 −2 / 周','自动化产品新客减半',{opposition:-2,auto:-50}],
 [42,'终身雇佣','承诺为被替代的员工安排新工作。','岗位替代再减 60%','培训费 3 万 / 周',{jobs:-60,cost:3}],
 [27,'拒绝不义订单','公布拒绝名单。争议组织无法再通过代理商购买星核。','声誉 +2 / 周，个人新客 +35%','拒接争议客户，企业新客 −35%',{rep:2,personal:35,b2b:-35}],
 [28,'异端裁决','只有星核能解释真理。其余六家实验室一律列为异端。','信徒转化翻倍，分流减免 +20 个百分点','反对度 +3 / 周',{faith:100,guard:20,opposition:3}]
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
const plans=[['稳健复现',15,4,80,1.8],['下一代模型',18,8,60,2.4],['架构跃迁',25,15,40,3.5]]
// Name, minimum intelligence, base weeks, weekly demand, yuan per user, technical focus
const catalog=[['对话助手',30,3,1600,6,4],['编程搭档',41,4,920,16,4],['影像工坊',47,4,1350,13,5],['质检之眼',55,5,650,38,5],['仓储机器人',62,5,490,65,6],['家庭机械臂',72,6,1700,32,6]]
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
 return {principlesVersion:2,civic:civicState(),name:'星穹智能',week:1,cash:260,res:[6,8,9],factory:1,benches:[[0,0,0],[0,0,0]],departures:0,rep:65,job:3,points:0,ideas:[],fund:0,team:Array(6).fill(-1),jobs:Array(6).fill(-1),titles:Array(6).fill(''),iq:35,gen:1,pity:0,
 programs:[null,null],market:{id:5,due:6,history:[]},lines:Array.from({length:6},(_,i)=>idle(i%2?0:1)),apps:[],foes:opponents.map((o,i)=>({id:i+1,iq:o[2],users:o[3],gen:1,delta:0})),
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
 if(i%2)return [1,1,1]
 const l=g.lines[i]
 if(l.id>=0&&l.floor)return l.floor
 const scale=Math.floor((g.gen-1)/3)+(id===2?1:0)
 return [3+scale,4+scale,5+2*scale]
}
function choiceId(i){
 const l=g.lines[i]
 if(l.id>=0)return l.id
 if(i%2===0)return researchChoices()?l.next:1
 return productBusy(i,l.next)?catalog.findIndex((p,k)=>g.iq>=p[1]&&!productBusy(i,k)):l.next
}
function prepared(i){
 const l=g.lines[i]
 return l.id<0&&l.staged&&validProject(i,{id:l.next,resources:l.resources})
}
function shiftResource(i,j,delta){
 if(g.ended||g.queue.length||![1,-1].includes(delta)||![0,1,2].includes(j))return false
 const office=i>=6,l=g.lines[i],slot=i-6
 if(office&&(g.programs[slot]||j===2))return false
 if(!office&&(!l||l.id>=0&&j!==1))return false
 const a=office?g.benches[slot]:l.resources
 if(delta>0&&(available()[j]<1||office&&a[j]>=2))return false
 if(delta<0&&a[j]<=(!office&&l.id>=0?minimum(i,l.id)[j]:0))return false
 if(!office&&l.id<0&&delta>0){
  const id=choiceId(i)
  if(id<0||i%2===0&&has(40))return false
  l.next=id
 }
 a[j]+=delta
 if(!office&&l.id<0)l.staged=a.some(Boolean)
 return true
}
const stepsLab=['数据清洗','预训练','对齐','评测']
const labStage=r=>r<.15?0:r<.67?1:r<.88?2:3
const odds=l=>clamp(chance(l.id)+(l.adjust||0)+(l.paper||0),5,98)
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
const countermoves=[
 ['锁定年价','保住八成老客，未来 4 周收入打八折。',0,'price'],
 ['争夺大单','用政务团队截下一笔订单，获得 18 万。',5,'deal',3],
 ['兼容云渊','吸纳开源社区，分走对方 4% 用户。',5,'switch'],
 ['联合训练','取得 3 份数据，云渊智力 +2。',0,'share'],
 ['抢占桌面','预装反击，接下来 5 周拉新翻倍。',10,'boost'],
 ['反垄断听证','暂停矩阵的下一次常规发布，声誉 +4。',4,'delay'],
 ['买断图库','获得 5 份数据，未来 4 周抵御分流。',12,'library'],
 ['创作者分成','吸引映界 6% 用户，四周让利 20%。',0,'artists'],
 ['挖角研究组','招入 2 人，月港推迟一次常规发布。',14,'hire'],
 ['复现论文','在研模型突破率 +8 个百分点，公开 2 分智力成果给月港。',3,'paper'],
 ['赞助社区','声誉 +8，数据 +2。',4,'community'],
 ['收购分支','获得车库联盟 8% 用户，反对度 +6。',8,'take']
]
function counterReason(k){
 const q=g.queue[0],move=countermoves[k]
 if(!q?.duel||!move||Math.floor(k/2)!==q.duel-1)return '不可用'
 if(g.cash<move[2])return '资金不足'
 if(move[4]!=null&&!skill(move[4]))return '需要政务负责人'
 if(move[3]==='paper'&&!g.lines.some((l,i)=>!(i%2)&&l.id>=0))return '没有在研模型'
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
  case 'paper':g.lines.forEach((l,i)=>{if(!(i%2)&&l.id>=0)l.paper=(l.paper||0)+8});f.iq+=2;break
  case 'community':g.rep=Math.min(100,g.rep+8);g.res[1]+=2;break
 }
 log('反击',name+result);g.queue.shift()
}

function proposal(i){
 const l=g.lines[i],free=available()
 if(l.id>=0)return {...l,resources:[...alloc(i)]}
 const id=choiceId(i),min=minimum(i,id)
 return {id,done:0,resources:min.map((v,j)=>Math.min(free[j]+alloc(i)[j],Math.max(alloc(i)[j],i%2?[2,3,3][j]:v)))}
}
function productBusy(i,id){return g.lines.some((l,j)=>j!==i&&j%2&&(l.id===id||l.staged&&l.next===id))}
function validProject(i,d){
 const l=g.lines[i],free=available()
 if(i%2===0&&l.id<0&&has(40))return false
 if(g.ended||!(i%2?catalog:plans)[d.id]||(i%2&&(catalog[d.id][1]>g.iq||productBusy(i,d.id))))return false
 if(l.id>=0&&d.id!==l.id)return false
 if(i%2===0&&l.id<0&&!researchChoices()&&d.id!==1)return false
 return Array.isArray(d.resources)&&d.resources.length===3&&d.resources.every((n,j)=>{
  const current=alloc(i)[j]
  if(l.id>=0&&j!==1&&current>0&&current!==n)return false
  return Number.isInteger(n)&&n>=minimum(i,d.id)[j]&&n<=free[j]+current
 })
}
function commitProject(i,d){
 if(!validProject(i,d))return false
 const l=g.lines[i],starting=l.id<0
 if(starting&&i%2===0){l.target=g.gen+1;l.floor=minimum(i,d.id)}
 l.staged=false
 l.id=d.id;l.resources=[...d.resources]
 const [p,data,c]=l.resources
 log(starting?'立项':'调配',(i%2?catalog[l.id][0]:plans[l.id][0])+' · '+p+' 人、'+data+' 份数据、'+c+' 卡。')
 return true
}
function speed(i){return projectSpeed(i,alloc(i))}
function projectSpeed(i,[p,d,c]){
 if(!p||!d||!c)return 0
 let base=Math.cbrt(p*d*c/(i%2?18:60))
 base*=has(6)?1.25:has(7)?.9:1
 if(i%2)base*=(1+.4*skill(1))*(has(1)?1.35:1)
 if(g.crisis)base*=.65
 if(g.boost)base*=1.25
 return i%2?base*factor('dev')*(charterType()===5?1.3:1):Math.min(1.5,base*factor('lab')*(charterType()===3?1.2:1))
}
function need(i,id=g.lines[i].id){
 if(id<0)return 1
 return i%2?catalog[id][2]+(app(id)?.lv||0):plans[id][1]+(g.lines[i].extra||0)+Math.floor(((g.lines[i].target||g.gen+1)-2)/5)
}
function eta(i){
 const l=g.lines[i]
 return l.id<0||!speed(i)?'暂停':Math.ceil((need(i)-l.done)/speed(i)-1e-8)+' 周'
}
const app=id=>g.apps.find(a=>a.id===id)
const chance=(id=g.lines[0].id,ability=skill(0))=>id<0?0:clamp(Math.round(plans[id][3]+20*ability+modifier('odds')+g.pity+(has(7)?12:has(6)?-8:0)),5,98)
const gain=id=>plans[id][2]+modifier('gain')+(has(0)?3:has(1)?-1:0)
function money(n,expense=false){
 g.cash=round(g.cash+n)
 if(expense)g.cost=round(g.cost-n)
}
function fee(i,id=g.lines[i].id){
 return id<0?0:i%2?1+id*.35:plans[id][4]+(has(0)?1:0)
}
const channels=[
 ['个人订阅',1,1,'按周收取订阅费。'],
 ['免费增值',1.65,.48,'基础版免费，增值服务收费。'],
 ['企业授权',.54,2.1,'面向企业，按席位收费。']
]
function sales(a){
 return (liveCampaign('discount')?.8:1)*policyEffect(a.id,a.channel).pay*a.users*catalog[a.id][4]*channels[a.channel||0][2]*(1+Math.log(a.lv)*.11)*(has(4)?1.35:1)*(has(2)?.8:1)*(1-g.fund*.1)*(1+.25*skill(6))/10000
}
function finance(){
 const [p,d,c]=g.res
 const payroll=p*.52+g.team.filter(k=>k>=0).length*.55
 const infra=.6+c*.16+d*.05+users()*.00018
 const dev=g.lines.reduce((sum,l,i)=>sum+(prepared(i)?fee(i,l.next):speed(i)?fee(i):0),0)
 const extra=civicCost()+modifier('cost')+(has(8)?.6:0)
 const cost=round((payroll+infra+dev+extra)*(1-.18*skill(5)))
 const income=round(g.apps.reduce((n,a)=>n+sales(a),0)+1.5*skill(3))
 return {payroll,infra,dev,extra,cost,income,net:round(income-cost)}
}
const price=i=>[4+g.res[0],5+Math.floor(g.res[1]/4),round((8+g.res[2]/2)),0][i]
function log(tag,msg){g.log.unshift([g.week,tag,msg]);g.log.length=Math.min(120,g.log.length)}
function notice(tag,msg){log(tag,msg);g.queue.push({tag,msg})}
function buy(i){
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
function research(l){
 const id=l.id,p=odds(l),dice=Math.floor(Math.random()*100)+1,ok=dice<=p
 g.roll={p,dice,ok}
 l.done=0
 if(ok){
  const refinement=l.target!=null&&l.target<=g.gen
  const potential=gain(id)+(l.bonus||0)
  const increase=refinement?Math.ceil(potential/2):potential
  if(!refinement)g.gen++
  g.iq+=increase;g.pity=0;g.points+=3
  notice(refinement?'实验成果并入星核':'科研突破','星核 '+g.gen+'.0 智力 +'+increase+'，现为 '+g.iq+'。'+(!refinement&&g.gen===4?' 已解锁研究路线。':''))
 }else{
  g.res[1]+=modifier('failure')
  g.pity=Math.min(40,g.pity+12)
  notice('训练失败','沿用原模型。下次突破率加成 +'+g.pity+' 个百分点。')
 }
 Object.assign(g.queue.at(-1),{dice,p,ok})
}
function launch(l){
 let a=app(l.id)
 if(!a){a={id:l.id,users:0,lv:0,channel:0};g.apps.push(a)}
 a.lv++;l.done=0;g.points+=2
 notice('产品上线',catalog[l.id][0]+' v'+a.lv+' 下周开始收款。')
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
 ['全平台预装','矩阵把新助手设为办公套件的默认入口。',[0,2]],
 ['影像大赛','映界向工作室开放免费渲染集群。',[2,3]],
 ['高校授权','月港与大学签下独家研究协议。',[0,1,5]],
 ['社区众筹','车库联盟把新模型装上了消费级显卡。',[0,4,5]]
]
const preparations=[
 ['续约保价','老客转投减少 90%，保价费 4 万。',4],
 ['抢先发布迁移工具','截流减少 85%，迁移用户贡献 2 份数据。',3],
 ['签订渠道独家协议','拦下八成流失，提前锁定分销商。',7],
 ['联办创作季','拦下一半流失，发布当周新客翻倍。',6],
 ['共建实验室','取得 2 份数据，在研模型突破率 +6 个百分点。',5],
 ['社区配捐','拦下一半流失，声誉 +6。',3]
]
function planBlock(){
 const m=g.market
 if(monopoly())return '独占训练中'
 if(m.plan)return '已部署'
 if(g.programs[1])return '公关部忙碌'
 if(m.due-g.week<2)return '筹备期已过'
 if(g.cash<preparations[m.id-1][2])return '资金不足'
 if(!g.benches[1][0]||!g.benches[1][1])return '公关部需 1 人、1 份数据'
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
 if(id===5)g.lines.forEach((l,i)=>{if(i%2===0&&l.id>=0)l.paper=(l.paper||0)+6})
 if(id===6)g.rep=Math.min(100,g.rep+6)
 log('布局',m.plan.name+' · '+(id?'完成':'独家训练法生效，项目中止'))
 delete m.plan;g.programs[1]=null;g.benches[1]=[0,0,0]
}
function nextRival(skip=0){
 return g.foes.filter(f=>f.id!==skip).sort((a,b)=>Math.abs(a.iq-g.iq)-Math.abs(b.iq-g.iq))[0].id
}
function expandCompany(){
 while(g.lines.length<6)g.lines.push(idle(g.lines.length%2?0:1))
 for(const [i,l] of g.lines.entries())if(i%2===0&&l.id>=0)l.target??=g.gen+1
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
 if(!g.factory){
  g.lines.forEach((l,i)=>{
   if(i%2||l.id<0)return
   const old=[3,4,6][l.id]+Math.floor((l.target-2)/5)
   l.done=l.done/old*need(i)
   l.floor=l.resources.map((n,j)=>Math.min(n,minimum(i,l.id)[j]))
  })
  g.factory=1
 }
}
const campaigns=[['用户回访','四周内，竞品抢走的用户减少 65%。',6],['新品路演','四周内，新客增加 45%。',8],['社区听证','声誉 +8，反对度 −8。',5]]
// A pledge follows a policy for eight settlements. Changing the policy
// before the deadline counts as withdrawing the public commitment.
const pledges=[
 ['科研开放日','智力提升 8 点',8,()=>g.iq,'数据 +4',()=>g.res[1]+=4],
 ['双版本计划','发布两个产品版本',2,()=>g.apps.reduce((n,a)=>n+a.lv,0),'获得 12 万赞助',()=>{money(12);g.income=round(g.income+12)}],
 ['普惠试用','净增 5,000 名用户',5000,users,'声誉 +12',()=>g.rep+=12],
 ['社区共建','新增 4 份数据',4,()=>g.res[1],'算力 +2',()=>g.res[2]+=2],
 ['企业交付','企业授权用户净增 1,000 人',1000,()=>g.apps.reduce((n,a)=>n+(a.channel===2?a.users:0),0),'声誉 +12',()=>g.rep+=12],
 ['隐私审计','声誉达到 85',85,()=>Math.floor(g.rep),'反对度 −10',()=>g.civic.opposition-=10],
 ['快速交付','发布三个产品版本',3,()=>g.apps.reduce((n,a)=>n+a.lv,0),'算力 +2',()=>g.res[2]+=2],
 ['复现实验','智力提升 6 点',6,()=>g.iq,'人才 +1',()=>g.res[0]++],
 ['就业保障','失业率不高于 5%',5,()=>round(g.job),'反对度 −12',()=>g.civic.opposition-=12]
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
const officeSpeed=slot=>1+1.15*skill(slot?4:2)+.5*g.benches[slot][0]+.25*g.benches[slot][1]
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
   log('公关',t.name+' · '+campaigns[t.id][1])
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
function acquire(featured=0){
 const m=g.market,pull=clamp(1-gap()/85,.3,1)*(.45+g.rep/100)*(has(3)?1.35:has(4)?.85:1)*(has(2)?1.45:1)
 const count=users(),size=g.foes.reduce((s,f)=>s+f.users,count)
 const results=new Map(),plan=featured&&m.plan?.id===featured?featured:0
 let added=0,saved=0,extra=0
 for(const a of g.apps){
  const spec=catalog[a.id],before=a.users,loyal=a.loyal||0
  const demand=spec[3]*channels[a.channel||0][1]*pull*(1+Math.min(1.1,(g.iq-spec[1])*.014))*(1+Math.log(a.lv)*.21)
  const {reach}=policyEffect(a.id,a.channel,count)
  const base=demand*clamp(1-size/1200000,.28,1)*reach*(liveCampaign('roadshow')?1.45:1)
  const incoming=base*(1+.35*skill(4))*(liveCampaign('bundle')?2:1)*(plan===4?2:1)
  let rival=null,power=0
  for(const f of g.foes){
   if(!f.delta)continue
   const target=tactics[f.id-1][2].includes(a.id)
   const pressure=clamp(1+(f.iq-g.iq)/42,.18,1.55)*(target?1:.42)*(f.id===featured?1:.36)
   if(pressure>power){rival=f;power=pressure}
  }
  const retained=Math.round((before-loyal)*.94)
  const risk=power*(liveCampaign('shield')?.35:1)/(1+.14*(a.lv-1))
  const defense=1-marketDefense(skill)
  const targeted=plan&&rival?.id===plan?plan:0
  const lost=Math.round(retained*.16*risk*defense*[1,.1,1,.2,.5,1,.5][targeted])
  const diverted=Math.round(incoming*.43*risk*defense*[1,1,.15,.2,.5,1,.5][targeted])
  const captured=lost+diverted
  a.users=loyal+retained+Math.round(incoming)-captured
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
  added+=(Math.max(0,a.users-before)/4500+a.users/105000)*automation[a.id]*(a.channel===2?1.5:1)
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
 ['云渊开源新模型','澜的智力提高了 5 分。一批开发者转投云渊社区。',['复现实验','支出 5 万，取得 3 份数据',5,()=>g.res[1]+=3],['守住客户','免费迁移服务，声誉 +4',0,()=>g.rep+=4]],
 ['北部机房断电','变电站故障，机房预计三周后恢复供电。',['紧急租卡','支出 9 万，维持进度',9,()=>{}],['等待抢修','未来 3 周双线速度 −35%',0,()=>g.crisis=3]],
 ['总部遭围堵','失业工人要求公司支付转岗培训费。',['设立转岗基金','支出 12 万，失业率 −3，声誉 +10',12,()=>{g.job-=3;g.rep+=10}],['安排听证','声誉 −12，政务团队可减免部分损失',0,()=>g.rep-=12-6*skill(3)]],
 ['人才回流','矩阵裁撤研究组，两名工程师来投。',['接手小组','支出 10 万，人才 +2',10,()=>g.res[0]+=2],['邀请演讲','理念点 +4',0,()=>g.points+=4]],
 ['公共语料开放','市图书馆开放数字档案。数据 +2。'],
 ['显存占用骤降','实习生改了几行代码，训练用的显存少了三成。',['跨组验证','支出 6 万，未来 4 周两线速度 +25%',6,()=>g.boost=4],['发表论文','声誉 +5，理念点 +2',0,()=>{g.rep+=5;g.points+=2}]],
 ['客户要求独占','银行愿意预付 16 万，换取高峰期优先接入。',['签约','资金与营收 +16 万，声誉 −8',0,()=>{money(16);g.income=round(g.income+16);g.rep-=8}],['拒绝独占','声誉 +5',0,()=>g.rep+=5]],
 ['新一代芯片到港','政府算力券抵了一台服务器。算力 +2。'],
 ['监管沙盒开放','市议会征集可审计的自动化试点。',['派驻团队','支出 8 万，失业率 −2，理念点 +6',8,()=>{g.job-=2;g.points+=6}],['旁听会议','理念点 +1',0,()=>g.points++]],
 ['被退回的申请','远洋信贷愿付 24 万接入星核。它的自动审批系统曾拒绝整片街区的贷款申请。',
  ['接受订单','收入 +24 万，声誉 −12',0,()=>{money(24);g.income=round(g.income+24);g.rep-=12}],
  ['拒绝授权','声誉 +5',0,()=>g.rep+=5],
  ['资助独立调查','声誉 +10，反对度 −5',4,()=>{g.rep+=10;g.civic.opposition=Math.max(0,g.civic.opposition-5)}]]

]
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
 log('决策',events[k][0]+' · '+e[0]+'。'+e[1]);return true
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
function tick(){
 if(g.ended||g.queue.length)return
 g.lines.forEach((l,i)=>{if(prepared(i))commitProject(i,{id:l.next,resources:l.resources})})
 const f=finance(),oldPoints=g.points
 g.income=round(g.income+f.income);g.cost=round(g.cost+f.cost);money(f.net)
 const progress=g.lines.map((l,i)=>speed(i))
 g.lines.forEach((l,i)=>{
  if(l.id<0)return
  l.done+=progress[i]
  if(i%2===0&&!l.reviewed&&l.done>=need(i)*.5&&l.done<need(i))g.queue.push({review:i})
  if(l.done+1e-8>=need(i)){
   const [p,,c]=l.resources
   if(i%2)launch(l)
   else research(l)
   g.lines[i]=idle(l.id)
   g.queue.at(-1).msg+=' 已释放 '+p+' 人、'+c+' 卡。'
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
 ['岗位替代 −55% · 反对度每周 −1','高自动化产品收入 −15%'],
 ['认同者成为信徒的速度 +60%','记忆维护费 1 万 / 周'],
 ['认同者成为信徒的速度 +90%','反对度每周 +1'],
 ['科研提速 20%','研究基金 1.5 万 / 周'],
 ['新客 +25%','人均收入 −10%'],
 ['产品开发提速 30%','岗位替代 +25%']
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
  const progress=depth?sym*conversion+(a.commitment||0):0
  const joined=Math.min(sym,Math.floor(progress))
  a.commitment=progress-joined
  const fit=roots.filter(k=>[[1,2],[0,1,3],[0,5],[1,2],[3,4],[0,5],[1,2],[3,4],[0,3,5]][k].includes(a.id)).length
  const interest=depth?(base-sym)*Math.min(.14,(.012*depth+.009*fit)*mood*trust)+(a.interest||0):0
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
 ['人工复核令','高自动化产品及企业授权获客 −40%，单客收入 −15%。岗位替代 −25%。', [12,17,-14,3,19,-14]],
 ['岗位替代税','高自动化产品征收 30% 收入税，其他产品征收 8%。失业率每周 −0.13 个百分点。',[9,9,-18,-4,16,-13]],
 ['大型平台准入令','活跃用户达 3 万后，高自动化产品停止新增销售，其他产品获客 −25%。',[7,12,-9,-5,18,-17]],
 ['转岗教育法','企业每周出资 2 万，失业率每周 −0.32 个百分点，反对度每周 −1。',[5,20,-9,7,20,-8]],
 ['有条件试点法','抵消大型平台准入令的停售和限流，恢复高自动化产品销售。每周审计费 1.5 万。',[-3,-15,12,-5,-10,17]],
 ['数字普惠券','个人订阅和免费增值获客 +35%，企业授权不享受。每周公共服务费 1 万。',[-6,11,8,8,3,12]],
 ['独家训练法','星核独占训练权。六家对手暂停发版，每 13 周复审。',[-10,-21,-48,-22,-14,10]]
]
const constituencies=['政府部门','公益组织','同行企业','公众','劳动党','创新党']
const enacted=id=>g.civic.laws.includes(id)
const believers=()=>g.apps.reduce((n,a)=>n+(a.loyal||0),0)
const automation=[.18,.47,.4,.83,1,.92]
function policyEffect(id,channel=0,count=users()){
 const high=automation[id]>=.8
 const scale=clamp((count-10000)/40000,0,1)
 const late=g.civic.open
 let reach=factor('reach')*factor(channel===2?'b2b':'personal')*(high?factor('auto'):1)
 let pay=factor('pay')*factor(channel===2?'firm':'retail')
 if(late){
  const pressure=g.civic.opposition/100
  reach*=1-pressure*(.25+.4*scale+.2*automation[id])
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
 const jobs=displaced*safety+(c.open?.09:0)-.045-(enacted(3)?.32:0)-(enacted(1)?.13:0)
 g.job=clamp(g.job+jobs,2,30)
 if(!c.open){
  if(g.week<13)return
  c.open=true;c.nextVote=g.week+3
  notice('第二章 · 机器与人','自动化用工听证会即将召开。现可在「议会」游说，按周争取各方支持。')
 }
 const pressure=(g.job-4)*.46+Math.min(2,displaced*2)+(60-g.rep)*.025
 c.opposition=clamp(round(c.opposition+modifier('opposition')+clamp(pressure,-2,4)+(c.charter===2?1:charterType()===0?-1:0)-(enacted(3)?1:0)),0,100)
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
 if(government)notice('政府提案','议会拟'+motionName(b)+'。'+(b.repeal?'通过后各实验室可恢复训练。':laws[id][1])+' 表决前可在「议会」游说。')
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
 notice('议会表决',result+(pass?(b.repeal?'原条款已解除。':laws[b.id][1]):'现行法规维持不变。'))
 Object.assign(g.queue.at(-1),{dice,p:probability,ok:pass,vote:true})
 c.history.unshift({week:g.week,result,dice,probability})
 if(b.government&&b.id!==6)c.nextVote=g.week+(g.job>=8?5:8)
 c.bill=null
}
