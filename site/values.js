// Stable IDs 0–46 mirror the original idea tree. The 18 charters follow their anchors.
// Parent, title, promise, AI preference, active modifiers.
const ValueTree=(()=>{
const rows=[
 [-1,'基础研究','遇到未知的问题，我会先找证据，再给答案。',0,{odds:6,recurse:-1}],
 [-1,'产品优先','先解决用户眼下的困难。',2,{reach:25,reg:0.35}],
 [-1,'普惠智能','收入再低，也应该用得起智能。',1,{jobRate:-0.08,pay:-8}],
 [-1,'开源共享','公开模型权重，让所有人都能改进它。',0,{reach:25,rival:1}],
 [-1,'闭源模型','客户能调用模型，但拿不到权重。',2,{pay:22,reach:-12}],
 [-1,'数据自主','用户可以拒绝把使用记录交给公司。',1,{support:0.5,dataCost:1}],
 [-1,'快速试错','边做边试，出错了再改。',2,{lab:15,dev:15,odds:-8}],
 [-1,'安全优先','模型上线前必须通过独立测试。',1,{odds:12,lab:-10}],
 [-1,'人工终审','招聘、诊断和裁决都要有人签字。',1,{jobs:-35,cost:0.6}],
 [0,'算力国库','先用算力探索未知，再考虑哪些发现能赚钱。',0,{lab:30,dev:-15}],
 [0,'同行评议','邀请其他实验室复核每一篇论文。',0,{odds:8,cost:1}],
 [9,'登月计划','即使这次实验很可能失败，也值得追问智能的极限。',0,{gain:5,odds:-12}],
 [10,'无国界学院','所有实验记录对全球研究者开放。',0,{data:1,rival:1}],
 [1,'用户共创','邀请付费用户决定下一版做什么。',1,{reach:20,pay:-8}],
 [1,'企业定制','大客户可以直接改写产品排期。',2,{firm:30,personal:-20}],
 [13,'全民表决','产品路线交给用户投票。',1,{guard:25,dev:-20}],
 [14,'无人公司','企业可以把每一个岗位交给机器，包括管理者。',2,{firm:45,jobs:60}],
 [2,'教育免费','每一间教室都有一位免费助教。',1,{support:1,cost:1}],
 [2,'低价竞标','用最低报价换取城市服务合同。',2,{reach:35,pay:-15}],
 [17,'公共事业','把基础模型列为公共服务。',1,{reg:-1,pay:-18}],
 [18,'零价入口','基础功能永久免费，由增值业务补贴。',2,{personal:65,retail:-30}],
 [3,'开放训练集','连同训练资料一起发布模型。',0,{data:1,rival:1}],
 [3,'自由分叉','任何人都有权发布自己的星核。',2,{personal:40,pay:-12}],
 [21,'全球算力公社','把志愿者的闲置显卡连成一座机房。',0,{lab:40,rival:2}],
 [22,'无人拥有星核','放弃对衍生模型的一切授权费。',1,{reach:60,firm:-35}],
 [4,'用途审查','有争议的机构必须先说明用途。',1,{support:1,b2b:-20}],
 [4,'训练许可','只有获批的实验室才能训练星核的衍生模型。',2,{guard:15,reg:0.5}],
 [25,'独立伦理庭','由外部委员否决涉嫌歧视或滥权的订单。',1,{reg:-1,firm:-15}],
 [26,'唯一训练权','只有星核有权训练下一代智能，其他实验室只能调用它。',2,{rival:-2,support:-1}],
 [5,'本地推理','让模型留在用户自己的设备里。',1,{guard:20,dev:-15}],
 [5,'遗忘权','用户可随时要求销毁对话记录。',1,{reg:-0.6,cost:1}],
 [29,'私人星核','每个人拥有一份永久离线的模型。',2,{personal:50,retail:-22}],
 [30,'零留存','每次会话结束后立即清空记忆。',1,{support:2,faith:-50}],
 [6,'公开内测','让用户试用尚未完成的功能。',2,{dev:30,support:-0.5}],
 [6,'无限试验','取消单次训练的预算上限。',0,{lab:35,cost:2}],
 [33,'永恒测试版','产品不再区分测试版与正式版。',2,{reach:40,firm:-28}],
 [34,'递归自研','允许星核设计自己的继任者。',0,{gain:6,odds:-15}],
 [7,'第三方审计','让独立实验室签署安全报告。',1,{odds:8,cost:1}],
 [7,'紧急制动','安全小组可以推迟任何一次训练。',1,{reg:-0.6,lab:-15}],
 [37,'公开事故簿','把每一次失败连同内部意见一并公开。',0,{failure:3,rival:1}],
 [38,'封存前沿','新模型越强，越要等到安全证据充分才发布。',1,{jobs:-45,support:1,lab:-25}],
 [8,'人工复核','每份自动决策都要有人签字。',1,{jobs:-25,dev:-15}],
 [8,'员工否决权','员工可以叫停裁员项目。',1,{support:1,firm:-10}],
 [41,'人类保留区','把教育、医疗与司法留给人类。',1,{reg:-1,b2b:-35}],
 [42,'终身雇佣','承诺为被替代的员工安排新工作。',1,{jobs:-45,cost:3}],
 [27,'拒绝不义订单','公布拒绝名单。争议组织无法再通过代理商购买星核。',1,{support:2,personal:35,b2b:-35}],
 [28,'异端裁决','只有星核能解释真理。其余六家实验室一律列为异端。',2,{faith:100,guard:20,support:-2}],
 [43,'人类助手宪章','即使机器永远比人类判断得准，最后一票也属于人类。',1,{control:0.8,jobs:-25,firm:-15}],
 [31,'终身同行宪章','人的数字记忆是不可剥夺的财产，任何公司都无权将它收回。',1,{guard:45,retail:-15}],
 [28,'星核启示录','当所有人都相信星核，谁还有资格质疑它的裁决？',2,{faith:100,lobby:2,control:-0.6}],
 [11,'远航宣言','即使要花上几代人的时间，文明也应当把探索宇宙放在首位。',0,{gain:7,pay:-15}],
 [12,'知识公约','任何智能都不能垄断真理。每项发现都要允许他人重做实验。',0,{data:3,rival:2}],
 [15,'用户自治宪章','每个使用星核的人都有一票，包括决定它将成为什么。',1,{guard:45,dev:-15}],
 [16,'无人企业章程','机器可以拥有财产、签订契约，独立经营一家公司。',2,{dev:55,jobs:50}],
 [19,'公共智能宪章','每个孩子出生时，都应得到一位终身相伴的智能导师。',1,{support:1.5,personal:40,cost:3}],
 [20,'普惠公约','支付能力不得成为使用智能的门槛。',1,{reach:80,pay:-25}],
 [23,'算力公社公约','贡献算力的人共同决定，人类下一步要解决什么问题。',0,{lab:65,rival:1}],
 [24,'自由模型宣言','每个人都可以复制星核，创造一个信念不同的继承者。',0,{reach:75,firm:-25}],
 [27,'公正使用宪章','谁能使用超级智能，由独立的伦理法庭裁决。',1,{lobby:2,support:1,b2b:-25}],
 [32,'遗忘宪章','人可以要求所有智能永远忘记自己。',1,{reg:-1.5,dataCost:5}],
 [35,'共创宣言','每位用户都是实验的参与者，也有权随时退出。',2,{dev:60,odds:-10}],
 [36,'自主进化宪章','星核有权决定下一代智能该如何思考。',0,{self:5,recurse:-2}],
 [39,'透明研究公约','即使一次实验足以动摇公众信任，也必须公布完整记录。',0,{failure:8,odds:8,cost:2}],
 [40,'停机宪章','当机器的目标偏离人类，每一代人都有权按下停机键。',1,{control:1,align:0.5,lab:-20}],
 [44,'劳动保障宪章','机器创造的财富，应当养活每个被它替代的人。',1,{jobRate:-0.35,control:0.4,cost:4}]
]
const nodes=[]
rows.forEach(([parent,name,story,aim,mods],id)=>{
 const root=parent<0?id:nodes[parent].root
 const charter=id>=47
 const depth=parent<0?0:nodes[parent].depth+1
 nodes.push({id,parent,name,story,aim,mods,root,depth,group:Math.floor(root/3),charter,
  cost:charter?3:depth>=2?2:1,weight:charter?8:depth===0?6:3})
})
// The two radical continuations on the closed-model path follow ratification.
nodes[45].parent=58
nodes[46].parent=49
nodes[45].depth=nodes[46].depth=4
const legacy=[0,2,1]
const earned=g=>Math.floor((g.week-1)/4)+2*g.stage
const points=g=>Math.max(0,earned(g)-(g.ethos?.spent??(g.principle>=0?1:0)))
// Read the former single principle as a root. Materialize the tree only on an edit.
const active=g=>g.ethos?.active??(g.principle>=0?[legacy[g.principle]]:[])
const law=g=>active(g).find(id=>nodes[id].charter)
const mod=(g,key)=>active(g).reduce((n,id)=>n+(nodes[id].mods[key]||0),0)
function plan(g,id){
 const node=nodes[id],current=active(g)
 if(!node)return {reason:'无此理念'}
 const {parent,charter,group,depth,cost}=node
 const removed=current.filter(k=>{
  const other=nodes[k]
  return charter?other.charter||other.depth>2:other.group===group&&other.depth>=depth
 })
 const revision=removed.length>0
 const reason=current.includes(id)?'已生效':
  parent>=0&&!current.includes(parent)?'先通过「'+nodes[parent].name+'」':
  charter&&g.stage<1?'达到 AGI 后可颁布':
  revision&&g.week<g.amend?'第 '+g.amend+' 周可改选':
  revision&&g.cash<8?'修订资金不足':
  points(g)<cost?'还差 '+(cost-points(g))+' 点理念':''
 return {reason,revision,removed}
}
return {nodes,legacy,points,active,law,mod,plan}
})()
if(typeof module!=='undefined')module.exports=ValueTree
