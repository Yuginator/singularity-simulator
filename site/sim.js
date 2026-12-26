const roles=['科研','产品','文化','政务','公关','财务','商业化']
const traits=['研究','工程','商业','组织','影响力']
// Weights sum to 100. Every assignment draws on multiple capabilities.
const weights=[
 [70,22,0,8,0],[8,47,31,14,0],[16,0,0,44,40],[12,0,10,23,55],
 [0,0,25,10,65],[0,15,55,30,0],[0,10,58,8,24]
]
const candidates=[
 ['沈知微',[99,95,46,94,76],'极光研究院前研究院长','她押上全院一年的算力，训练出首个能跨学科推理的模型。董事会催她上线时，她带着核心作者集体离开。'],
 ['陆野',[81,99,94,88,65],'第一代智能编程平台缔造者','从编译器到收费系统都写过。卖掉拥有百万付费开发者的平台后，他只想再亲手做一次原型。'],
 ['林朝',[95,76,42,92,96],'机器行为实验室创办人','她让一群哲学家和工程师把人类偏好写成了可训练的反馈。她仍随身带着第一本标注分歧记录。'],
 ['许衡',[83,52,78,93,99],'国际模型评估公约起草人','他曾说服六家互不信任的实验室公开事故记录。如今，他想试试亲自经营一家能守住承诺的公司。'],
 ['乔安',[75,62,88,84,99],'全球算力观察站创办人','她曾用卫星照片和电网数据估出全球训练规模。新闻发布会上，连竞争对手也会引用她的数字。'],
 ['周谨',[68,86,98,97,63],'北辰计算联合体发起人','在芯片短缺的三年里，靠一纸跨国算力互换协议让十几所大学共享了同一座超算中心。'],
 ['陈弈',[99,98,51,67,72],'深层网络可解释性先驱','他追踪了数十亿个神经元，第一次找到了模型说谎时活跃的回路。至今拒绝给没有复现实验的论文署名。'],
 ['江麦',[84,92,72,99,87],'开放模型联盟联合创始人','她把五千名分散各地的贡献者组织成一个实验室，用闲置显卡训练出当年的开源榜首。'],
 ['向宁',[61,86,99,81,94],'企业智能市场开创者','他让全球三大银行同意按模型解决的问题付费。离职前，他的团队已经不再按年卖软件。'],
 ['温澜',[89,79,98,82,79],'推理成本曲线提出者','她从一次失败的投标中发现了推理成本的幂律，随后创办了一家按毫秒交易算力的交易所。'],
 ['方珂',[76,69,89,99,95],'百亿级科研基金创始理事','她从一间借来的办公室开始，搭起了资助基础研究的长期基金。她能把最难相处的天才留在一张桌上。'],
 ['季白',[91,66,54,91,98],'独立模型安全委员会创始主席','他曾公开叫停自己主持的模型发布。那场听证会催生了行业第一份独立红队评估标准。']
]
const benefits=['提高突破概率','缩短开发周期','积累理念点','争取订单和议会支持','吸引用户并积累声誉','降低运营开支','提高产品收入']
const groups=['为什么造 AI？','谁掌握这项能力？','面对未知，如何前进？']
const policies=[
 ['探索智能边界','我们愿意用今天的利润，换一次对智能本质的发现。',0,'突破更深远','科研每周多花 1 万'],
 ['成就使用者','我们的成就，取决于用户能用这项技术做成什么。',0,'更快交付产品','基础研究进展稍慢'],
 ['让智能普惠','最先用上好模型的，不该总是出价最高的人。',0,'更容易获得用户','让出一部分收入'],
 ['知识公有','任何人都能研究、复制和改进我们的成果。',1,'社区加速传播','竞争者也能借鉴'],
 ['受托守护','能力越强，越要有人为每一次使用负责。由我们承担这份责任。',1,'提高授权收入','客户准入更严格'],
 ['个人主权','每个人都有权保管自己的数据，并把智能带回自己的设备。',1,'赢得公众信任','减少数据回流'],
 ['边做边学','把原型交给真实世界，允许失败，再用反馈纠正方向。',2,'加快研发','突破可靠性下降'],
 ['证据先行','即使竞争对手已经发布，我们也要等结果能被独立复现。',2,'提高突破概率','验证周期更长'],
 ['人类保留决定权','凡是影响人生的决定，都应该有人能按下停止键。',2,'减少岗位替代','每周复核费 0.6 万']
]
function migratePrinciples(){
 if(g.principlesVersion)return
 // Retired choices can't be mapped one-to-one. Preserve the save and refund the purchase.
 if(g.ideas.length){
  const refunded=g.ideas.length*20
  g.points+=refunded
  g.ideas=[]
  notice('章程修订','公司理念已更新，旧条款已解除。返还 '+refunded+' 理念点，请在「公司理念」重新选择。已获得的资源保留。')
 }
 g.departures=0
 g.principlesVersion=2
}
function recommended(k){
 return roles.map((_,i)=>i).sort((a,b)=>fit(k,b)-fit(k,a))[0]
}
function researchChoices(){return g.gen>=4}
const plans=[['稳健复现',3,4,80,1],['下一代模型',4,8,60,1.6],['架构跃迁',6,15,40,2.4]]
// Name, minimum intelligence, base weeks, weekly demand, yuan per user, technical focus
const catalog=[['对话助手',30,3,1600,6,4],['编程搭档',41,4,920,16,4],['影像工坊',47,4,1350,13,5],['质检之眼',55,5,650,38,5],['仓储机器人',62,5,490,65,6],['家庭机械臂',72,6,1700,32,6]]
const opponents=[
 ['顶峰实验室','Apex',64,63000,'闭源旗舰','巨额训练预算，高分但发布周期长。',.12,6,11],
 ['云渊科技','澜',56,51000,'开放权重','中国开源团队，利用高效推理紧追榜首。',.21,4,17],
 ['矩阵集团','M',51,89000,'大厂冲刺','渠道庞大，增长快，偶尔因团队流失停摆。',.18,4,21],
 ['映界','Prism',46,24000,'多模态','主攻视觉行业，高客单价。',.15,5,9],
 ['月港研究所','Luna',40,15000,'科研优先','押注高风险架构，有机会一次跨越多名对手。',.095,9,6],
 ['车库联盟','Seed',29,3300,'草根社区','依靠开源模型蒸馏，落后越多学得越快。',.24,3,14]
]
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),round=x=>Math.round(x*10)/10
function fresh(){
 return {principlesVersion:2,civic:civicState(),name:'星穹智能',week:1,cash:180,res:[4,6,6],departures:0,rep:65,job:3,points:0,ideas:[],fund:0,team:Array(6).fill(-1),jobs:Array(6).fill(-1),titles:Array(6).fill(''),iq:35,gen:1,pity:0,
 lines:[idle(1),idle(0)],apps:[],foes:opponents.map((o,i)=>({id:i+1,iq:o[2],users:o[3],gen:1,delta:0})),
 log:[[1,'创业','星穹智能正式成立。首轮资金已到账，请给科研和产品项目分配资源。']],reports:[],income:0,cost:0,startUsers:0,history:[],queue:[],next:3,last:-1,crisis:0,boost:0,ended:false,won:false,roll:null}
}
let g=fresh()
const has=i=>g.ideas.includes(i)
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
 return g.res.map((n,j)=>n-alloc(0)[j]-alloc(1)[j])
}
function proposal(i){
 const l=g.lines[i],free=available()
 if(l.id>=0)return {...l,resources:[...alloc(i)]}
 return {id:!i&&!researchChoices()?1:l.next,done:0,resources:free.map((n,j)=>g.lines[1-i].id>=0?n:Math.ceil(n/2))}
}
function validProject(i,d){
 const l=g.lines[i],free=available()
 if(g.ended||!(i?catalog:plans)[d.id]||(i&&catalog[d.id][1]>g.iq))return false
 if(l.id>=0&&d.id!==l.id)return false
 if(!i&&l.id<0&&!researchChoices()&&d.id!==1)return false
 return Array.isArray(d.resources)&&d.resources.length===3&&d.resources.every((n,j)=>{
  const current=alloc(i)[j]
  if(l.id>=0&&j!==1&&current>0&&current!==n)return false
  return Number.isInteger(n)&&n>=1&&n<=free[j]+current
 })
}
function commitProject(i,d){
 if(!validProject(i,d))return false
 const l=g.lines[i],starting=l.id<0
 l.id=d.id;l.resources=[...d.resources]
 const [p,data,c]=l.resources
 log(starting?'立项':'调配',(i?catalog[l.id][0]:plans[l.id][0])+' · '+p+' 人、'+data+' 份数据、'+c+' 卡。人才和算力锁定至结项。')
 return true
}
function speed(i){return projectSpeed(i,alloc(i))}
function projectSpeed(i,[p,d,c]){
 if(!p||!d||!c)return 0
 let base=Math.cbrt(p*d*c/18)
 base*=has(6)?1.25:has(7)?.9:1
 if(i)base*=(1+.4*skill(1))*(has(1)?1.35:1)
 if(g.crisis)base*=.65
 if(g.boost)base*=1.25
 return base
}
function need(i,id=g.lines[i].id){
 if(id<0)return 1
 return i?catalog[id][2]+(app(id)?.lv||0):plans[id][1]+Math.floor((g.gen-1)/5)
}
function eta(i){
 const l=g.lines[i]
 return l.id<0||!speed(i)?'暂停':Math.ceil((need(i)-l.done)/speed(i)-1e-8)+' 周'
}
const app=id=>g.apps.find(a=>a.id===id)
const chance=(id=g.lines[0].id,ability=skill(0))=>id<0?0:clamp(Math.round(plans[id][3]+20*ability+g.pity+(has(7)?12:has(6)?-8:0)),5,98)
const gain=id=>plans[id][2]+(has(0)?3:has(1)?-1:0)
function money(n,expense=false){
 g.cash=round(g.cash+n)
 if(expense)g.cost=round(g.cost-n)
}
function fee(i,id=g.lines[i].id){
 return id<0?0:i?1+id*.35:plans[id][4]+(has(0)?1:0)
}
const channels=[
 ['个人订阅',1,1,'标准价格，平衡用户与收入。'],
 ['免费增值',1.65,.48,'覆盖面更广，适合追赶用户目标。'],
 ['企业授权',.54,2.1,'高单价，线索较少。']
]
function sales(a){
 return policyEffect(a.id,a.channel).pay*a.users*catalog[a.id][4]*channels[a.channel||0][2]*(1+Math.log(a.lv)*.11)*(has(4)?1.35:1)*(has(2)?.8:1)*(1-g.fund*.1)*(1+.25*skill(6))/10000
}
function finance(){
 const [p,d,c]=g.res
 const payroll=p*.52+g.team.filter(k=>k>=0).length*.55
 const infra=.6+c*.16+d*.05+users()*.00018
 const dev=(speed(0)?fee(0):0)+(speed(1)?fee(1):0)
 const extra=civicCost()+(has(8)?.6:0)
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
  log('运营',['招聘人才','授权数据入库','扩建算力集群'][i]+'，支出 '+n+' 万。新增资源可用于立项。')
 }
}
function adopt(i){
 if(!policies[i]||g.points<20||g.ideas.length>=3||g.ideas.some(k=>policies[i][2]===policies[k][2]))return
 g.ideas.push(i);g.points-=20
 if(i===5)g.rep=Math.min(100,g.rep+15)
 log('理念','写入公司章程 · '+policies[i][0])
}
function appoint(i,k,job=recommended(k),title=''){
 if(i<0||i>=6||!candidates[k]||job< -1||job>=roles.length)return
 const old=g.team.indexOf(k)
 if(old===-1){
  if(g.cash<10||g.team[i]>=0)return
  money(-10,true)
 }else if(old!==i)return
 g.team[i]=k;g.jobs[i]=job;g.titles[i]=title
 log('董事会',candidates[k][0]+(old<0?' 加入创始团队':' 更新分工')+' · '+(roles[job]||'暂不分工')+'。')
}
function release(i){
 const k=g.team[i]
 if(k<0)return
 log('董事会',candidates[k][0]+' 离开公司，回到人才池。')
 g.team[i]=g.jobs[i]=-1;g.titles[i]=''
}
function research(l){
 const id=l.id,p=chance(),dice=Math.floor(Math.random()*100)+1,ok=dice<=p
 g.roll={p,dice,ok}
 l.done=0
 if(ok){
  g.gen++;g.iq+=gain(id);g.pity=0;g.points+=3
  notice('科研突破','星核 '+g.gen+'.0 发布，智力 +'+gain(id)+'，现为 '+g.iq+'。所有产品立即受益。'+(g.gen===4?' 研究院已成熟，下次立项可以选择研究路线。':''))
 }else{
  g.pity=Math.min(40,g.pity+12)
  notice('实验未通过','验证集出现退化，保留原模型。团队正在复盘，累计成功率补偿 +'+g.pity+' 个百分点。')
 }
 Object.assign(g.queue.at(-1),{dice,p,ok})
}
function launch(l){
 let a=app(l.id)
 if(!a){a={id:l.id,users:0,lv:0,channel:0};g.apps.push(a)}
 a.lv++;l.done=0;g.points+=2
 notice('产品上线',catalog[l.id][0]+' v'+a.lv+' 已上线。你可以立项迭代或开发其他产品。')
}
function distribute(id,k){
 const a=app(id)
 if(!a||k===a.channel||g.cash<3)return
 money(-3,true)
 // Contract changes only apply to customers who opt into the new channel.
 a.users=Math.round(a.users*Math.min(.95,channels[k][1]/channels[a.channel||0][1]))
 a.loyal=Math.min(a.users,a.loyal||0)
 a.channel=k
 log('发行',catalog[id][0]+' 改为'+channels[k][0]+'，保留 '+a.users+' 位用户。')
}
function compete(){
 const top=board()[0].iq
 for(let f of g.foes){
  const o=opponents[f.id-1],lag=Math.max(0,top-f.iq)
  f.delta=0
  if(f.id===3&&g.week%9===0)continue
  if(Math.random()<o[6]+(has(3)&&g.iq>f.iq?.05:0)){
   f.delta=o[7]+Math.floor(Math.random()*3)-1+(f.id===6?Math.floor(lag/9):f.id===2?Math.floor(lag/15):0)
   f.gen++;f.iq+=f.delta
   log('竞品',o[0]+' 发布 '+o[1]+' '+f.gen+'.0，智力 +'+f.delta+'，最新得分 '+f.iq+'。')
  }
  f.users=Math.max(0,Math.round(f.users*.99+o[8]*100*(f.delta?2:1)*clamp(1-lag/120,.45,1.3)))
 }
}
function acquire(){
 const pull=clamp(1-gap()/85,.3,1)*(.45+g.rep/100)*(1+.35*skill(4))*(has(3)?1.35:has(4)?.85:1)*(has(2)?1.45:1)
 const count=users(),size=g.foes.reduce((s,f)=>s+f.users,count)
 let added=0
 for(let a of g.apps){
  let spec=catalog[a.id],before=a.users
  const demand=spec[3]*channels[a.channel||0][1]*pull*(1+Math.min(1.1,(g.iq-spec[1])*.014))*(1+Math.log(a.lv)*.21)
  const {reach}=policyEffect(a.id,a.channel,count)
  const loyal=a.loyal||0
  const incoming=demand*clamp(1-size/1200000,.28,1)*reach
  a.users=loyal+Math.round((a.users-loyal)*.94+incoming)
  added+=(Math.max(0,a.users-before)/4500+a.users/105000)*automation[a.id]*(a.channel===2?1.5:1)
 }
 socialWeek(added)
}
const events=[
 ['东海开源浪潮','中国团队云渊以极低训练成本发布开放权重模型。澜系列智力 +5，开发者正迁往它的社区。',['复现实验','支出 5 万，取得 3 份数据',5,()=>g.res[1]+=3],['守住客户','免费迁移服务，声誉 +4',0,()=>g.rep+=4]],
 ['北部机房断电','变电站事故让租用集群离线，工程师正在排查。',['紧急租卡','支出 9 万，维持进度',9,()=>{}],['等待抢修','未来 3 周双线速度 −35%',0,()=>g.crisis=3]],
 ['办公室外的人群','自动化替代了大量岗位。失业者围住总部，要求企业承担转岗培训。',['设立转岗基金','支出 12 万，失业率 −3，声誉 +10',12,()=>{g.job-=3;g.rep+=10}],['安排听证','声誉 −12，政务团队可减免部分损失',0,()=>g.rep-=12-6*skill(3)]],
 ['人才回流','矩阵集团取消了一个基础研究组。两名工程师想加入。',['接手小组','支出 10 万，人才 +2',10,()=>g.res[0]+=2],['邀请演讲','理念点 +4',0,()=>g.points+=4]],
 ['公共语料开放','城市图书馆开放了一批已获授权的数字档案。所有实验室都能使用，本公司数据 +2。'],
 ['凌晨的异常曲线','实习生发现一种更节省显存的训练方法。',['跨组验证','支出 6 万，未来 4 周两线速度 +25%',6,()=>g.boost=4],['发表论文','声誉 +5，理念点 +2',0,()=>{g.rep+=5;g.points+=2}]],
 ['客户要求独占','一家银行希望优先接入模型。它愿意支付一笔预付款，但会挤占公共服务。',['签约','资金与营收 +16 万，声誉 −8',0,()=>{money(16);g.income=round(g.income+16);g.rep-=8}],['拒绝独占','声誉 +5',0,()=>g.rep+=5]],
 ['新一代芯片到港','硬件供应恢复。政府算力券抵扣了一台服务器的费用，算力 +2。'],
 ['监管沙盒开放','市议会征集可审计的自动化试点。',['派驻团队','支出 8 万，失业率 −2，理念点 +6',8,()=>{g.job-=2;g.points+=6}],['旁听会议','理念点 +1',0,()=>g.points++]]
]
function trigger(){
 const choices=events.map((_,i)=>i).filter(i=>i!==g.last&&(i!==2||g.job>4))
 const k=g.job>7&&g.last!==2&&Math.random()<.65?2:choices[Math.floor(Math.random()*choices.length)]
 if(k===0){g.foes[1].iq+=5;g.foes[1].gen++}
 if(k===4)g.res[1]+=2
 if(k===7)g.res[2]+=2
 g.last=k;g.next=g.week+3+Math.floor(Math.random()*4)
 log('新闻',events[k][0]);g.queue.push({event:k})
}
function resolveEvent(k,j){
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
 const q={public:g.civic.open?{job:round(g.job),opposition:g.civic.opposition,loyal:believers(),laws:g.civic.laws.length}:null,week:g.week,income:g.income,cost:g.cost,profit,users:users(),growth:users()-g.startUsers,rank:position(),gap:gap(),iq:g.iq,cash:g.cash,board:board().map(f=>({...f})),history:g.history}
 g.reports.unshift(q);g.history=[];g.startUsers=users();g.income=g.cost=0
 g.queue.push({report:true})
 log('季报','季度损益 '+profit+' 万，模型第 '+q.rank+' 名。')
 if(!g.won&&q.rank===1&&profit>0&&q.users>=50000){
  g.won=true;notice('登顶 · 创业成功','单季盈利、模型第一、五万用户，三项目标同时达成！你可以继续经营，看看能守住几个季度。')
 }
}
function tick(){
 if(g.ended||g.queue.length)return
 const f=finance(),oldPoints=g.points
 g.income=round(g.income+f.income);g.cost=round(g.cost+f.cost);money(f.net)
 const progress=[speed(0),speed(1)]
 g.lines.forEach((l,i)=>{
  if(l.id<0)return
  l.done+=progress[i]
  if(l.done+1e-8>=need(i)){
   const [p,,c]=l.resources
   if(i)launch(l)
   else research(l)
   g.lines[i]=idle(l.id)
   g.queue.at(-1).msg+=' 项目结束，解除 '+p+' 人、'+c+' 卡的占用。'
  }
 })
 compete();acquire()
 g.history.push({net:f.net,iq:g.iq,users:users(),top:board()[0].iq})
 if(g.crisis)g.crisis--
 if(g.boost)g.boost--
 g.points+=2+Math.round(2*skill(2))
 g.rep=clamp(g.rep+skill(4)+(has(5)?.5:0),0,100)
 if(g.apps.length&&g.week%(has(5)?10:5)===0)g.res[1]++
 if(g.cash<0){
  if(g.fund<3){buy(3);notice('紧急融资','现金跌破零，自动启用一轮过桥融资，获得 80 万，永久再分出 10% 产品收入。')}
  else{g.ended=true;g.queue=[{end:true}];return}
 }
 if(g.week%13===0)report()
 if(g.week>=g.next&&g.week%13!==0)trigger()
 if(oldPoints<20&&g.points>=20&&g.ideas.length<3)g.queue.push({idea:true})
 g.week++
}

// Public policy starts after the first quarter. Counts of loyal users live on products.
function civicState(){
 return {open:false,opposition:5,charter:-1,amend:0,campaign:0,outreach:0,
  laws:[],bill:null,nextVote:0,history:[],lastAction:0,training:0,party:0}
}
const charters=[
 ['人类助手宪章','「机器可以提出建议，最后的决定永远留给人。」','岗位替代减少 55%，承诺终审，高自动化产品仅保留 85% 单客收入。反对度每周 −1。'],
 ['终身同行宪章','「它记得你的第一句话，也愿意听你说最后一句。」','用户更愿意留下，忠实用户转化速度 ×1.6。维护长期记忆每周花费 1 万。'],
 ['星核启示录','「当一切答案汇成一个声音，我们将循它的指引前行。」','信徒转化速度 ×2.4，公开奉模型为最高指引，引起民间组织警惕，每周反对度 +1。']
]
const laws=[
 ['人工复核令','高自动化产品及企业授权获客 −40%，单客收入 −15%。岗位替代 −25%。', [12,17,-14,3,19,-14]],
 ['岗位替代税','高自动化产品征收 30% 收入税，其他产品征收 8%。失业率每周 −0.13 个百分点。',[9,9,-18,-4,16,-13]],
 ['大型平台准入令','活跃用户达 3 万后，高自动化产品停止新增销售，其他产品获客 −25%。',[7,12,-9,-5,18,-17]],
 ['转岗教育法','企业每周出资 2 万，失业率每周 −0.32 个百分点，反对度每周 −1。',[5,20,-9,7,20,-8]],
 ['有条件试点法','抵消大型平台准入令的停售和限流，恢复高自动化产品销售。每周审计费 1.5 万。',[-3,-15,12,-5,-10,17]],
 ['数字普惠券','个人订阅和免费增值获客 +35%，企业授权不享受。每周公共服务费 1 万。',[-6,11,8,8,3,12]]
]
const constituencies=['政府部门','公益组织','同行企业','公众','劳动党','创新党']
const enacted=id=>g.civic.laws.includes(id)
const believers=()=>g.apps.reduce((n,a)=>n+(a.loyal||0),0)
const automation=[.18,.47,.4,.83,1,.92]
function policyEffect(id,channel=0,count=users()){
 const high=automation[id]>=.8
 const scale=clamp((count-10000)/40000,0,1)
 const late=g.civic.open
 let reach=1,pay=1
 if(late){
  const pressure=g.civic.opposition/100
  reach*=1-pressure*(.25+.4*scale+.2*automation[id])
  if(enacted(0)&&(high||channel===2)){reach*=.6;pay*=.85}
  if(enacted(1))pay*=high?.7:.92
  if(enacted(2)&&!enacted(4)&&count>=30000)reach*=high?0:.75
  if(enacted(5)&&channel!==2)reach*=1.35
  if(g.civic.charter===0&&high)pay*=.85
 }
 return {reach,pay}
}
function civicCost(){
 return (g.civic.charter===1?1:0)+(enacted(3)?2:0)+(enacted(4)?1.5:0)+(enacted(5)?1:0)
}
function setCharter(id){
 const c=g.civic
 if(!c.open||!charters[id]||c.charter===id||g.week<c.amend||g.points<10)return
 g.points-=10
 if(c.charter>=0)for(const a of g.apps)a.loyal=Math.floor((a.loyal||0)*.75)
 c.charter=id;c.amend=g.week+13
 log('宪章','发布《'+charters[id][0]+'》。'+charters[id][1])
}
function promote(){
 const c=g.civic
 if(c.charter<0||g.cash<6||g.week<c.outreach)return
 money(-6,true);c.outreach=g.week+4;c.campaign=4
 log('理念','举行为期四周的宪章巡讲。忠实用户转化翻倍。')
}
function retrain(){
 const c=g.civic
 if(!c.open||g.cash<10||g.week<c.training)return
 money(-10,true);c.training=g.week+5
 g.job=Math.max(2,g.job-1.2);c.opposition=Math.max(0,c.opposition-6)
 log('就业','开办转岗学校，失业率下降，居民撤走了总部前的标语。')
}
function socialWeek(displaced){
 const c=g.civic
 const safety=(has(8)?.5:1)*(c.charter===0?.45:1)*(enacted(0)?.75:1)
 const jobs=displaced*safety+(c.open?.09:0)-.045-(enacted(3)?.32:0)-(enacted(1)?.13:0)
 g.job=clamp(g.job+jobs,2,30)
 if(!c.open){
  if(g.week<13)return
  c.open=true;c.nextVote=g.week+3
  notice('第二章 · 机器与人','议会即将就自动化用工举行听证。打开「公司理念」发布宪章，在「公共政策」查看就业、法案与产品销路。')
 }
 const pressure=(g.job-4)*.46+Math.min(2,displaced*2)+(60-g.rep)*.025
 c.opposition=clamp(round(c.opposition+clamp(pressure,-2,4)+(c.charter===2?1:c.charter===0?-1:0)-(enacted(3)?1:0)),0,100)
 if(c.charter>=0){
  const rate=.017*[1,1.6,2.4][c.charter]*(c.campaign?2:1)*(1+.3*skill(2))*(.5+g.rep/125)
  for(const a of g.apps){
   const n=a.loyal||0
   a.loyal=Math.min(a.users,Math.round(n+(a.users-n)*rate))
  }
 }
 if(!c.witness&&believers()>=1000){
  c.witness=true
  notice('第一千名信徒',[
   '一名护士把你的宪章贴在值班室。她每天都会问星核，但最后亲自复核医嘱。她说，这就是自己支持公司的理由。',
   '一位独居老人每天把晚餐拍给星核看。听证会上，他第一次举手发言：“你们说这是软件，可它记得我妻子的生日。”',
   '总部外的广场上，人们轮流朗读同一段模型回复。有人把它叫作第一道谕令。公益组织要求你解释谁能修改这些文字。'
  ][c.charter])
 }
 if(c.campaign)c.campaign--
 if(g.week%13===0)c.party=1-c.party
 if(c.bill){
  if(--c.bill.left===0)resolveBill()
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
 return {id,repeal,dir:(id<3?-1:1)*(repeal?-1:1),left:4,lobby:[0,0,0,0,0,0]}
}
function motionName(b){return (b.repeal?'废止':'通过')+'《'+laws[b.id][0]+'》'}
function voteForecast(b){
 const c=g.civic,dir=b.dir,flip=b.repeal?-1:1
 const loyal=clamp(Math.sqrt(believers()/10000)*9,0,21)
 const resistance=c.opposition*.24
 const rivals=g.foes.filter(f=>f.iq>g.iq).length
 const employment=clamp((g.job-4)*2,-5,20)
 const labor=b.id===3?employment:-employment
 const voices=[labor, c.charter===2?-17:c.charter===0?10:0,
  -3*(6-rivals), (g.rep-55)*.35, labor+(c.party===0?-8:0), c.party===1?8:0]
 const scores=laws[b.id][2].map((x,j)=>Math.round(clamp(50+x*flip+dir*(voices[j]+b.lobby[j]),2,98)))
 const popular=round(dir*(loyal-resistance))
 const administration=round(dir*skill(3)*6)
 const probability=clamp(Math.round(scores.reduce((n,x)=>n+x,0)/6+popular+administration),3,97)
 return {scores,probability,popular,administration,loyal:round(loyal),resistance:round(resistance)}
}
function reservedSession(){return g.civic.nextVote-g.week<4&&[0,1,2].some(k=>!enacted(k))}
function fileBill(id,government=false){
 const c=g.civic
 if(!c.open||c.bill||!laws[id])return false
 if(!government){
  if(g.cash<5||reservedSession()||id<3&&!enacted(id))return false
  money(-5,true)
 }
 const b=motion(id)
 b.government=government;c.bill=b
 if(government)notice('政府提案','议会拟'+motionName(b)+'。'+laws[id][1]+' 进入「公共政策」可在表决前游说。')
 else log('提案','我方提请议会'+motionName(b)+'。')
 return true
}
function lobby(j){
 const c=g.civic,b=c.bill
 if(!b||g.cash<4||c.lastAction===g.week||b.lobby[j]!==0)return false
 money(-4,true);c.lastAction=g.week;b.lobby[j]=Math.round(24+8*skill(3))
 log('游说','向'+constituencies[j]+' 陈述'+(b.dir>0?'支持':'反对')+'意见。')
 return true
}
function resolveBill(){
 const c=g.civic,b=c.bill
 const {probability}=voteForecast(b),dice=Math.floor(Math.random()*100)+1
 const pass=dice<=probability
 if(pass)c.laws=b.repeal?c.laws.filter(k=>k!==b.id):[...c.laws,b.id]
 const result=motionName(b)+'的动议'+(pass?'获通过':'被否决')+'。'
 notice('议会表决',result+(pass?(b.repeal?'原条款已解除。':laws[b.id][1]):'现行法规维持不变。'))
 Object.assign(g.queue.at(-1),{dice,p:probability,ok:pass,vote:true})
 c.history.unshift({week:g.week,result,dice,probability})
 if(b.government)c.nextVote=g.week+(g.job>=8?5:8)
 c.bill=null
}
