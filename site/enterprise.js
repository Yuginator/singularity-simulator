// Company reach is measured in percentage points of the whole sector.
// Each promotion needs the same sector(s) to qualify throughout the period.
function Enterprise({tree,PRODUCT,echoes,audience,rng,log,cap,spend,transfer,post,founders,react,leave,title,monopoly,world,products,recordMove}){
 const {IDEA}=typeof module!=='undefined'?require('./content/policy.js'):GamePolicy
 // Annualise four weeks of ordinary receipts. Neither capital raises nor
 // one-off grants count. Scale is independent of cash on hand and AI stage.
 const ranks=[
  {name:'初创企业',weeks:0,annual:0,paths:[]},
  {name:'明星企业',weeks:13,annual:1000,accounts:1e6,paths:[[1,0]]},
  {name:'科技巨头',weeks:26,annual:100000,paths:[[1,10]]},
  {name:'超级企业',weeks:26,annual:5000000,paths:[[2,25]]},
  {name:'全球霸权',weeks:52,annual:25000000,paths:[[3,50]]}
 ]
 const reach=(use,share)=>Math.round(use*share*100)/10000
 // Rounded market shares are for display. Qualify on the actual number served.
 const coverage=(m,i,firm=0)=>i==null?reach(m.use,m.share):audience.count(m,i,firm)*100/audience.sectors[i].size
 const annual=sales=>sales.length?Math.round(sales.reduce((a,b)=>a+b,0)*52/sales.length*10)/10:0
 const receipts=g=>annual(g.capital.sales.slice(-4))
 const accounts=(g,firm=0)=>g.markets.reduce((n,m,i)=>n+audience.count(m,i,firm),0)
 const meets=(row,[count,threshold])=>row.filter(n=>n>=threshold).length>=count
 const qualifies=(row,tier)=>!tier||ranks[tier].paths.some(path=>meets(row,path))
 function rivalReach(g,i){
  const served=new Set(g.foes[i].portfolio.map(t=>products[t.id][1]))
  return g.markets.map((m,j)=>served.has(j)?coverage(m,j,i+1):0)
 }
 const income=f=>f.sales+Math.max(0,f.cooperation?.transfer||0)
 function initSize(g,r,i){
  if(r.size)return
  const f=r.business.last
  r.size={tier:r.profile.tier,history:[],sales:f?[income(f)]:[],down:0}
 }
 function scaleProgress(s){
  const next=ranks[s.tier+1]
  return next?Math.max(...next.paths.map(path=>streak(s.history,path))):0
 }
 function eligible(rank,revenue,users,margin=1){
  return revenue>=rank.annual*margin&&users>=(rank.accounts||0)*margin
 }
 function advance(s,row,revenue,users){
  const current=ranks[s.tier],next=ranks[s.tier+1]
  s.down=qualifies(row,s.tier)&&eligible(current,revenue,users,.75)?0:s.down+1
  if(next&&eligible(next,revenue,users)){
   s.history.push(row)
   if(s.history.length>next.weeks)s.history.shift()
  }else s.history=[]
  const up=next&&scaleProgress(s)>=next.weeks
  if(!up&&s.down<13)return false
  s.tier+=up?1:-1
  s.down=0
  return true
 }
 function settleSize(g,r,i){
  if(r.business.closed||!r.business.last)return
  const s=r.size,from=s.tier
  s.sales.push(income(r.business.last))
  if(s.sales.length>4)s.sales.shift()
  if(!advance(s,rivalReach(g,i),annual(s.sales),accounts(g,i+1)))return
  s.history=[]
  s.change={week:g.week,from}
  const up=s.tier>from
  recordMove(g,i,'scale',s.tier,from)
  log(g,'竞争',g.foes[i].profile.brand[0]+(up?'晋升为':'降为')+ranks[s.tier].name+'。')
 }
 const valid=name=>typeof name==='string'&&/^[\p{L}\p{N} ·._-]{1,12}$/u.test(name)&&/[\p{L}\p{N}]/u.test(name)
 function rename(g,name){
  if(!valid(name)||g.queue.length||g.end)return false
  g.company.name=name.trim()
  return true
 }
 function init(g){
  // Earlier saves and authored scenarios have no penetration history.
  if(!g.company){
   const tier=0
   g.company={name:'星河智能',tier,history:[],down:0,recent:[]}
  }
  if(g.markets.every(m=>m.others))g.foes.forEach((r,i)=>initSize(g,r,i))
  g.company.recent??=[]
  g.company.skyline??=g.company.tier
  if(!valid(g.company.name))g.company.name='星河智能'
  if(g.bill&&g.company.tier<2)g.bill.lobby=0
 }
 function streak(history,path){
  let weeks=0,floor=[]
  for(let i=history.length-1;i>=0;i--){
   floor=history[i].map((n,j)=>Math.min(n,floor[j]??100))
   if(!meets(floor,path))break
   weeks++
  }
  return weeks
 }
 function progress(g){
  const {tier,history}=g.company,next=ranks[tier+1]
  return next?next.paths.map(path=>({path,weeks:streak(history,path)})):[]
 }
 function settle(g){
  g.foes.forEach((r,i)=>settleSize(g,r,i))
  const c=g.company,row=g.markets.map((m,i)=>coverage(m,i)),before=c.tier
  if(!advance(c,row,receipts(g),accounts(g)))return
  const up=c.tier>before
  if(up){
   const next=ranks[c.tier],path=next.paths.find(path=>streak(c.history,path)>=next.weeks)
   const [count,threshold]=path
   // Save which industries qualified before the rolling window resets.
   const sectors=next.accounts?[]:row.map((_,i)=>i).filter(i=>c.history.slice(-next.weeks).every(w=>w[i]>=threshold))
    .sort((a,b)=>row[b]-row[a]).slice(0,count)
   c.skyline=Math.max(c.skyline,c.tier)
   g.queue.push({kind:'promotion',id:c.tier,sectors,threshold})
  }
  c.down=0;c.history=[]
  if(g.bill&&c.tier<2)g.bill.lobby=0
  c.news=(up?'晋升为':'降为')+ranks[c.tier].name+'。'
  log(g,'企业',c.news)
 }
 function lobby(g,direction){
  const b=g.bill
  if(g.company.tier<2||!b||b.work>=8||g.queue.length||g.end||![1,-1].includes(direction))return false
  b.lobby=b.lobby===direction?0:direction
  return true
 }

 // Retain old descriptions and settlements for pending decisions in saves.
 // Only draw() determines which situations can still arise in a new game.
 const active=g=>accounts(g)>0
 const lead=g=>founders(g).filter(k=>post(g,k)>=0).sort((a,b)=>g.morale[a].value-g.morale[b].value)[0]
 const cases={
  ...world.cases,
  twins:[0,'两份一模一样的答卷','两家同行的模型都继承了星核的偏好。在一道伦理题上，它们连标点都答得一模一样。议会要求查看训练记录。',
   ['公开记录，接受质询',{reg:-8,support:5,care:2}],['拒绝披露，保留训练优势',{reg:9,reason:5,science:3}]],
  nightSchool:[0,'夜校的第一届毕业生','免费用上私人导师后，失业的工人自办了一所夜校。他们想接手下一届学员的实习培训。',
   ['把实习经费交给夜校',{cash:-90,jobs:-1.5,support:6,care:3}],['让毕业生修复闲置服务器',{cards:6,efficiency:3,science:2}]],
  dream:[0,'谁做了这个梦？','昨晚，星核在两场实验里同时取得了突破。今早，一位合伙人在白板上写出了另一组的全部推导，却认不出自己的笔迹。',
   ['允许合伙人逐次复核',{protocol:'review',control:9,care:4}],['让星核保留梦里的推导',{reason:6,control:-6,science:5}]],
  water:[0,'水厂的钥匙','救援队修好了最后一条供水管。市长来取钥匙，居民却联名要求由机器人继续值班。',
   ['交还管理权，救援队留守检修',{reg:-8,support:6,care:3}],['由星核调度全城供水',{efficiency:5,control:-4,market:4}]],
  curfew:[0,'宵禁后的第一班车','军团接管了工厂，夜班工人却被拦在了路口。市长要求恢复通勤。',
   ['撤掉路障，恢复夜班',{support:9,reg:-4,care:3}],['让军团接管夜班',{jobs:1.5,act:6,support:-6,market:4}]],
  garage:[0,'房东来涨租','楼下的咖啡店想租下整层楼。房东给了你们一天时间。',
   ['续租两年',{cash:-6,mood:6}],['搬去郊区',{cash:4,mood:-6},'房租便宜了，通勤多了一小时。'],g=>founders(g).length>0],
  nights:[0,'机房的夜班','隔壁实验室愿意对半分夜间电费，条件是两队共用测试结果。',
   ['一起跑实验',{efficiency:2,align:-2}],['自己付电费',{cash:-4,align:2},'用剩下的机时做安全评估。']],
  thesis:[0,'没署名的论文','一位实习生说，论文里最关键的证明是她写的。',
   ['撤稿，补上她的名字',{cash:-3,support:4,care:2}],['按原计划发表',{reason:2,support:-4}],g=>g.labs.some(t=>t.run)],
  demo:[0,'台上的死循环','直播演示时，助手把同一句话重复了二十遍。弹幕还在数。',
   ['当场查错',{align:3,share:-1}],['切换到录像',{share:1,reg:3}],active],
  dialect:[0,'听不懂的求助','志愿者收集了几百段方言录音，希望你们做个能听懂老人的助手。',
   ['派人驻村',{cash:-5,sense:2,support:3}],['请社区代录',{sense:1,care:1}]],
  pilot:[0,'第一笔预付款','客户愿意预付半年费用，但要独占新功能的试用权。',
   ['签独家合同',{cash:16,share:-1}],['开放试用',{share:1,support:2}],active],
  bounty:[0,'漏洞悬赏','一名中学生发现，换个问法就能查到别人的对话记录。',
   ['发奖金，公开修复',{cash:-4,align:3}],['悄悄修好',{reg:3,align:1}],g=>g.lines[0].lv>0],
  campus:[0,'毕业答辩','一所大学请你们带学生做项目。院长希望毕业后能留下几个人。',
   ['开联合实验室',{cash:-9,reason:3,science:2}],['只做一场讲座',{support:2}]],
  licence:[0,'免费到期','你们最常用的开发工具明天起按人收费。',
   ['买下永久授权',{cash:-5,act:2}],['自己重写',{efficiency:1,align:-1}],g=>g.people>0],
  press:[1,'封面采访','记者追问，两个月后这里还会有多少人类员工？',
   ['承诺保住现有岗位',{support:7,follow:'jobs'},'下次采访时，记者会核对员工人数。'],['不承诺人数',{reg:2,market:2}],g=>g.people>0],
  poach:[1,'挖角电话','{lead}收到了竞对的聘书。对方答应给独立预算。',
   ['加薪留人',{raise:.35,personal:18}],['维持原薪',{personal:-24},'可能在季度末辞职。'],g=>lead(g)!=null,
   ['接受辞呈',{exit:true},'负责人立即离职，项目继续。']],
  patent:[1,'专利律师函','一家小公司声称你们的推理引擎侵犯了它的专利。',
   ['庭外和解',{cash:-16,reg:-2}],['请法院裁决',{follow:'court'},'败诉要付赔偿金。']],
  school:[1,'全市试用','教育局愿意在公立学校采购私人导师，前提是免费开放家长端。',
   ['接受采购',{cash:20,sector:1,share:2,reg:4}],['维持订阅制',{market:2,support:-2}],g=>g.lines[2].lv>0],
  clinic:[1,'县医院的名额','医院只有一笔预算。可以增设免费门诊，也可以购买你们的诊疗系统。',
   ['补贴免费门诊',{cash:-12,support:6,sector:2,share:2}],['出售诊疗系统',{cash:18,reg:2}],g=>g.lines[3].lv>0],
  audit:[1,'政府采购名单','市政府想采购内部助手，要求把所有操作交给第三方审计。',
   ['接受审计',{cash:22,align:2,reg:5}],['退出竞标',{control:3}],g=>g.lines[5].lv>0||g.lines[0].lv>=2],
  outage:[1,'故障赔偿','周一早上，付费客户等了两个小时才拿到第一条回复。',
   ['退一个月订阅费',{cash:-12,share:2,support:3}],['按合同赔付代金券',{share:-1,support:-2}],active],
  partner:[1,'渠道商的最后通牒','经销商要求降价，否则会把首页推荐位换给竞品。',
   ['让出一部分利润',{cash:-14,share:3}],['终止合作',{cash:8,share:-2},'收回渠道保证金。'],active],
  buyout:[1,'关门前的报价','一家做机械臂的创业公司只剩两周工资。团队愿意带着原型机加入。',
   ['收购团队',{cash:-32,act:4,sense:2,people:2}],['请他们公开设计',{science:2,support:2}],g=>g.skills[2]<90&&g.people>0&&g.lines[1].lv<3],
  lab:[1,'闲置的超算','大学将夜间时段交给你们，希望下次评审能拿到可复现的研究成果。',
   ['签研究协议',{reason:3,follow:'paper'},'下次评审前，至少完成一次能力研究。'],['购买商业时段',{cash:-9,efficiency:2}],g=>g.skills.slice(0,4).some(n=>n<95)],
  trust:[2,'反垄断听证','议员把你们的客户名单铺满了整张桌子。小厂商要求客户能一键迁走。',
   ['开放迁移',{share:-4,reg:-8,support:5}],['维持现有合同',{cash:32,reg:8,support:-4}],active],
  union:[2,'停工的装配线','夜班刚刚取消。工人把第一台替代他们的机器人推到了厂门外。',
   ['资助转岗',{cash:-36,jobs:-1.5,support:7}],['照常交货',{cash:28,jobs:.8,reg:5}],g=>g.lines[7].lv>=2||g.unemployment>=8],
  chips:[2,'芯片出口限制','海外供货商突然撤单。本地工厂愿意为你们单开一条生产线。',
   ['预付建厂费',{cash:-60,cards:12}],['改用旧卡',{efficiency:2,reg:3}]],
  standard:[2,'谁来定接口','行业协会想把你们的接口写进下一版标准。成员要求免收授权费。',
   ['公开接口',{share:3,reg:-3,follow:'fork'},'其他公司也能兼容你们的产品。'],['继续收费',{cash:35,reg:4}],active],
  hearing:[2,'宣誓作证','委员会要求你解释，谁能在紧急情况下关停 AI？',
   ['现场演示关停',{control:5,align:3,cash:-18}],['拒绝公开细节',{reg:6,support:-4}],g=>g.rights.some(Boolean)],
  grid:[2,'限电通知','热浪持续了一周。市长希望你们把备用电力让给居民。',
   ['租发电机',{cash:-30,support:8}],['优先保机房',{support:-7,reg:4}]],
  welfare:[2,'无人客服','失业救济热线只剩下自动语音。接线员工会要求恢复人工席位。',
   ['出资恢复人工服务',{cash:-26,jobs:-.8,support:5}],['捐赠语音助手',{sense:1,support:-3},'工会认为你在回避问题。'],g=>g.unemployment>=6],
  access:[2,'最后一家独立报社','编辑部请你公开推荐记录。他们想知道，调查你们的报道为什么没人看见。',
   ['接受独立调查',{reg:-5,share:-2}],['拒绝披露',{support:-6,reg:4,share:1}],g=>g.lines[0].lv>=2],
  reserve:[2,'应急通信网','台风切断了沿海光缆。政府希望借用你们的卫星链路。',
   ['免费开放',{cash:-18,support:8,reg:-3}],['按商业合同收费',{cash:28,support:-4}]]
 }
 function followUp(g,f){
  switch(f.id){
   case 'jobs':return g.people>=f.people?
    [1,'记者回访','员工名册上还有 '+g.people+' 人。你兑现了上次采访的承诺。',
     ['公布员工人数',{support:5,mood:6}],['把版面留给产品',{share:2}]]:
    [1,'没保住的岗位','上次采访时有 '+f.people+' 名员工，如今只剩 '+g.people+' 名。记者希望你回应。',
     ['为离职员工补偿',{cash:-30,support:-2}],['拒绝回应',{support:-12,reg:6}]]
   case 'court':return f.won?
    [1,'专利案胜诉','法院驳回了索赔。对方愿意买下你们的授权。',
     ['收取授权费',{cash:24}],['免费授权',{support:5,science:2}]]:
    [1,'专利案败诉','法院判决侵权。对方同意用部分客户合同抵扣赔款。',
     ['支付赔偿',{cash:-40}],['转让客户合同',{share:-5,support:-4}]]
   case 'paper':return f.published?
    [1,'研究通过复核','大学用同样的设备复现了你们的结果。',
     ['联合发表',{support:4,reason:2}],['转让专利',{cash:20}]]:
    [1,'评审未通过','约定的成果还没交付，学校要求收回机时。',
     ['补交租金',{cash:-18}],['终止合作',{support:-5,reg:2}]]
   case 'fork':return [2,'兼容产品上市','小厂商用同一套接口推出了半价版本。老客户正在询价。',
    ['给老客户折扣',{cash:-25,share:1}],['坚持原价',{share:-3}]]
  }
 }
 // Quote a fraction of a normal sales week. Investment proceeds do not
 // change the quote and a single event is worth at most one week's sales
 // above its original amount.
 function eventCash(g,base){
  const weekly=receipts(g)/52
  const floor=[1,1,3,10,20][g.company.tier]
  const scale=Math.max(floor,1+weekly/100)
  return Math.sign(base)*Math.round(Math.min(Math.abs(base)*scale,weekly+Math.abs(base)*floor))
 }
 function describe(g,q){
  const [,name,text,a,b,,third]=q.follow?followUp(g,q.follow):cases[q.id]
  const person=q.k!=null?title(post(g,q.k))+'负责人'+g.candidates[q.k][0]:''
  return {name,text:text.replace('{lead}',person),choices:(third?[a,b,third]:[a,b]).map(([title,e,...rest])=>[title,e.cash?{...e,cash:eventCash(g,e.cash)}:e,...rest])}
 }
 function draw(g){
  const c=g.company
  if(c.follow){
   const follow=c.follow
   delete c.follow
   return {kind:'story',id:follow.id,follow}
  }
  // These are one-time turning points. No eligible story means no prompt.
  const id=world.decision(g)
  if(id)return {kind:'story',id}
  const history=c.recent
  if(g.ethos){
   const once=(id,ready)=>!history.includes(id)&&ready&&id
   const event=once('dream',tree.has(g,IDEA.HIVE)&&g.ethos.parallel&&c.protocol!=='review')||
    once('water',tree.has(g,IDEA.RESCUE)&&g.markets.some(m=>m.relief))||
    once('curfew',tree.has(g,IDEA.GOVERNOR)&&g.markets.some(m=>m.garrison))||
    once('twins',tree.has(g,IDEA.INHERIT)&&echoes(g)>=2)||
    once('nightSchool',tree.has(g,IDEA.ACCESS)&&g.lines[PRODUCT.TUTOR].price===0&&g.week-g.ethos.chosen?.[8]>=8)
   if(event){
    history.push(event)
    return {kind:'story',id:event}
   }
  }
  if(c.tier>=1&&!history.includes('poach')){
   const k=founders(g).filter(k=>post(g,k)>=0&&g.candidates[k][1][4]>=70&&
    g.week-(g.morale[k].joined||1)>=13&&g.morale[k].promise?.status!=='active')
    .sort((a,b)=>g.candidates[b][1][4]-g.candidates[a][1][4])[0]
   if(k!=null){
    history.push('poach')
    return {kind:'story',id:'poach',k}
   }
  }
  if(c.tier>=2&&!history.includes('standard')&&g.markets.some((m,i)=>coverage(m,i)>=20)){
   history.push('standard')
   return {kind:'story',id:'standard'}
  }
  return null
 }
 function resolve(g,q,index){
  const {name,choices}=describe(g,q)
  if(!Number.isInteger(index)||!choices[index])return false
  const [action,e]=choices[index],c=g.company,k=q.k
  if((e.cash||0)<0&&g.cash<-e.cash)return false
  if(e.cash)spend(g,-e.cash)
  if(e.support)g.support+=e.support*(e.support<0&&monopoly(g) ? .5 : 1)
  if(e.jobs)g.unemployment+=e.jobs
  for(const key of ['control','reg','cards','people'])if(e[key])g[key]+=e[key]
  ;['reason','sense','act','efficiency','align'].forEach((key,i)=>{
   if(e[key])g.skills[i]=cap(g.skills[i]+e[key])
  })
  ;['science','care','market'].forEach((key,i)=>{if(e[key])g.will[i]+=e[key]})
  if(e.share){
   const market=e.sector??g.markets.reduce((best,m,i)=>coverage(m,i)>coverage(g.markets[best],best)?i:best,0)
   transfer(g.markets[market],e.share,market)
  }
  if(e.mood)react(g,'office',founders(g),e.mood)
  world.settle(g,e)
  if(e.raise)g.partners[k][2]=Math.round((g.partners[k][2]+e.raise)*100)/100
  if(e.personal)react(g,'poach',[k],e.personal)
  if(e.exit)leave(g,k,'接受了竞争对手的聘书')
  if(e.follow){
   c.follow={id:e.follow}
   if(e.follow==='jobs')c.follow.people=g.people
   if(e.follow==='court')c.follow.won=rng(g)<.45
  }
  log(g,'选择',name+' · '+action)
  return true
 }
 return {eventCash,ranks,coverage,accounts,receipts,scaleProgress,rename,init,progress,settle,lobby,cases,describe,draw,resolve}
}
if(typeof module!=='undefined')module.exports=Enterprise
