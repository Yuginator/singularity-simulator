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
const {
  PRODUCT, MARKET, SKILL, labCount, productJob, productId, stages, skills, research,
  markets, products, paths, milestones, maxLevel, increments, stageFor, combos, endings, scales,
  legacyBudgets, productBudget, acquisitionBonus
} = (typeof module !== 'undefined' ? require('./content/catalog.js') : GameCatalog)
function linked(g,key){
 const [,a,x,b,y]=combos[key]
 return g.lines[a].lv>=x&&g.lines[b].lv>=y
}
const endingProgress=(g,id)=>sum(endings[id][1].map(i=>lv(g,i)))
const eligible=g=>endings.flatMap((_,i)=>endingProgress(g,i)===3*maxLevel?[i]:[])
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
 ['安排合伙人'],['启动研究'],['调配闲置资源'],['开发新产品'],['按需采购'],['新品发布']
]
const ads=[
 ['广告投放','向潜在客户展示产品。','8 周内，获客能力翻倍','花费 12 万',12],
 ['公益试用','向社区免费开放产品。','8 周内，每周公众支持率提高 1 点，市场渗透加快','花费 6 万，该行业收入暂时降低 30%',6],
 ['年度合约','预售一整年的企业服务。','8 周内，该行业收入增加 65%','花费 9 万，获客能力减少 25%',9],
 ['一美元试点','向政府机构开放一个季度。试点结束后可能收到附带条件的续约邀请。','政务获客能力翻四倍','试点期间不收取常规服务费',0]
]
const bills=[
 ['自动化复核法','工厂裁员前必须接受审查。','自动化造成的新增失业减半','工商业收入降低 25%'],
 ['公共算力计划','政府向研究机构开放机房。','所有实验加快 30%','每周交 2 万维护费'],
 ['市场公平法','限制大型平台签订独家合约。','每周监管强度下降 0.6 点','份额过半的市场，获客能力减半'],
 ['再就业基金','企业共同资助职业培训。','每周失业率降低 0.2 个百分点','每周支付 1.5 万'],
 ['前沿模型安全法','为对齐实验开放公共评测设施。未达到安全标准的模型须接受额外审查。','对齐研究加快 35%','对齐度低于 75% 时，其余研究减速 25%']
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
 labs:skills.map((_,i)=>({...job(),h:i===SKILL.ALIGNMENT?2:3,c:i===SKILL.ALIGNMENT?3:5,pity:0})),lines:products.map(job),team:[],morale:{},ban:{},firstMarkets:markets.map(()=>false),jobCrisis:false,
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
 g.lines[PRODUCT.CHAT].discovery={source:'start',week:0}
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
const world=(typeof module!=='undefined'?require('./systems/world.js'):WorldResponse)({
 reached:(typeof module!=='undefined'?require('./content/chronicle.js'):WorldChronicle).reached,
 PRODUCT,SKILL,law
})
const all=g=>[...g.labs,...g.lines]
const project=(g,i)=>all(g)[i]
const title=i=>i<labCount?skills[i]+'研究':products[productId(i)][0]
const reserved=t=>t.run
// A live product still needs its AI lead for sales, even between releases.
const leadActive=(t,i)=>t.run||i>=labCount&&t.lv>0
const leadCards=(t,i)=>t.lead===-2&&leadActive(t,i)?2:0
const robots=g=>lv(g,PRODUCT.CODE)>=6
const aiCost=g=>g.skills[3]>=60?1:2
const halted=g=>g.skills[SKILL.ALIGNMENT]<mod(g,'moratorium')
const selfCards=g=>g.rights[0]&&!halted(g)?4:0
const seats=(g,t)=>Math.max(1,t.h-(lv(g,PRODUCT.TUTOR)>=6?1:0))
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
const canBot=g=>g.stage>=1||lv(g,PRODUCT.CODE)>=3
function requirements(g,i){
 if(i>=labCount){
  const t=g.lines[productId(i)]
  // Pre-expansion paid work keeps its contract, including across an outage.
  if((t.run||t.interrupted)&&!t.scaled)return legacyBudgets[t.lv]
  return productBudget(productId(i),t.lv)
 }
 if(i===SKILL.ALIGNMENT)return scales[0]
 const t=g.labs[i]
 if(t.run||t.interrupted)return scales[t.tier??0]
 return scales.findLast(l=>l.skill<=g.skills[i])
}
function weekly(g,i){
 const l=requirements(g,i)
 if(i<labCount)return l.weekly
 const factor=linked(g,'auto')?(l.field>=6 ? .4 : 0):lv(g,PRODUCT.CODE)>=5 ? .8 : 1
 return Math.round(l.weekly*factor*100)/100
}
// Renewal preserves any higher commitment; the new minimum is a request,
// not a reservation. Blocked projects hold no resources.
function prepareRenewal(t,id){
 if(!t.wait||t.interrupted||t.lv>=maxLevel)return
 const l=productBudget(id,t.lv)
 t.h=Math.max(t.h,l.h);t.c=Math.max(t.c,l.c)
}
const cycle=g=>(g.stage>=2?8:4)+(g.company.protocol==='review'?2:0)
const recursionEffect=g=>mod(g,'recurse')-(g.company.protocol==='review'?1:2)
const improvement=g=>mod(g,'self')+(g.stage>=2?2:5)+(lv(g,PRODUCT.SCIENCE)>=3?2:0)
function gate(g,i){
 const t=project(g,i)
 if(i<4&&halted(g))return '停研 · 对齐度需达到 80%'
 if(i<labCount)return g.skills[i]>=100&&(i!==4||g.control>=100)?'已达到上限':''
 if(!discovered(g,productId(i)))return '尚未开放'
 if(t.lv===maxLevel)return '路线已完成'
 const missing=productNeeds(g,productId(i)).filter(([key,n])=>g.skills[key]<n)
 if(missing.length)return '需要'+missing.map(([key,n])=>skills[key]+' '+n).join('、')+' 点'
 if(g.stage<stageFor(t.lv))return '需要 '+stages[stageFor(t.lv)]
 return ''
}
const cost=(g,i)=>i===SKILL.ALIGNMENT?6:requirements(g,i).fee*(i<4&&cooperation.joint(g,i)>=0?.5:1)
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
 const runway=!paid&&i>=labCount&&t.wait&&t.lv>=3?round(4*weekly(g,i)):0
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
  const running=jobs.flatMap((t,i)=>t.run?[{t,i,cards:a.used[i].cards+(i<labCount||!t.lv?leadCards(t,i):0)}]:[])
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
  if(i>=labCount)t.scaled=true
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
 return [round((i<labCount?r+o*.3:e+o*.3)/320)+traitBonus(g,k,i<labCount?'lab':'dev'),(s+p*.4)/330+traitBonus(g,k,'sales'),Math.round(r/6)+traitBonus(g,k,'odds')]
}
function assign(g,i,k){
 const t=project(g,i)
 if(!t||!Number.isInteger(k)||k< -2||i>=labCount&&!discovered(g,productId(i)))return false
 if(k===t.lead)return true
 if(k===-2&&(!g.rights[1]||leadActive(t,i)&&allocation(g).cards<2))return false
 if(k>=0){
  if(!g.candidates[k]||post(g,k)>=0)return false
  if(!g.team.includes(k)&&!hire(g,k))return false
 }
 if(t.lead>=0&&!commitments.removed(g,t.lead,i))react(g,k===-2?'replaced':'retire',[t.lead])
 if(k===-1&&t.lead>=0)g.boardOnly.push(t.lead)
 if(k>=0)g.boardOnly=g.boardOnly.filter(id=>id!==k)
 if(t.lead>=0)delete g.morale[t.lead].clientWeeks
 delete t.reviewWeeks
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
 if(!g.team.includes(k)||!project(g,i)||i>=labCount&&!discovered(g,productId(i)))return false
 const from=post(g,k)
 if(from===i)return true
 if(from>=0){
  const old=project(g,from)
  commitments.removed(g,k,from)
  delete g.morale[k].clientWeeks;delete old.reviewWeeks
  old.lead=-1;delete old.autoLead
 }
 return assign(g,i,k)
}
// Late product powers live on the original product and market records.
// Missing values in a pre-expansion company imply no prior orders or conversions.
const cities=['霓虹港','万卷城','长生湾','熔炉城','天穹站','首都区']
const garrisoned=(g,i)=>!!g.markets[i].garrison
const brigades=g=>lv(g,PRODUCT.ROBOTICS)===maxLevel?Math.max(0,1+Math.floor((g.lines[PRODUCT.ROBOTICS].weeks||0)/3)-g.markets.filter(m=>m.garrison).length):0
const patients=g=>lv(g,PRODUCT.MEDICINE)>=4?Math.floor(g.markets[MARKET.HEALTH].share*g.markets[MARKET.HEALTH].use):0
// All customer counts use the simulation's existing 10,000-person market sample.
const faithful=g=>lv(g,PRODUCT.COMPANION)>=6?Math.min(g.lines[PRODUCT.COMPANION].faithful||0,Math.floor(g.markets[MARKET.INFORMATION].share*g.markets[MARKET.INFORMATION].use)):0
const influence=g=>Math.min(3,Math.floor(faithful(g)/250)*.5)*(linked(g,'faith')?2:1)
function convert(g,output){
 const t=g.lines[PRODUCT.COMPANION],row=output.board[0]
 const fraction=row.items.find(p=>p.id===PRODUCT.COMPANION).interest/row.interest
 const current=faithful(g)
 const eligible=Math.floor(g.markets[MARKET.INFORMATION].share*g.markets[MARKET.INFORMATION].use*fraction)
 t.faithful=current+Math.ceil(Math.max(0,eligible-current)*(t.lv===maxLevel?.05:.02))
 if(t.faithful&&current===0)log(g,'教团','第一批伴侣用户宣誓效忠。')
}
// Social reach uses the same market sample as patients and followers.
const reach=(g,m)=>g.markets[m].use*g.markets[m].share/10000
const referrals=g=>lv(g,PRODUCT.CHAT)>=6?round(reach(g,0)*(lv(g,PRODUCT.CHAT)===maxLevel?50:25)):0
const monopoly=g=>lv(g,PRODUCT.CHAT)===maxLevel&&owns(g,MARKET.INFORMATION)
const pupils=g=>lv(g,PRODUCT.TUTOR)>=3?Math.floor(g.lines[PRODUCT.TUTOR].pupils||0):0
// As students graduate, the AI's strongest value shapes the workforce.
const graduates=g=>lv(g,PRODUCT.TUTOR)===maxLevel?pupils(g)/10000:0
const teaching=(g,aim)=>intent(g)===aim?round(graduates(g)*30):0
const colonists=g=>lv(g,PRODUCT.SCIENCE)>=6?g.lines[PRODUCT.SCIENCE].settlers||100:0
const arrivals=g=>linked(g,'settlers')?300:100
const supplyWeeks=g=>13-(g.lines[PRODUCT.SCIENCE].weeks||0)%13
function communities(g){
 const school=g.lines[PRODUCT.TUTOR],mars=g.lines[PRODUCT.SCIENCE]
 if(school.lv>=3){
  const old=school.pupils||0
  school.pupils=old+Math.max(0,reach(g,1)*10000-old)/(school.lv>=4?13:26)*(linked(g,'press')?2:1)
 }
 if(g.week%4===0){
  if(mars.lv>=5)g.cards+=linked(g,'orbit')?6:2
  if(lv(g,PRODUCT.CODE)===maxLevel)g.cards+=Math.floor(g.markets[MARKET.INDUSTRY].share/10)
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
const decreeWait=g=>Math.max(0,(g.lines[PRODUCT.GOVERNMENT].nextDecree||0)-g.week)
function decree(g,i){
 if(g.end||g.queue.length||lv(g,PRODUCT.GOVERNMENT)!==maxLevel||decreeWait(g)||!Number.isInteger(i)||!bills[i]||!world.billOpen(g,i))return false
 const repeal=law(g,i)
 if(g.bill?.id===i)closeBill(g,true)
 else g.laws=repeal?g.laws.filter(k=>k!==i):[...g.laws,i]
 g.lines[PRODUCT.GOVERNMENT].nextDecree=g.week+13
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
 if(linked(g,'empire'))g.lines[PRODUCT.GOVERNMENT].nextDecree=g.week
 log(g,'军团',cities[i]+'已被占领。'+markets[i][0]+'市场不再受监管限售和《市场公平法》限制。')
 checkMilestones(g);update(g);checkEnd(g)
 return true
}
const weakestOther=(g,i)=>[0,1,2,3].filter(j=>j!==i).sort((a,b)=>g.skills[a]-g.skills[b])[0]
function sharedSkills(g,k){
 const base=g.candidates[k][1]
 const trained=lv(g,PRODUCT.TUTOR)>=6?base.map((n,i)=>Math.max(n,...g.team.map(j=>g.candidates[j][1][i]))):base
 const boost=(lv(g,PRODUCT.MEDICINE)===maxLevel?5:0)+(linked(g,'human')?10:0)
 return boost?trained.map(n=>cap(n+boost)):trained
}
function odds(g,i){
 if(i===SKILL.ALIGNMENT)return 100
 const chance=Math.min(96,66+role(g,i)[2]+g.labs[i].pity+mod(g,'odds')+(lv(g,PRODUCT.SCIENCE)>=2?8:0)+(lv(g,PRODUCT.CHAT)>=5?8:0)+Math.max(0,Math.floor(g.labs[i].c/requirements(g,i).scale)-5)*2)
 // Both labs must fail for the project to fail.
 return lv(g,PRODUCT.SCIENCE)>=6?round(100-(100-chance)**2/100):chance
}
const duration=(g,i)=>i<labCount?i===SKILL.ALIGNMENT?8:15+Math.floor(requirements(g,i).skill/25):requirements(g,i).weeks
const outageRate=g=>lv(g,PRODUCT.SCIENCE)===maxLevel?1:lv(g,PRODUCT.ROBOTICS)>=6?.75:.5
// Research teams learn from products in use, without a separate inventory.
function fieldBonus(g,i){
 if(i===0&&lv(g,PRODUCT.CHAT)>=3)return round(5+10*reach(g,0))
 if(i===1&&lv(g,PRODUCT.SCIENCE)>=4)return round(5+10*reach(g,4))
 if(i===3)return Math.min(10,Math.floor(colonists(g)/100))
 if(i===SKILL.ALIGNMENT&&owns(g,MARKET.INFORMATION))return 20
 return 0
}
function speed(g,i){
 const t=project(g,i)
 const bonus=i<labCount?world.labRate(g,i)*(owns(g,MARKET.SCIENCE)?1.25:1)*(lv(g,PRODUCT.CODE)>=4?1.2:1)*(law(g,1)?1.3:1):(owns(g,MARKET.EDUCATION)?1.2:1)*(lv(g,PRODUCT.CODE)>=2?1.15:1)*(lv(g,PRODUCT.ROBOTICS)>=4?1.1:1)
 const l=requirements(g,i)
 const rate=(Math.max(l.h,t.h)*.19+Math.max(l.c,t.c)*.085)/l.scale*(1+role(g,i)[0])*bonus*(1+fieldBonus(g,i)/100)*(1+(mod(g,i<labCount?'lab':'dev')+(i<labCount?teaching(g,0):0))/100)
 // Extra staff, leadership, and automation only accelerate engineering.
 const pace=l.field?l.weeks/(l.field+(l.weeks-l.field)/rate):rate
 return pace*(g.blackout?outageRate(g):1)
}
// Work advances continuously at the assigned rate. Results still post on weekly turns.
const workWeeks=(g,i)=>Math.max(0,1-project(g,i).p)*duration(g,i)/speed(g,i)
const eta=(g,i)=>Math.ceil(workWeeks(g,i)-1e-9)
// Only the variable research fee stops at completion. Payroll and card rentals stay weekly.
const fullBill=(g,i)=>project(g,i).run?weekly(g,i)*Math.min(1,workWeeks(g,i)):0
function researchBill(g,i){
 const full=fullBill(g,i)
 return i<4&&cooperation.joint(g,i)>=0?round(full)-round(full/2):full
}
// Completion notices are independent of the blocking decision queue.
// Store the actual outcome before another project or an automatic restart changes it.
function bulletin(g,i,outcome){
 const items=g.bulletins??=[]
 items.unshift({week:g.week,i,...outcome})
}
function advance(g,i){
 const t=project(g,i)
 if(!t.run)return
 if(i<4&&t.lead>=0)t.reviewWeeks=(t.reviewWeeks||0)+1
 t.p+=speed(g,i)/duration(g,i)
 commitments.worked(g,i,t.lead,t.p>=1-1e-8)
 if(t.p<1-1e-8)return
 const chance=i<labCount?odds(g,i):0
 t.p=0;t.run=false
 if(t.base){
  t.h=t.base[0];t.c=t.base[1]
  delete t.base
 }
 if(i<labCount){
  const failed=rng(g)*100>=chance
  const rescued=failed&&initiative.rescue(g,i,t)
  if(failed)cooperation.result(g,i,0)
  delete t.reviewWeeks
  if(rescued){
   t.pity+=16;t.retry=true;t.run=true;t.p=.75
   bulletin(g,i,{failed:true,retry:true,rescued:g.candidates[t.lead][0]})
   return
  }
  if(failed){
   react(g,'fail',[t.lead])
   reputation.failure(g,i,t.lead)
   t.pity+=16
   if(lv(g,PRODUCT.SCIENCE)>=2&&!t.retry){t.retry=true;t.run=true;t.p=.5}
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
  g.skills[i]=cap(old+(i===SKILL.ALIGNMENT?(16+traitBonus(g,t.lead,'align')):12+mod(g,'gain')+(lv(g,PRODUCT.SCIENCE)===maxLevel?3:0)))
  if(i<4)cooperation.result(g,i,g.skills[i]-old)
  if(i<4&&lv(g,PRODUCT.SCIENCE)===maxLevel){
   const j=weakestOther(g,i),before=g.skills[j]
   g.skills[j]=cap(before+6)
   if(before<100)log(g,'突破','火星实验室 · '+skills[j]+' '+before+' → '+g.skills[j])
  }
  if(i===SKILL.ALIGNMENT)g.control+=8
  else g.skills[SKILL.ALIGNMENT]=cap(g.skills[SKILL.ALIGNMENT]-1)
  g.speech=['我试着从答案倒推了一遍，真的想通了。','今天，我终于能分清窗外的灯和星星了。','这次我自己完成了所有步骤。','我学会用更少的算力做同一件事了。','我记住了。做决定之前，先听你的意见。'][i]
  if(g.skills[i]>old)reputation.experiment(g,i,t,oldStage,oldRank)
  bulletin(g,i,{before:round(old),after:round(g.skills[i])})
  log(g,'突破',skills[i]+' '+round(old)+' → '+round(g.skills[i]))
  return
 }
 const id=productId(i),[name,,,,,route]=products[id]
 t.lv++
 if(t.lv===maxLevel)react(g,'finish',[t.lead])
 if(t.lv===1)debut(g,id,-1)
 if(t.lv===1)g.speech='有人开始用我们的'+name+'了！'
 launches.queue(g,id)
 reputation.release(g,id,t)
 bulletin(g,i,{level:t.lv})
 log(g,t.lv===1?'上线':'升级',name+' · '+route[t.lv-1][0])
 for(const [key,[combo,a,x,b,y]] of Object.entries(combos)){
  if(((id===a&&t.lv===x)||(id===b&&t.lv===y))&&linked(g,key))log(g,'组合',combo+' · '+products[a][0]+' × '+products[b][0])
 }
 if(id===PRODUCT.MEDICINE&&t.lv===maxLevel)g.reg+=5
 if(id===PRODUCT.CODE&&t.lv===6){
  g.people=0;g.unemployment+=2
  g.queue.push({kind:'robot'})
 }
 delete t.scaled
 if(t.lv<maxLevel&&!t.stop){t.wait=true;prepareRenewal(t,id)}
 else delete t.managed
 t.humans=null
 t.stop=false
}
const campaignWeeks=(g,id,k)=>k===3?13:8+traitBonus(g,g.lines[id].lead,'ad')+(lv(g,PRODUCT.COMPANION)>=4?3:0)
function campaign(g,id,k){
 const t=g.lines[id],a=ads[k]
 if(!t?.lv||t.ad||!Number.isInteger(k)||!a||g.cash<a[4]||g.end||g.queue.length)return false
 if(k===3){
  if(!world.canPilot(g,id))return false
  t.pilot='trial';t.ad={id:k,left:campaignWeeks(g,id,k)}
  log(g,'营销','政务助手启动一美元试点，13 周后恢复收费。')
  return true
 }
 books(g).lines[productJob(id)].marketing+=a[4]
 spend(g,a[4]);t.ad={id:k,left:campaignWeeks(g,id,k)}
 log(g,'营销',products[id][0]+' · '+a[0]);return true
}
const researchScore=g=>round(sum(g.skills.slice(0,4))/4)
function commercial(g,id){
 const t=g.lines[id]
 return cap(50+round((role(g,productJob(id))[1]-traitBonus(g,t.lead,'sales'))*100))
}
function economic(g){
 const score=researchScore(g)
 const {growth,outputs}=forecastMarkets(g)
 g.lines.forEach((t,id)=>{
  if(!t.lv)return
  const [,m,,,j]=products[id],o=outputs[m]
  o.sales=Math.max(o.sales,1+t.lv*.085)
  o.jobs+=j*((id===PRODUCT.CODE&&t.lv>=4||id===PRODUCT.ROBOTICS&&t.lv>=3)?1.6:1)
 })
 let unemployed=0,raw=0
 outputs.forEach((o,i)=>{
  const {use}=g.markets[i]
  const base=use*o.board[0].billable/10000
  const act=g.lines.filter((t,k)=>products[k][1]===i&&t.ad)
  const promo=act.reduce((n,t)=>n*[1,.7,1.65,1][t.ad.id],1)*(i===MARKET.GOVERNMENT?world.govSales(g):1)
  const premium=[lv(g,PRODUCT.COMPANION)>=2?1.25:1,1,lv(g,PRODUCT.MEDICINE)>=2?1.3:1,(lv(g,PRODUCT.ROBOTICS)>=2?1.25:1)*(lv(g,PRODUCT.CODE)===maxLevel?1.3:1),1,1][i]
  o.discount=pricing.erosion(o.power)
  o.sales=round(pricing.revenue(o.board[0],i,base,o.discount)*o.sales*premium*promo*(i===3&&law(g,0)?.75:1)*(1+mod(g,'pay')/100))
  // Larger deployments use longer contexts and more simultaneous sessions.
  o.inference=pricing.inference(base,score,g.skills[3])
  raw+=o.inference
  unemployed+=base*o.jobs*.17+use*.00016
 })
 const flows=cooperation.transfers(g,outputs)
 const royalties=round(sum(flows.map(x=>x.kind==='sell'?x.amount:0)))
 const licenses=round(sum(flows.map(x=>x.kind==='buy'?x.amount:0)))
 const income=round(sum(outputs.map(o=>o.sales))+royalties)
 const saving=Math.max(0,...g.team.map(k=>working(g,k)?traitBonus(g,k,'saving'):0))
 const power=round((g.cards*.135+raw)*(1-saving)*(g.powerDeal?.through>=g.week?1-g.powerDeal.discount/100:1))
 const wage=round(g.people*.46+sum(g.team.map(k=>g.partners[k][2])))
 const dev=allocation(g).cards<0?0:round(sum(all(g).map((_,i)=>researchBill(g,i))))
 const other=round(.35+(law(g,1)&&lv(g,PRODUCT.GOVERNMENT)<4?2:0)+(law(g,3)?1.5:0)+(g.company.tier>=2&&g.bill?.lobby?1:0))
 const expense=round(power+wage+dev+other+licenses)
 return {outputs,growth,income,expense,net:round(income-expense),wage,power,dev,other,unemployed,flows,royalties,licenses}
}
const cents=n=>Math.round(n*100)/100
function compete(g,f){
 pricing.settle(g,f.outputs,f.flows)
 cooperation.settle(g,f.flows)
 f.outputs.forEach((o,i)=>settleMarket(g,i,o))
 if(lv(g,PRODUCT.COMPANION)>=6)convert(g,f.outputs[MARKET.INFORMATION])
 rivalModels(g)
}
const humans=g=>g.control>=60&&g.skills[SKILL.ALIGNMENT]>=60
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
 [8,'新品发布','按预算选发布方式，保留现金。ASI 起可办全球发布会。','launch'],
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
 const refusal=changes.find(([i])=>g.rights[i]&&g.stage>=2&&g.skills[SKILL.ALIGNMENT]<60)
 if(refusal){permit(g,refusal[0]);return false}
 for(const [i] of changes)permit(g,i)
 Object.assign(g.plan,{cash,reserve,focus,status:''})
 return true
}
function importance(g,i,report){
 const goal=target(g),aim=intent(g)
 if(i===SKILL.ALIGNMENT)return g.skills[SKILL.ALIGNMENT]<70||g.control<70?500:g.skills[SKILL.ALIGNMENT]<80?65:0
 if(i<4){
  const needed=g.lines.filter((t,id)=>(t.wait||!t.lv&&discovered(g,id))&&productNeeds(g,id).some(([key,n])=>key===i&&g.skills[i]<n)).length
  const weak=Math.min(...g.skills.slice(0,4))===g.skills[i]
  return (goal===0?110:45)+(weak?22:0)+needed*24+((goal===1&&i===3)?40:0)+(preference(g)[0]===i?8:0)
 }
 const id=productId(i),m=products[id][1],market=g.markets[m]
 const fresh=!g.lines.some((t,j)=>(t.lv||t.run)&&products[j][1]===m)
 const fit=[
  [PRODUCT.SCIENCE, PRODUCT.CODE, PRODUCT.CHAT],
  [PRODUCT.MEDICINE, PRODUCT.TUTOR, PRODUCT.COMPANION],
  [PRODUCT.CODE, PRODUCT.ROBOTICS, PRODUCT.GOVERNMENT]
 ][aim].includes(id)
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
   if(i>=labCount)t.managed=true
   dispatchNote(g,'启动'+title(i)+' · '+n+' 岗 / '+cards+' 卡 · −'+cost(g,i)+' 万')
   return true
  }
 }
}
function staff(g,order){
 // Only rotate leads appointed by this scheduler, never displace a player's appointment.
 for(const t of g.labs)if(!t.manual&&t.autoLead&&!t.run&&!t.wait&&!commitments.active(g,t.lead)){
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
  const fit=speed+(i<labCount?success/100:sales*.8)+(i===SKILL.ALIGNMENT?traitBonus(g,k,'align')/10:0)
  return {i,k,score:fit-rank*.055}
 }))
 for(const {i,k} of pairs.sort((a,b)=>b.score-a.score)){
  const t=project(g,i)
  const promised=commitments.owner(g,i),expected=commitments.active(g,k)
  if((promised!=null&&promised!==k)||(expected&&expected.job!==i))continue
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
 const i=order.find(i=>i>=labCount&&!project(g,i).manual&&project(g,i).lv&&!project(g,i).ad)
 if(i==null)return
 const m=products[productId(i)][1]
 const saturated=g.markets[m].share>55&&report.f.outputs[m].board[0].choice*100>=g.markets[m].share
 const ad=intent(g)===1&&g.support<65?1:saturated||target(g)===1&&report.lines[i].income>2?2:0
 const price=ads[ad][4]
 if(affordable(g,price)&&campaign(g,productId(i),ad))dispatchNote(g,title(i)+' · '+ads[ad][0]+' · −'+price+' 万')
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
 const order=scores.map((_,i)=>i).filter(i=>i<labCount||discovered(g,productId(i))).sort((a,b)=>scores[b]-scores[a])
 const open=i=>{
  const t=project(g,i)
  if(t.run||t.wait||t.manual||gate(g,i))return false
  return i<labCount?allowed(g,4)&&(i!==4||g.skills[SKILL.ALIGNMENT]<80||g.control<70):allowed(g,6)&&!t.lv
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
// Player and automated hand-back share the same stage boundary.
function stopAfterStage(t){
 if(t.run||t.interrupted)t.stop=true
 else {t.wait=false;delete t.managed}
}
function toggleRenewal(g,i){
 const t=project(g,i)
 if(!t||i<labCount||!(t.run||t.wait||t.interrupted))return false
 if(t.stop&&(t.run||t.interrupted))t.stop=false
 else stopAfterStage(t)
 return true
}
function handBack(t){
 if(!t.managed)return
 stopAfterStage(t)
 delete t.managed
}
function manualProject(g,i){
 const t=project(g,i)
 if(!t||!g.stage||i>=labCount&&!discovered(g,productId(i)))return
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
  if(g.skills[SKILL.ALIGNMENT]<60&&g.stage>=2){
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
 const list=g.lines.flatMap((t,i)=>!t.manual&&!t.noLead&&commitments.owner(g,productJob(i))==null&&t.lead!==-2&&(t.lv||reserved(t))?[i]:[])
 const order=[
  [PRODUCT.SCIENCE, PRODUCT.CODE, PRODUCT.CHAT],
  [PRODUCT.MEDICINE, PRODUCT.TUTOR, PRODUCT.COMPANION],
  [PRODUCT.CODE, PRODUCT.ROBOTICS, PRODUCT.GOVERNMENT]
 ][intent(g)]
 const id=order.find(k=>list.includes(k))??list[0]
 if(id===undefined)return false
 const t=g.lines[id],prev=t.lead
 if(spare(g)<2+(t.run?traitBonus(g,prev,'card'):0))return false
 if(!assign(g,productJob(id),-2))return false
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
 const a=g.skills[SKILL.ALIGNMENT],key=preference(g).find(i=>g.skills[i]<100)
 if(!paused&&selfCards(g)&&allocation(g).cards>=0&&++g.rec>=cycle(g)){
  g.rec=0
  if(key!=null){
   const n=improvement(g)
   g.skills[key]=cap(g.skills[key]+n)
   g.skills[SKILL.ALIGNMENT]+=recursionEffect(g)
   world.improvement(g)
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
   if(!g.breachWarning)g.queue.push({kind:'breach'})
   g.breachWarning=true
  }
 }else if(a>=75)g.control+=.6
 if(a>=60||g.control>=60)delete g.breachWarning

}
function society(g,f){
 const ad=g.lines.filter(t=>t.ad?.id===1).length
 g.unemployment=cap(g.unemployment+f.unemployed*(1+mod(g,'jobs')/100)*(law(g,0)?.5:1)-(law(g,3)?.2:0)-(lv(g,PRODUCT.MEDICINE)===maxLevel?.1:0)-(lv(g,PRODUCT.TUTOR)>=5?.12:0)-(lv(g,PRODUCT.TUTOR)>=6?.2:0)+mod(g,'jobRate')-.025,2,35)
 g.support+=mod(g,'support')+ad+(owns(g,MARKET.HEALTH)?.6:0)+(lv(g,PRODUCT.TUTOR)>=3?.3:0)+(lv(g,PRODUCT.MEDICINE)>=4?.5:0)+(lv(g,PRODUCT.COMPANION)>=3?.4:0)+(.02*(65-g.support))-.12*Math.max(0,g.unemployment-5)*(1-graduates(g)*.5-teaching(g,1)/100)
 g.reg+=.015*(18-g.reg)+.08*Math.max(0,g.unemployment-5)+.08*dominates(g)+mod(g,'reg')-(owns(g,MARKET.GOVERNMENT)?.35:0)-(lv(g,PRODUCT.GOVERNMENT)>=3?.4:0)-(law(g,2)?.6:0)
 g.control+=mod(g,'control')
 g.skills[SKILL.ALIGNMENT]+=mod(g,'align')
 if(lv(g,PRODUCT.COMPANION)===maxLevel)g.skills[SKILL.ALIGNMENT]-=.3
 if(g.week>=g.nextBill&&!g.bill){
  const id=world.agenda(g)
  g.bill={id,repeal:law(g,id),left:12,lobby:0,shift:0,work:0}
  log(g,'议会','议会开始审议'+(g.bill.repeal?'废止':'')+'《'+bills[id][0]+'》')
 }
}
const lobbyPower=g=>(1.8+(lv(g,PRODUCT.GOVERNMENT)>=5?1:0))*(owns(g,MARKET.GOVERNMENT)?1.5:1)+influence(g)+round(graduates(g)*3)+mod(g,'lobby')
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
   reputation.marketLead(g,id,t.lead,i)
  })
 })
}
function update(g){
 for(const k of ['control','support','reg'])g[k]=round(cap(g[k]))
 if(lv(g,PRODUCT.MEDICINE)>=6)g.support=Math.max(60,g.support)
 g.skills[SKILL.ALIGNMENT]=round(cap(g.skills[SKILL.ALIGNMENT]))
 g.unemployment=cap(g.unemployment,2,35)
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
function settleWorld(g,f){
 boardWeek(g)
 politics(g)
 compete(g,f)
 launches.settle(g,f.outputs)
 initiative.introductions(g)
 society(g,f)
 for(const t of g.lines)if(t.ad&&!--t.ad.left){
  if(t.ad.id===3)log(g,'营销','政务助手试点结束，恢复收费。')
  t.ad=null
 }
 communities(g)
 if(lv(g,PRODUCT.ROBOTICS)===maxLevel){
  const t=g.lines[PRODUCT.ROBOTICS]
  t.weeks=(t.weeks||0)+1
  if(t.weeks%3===0)g.cards+=4
 }else if(lv(g,PRODUCT.ROBOTICS)>=5&&g.week%6===0)g.cards+=2
}
function closeQuarter(g){
 const q=reports.close(g,reputation.profitLeader)
 reviewBoard(g,q)
 initiative.relief(g,q)
 g.reports??=[]
 g.reports.unshift(q)
 if(g.reports.length>12)g.reports.pop()
 log(g,'季报','本季净收益 '+round(q.income-q.cost)+' 万 · 能力均值 '+q.score)
 g.rev=g.spent=0
}
// Pre-update saves may already have a pending request or decision.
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
   [()=>{g.support+=7;g.skills[SKILL.ALIGNMENT]+=3},()=>{g.skills[1]=cap(g.skills[1]+2);g.reg+=7;g.support-=5}],
   [()=>{},()=>{g.support+=4;g.blackout=3}],
   [()=>{g.skills[0]=cap(g.skills[0]+2);g.foes[1].power=Math.min(100,g.foes[1].power+5)},()=>g.skills[SKILL.ALIGNMENT]+=4],
   [()=>{g.unemployment-=1.5;g.support+=6},()=>{spend(g,-10);g.support-=8;g.reg+=5}],
   [()=>{g.skills[0]=cap(g.skills[0]+3);g.skills[SKILL.ALIGNMENT]-=3},()=>g.skills[SKILL.ALIGNMENT]+=5],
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
 }else if(q.kind==='promise'){
  if(!commitments.decide(g,i,k))return false
 }else if(q.kind==='talk'){
  const [,,,price,up,down]=conversations[q.topic]
  if(!k&&g.cash<price)return false
  if(!k){
   spend(g,price)
   if(q.topic==='public'){g.unemployment-=1;g.support+=4}
   if(q.topic==='safety')g.skills[SKILL.ALIGNMENT]+=4
  }
  react(g,k?'denied':'supported',[i],k?down:up)
  log(g,'团队',g.candidates[i][0]+' · '+conversations[q.topic][k?2:1])
 }else if(q.kind==='ask'){
  if(!k){
   const [,cards,n]=requests[i]
   if(cards>allocation(g).cards||n>g.cash)return false
   if(i<3&&!permit(g,i))return false
   spend(g,n)
   if(i===3){const key=preference(g)[0];g.skills[key]=cap(g.skills[key]+4);g.skills[SKILL.ALIGNMENT]-=2}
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
  }else if(g.skills[SKILL.ALIGNMENT]<60){
   g.control-=6;g.speech='我不认同你的决定。下次我会自己想办法。'
  }else{g.control+=2;g.speech='明白了。这次听你的。'}
  log(g,'申请',requests[i][0]+' · '+(k?'已拒绝':'已批准'))
 }else if(q.kind==='breach'&&!k){
  if(g.cash<12)return false
  spend(g,12);g.skills[SKILL.ALIGNMENT]+=8;g.control+=5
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
  spend(g,8);g.skills[SKILL.ALIGNMENT]=cap(g.skills[SKILL.ALIGNMENT]-5)
  if(graduates(g)){
   g.lines[PRODUCT.TUTOR].pupils*=.75
   log(g,'教育','改换教材，四分之一的学生不再认同原来的课程。')
  }
  if(faithful(g)){
   g.lines[PRODUCT.COMPANION].faithful=Math.floor(faithful(g)/2)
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
const prices=g=>[7,null,owns(g,MARKET.INDUSTRY)?6:10,0,10,15,18]
function auditQuote(g){
 const price=prices(g)[6]
 const reason=!g.stage?'需要 AGI':g.week<g.audit?'第 '+g.audit+' 周可用':price>g.cash?'资金不足':''
 return {price,reason,control:cap(g.control+12),alignment:cap(g.skills[SKILL.ALIGNMENT]+4),cooldown:10}
}
function purchase(g,i,count=1){
 if(i===1||!Number.isInteger(count)||count<1||count>(i<3?100:1))return false
 const n=prices(g)[i]*count
 if(n>g.cash)return false
 switch(i){
  case 0:if(robots(g))return false;g.people+=count;break
  case 2:g.cards+=4*count;break
  case 3:return false // Equity requires a selected offer.
  case 4:if(g.week<g.aid)return false;g.support+=6;g.unemployment-=1.2;g.aid=g.week+6;react(g,'aid');break
  case 5:if(!g.bill||lv(g,PRODUCT.GOVERNMENT)<6)return false;g.support-=5;closeBill(g,false);break
  case 6:{
   const audit=auditQuote(g)
   if(audit.reason)return false
   g.control=audit.control
   g.skills[SKILL.ALIGNMENT]=audit.alignment
   g.audit=g.week+audit.cooldown
   break
  }
  default:return false
 }
 spend(g,n);update(g);return true
}
const modelRank=g=>1+g.foes.filter(r=>!r.business.closed&&r.power>researchScore(g)).length
const investor=(g,k)=>g.capital.stakes.find(s=>s.k===k)
const founders=g=>g.team.filter(k=>!investor(g,k))

const {
  traits, moments, common, moraleBands, mood, reaction, quitChance, available,
  hireBlock, traitBonus, post, directors, working, oversight, hire, leave, react,
  reviewBoard, conversation, boardWeek, conversations, prospect, specialties,
  initTalent, refreshTalent
} = (typeof module !== 'undefined' ? require('./systems/partners.js') : Partners)({
  cap, sum, round, researchScore, all, allocation, founders, investor, log, spend,
  project, releaseStalled, rng, intent, motives, values, labCount, requirements, employers:()=>rivals, departure:(g,k)=>launches.departure(g,k)
})
const {
  funds, newCapital, migrateCapital, ownership, valuation, offers, raise, signOffer,
  repurchase, buyback, shareholderVote
} = (typeof module !== 'undefined' ? require('./systems/finance.js') : Finance)({
  economic, dominates, modelRank, investor, sum, cap, round, researchScore, quarter,
  rng, prospect, specialties, log, react, post, project, releaseStalled
})
const {
  recordMove, rivals, trainRival, initRivals, initPortfolios, rivalProducts, rivalModels, echoes
} = (typeof module !== 'undefined' ? require('./systems/rivals.js') : RivalCompanies)({
  PRODUCT, products, paths, increments, maxLevel, ready, debut, log, rng, sum, round,
  cap, halted, researchScore, mod, intent, motives, openBooks:(r,i)=>pricing.init(r,i)
})
const pricing=(typeof module!=='undefined'?require('./systems/pricing.js'):Pricing)({
 PRODUCT,products,markets,rivals,cap,round,sum,log,law,halted,recordMove,
 relations:(...args)=>cooperation.relations(...args)
})
const cooperation=(typeof module!=='undefined'?require('./systems/cooperation.js'):Cooperation)({
 products,skills,rivals,tree,pricing,round,sum,cap,log,recordMove,
 researchScore,economic,requirements,launchCheck,start,eta,odds,fullBill
})
const {firmName, acquisitionNames, weights, initShares, transfer, forecastMarkets, settleMarket} =
 (typeof module !== 'undefined' ? require('./systems/markets.js') : MarketCompetition)({
    PRODUCT, MARKET, rivals, markets, products, maxLevel, round, sum, cap, log,
    pricing, cooperation, commercial, acquisitionBonus, monopoly, garrisoned, lv, teaching, referrals,
    traitBonus, mod, echoes, law, leadWeeks, halted, faithful, promotion:(...args)=>launches.promotion(...args)
 })
const reports=(typeof module!=='undefined'?require('./quarterly.js'):Quarterly)({
 round,cents,cap,researchScore,modelRank,dominates,productJob
})
const reputation = (typeof module !== 'undefined' ? require('./systems/reputation.js') : Reputation)({
 cap, products, skills, stages, markets, maxLevel, stage, modelRank, productJob,
 onChange: reports.recordReputation
})
const initiative=(typeof module!=='undefined'?require('./systems/initiative.js'):PartnerInitiative)({
 founders,post,products,productId,labCount,title,log,react
})
const {
  books, operations, settleOperations
} = (typeof module !== 'undefined' ? require('./systems/ledger.js') : Ledger)({
  sum, cents, economic, allocation, all, labCount, products, productId, leadCards,
  researchBill, directors, selfCards, reports, spend, price:t=>pricing.tiers[pricing.tier(t)][1]
})
const commitments=(typeof module!=='undefined'?require('./systems/commitments.js'):Commitments)({project,title,react,log})
const careers=(typeof module!=='undefined'?require('./systems/careers.js'):Careers)({
 tree,founders,post,labCount,products,modelRank,react,log
})
const interviews = (typeof module !== 'undefined' ? require('./systems/interviews.js') : Interviews)({
 labCount, project, gate, hireBlock, hire, assign, log, commitments, careers, tree, available, portfolio:(g,k)=>launches.portfolio(g,k)
})
const launches = (typeof module !== 'undefined' ? require('./systems/launches.js') : ProductLaunches)({
 products, productJob, milestones, pricing, cap, round, economic, books, spend, log, reputation,
 dispatchNote, allowed, target
})
const enterprise=(typeof module!=='undefined'?require('./enterprise.js'):Enterprise)({
 rng,log,cap,spend,transfer,post,founders,react,leave,title,monopoly,world,products,rivals,recordMove
})
const restore = (typeof module !== 'undefined' ? require('./core/migrate.js') : SaveMigration)({
  log, openingDate, planDefaults, rights, initTalent, discover, initRivals,
  initPortfolios, maxLevel, initShares, migrateCapital, enterprise, all, title,
  prepareRenewal, releaseStalled, PRODUCT, productJob, products, skills, markets, rivals
})
const advanceWeek = (typeof module !== 'undefined' ? require('./core/week.js') : WeeklyCycle)({
 halted, releaseStalled, all, launch, advance, settleOperations, settleWorld, deadlines:commitments.deadlines,
 mind, discover, rivalProducts, checkMilestones, enterprise, closeQuarter,
 conversation, tree, log, refreshTalent, update, checkEnd
})
// Interactive clients select a launch before advancing. Headless callers
// that advance without a selection always take the no-spend option.
function tick(g){
 if(g.end||g.queue.length)return false
 while(g.premieres?.length && launches.present(g,g.premieres[0].id,0)){}
 if(!advanceWeek(g))return false
 launches.automate(g)
 if(!g.end)careers.weekly(g)
 return true
}
// Stable facade shared by the browser, saved scenarios and Node tests.
return {
  PRODUCT, MARKET, SKILL, productJob, productId, labCount, commitments, careers, interviews, launches, enterprise, tree, pricing, cooperation, modelRank,
  maxLevel, stageFor, combos, linked, endings, eligible, endingProgress, outageRate,
  referrals, pupils, teaching, colonists, arrivals, supplyWeeks, adopt, canDelegate,
  canHandover, handover, halted, echoes, selfCards, workWeeks, researchBill, cities,
  brigades, garrisoned, occupy, faithful, influence, patients, decreeWait, decree,
  weakestOther, sharedSkills, founding, funds, founders, investor, ownership,
  valuation, offers, raise, repurchase, buyback, shareholderVote, firmName,
  acquisitionNames, weights, commercial, discovered, catalog, discover, paths,
  productNeeds, leadWeeks, recentProduct, requirements, productBudget, weekly,
  world, campaignWeeks, recursionEffect, cycle, improvement, conversations, tasks, priorities, autonomous, buffer, setPlan,
  manualProject, toggleRenewal, forecast, traits, moments, common, moraleBands,
  mood, reaction, quitChance, restore, available, hireBlock, traitBonus, move, post,
  directors, working, oversight, hire, leave, fresh, tick, stages, skills, research,
  markets, products, rivals, motives, values, rights, ads, bills, stories, requests,
  charges, calendar, round, cap, sum, all, lv, project, stage, owns, dominates,
  intent, law, title, reserved, leadActive, leadCards, robots, aiCost, allocation,
  canBot, fieldBonus, gate, cost, launchCheck, block, start, role, assign, odds,
  duration, speed, eta, campaign, researchScore, operations, economic, humans,
  authority, permit, lobbyPower, vote, checkEnd, choose, prices, auditQuote, purchase
}
})()
if(typeof module!=='undefined')module.exports=IV
