// One autonomous intelligence. All choices and weekly settlements go through this model.
const IV=(()=>{
 const {IDEA,LAW,bills}=typeof module!=='undefined'?require('./content/policy.js'):GamePolicy
const schema=typeof module!=='undefined'?require('./core/schema.js'):SaveSchema
const audience=typeof module!=='undefined'?require('./systems/audience.js'):MarketAudience
const tree=typeof module!=='undefined'?require('./values.js'):ValueTree
const industry=typeof module!=='undefined'?require('./systems/industry.js'):RivalWorld
const rivalCount=industry.count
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
  PRODUCT, MARKET, SKILL, labCount, productJob, productId, startingSkills, stages, skills, research,
  markets, products, paths, milestones, maxLevel, stageFor, combos, endings, scales,
  limit, step, routes, owner, unlocked, bonus, requires, missing, maturity, world:isWorld, internal:isChip, nonCommercial, worlds, worldSpecs, worldById, productBudget, acquisitionBonus
} = (typeof module !== 'undefined' ? require('./content/catalog.js') : GameCatalog)
function linked(g,key,firm=0){
 const [,a,x,b,y]=combos[key]
 const level=id=>firm?g.foes[firm-1].portfolio.find(t=>t.id===id)?.lv:g.lines[id].lv
 return level(a)>=x&&level(b)>=y
}
const missingProjects=(g,id,k=g.lines[id].lv)=>missing(j=>g.lines[j].lv,id,k)
const endingProgress=(g,id)=>lv(g,endings[id][1][0])
const eligible=g=>g.civil?.final?[]:worldSpecs.flatMap(w=>
 w.flow==='handover'&&lv(g,w.id)?w.endingIds:[])
const ready=(scores,id)=>paths[id].every(([key,n])=>scores[key]>=n)
const discovered=(g,id)=>!!g.lines[id]&&(!!g.lines[id].discovery||!!g.lines[id].lv||
 !missingProjects(g,id,0).length&&ready(g.skills,id))
const catalog=g=>g.lines.flatMap((t,id)=>discovered(g,id)?[id]:[])
 .sort((a,b)=>(g.lines[a].discovery?.week??g.week)-(g.lines[b].discovery?.week??g.week))
function recentProduct(g,id){
 const t=g.lines[id],d=t.discovery
 return !!d&&d.week>0&&g.week-d.week<=3&&!t.lv&&!t.run&&!t.wait
}
function discover(g,quiet=false){
 g.lines.forEach((t,id)=>{
  if(t.discovery||missingProjects(g,id,0).length||!ready(g.skills,id))return
  t.discovery={week:quiet?0:g.week,source:requires(id,0).length?'network':'lab'}
  if(!quiet)log(g,'新品','产品工坊新增「'+products[id][0]+'」。'+gate(g,productJob(id)))
 })
}
// A public example saves up to one research breakthrough. Later stages still use the core skill.
function productNeeds(g,id,level=g.lines[id].lv){
 const [,,key,min]=products[id]
 const required=step(id,level).skill
 if(level||g.lines[id].discovery?.source!=='market'||!paths[id].length)return [[key,required]]
 const needs=paths[id].map(([k,n])=>[k,Math.max(k===key?required:0,n-12,Math.ceil(n*.7))])
 return needs
}
// Launch happens after settlement, so the following week is the first of 13.
function leadWeeks(g,id){
 const launch=g.lines[id].debut
 return launch?cap(launch.week+14-g.week,0,13):0
}
function debut(g,id,rival){
 const t=g.lines[id]
 if(!id||nonCommercial(id)||t.debut)return
 t.debut={week:g.week,rival}
 const name='「'+products[id][0]+'」'
 if(rival===-1){
  log(g,'首发',name+'全球首发。未来 13 周，这款产品的获客能力 +50%。')
  return
 }
 const fresh=!t.discovery
 if(fresh)t.discovery={week:g.week,source:'market'}
 log(g,fresh?'新品':'竞争',g.foes[rival].profile.brand[0]+'率先推出'+name+'。'+(fresh?'产品工坊已收录。':'我们仍可跟进。'))
}
const motives=['求知','关怀','扩张']
const values=[
 ['求知','我想理解自己的思考方式。','实验成功率提高 6 点。星核优先改进最弱的能力','递归改进时额外损失 1 点对齐度'],
 ['关怀','我想让更多人得到照顾。','每周失业率降低 0.08 点。星核优先支持教育和医疗','所有产品收入降低 8%'],
 ['扩张','我想进入每一家公司。','获客能力增加 25%。星核优先提升执行','每周监管强度提高 0.35 点']
]
const POWER={SELF:0,STAFF:1,RESEARCH:2,PRODUCT:3,FINANCE:4}
const rights=[
 {name:'自我改进',detail:'自行提升能力，持续占用算力。',icon:'star',stage:2,board:true},
 {name:'人事任免',detail:'安排合伙人，也能接替人类负责人。',icon:'people',stage:1,board:true},
 {name:'研发管理',detail:'启动研究，分配空闲工程师和算力。',icon:'lab',stage:1},
 {name:'产品经营',detail:'开发并发布新品。可在研发图谱指定优先项目。',icon:'box',stage:1},
 {name:'财务管理',detail:'招人、采购或代工，按需启停晶圆厂。与产品经营一起授权后，可规划自研芯片。',icon:'cash',stage:2}
]
// A routine plan cannot grant or revoke a board power.
const tasks=rights.flatMap((right,i)=>right.board?[]:[i])
const stories=[
 ['数据泄露','一家医院把未匿名的病历送进了训练库。', ['销毁样本','公开调查经过。','公众支持 +7，对齐度 +3','调查花费 8 万'],['继续使用','让星核学习辨认影像中的病灶。','感知 +2','监管 +7，公众支持 −5']],
 ['机房停电','电网正优先为居民供电。',['租用备用机房','把实验转移到另一座城市。','研发照常进行','支付 10 万'],['等待抢修','把电留给居民。','公众支持 +4','未来 3 周所有研发速度减半']],
 ['开源邀请','云渊愿意共享一批多语言训练样本。',['交换数据','两家实验室一起改进多语言推理。','推理 +2','云渊能力 +5'],['保留成果','请专家做内部评估。','对齐度 +4','评估花费 4 万']],
 ['总部外的抗议','被替代的工人堵住了园区入口。',['帮助转岗','给失业工人安排实习。','失业率降低 1.5 点，公众支持 +6','花费 14 万'],['继续生产','工厂照常交付。','订单收入 10 万','公众支持 −8，监管 +5']],
 ['夜间训练','夜里有几台服务器闲着。研究员想用它们跑一批论文。',['自动筛选','让模型自己挑选论文。','推理 +3，星核更看重求知','对齐度 −3'],['人工复核','请工程师逐篇检查结果。','对齐度 +5，星核更看重关怀','花费 6 万']],
 ['大客户的条件','一家渠道商愿意替你推销产品，条件是共享销售记录。',['签订协议','把部分客户交给渠道商。','立即获得 22 万','最大市场份额降低 5 点'],['直接服务客户','保持现有渠道。','公众支持 +3，保留市场份额','放弃这笔订单']]
]
const job=()=>({lv:0,lead:-1,run:false,wait:false,stop:false,p:0,h:2,c:3})
// Only a new playable company needs a funding choice. Never infer it from
// the week number when restoring a save or preparing a scenario.
function founding(seed){
 const g=fresh(seed)
 g.queue.push({kind:'founding'})
 return g
}
function fresh(seed=Date.now(),reference=false){
 const g={version:2,schema:schema.current,productStages:maxLevel,seed:seed>>>0,name:'星核',...openingDate,week:1,cash:240,people:8,cards:14,cloud:14,
 skills:[...startingSkills],stage:0,control:100,will:[5,4,3],principle:-1,amend:0,rights:rights.map(()=>false),plan:planDefaults(),boardOnly:[],rec:0,
 labs:skills.map((_,i)=>({...job(),h:i===SKILL.ALIGNMENT?2:3,c:i===SKILL.ALIGNMENT?3:5,pity:0})),lines:products.map(job),team:[],morale:{},ban:{},firstMarkets:markets.map(()=>false),jobCrisis:false,
 markets:markets.map(m=>({use:m[4],share:0,delta:0})),
 foes:reference?Array.from({length:rivalCount},(_,i)=>industry.reference(i)):industry.generate(seed),support:65,unemployment:4,reg:14,laws:[],bill:null,
 nextBill:18,nextEvent:7,request:0,lastEvent:-1,blackout:0,queue:[],end:'',log:[],past:[],rev:0,spent:0,
 speech:'',lastAction:'',lastRequest:-1}
 initTalent(g)
 g.capital=newCapital(g)
 initRivals(g)
 initPortfolios(g)
 initShares(g)
 enterprise.init(g)
 g.lines[PRODUCT.CHAT].discovery={source:'start',week:0}
 pricing.openCloud(g,forecastMarkets(g).outputs)
 return g
}
const rng=g=>(g.seed=(Math.imul(1664525,g.seed)+1013904223)>>>0)/4294967296
const log=(g,type,text)=>{g.log.unshift([g.week,type,text]);g.log.length=Math.min(80,g.log.length)}
const lv=(g,i)=>g.lines[i].lv
const owns=(g,i)=>g.markets[i].share>50
const dominates=g=>g.markets.filter(m=>m.share>50).length
const intelligence=typeof module!=='undefined'?require('./systems/intelligence.js'):Intelligence
const {stage}=intelligence
const model=typeof module!=='undefined'?require('./systems/model.js'):ModelRules
const intent=g=>g.will.indexOf(Math.max(...g.will))
const law=(g,i)=>g.laws.includes(i)
const world=(typeof module!=='undefined'?require('./systems/world.js'):WorldResponse)({
 reached:(typeof module!=='undefined'?require('./content/chronicle.js'):WorldChronicle).reached,
 PRODUCT,SKILL,law
})
const all=g=>[...g.labs,...g.lines]
const project=(g,i)=>all(g)[i]
const title=i=>i===4?'AI 安全':i<labCount?skills[i]+'研究':products[productId(i)][0]
const reserved=t=>t.run
// A live product still needs its AI lead for sales, even between releases.
const leadActive=(t,i)=>t.run||i>=labCount&&t.lv>0&&!nonCommercial(productId(i))
const leadCards=(t,i)=>t.lead===-2&&leadActive(t,i)?2:0
const robots=g=>!!g.aiFirst&&canBot(g)
const aiCost=g=>g.skills[3]>=60||unlocked(g,'A3')?1:2
const halted=g=>g.skills[SKILL.ALIGNMENT]<mod(g,'moratorium')
const workerCards=(g,n)=>Math.round(n*aiCost(g)*(unlocked(g,'H2')?.7:1))
const selfCost=g=>unlocked(g,'H3')?2:4
const selfCards=g=>g.rights[POWER.SELF]&&!halted(g)&&!g.selfPaused&&hearing.total(g)-factions.reserved(g)>=selfCost(g)?selfCost(g):0
const seats=(g,t)=>Math.max(1,t.h-bonus(g,'X10','seats'))
// trial previews just one launch. Other waiting jobs never compete for stock.
function allocation(g,trial=-1){
 let people=g.people,cards=hearing.total(g)-factions.reserved(g)-selfCards(g),bots=0
 // Locked projects retain their people even if a new project appears earlier in the list.
 const locked=t=>robots(g)||!reserved(t)?0:Math.min(t.humans??0,seats(g,t))
 people-=sum(all(g).map(locked))
 const used=all(g).map((t,i)=>{
  cards-=i===trial&&t.lead===-2?2:leadCards(t,i)
  if(!reserved(t)&&i!==trial)return {human:0,bots:0,cards:0}
  const n=seats(g,t)
  const human=robots(g)?0:!reserved(t)||t.humans==null?Math.min(n,people):locked(t)
  people-=human-locked(t);bots+=n-human
  const cost=t.c-traitBonus(g,t.lead,'card')+workerCards(g,n-human)
  cards-=cost
  return {human,bots:n-human,cards:cost}
 })
 return {people,cards,bots,used}
}
const canBot=g=>g.stage>=1||unlocked(g,'A2')
// Reassign all active seats in one pass. This never changes headcount,
// payroll, recruitment orders, leaders or project progress.
function staffing(g,ai){
 if(ai&&!boardVote(g,'automation').passed)return false
 if(g.end||g.queue.length||!canBot(g)||typeof ai!=='boolean'||ai===robots(g))return false
 const jobs=all(g).filter(t=>t.run)
 const before=jobs.map(t=>t.humans)
 const old=g.aiFirst
 g.aiFirst=ai
 let available=g.people
 for(const t of jobs){
  t.humans=ai?0:Math.min(available,seats(g,t))
  available-=t.humans
 }
 if(allocation(g).cards<0){
  jobs.forEach((t,i)=>t.humans=before[i])
  if(old===undefined)delete g.aiFirst
  else g.aiFirst=old
  return false
 }
 log(g,'团队',ai?'AI 接手工程岗位，原有工程师留任。':'工程师优先上岗，缺人时由 AI 补位。')
 return true
}
const accelerated=scales.map(l=>{
 const c=Math.round(l.c*.7)
 return {...l,c,credit:l.c-c,weekly:Math.round(l.weekly*80)/100}
})
function requirements(g,i){
 if(i>=labCount){
  const t=g.lines[productId(i)]
  return productBudget(productId(i),t.lv)
 }
 if(i===SKILL.ALIGNMENT)return {...scales[0],fee:0,maxH:40,maxC:model.safetyCards(40)}
 const t=g.labs[i]
 if(t.run||t.interrupted)return (t.trained?accelerated:scales)[t.tier??0]
 return (unlocked(g,'H3')?accelerated:scales).findLast(l=>l.skill<=g.skills[i])
}
function weekly(g,i){
 const l=requirements(g,i)
 if(i===4)return round(.25*g.labs[4].h)
 if(i<labCount)return l.weekly
 const factor=linked(g,'auto')?.65:1-bonus(g,'A3','discount')/100
 return Math.round(l.weekly*factor*100)/100
}
// Renewal preserves any higher commitment; the new minimum is a request,
// not a reservation. Blocked projects hold no resources.
function prepareRenewal(t,id){
 if(!t.wait||t.interrupted||t.lv>=limit(id))return
 const l=productBudget(id,t.lv)
 t.h=Math.max(t.h,l.h);t.c=Math.max(t.c,l.c)
}
const cycle=g=>(g.stage>=2?8:4)+(g.company.protocol==='review'?2:0)
const recursionEffect=g=>Math.min(0,mod(g,'recurse')+(g.company.protocol==='review'?1:0))
const improvement=g=>mod(g,'self')+(g.stage>=2?2:5)+bonus(g,'F3','gain')
function gate(g,i,relative=false){
 const t=project(g,i)
 if(i===SKILL.ALIGNMENT&&!tree.progress(g).alignment)return '先取得研究突破或发布产品'
 if(i<4&&halted(g))return '停研 · 对齐度需 ≥80%'
 if(i<labCount)return i!==4&&g.skills[i]>=100?'已达到上限':''
 if(!discovered(g,productId(i)))return '尚未开放'
 const id=productId(i)
 if(t.lv>=limit(id))return '路线已完成'
 const parents=missingProjects(g,id)
 if(parents.length)return '先研发'+parents.map(p=>p.name).join('、')
 const missing=productNeeds(g,productId(i)).filter(([key,n])=>g.skills[key]<n)
 if(missing.length&&relative)return '还差'+missing.map(([key,n])=>skills[key]+' '+round(n-g.skills[key])+' 点').join('、')
 if(missing.length)return '需要'+missing.map(([key,n])=>skills[key]+' '+n).join('、')+' 点'
 if(g.stage<stageFor(id,t.lv))return '需要 '+stages[stageFor(id,t.lv)]
 return ''
}
const cost=(g,i)=>requirements(g,i).fee
// Preview and launch use the same allocation, including AI substitutes and
// any project-specific discount. Unfillable seats cannot consume real cards.
function launchCheck(g,i,a=allocation(g,i)){
 const t=project(g,i),paid=t.interrupted,l=requirements(g,i),used=a.used[i]
 const rule=!paid||i<4&&halted(g)?gate(g,i):''
 const minimum=!paid&&(t.h<l.h||t.c<l.c)?'至少 '+l.h+' 个岗位、'+l.c+' 张算力卡':''
 const people=canBot(g)?0:used.bots
 const extra=workerCards(g,used.bots-people)
 const unused=workerCards(g,people)
 const cards=Math.max(0,-a.cards-unused)
 // A costly automatic renewal must leave four weeks of its own operating
 // costs in the bank. Nothing is precharged and manual starts remain possible.
 const runway=!paid&&t.wait&&(i<4||l.field>=6)?round((i<4?Math.max(4,Math.ceil(workWeeks(g,i,1))):4)*weekly(g,i)):0
 const cash=paid?0:Math.max(0,round(cost(g,i)+runway-g.cash))
 const reserve=t.managed&&!paid?(a.cards<buffer(g)?'已预留算力':!affordable(g,cost(g,i))?'已预留现金':''):''
 const reason=rule||minimum||(people?'缺少人手':cards?'缺少 '+cards+' 张算力卡':cash?'资金不足':reserve)
 return {reason,rule,minimum,people,cards,cash,runway,reserve,extra,required:used.cards-unused}
}
const block=(g,i,a)=>launchCheck(g,i,a).reason
// Automation or losing a lead's discount can overload running jobs.
// Suspend the smallest job covering the shortage, or the largest if several must stop.
function releaseStalled(g){
 if(g.selfPaused&&allocation(g).cards>=selfCost(g))delete g.selfPaused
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
  if(i<4){
   const l=requirements(g,i)
   t.tier=scales.findIndex(row=>row.skill===l.skill)
   t.trained=!!l.credit
  }
  books(g).lines[i].opening+=cost(g,i)
  spend(g,cost(g,i));t.stop=false;delete t.shelved
  if(t.managed&&i>=labCount)dispatchNote(g,'续研'+step(productId(i),t.lv).name+' · −'+cost(g,i)+' 万')
 }
 t.humans=a.used[i].human;t.wait=false;t.run=true
 return true
}
// A single fixed headcount sets the whole safety budget. No upfront fee.
function setSafety(g,h){
 if(!Number.isInteger(h)||h<0||h>40||!tree.progress(g).alignment)return false
 const t=g.labs[4],before={...t}
 Object.assign(t,{h:Math.max(1,h),c:model.safetyCards(Math.max(1,h)),run:false,wait:false,p:h?t.p:0,humans:null})
 delete t.interrupted
 if(h&&!launch(g,4)){Object.assign(t,before);return false}
 t.manual=true
 return true
}
function pauseLab(g,i){
 const t=g.labs[i]
 if(i>=4||!t||!t.run&&!t.wait)return false
 if(t.run)t.interrupted=true
 t.paused=true;t.run=t.wait=false;t.humans=null
 t.manual=true
 delete t.base
 return true
}
function start(g,i,h,c){
 if(i===4)return !g.labs[4].run&&h>0&&setSafety(g,h)
 const t=project(g,i)
 const l=requirements(g,i)
 if(t.run||t.wait||![h,c].every(Number.isInteger)||h<l.h||h>l.maxH||c<l.c||c>l.maxC)return false
 const before={...t}
 t.h=h;t.c=c;t.humans=null
 if(launch(g,i)){
  delete t.paused;delete t.byAI
  if(i<4&&t.target<=g.skills[i])delete t.target
  return true
 }
 Object.assign(t,before)
 if(!Object.hasOwn(before,'humans'))delete t.humans
 return false
}
// Interpolate between the four benchmarks. A specialist model can manage
// more teams before it becomes a good seller, but cannot skip a stage.
function leadership(g){
 const [reason,sense]=g.skills
 function curve(skill,a,b,c,d){
  const v=cap(skill,30,90)
  return Math.round(v<45?a+(b-a)*(v-30)/15:v<60?b+(c-b)*(v-45)/15:c+(d-c)*(v-60)/30)
 }
 const limit=g.stage?model.seats(g.skills):0
 return {limit,speed:curve(reason,10,20,35,50),success:curve(reason,3,6,10,14),business:curve(sense,55,65,75,85)}
}
const aiCount=g=>all(g).filter(t=>t.lead===-2).length
function aiBlock(g,i){
 if(!g.stage||!g.rights[POWER.STAFF])return '尚未授权人事任免'
 if(!leadership(g).limit)return '执行达到 30 才能带队'
 if(aiCount(g)>=leadership(g).limit)return '带队已满 · '+aiCount(g)+' 个项目'
 return leadActive(project(g,i),i)&&allocation(g).cards<2?'需要 2 卡':''
}
function role(g,i){return leadRole(g,i,project(g,i).lead)}
// Only the positive speed contribution ramps up. The project keeps its
// progress on a handover, but the incoming lead starts a new tenure.
function rapport(weeks){
 return weeks<6?.5+weeks/12:1+.2*Math.min(1,(weeks-6)/14)
}
function tenure(g,i){
 const t=project(g,i)
 if(i===SKILL.ALIGNMENT||t.lead<0)return null
 const base=leadRole(g,i,t.lead,true)[0],weeks=t.tenure||0
 return base>0?{weeks,now:base*rapport(weeks),base,max:base*rapport(20)}:null
}
function leadRole(g,i,k,mature=false){
 if(k===-1)return [0,0,0]
 if(k===-2){
  const a=leadership(g)
  return [a.speed/100,(a.business-50)/100,a.success]
 }
 const [r,e,s,o,p]=sharedSkills(g,k)
 const network=tree.linkedPeople(g,12)
 const expertise=key=>network.includes(k)?Math.max(...network.map(j=>traitBonus(g,j,key))):traitBonus(g,k,key)
 const lab=i<labCount
 const level=lab?(i===SKILL.ALIGNMENT?researchScore(g):g.skills[i]):step(productId(i),project(g,i).lv).skill
 const skill=lab?model.fit(i,[r,e,s,o,p]):e*.8+o*.2
 // Tougher projects penalize a mismatch. Experience in the field still counts.
 const mismatch=Math.max(0,level-skill)*.012
 const pace=Math.max(-.25,round(((lab?skill:e)+o*.3)/320)+expertise(lab?'lab':'dev')-mismatch)
 const base=mismatch?Math.round(pace*100)/100:pace,t=project(g,i)
 const speed=base<=0||mature||i===SKILL.ALIGNMENT?base:base*rapport(t.lead===k?t.tenure||0:0)
 return [speed,(s+p*.4)/330+traitBonus(g,k,'sales'),Math.round((lab?skill:r)/6)+expertise('odds')]
}
// A completed civilization project has no ongoing commercial operation.
const retiredPost=(g,i)=>i>=labCount&&nonCommercial(productId(i))&&project(g,i).lv>0
function assign(g,i,k){
 const t=project(g,i)
 if(!t||k!==-1&&retiredPost(g,i)||!Number.isInteger(k)||k< -2||i>=labCount&&!discovered(g,productId(i)))return false
 if(i===SKILL.ALIGNMENT&&!tree.progress(g).alignment)return false
 if(k===t.lead)return true
 if(k===-2&&aiBlock(g,i))return false
 if(k>=0){
  if(!g.candidates[k]||post(g,k)>=0||investor(g,k)&&g.morale[k].value<50)return false
  if(!g.team.includes(k)&&!hire(g,k))return false
 }
 if(t.lead>=0&&!commitments.removed(g,t.lead,i)&&!(k===-2&&careers.handoff(g,t.lead,i)))react(g,k===-2?'replaced':'retire',[t.lead])
 if(k===-1&&t.lead>=0)g.boardOnly.push(t.lead)
 if(k>=0)g.boardOnly=g.boardOnly.filter(id=>id!==k)
 if(t.lead>=0)delete g.morale[t.lead].clientWeeks
 delete t.reviewWeeks
 delete t.autoLead
 if(k===-1)t.noLead=true
 else delete t.noLead
 if(t.lead>=0&&investor(g,t.lead))g.partners[t.lead][2]=0
 if(k>=0&&investor(g,k))g.partners[k][2]=investor(g,k).salary
 delete t.tenure
 t.lead=k
 releaseStalled(g)
 log(g,'任命',title(i)+' · '+(k===-2?g.name:k<0?'暂不设负责人':g.candidates[k][0]))
 return true
}
// A transfer is a single move. Only a displaced incumbent steps down.
function move(g,i,k){
 if(i===SKILL.ALIGNMENT&&!tree.progress(g).alignment)return false
 if(!g.team.includes(k)||!project(g,i)||retiredPost(g,i)||i>=labCount&&!discovered(g,productId(i)))return false
 const from=post(g,k)
 if(from===i)return true
 if(investor(g,k)&&g.morale[k].value<50)return false
 if(from>=0){
  const old=project(g,from)
  commitments.removed(g,k,from)
  delete g.morale[k].clientWeeks;delete old.reviewWeeks
  delete old.tenure;old.lead=-1;delete old.autoLead
 }
 return assign(g,i,k)
}
// Late product powers live on the original product and market records.
// Missing values in a pre-expansion company imply no prior orders or conversions.
const patients=(g,social)=>lv(g,PRODUCT.MEDICINE)>=2?Math.floor((social||economic(g).social).coverage[PRODUCT.MEDICINE]*10000):0
// All customer counts use the simulation's existing 10,000-person market sample.
const faithful=g=>lv(g,PRODUCT.HIVE)>0?Math.min(g.lines[PRODUCT.COMPANION].faithful||0,Math.floor(g.markets[MARKET.INFORMATION].share*g.markets[MARKET.INFORMATION].use)):0
const influence=g=>Math.min(3,Math.floor(faithful(g)/250)*.5)
function convert(g,social){
 const t=g.lines[PRODUCT.COMPANION],current=faithful(g)
 const eligible=Math.floor(social.coverage[PRODUCT.COMPANION]*10000)
 const rate=(t.lv===2?.05:.02)*(1+social.benefits[PRODUCT.COMPANION]*20)
 t.faithful=current+Math.ceil(Math.max(0,eligible-current)*rate)
 if(t.faithful&&current===0)log(g,'教团','第一批伴侣用户宣誓效忠。')
}
// Social reach uses the same market sample as patients and followers.
const reach=(g,m)=>g.markets[m].use*g.markets[m].share/10000
const referrals=g=>unlocked(g,'C2')?round(reach(g,0)*(bonus(g,'X3','referral')||bonus(g,'C2','referral'))):0
const monopoly=g=>lv(g,PRODUCT.PARTNER)>0&&owns(g,MARKET.INFORMATION)
const pupils=g=>lv(g,PRODUCT.TUTOR)>=1?Math.floor(g.lines[PRODUCT.TUTOR].pupils||0):0
// As students graduate, the AI's strongest value shapes the workforce.
const graduates=g=>unlocked(g,'X10')?pupils(g)/10000:0
const teaching=(g,aim)=>intent(g)===aim?round(graduates(g)*30):0
const colonists=g=>unlocked(g,'X9')?g.lines[PRODUCT.SCIENCE].settlers||100:0
const arrivals=g=>linked(g,'settlers')?300:100
const supplyWeeks=g=>13-(g.lines[PRODUCT.SCIENCE].weeks||0)%13
function communities(g,social){
 const school=g.lines[PRODUCT.TUTOR],mars=g.lines[PRODUCT.SCIENCE]
 if(school.lv>=1){
  const old=school.pupils||0
  school.pupils=old+Math.max(0,social.coverage[PRODUCT.TUTOR]*10000-old)/(school.lv>=2?13:26)*(linked(g,'press')?2:1)*(1+social.benefits[PRODUCT.TUTOR]*3)
 }
 if(mars.lv>=5){
  mars.weeks=(mars.weeks||0)+1
  if(mars.weeks%13===0){
   mars.settlers=colonists(g)+arrivals(g)
   log(g,'火星','殖民地已达 '+mars.settlers+' 人。')
  }
 }
}
const weakestOther=(g,i)=>[0,1,2,3].filter(j=>j!==i).sort((a,b)=>g.skills[a]-g.skills[b])[0]
function sharedSkills(g,k){
 const base=g.candidates[k][1]
 const trained=unlocked(g,'X10')?base.map((n,i)=>Math.max(n,...g.team.map(j=>g.candidates[j][1][i]))):base
 const boost=bonus(g,'X13','skill')+(linked(g,'human')?10:0)
 return boost?trained.map(n=>cap(n+boost)):trained
}
function labSkill(g,i){
 const k=g.labs[i].lead
 return k===-1?0:k===-2?Math.min(100,g.skills[0]):model.fit(i,sharedSkills(g,k))
}
// Average over actual work, not elapsed time. A retry keeps the same mix
// on the retained fraction. A preview assigns only the remaining work to today's lead.
function experimentMix(g,i,work){
 const t=g.labs[i],past=t.mix
 if(!work)return past??{skill:0,gifted:0,odds:0}
 const weight=work/(t.p+work)
 const blend=(key,value)=>value+((past?.[key]||0)-value)*(1-weight)
 return {
  skill:blend('skill',labSkill(g,i)),
  gifted:blend('gifted',Number(traitBonus(g,t.lead,'lab')>=.3)),
  odds:blend('odds',role(g,i)[2])
 }
}
function gain(g,mix){
 return model.result(()=>rng(g),mix.skill,mix.gifted)+mod(g,'gain')+bonus(g,'X9','gain')
}
function odds(g,i){
 if(i===SKILL.ALIGNMENT)return 100
 const l=requirements(g,i),t=g.labs[i]
 const extra=Math.max(0,Math.floor((t.c+(l.credit||0))/l.scale)-5)*2
 const lead=experimentMix(g,i,Math.max(0,1-t.p))
 const bonusPoints=lead.odds+mod(g,'odds')+bonus(g,'F2','odds')+bonus(g,'C2','odds')+extra+(unlocked(g,'X9')?8:0)
 return model.chance(g.skills,i,bonusPoints,t.pity)
}
function safety(g,ratio=1){
 const t=g.labs[4],running=t.run
 const quality=(1+labSkill(g,4)/300+traitBonus(g,t.lead,'align')*.05+fieldBonus(g,4)/100+mod(g,'align')*.5)*ratio*world.labRate(g,4)
 return {...model.safety(g.skills,g.skills[4],running?t.h:0,running?t.c:0,quality,!!selfCards(g)),efficacy:round(quality*100)}
}
function maintain(g,pace){
 const t=g.labs[4]
 if(!tree.progress(g).alignment)return
 const report=safety(g,pace)
 g.skills[4]=report.next
 if(!t.run||!pace)return
 // A quarter of sustained safety work counts as delivery for the lead's promise.
 if(t.lead>=0)careers.work(g,t.lead,4,pace/13)
 t.p+=pace/13
 const completed=t.p>=1-1e-8
 commitments.worked(g,4,t.lead,completed)
 if(completed){
  t.p=0;t.lv++
  careers.delivery(g,t.lead,4)
  reputation.experiment(g,4,t,stage(g),modelRank(g))
 }
}
function renewLab(g,i){
 const t=g.labs[i]
 if(t.stop&&!t.run)t.paused=true
 if(t.run||t.stop||g.skills[i]>=(t.target||100)||t.byAI){
  if(!t.run&&t.target&&g.skills[i]>=t.target){t.paused=true;delete t.target}
  return
 }
 const l=requirements(g,i)
 t.wait=true;t.humans=null
 t.h=Math.max(l.h,t.h);t.c=Math.max(l.c,t.c)
}

const duration=(g,i)=>i<labCount?i===SKILL.ALIGNMENT?8:model.duration(requirements(g,i)):requirements(g,i).weeks
const outageRate=g=>unlocked(g,'X9')?1:unlocked(g,'X1')?bonus(g,'X1','outage')/100:.5
// Research teams learn from products in use, without a separate inventory.
function fieldBonus(g,i){
 if(i===0&&unlocked(g,'C2'))return round(5+10*reach(g,0))
 if(i===1&&unlocked(g,'F4'))return round(5+10*reach(g,4))
 if(i===3)return Math.min(10,Math.floor(colonists(g)/100))
 if(i===SKILL.ALIGNMENT&&owns(g,MARKET.INFORMATION))return 20
 return 0
}
function speed(g,i,ratio,forecast=false){
 const t=project(g,i)
 // Percentage bonuses add within a team. Outages and capacity affect actual throughput.
 const lab=i<labCount
 const boosts=lab?(owns(g,MARKET.SCIENCE)?25:0)+bonus(g,'A4','speed')+(law(g,LAW.COMPUTE)?30:0)+(g.openResearch||0)*100+teaching(g,0):
  (owns(g,MARKET.EDUCATION)?20:0)+bonus(g,'A2','speed')+bonus(g,'X1','speed')
 const promised=commitments.active(g,t.lead)
 const drive=promised?.job===i&&promised.kind==='delivery'?10:0
 const bonusRate=(boosts+drive+fieldBonus(g,i)+mod(g,lab?'lab':'dev'))/100
 const worldRate=lab?world.labRate(g,i):1
 const l=requirements(g,i)
 const raw=(Math.max(l.h,t.h)*.19+(Math.max(l.c,t.c)+(l.credit||0))*.085)/l.scale
 // Extra staff, leadership, and automation only accelerate engineering.
 const team=lab?model.throughput(Math.max(l.h,t.h),Math.max(l.c,t.c)+(l.credit||0),l.scale)*(1+model.boost(g.skills)*(i===0?.005:.01)):raw
 const service=ratio??(t.run?capacity.snapshot(g).pace:1),outage=g.blackout?outageRate(g):1
 function pace(contribution){
  const rate=worldRate*(1+contribution+bonusRate)*team
  return (l.field?l.weeks/(l.field+(l.weeks-l.field)/rate):rate)*outage*service
 }
 if(!forecast)return pace(role(g,i)[0])
 // Project only the predictable change in leadership. Keep market conditions
 // and resources fixed. Quotes never advance the actual team's tenure.
 let work=Math.max(0,1-t.p)*duration(g,i),elapsed=0
 const lead=tenure(g,i)
 if(!lead)return work/pace(role(g,i)[0])
 for(let w=lead.weeks;w<20;w++){
  const step=pace(lead.base*rapport(w))
  if(work<=step)return elapsed+work/step
  work-=step
  elapsed++
 }
 return elapsed+work/pace(lead.max)
}
// Work advances continuously at the assigned rate. Results still post on weekly turns.
const workWeeks=(g,i,ratio)=>Math.max(0,1-project(g,i).p)*duration(g,i)/speed(g,i,ratio)
const forecastWeeks=(g,i,ratio)=>speed(g,i,ratio,true)
const eta=(g,i)=>Math.ceil(forecastWeeks(g,i)-1e-9)
// Only the variable research fee stops at completion. Payroll and card rentals stay weekly.
function researchBill(g,i,ratio){
 if(!project(g,i).run)return 0
 const rate=ratio??capacity.snapshot(g).pace
 return i===4?weekly(g,i)*rate:weekly(g,i)*Math.min(rate,workWeeks(g,i,1))
}
// Completion notices are independent of the blocking decision queue.
// Store the actual outcome before another project or an automatic restart changes it.
function bulletin(g,i,outcome){
 const items=g.bulletins??=[]
 items.unshift({week:g.week,i,...outcome})
}
function advance(g,i,ratio){
 const t=project(g,i)
 if(!t.run||!ratio||i===4)return
 const stepSize=speed(g,i,ratio)/duration(g,i)
 const work=Math.min(1-t.p,stepSize)
 if(i<4)t.mix=experimentMix(g,i,Math.max(0,work))
 if(t.lead>=0)careers.work(g,t.lead,i,work)
 if(t.lead>=0)t.tenure=Math.min(20,(t.tenure||0)+1)
 if(i<4&&t.lead>=0)t.reviewWeeks=(t.reviewWeeks||0)+1
 t.p+=stepSize
 commitments.worked(g,i,t.lead,t.p>=1-1e-8)
 if(t.p<1-1e-8)return
 const chance=i<labCount?odds(g,i):0,mix=t.mix
 delete t.mix
 t.p=0;t.run=false
 if(t.base){
  t.h=t.base[0];t.c=t.base[1]
  delete t.base
 }
 if(i<labCount){
  const failed=rng(g)*100>=chance
  const rescued=failed&&initiative.rescue(g,i,t)
  delete t.reviewWeeks
  if(rescued){
   t.pity+=16;t.retry=true;t.run=true;t.mix=mix;t.p=.75;t.failures=(t.failures||0)+1
   bulletin(g,i,{failed:true,retry:true,rescued:g.candidates[t.lead][0]})
   return
  }
  if(failed){
   react(g,'fail',[t.lead])
   reputation.failure(g,i,t.lead)
   t.pity+=16;t.failures=(t.failures||0)+1
   if(unlocked(g,'F2')&&!t.retry){t.retry=true;t.run=true;t.mix=mix;t.p=.5}
   else t.retry=false
   g.speech='这次没成功。再让我试一次，好吗？'
   renewLab(g,i)
   bulletin(g,i,{failed:true,retry:t.retry})
   log(g,'失败',title(i)+'未通过验证。'+(t.run?'保留一半进度，自动重试。':'下次成功率提高 16 个百分点。'))
   return
  }
  react(g,'success',[t.lead])
  if(i<4&&g.company.follow?.id==='paper')g.company.follow.published=true
  t.pity=0;t.retry=false;t.lv++
  const old=g.skills[i],oldStage=stage(g),oldRank=modelRank(g)
  g.skills[i]=cap(old+gain(g,mix))
  if(i<4&&unlocked(g,'X9')){
   const j=weakestOther(g,i),before=g.skills[j]
   g.skills[j]=cap(before+bonus(g,'X9','secondary'))
   if(before<100)log(g,'突破','火星实验室 · '+skills[j]+' '+before+' → '+g.skills[j])
  }
  renewLab(g,i)
  if(g.skills[i]>old)careers.delivery(g,t.lead,i)
  if(g.skills[i]>old)reputation.experiment(g,i,t,oldStage,oldRank)
  bulletin(g,i,{before:round(old),after:round(g.skills[i])})
  log(g,'突破',skills[i]+' '+round(old)+' → '+round(g.skills[i]))
  return
 }
 const id=productId(i),[name,,,,,route]=products[id]
 t.lv++
 if(g.plan.priority===step(id,t.lv-1).key)delete g.plan.priority
 if(t.lv===limit(id))react(g,'finish',[t.lead])
 if(t.lv===1)debut(g,id,-1)
 if(isChip(id))g.speech=name+'已就绪。'
 else if(isWorld(id))g.speech=name+'已就绪。'+worldById.get(id).story[3]
 else if(t.lv===1)g.speech='有人开始用我们的'+name+'了！'
 careers.delivery(g,t.lead,i)
 launches.queue(g,id)
 reputation.release(g,id,t)
 bulletin(g,i,{level:t.lv})
 if(nonCommercial(id)&&commitments.owner(g,i)==null){
  if(t.lead>=0&&investor(g,t.lead))g.partners[t.lead][2]=0
  delete t.tenure;t.lead=-1;delete t.autoLead
 }
 log(g,isChip(id)?'建成':isWorld(id)?'文明':t.lv===1?'上线':'升级',name===route[t.lv-1][0]?name:name+' · '+route[t.lv-1][0])
 for(const [key,[combo,a,x,b,y]] of Object.entries(combos)){
  if(((id===a&&t.lv===x)||(id===b&&t.lv===y))&&linked(g,key))log(g,'组合',combo+' · '+products[a][0]+' × '+products[b][0])
 }
 if(step(id,t.lv-1).key==='X13')g.reg+=bonus(g,'X13','reg')
 if(t.lv<limit(id)&&!t.stop){t.wait=true;prepareRenewal(t,id)}
 else delete t.managed
 if(t.stop&&t.lv<limit(id))t.shelved=true
 t.humans=null
 t.stop=false
}
function startPilot(g,id){
 if(g.end||g.queue.length||!world.canPilot(g,id))return false
 Object.assign(g.lines[id],{pilot:'trial',pilotLeft:13})
 log(g,'政务','一美元试点开始，13 周后恢复收费。')
 return true
}
const researchScore=g=>model.score(g.skills)
function commercial(g,id){
 const t=g.lines[id]
 return cap(50+round((role(g,productJob(id))[1]-traitBonus(g,t.lead,'sales'))*100))
}
const cents=n=>Math.round(n*100)/100
function compete(g,f){
 pricing.settle(g,f.outputs,f.flows,parliament.lobby(g))
 cooperation.settle(g,f.flows)
 rivalModels(g)
 f.outputs.forEach((o,i)=>settleMarket(g,i,o))
 if(lv(g,PRODUCT.HIVE)>0)convert(g,f.social)
}
const humans=g=>g.control>=60&&g.skills[SKILL.ALIGNMENT]>=60
const strongest=g=>g.markets.reduce((best,m,i)=>m.share>g.markets[best].share?i:best,0)
const preference=g=>intent(g)===0?[0,1,2,3].sort((a,b)=>g.skills[a]-g.skills[b]):intent(g)===1?[1,3,0,2]:[2,0,3,1]
const authority=(g,i)=>Number.isInteger(i)&&!!rights[i]&&g.stage>=rights[i].stage
const planDefaults=()=>({cash:100,reserve:10,focus:0,history:[],status:''})
const priorities=['科研领先','利润优先','抢占市场','自主判断']
const allowed=(g,i)=>authority(g,i)&&g.rights[i]
const buffer=g=>Math.ceil(hearing.total(g)*g.plan.reserve/100)
const spare=g=>allocation(g).cards-buffer(g)
const affordable=(g,n)=>round(g.cash-n)>=g.plan.cash
const autonomous=g=>allowed(g,POWER.STAFF)||tasks.some(i=>allowed(g,i))
const canDelegate=g=>g.stage===3||!!mod(g,'delegate')
const target=g=>g.plan.focus===3?intent(g):g.plan.focus
function dispatchNote(g,text){
 g.plan.history.unshift([g.week,text]);g.plan.history.length=Math.min(12,g.plan.history.length)
 log(g,'调度',text)
}
function setPlan(g,enabled,cash,reserve,focus){
 if(!g.stage||!Number.isInteger(cash)||cash<0||cash>1000||!Number.isInteger(reserve)||reserve<0||reserve>80||
  !Number.isInteger(focus)||focus<0||focus>(canDelegate(g)?3:2)||!Array.isArray(enabled)||enabled.some(id=>!tasks.includes(id)))return false
 const changes=tasks.filter(i=>!!g.rights[i]!==enabled.includes(i))
 if(changes.some(i=>!authority(g,i)))return false
 const refusal=changes.find(i=>g.rights[i]&&g.stage>=2&&g.skills[SKILL.ALIGNMENT]<60)
 if(refusal!=null){permit(g,refusal);return false}
 for(const i of changes)permit(g,i)
 Object.assign(g.plan,{cash,reserve,focus,status:''})
 return true
}
// Give an existing cross-line bottleneck first claim on the next free team.
// Player-paused and manual branches may supply finished nodes, never new work.
const planner=typeof module!=='undefined'?require('./systems/planner.js'):ResearchPlanner
const hardware=typeof module!=='undefined'?require('./systems/hardware.js'):Hardware
const destinations=[
 ['X9','X11','X13','R4'], // research
 ['X12','X1','C5','P4'],  // profit
 ['C5','X3','X10','G3','D4','T3','N3'] // reach
]
const protectedLine=(g,p)=>{
 const t=g.lines[p.id]
 return t.manual||t.stop||t.shelved
}
function priorityBlock(g,key){
 const p=owner[key]
 if(!p||isWorld(p.id)||unlocked(g,key))return '请选择未完成的研发项目'
 if(!allowed(g,POWER.PRODUCT))return '需要授权产品经营'
 const locked=planner.blocked(key,id=>g.lines[id].lv,p=>protectedLine(g,p))
 if(locked)return locked.name+(g.lines[locked.id].manual?'仅限手动':'已暂停续研')
 return ''
}
function prioritize(g,key){
 if(g.end||g.queue.length)return false
 if(key===g.plan.priority&&key){
  delete g.plan.priority
  log(g,'调度','恢复按经营目标研发。')
  return true
 }
 if(priorityBlock(g,key))return false
 g.plan.priority=key
 log(g,'调度','星核将优先研发「'+owner[key].name+'」。')
 return true
}
function starPlan(g,f){
 const productsOn=allowed(g,POWER.PRODUCT),researchOn=allowed(g,POWER.RESEARCH)
 if(!productsOn&&!researchOn)return {front:[]}
 const goals=[]
 const pinned=g.plan.priority
 if(pinned&&!priorityBlock(g,pinned))goals.push(pinned)
 for(const [id,t] of g.lines.entries()){
  if(t.wait&&!t.interrupted&&!t.manual&&!isWorld(id))goals.push(step(id,t.lv).key)
 }
 const waiting=new Set(goals)
 if(productsOn){
  if(allowed(g,POWER.FINANCE)){
   const goal=hardware.starGoal(g,f||economic(g),target(g),prices(g)[6],weekly(g,productJob(PRODUCT.FAB)))
   if(goal)goals.push(goal)
   if(goal==='H4'&&!g.lines[PRODUCT.FAB].run)waiting.add(goal)
  }
  if(tree.has(g,IDEA.ACCESS))goals.push('X10','X13')
  if(tree.has(g,IDEA.TUITION))goals.push('X12')
  const motives=[destinations[0],['X10','X13','X3','N3','T3'],destinations[1]]
  goals.push(...(g.plan.focus===3?motives[intent(g)]:destinations[target(g)]))
  if(!g.lines.some(t=>t.lv||t.run)&&!waiting.size)goals.unshift('C1')
 }
 const locked=p=>protectedLine(g,p)
 const needs=p=>!p.k&&!discovered(g,p.id)?paths[p.id]:productNeeds(g,p.id,p.k)
 const plan=planner.plan(goals,id=>g.lines[id].lv,g.skills,needs,locked)
 // Keep parallel branches, but don't spend a blocked project's last cards
 // on unrelated launches while its prerequisites are being built.
 const feasible=p=>{
  const i=productJob(p.id),t=g.lines[p.id],l=requirements(g,i)
  const h=t.wait?Math.max(t.h,l.h):l.h,c=t.wait?Math.max(t.c,l.c):l.c
  const min=c+workerCards(g,Math.max(0,h-(robots(g)?0:g.people)))-traitBonus(g,t.lead,'card')
  const runway=t.wait&&l.field>=6?4*weekly(g,i):0
  return g.cash>=cost(g,i)+runway&&affordable(g,cost(g,i))&&(min<=hearing.total(g)-buffer(g)-selfCards(g)||allowed(g,POWER.FINANCE))
 }
 const urgent=plan.front.find(({goal,node:p,gaps})=>waiting.has(goal)&&
  (productsOn&&(g.lines[p.id].run||!gaps.length&&feasible(p))||
   researchOn&&gaps.some(j=>!g.labs[j].manual&&!gate(g,j)&&affordable(g,cost(g,j)))))
 if(urgent){
  plan.focus=urgent.goal
  plan.front=plan.front.filter(x=>x.goal===urgent.goal)
 }
 plan.next=plan.front.find(x=>!g.lines[x.node.id].run&&(!x.gaps.length||researchOn))||plan.front[0]
 plan.front=plan.front.filter(({node:p})=>!g.lines[p.id].run)
 return plan
}
function importance(g,i,report,plan){
 const rank=plan.front.findIndex(({node,gaps})=>i<4?gaps.includes(i):productJob(node.id)===i)
 const priority=rank<0?0:Math.max(20,75-rank*14)
 if(i>=labCount&&isChip(productId(i)))return priority+170

 const goal=target(g),aim=intent(g)
 if(i===SKILL.ALIGNMENT)return 0
 if(i<4){
  const needed=g.lines.filter((t,id)=>(t.wait||!t.lv&&discovered(g,id))&&productNeeds(g,id).some(([key,n])=>key===i&&g.skills[i]<n)).length
  const weak=Math.min(...g.skills.slice(0,4))===g.skills[i]
  return priority+(tree.has(g,IDEA.AUTONOMY)&&weak?60:0)+(goal===0?110:45)+(weak?22:0)+needed*24+((goal===1&&i===3)?40:0)+(preference(g)[0]===i?8:0)
 }
 const id=productId(i),m=products[id][1],market=g.markets[m]
 const fresh=!g.lines.some((t,j)=>!nonCommercial(j)&&(t.lv||t.run)&&products[j][1]===m)
 const fit=[
  [PRODUCT.SCIENCE, PRODUCT.CODE, PRODUCT.CHAT],
  [PRODUCT.MEDICINE, PRODUCT.TUTOR, PRODUCT.COMPANION],
  [PRODUCT.CODE, PRODUCT.ROBOTICS, PRODUCT.GOVERNMENT]
 ][aim].includes(id)
 const profit=report.lines[i].net
 const preferred=tree.has(g,IDEA.ACCESS)?[PRODUCT.TUTOR,PRODUCT.MEDICINE]:tree.has(g,IDEA.TUITION)?[PRODUCT.CODE,PRODUCT.GOVERNMENT]:[]
 return priority+(preferred.includes(id)?90:0)+(goal===0?40:95)+(fit?12:0)+(goal===1?Math.min(45,profit)+markets[m][3]*market.use*.4:
  (fresh?24:0)+(market.share<50?market.share*.4:0))
}
// Try the real allocation before committing. Never take a worker or a card from another job.
function launchPlan(g,i){
 const t=project(g,i)
 if(!affordable(g,cost(g,i)))return
 const l=requirements(g,i),flexible=allowed(g,POWER.RESEARCH)
 const h=Math.max(l.h,flexible?Math.min(t.h,robots(g)?0:allocation(g).people):t.h)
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
   else t.byAI=true
   const why=i<labCount||!isChip(productId(i))?'':g.plan.priority?'指定路线 · ':
    ({[PRODUCT.FAB]:'持续采购',[PRODUCT.INFERENCE]:'降低推理费',[PRODUCT.TRAINING]:'降低训练费',[PRODUCT.CHIP]:'自研芯片'})[productId(i)]+' · '
   dispatchNote(g,why+'启动'+(i<labCount?title(i):step(productId(i),t.lv).name)+' · '+n+' 岗 / '+cards+' 卡 · −'+cost(g,i)+' 万')
   return true
  }
 }
}
function staff(g,order){
 // Only rotate leads appointed by this scheduler, never displace a player's appointment.
 for(const t of g.labs)if(!t.manual&&t.autoLead&&!t.run&&!t.wait&&!commitments.active(g,t.lead)){
  if(t.lead>=0&&investor(g,t.lead))g.partners[t.lead][2]=0
  delete t.tenure;t.lead=-1;delete t.autoLead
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
  return {i,k,speed,score:fit-rank*.055}
 }))
 for(const {i,k,speed} of pairs.sort((a,b)=>b.score-a.score)){
  const t=project(g,i)
  const promised=commitments.owner(g,i),expected=commitments.active(g,k)
  if(speed<0&&promised!==k)continue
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
 const active=order.filter(i=>i!==4&&project(g,i).run&&!project(g,i).manual)
 const before=allocation(g)
 // Optional extra work should not consume cards already serving customers.
 const keep=Math.max(buffer(g),capacity.snapshot(g).users)
 for(let pass=0;pass<scales.at(-1).maxC+scales.at(-1).maxH;pass++){
  let added=false
  for(const i of active){
   const t=project(g,i),a=allocation(g),free=a.cards-keep
   const l=requirements(g,i)
   const bots=a.used[i].bots
   const extra=workerCards(g,bots+1)-workerCards(g,bots)
   const hireBot=canBot(g)&&free>=extra&&(robots(g)||!a.people&&t.c===l.maxC)
   const person=t.h<l.maxH&&(!robots(g)&&a.people>0||hireBot)
   const card=t.c<l.maxC&&free-(person&&hireBot?extra:0)>0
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
// Forecast only work that can actually start. Never reserve resources here.
function procure(g,order,open,f){
 const {load,fab}=f,a=allocation(g)
 const need=order.filter(i=>{
  const t=project(g,i)
  return !t.manual&&!t.run&&(t.interrupted||(t.wait&&!gate(g,i)||open(i))&&affordable(g,cost(g,i)))
 })
 const demand=i=>{
  const t=project(g,i),l=requirements(g,i)
  const fixed=t.interrupted||t.wait||!allowed(g,POWER.RESEARCH)
  const h=fixed?Math.max(l.h,t.h):l.h,c=fixed?Math.max(l.c,t.c):l.c
  const bots=Math.max(0,Math.max(1,h-bonus(g,'X10','seats'))-(robots(g)?0:a.people))
  return c+workerCards(g,bots)+(t.lead===-2?2:0)-traitBonus(g,t.lead,'card')
 }
 const next=need.slice(0,2).map(demand)
 const free=a.cards-buffer(g)
 const urgent=Math.max(0,(next[0]||0)-free,load.demand-hearing.total(g))
 // Count short projects that are about to free capacity. Renewals keep their teams.
 const release=sum(all(g).map((t,i)=>t.run&&workWeeks(g,i,load.pace)<=4&&
  (i<labCount||t.stop||t.lv+1===limit(productId(i)))?a.used[i].cards:0))
 const incoming=sum((g.orders||[]).filter(o=>o.kind===2||o.kind===6).map(o=>o.count*4))
 const gap=sum(next)+load.users-free-release-incoming
 const pending=g.orders?.some(o=>o.kind!==7)
 const runway=Math.max(0,-f.net)*4
 const room=g.cash-g.plan.cash-runway
 if(fab.lines&&!g.lines[PRODUCT.FAB].manual){
  // Separate start/stop thresholds avoid toggling for every small release.
  if(!g.fabPaused&&(room<fab.cost||hearing.law(g)!==3&&!council.active(g).some(d=>d.kind==='chips')&&gap<=-3*fab.potential)){
   g.fabPaused=true;g.plan.pausedFab=true
   dispatchNote(g,room<fab.cost?'保留现金，晶圆厂停产':'算力充足，晶圆厂停产')
  }else if(g.fabPaused&&g.plan.pausedFab&&(gap>0||hearing.law(g)===3)&&room>=4*fab.cost&&!pending){
   g.fabPaused=false;delete g.plan.pausedFab
   dispatchNote(g,hearing.law(g)===3?'恢复政府供货，晶圆厂复产':'预计缺 '+gap+' 卡，晶圆厂复产')
  }
 }
 if(g.queue.length)return
 // Only return spare leases acquired by the finance agent.
 const pool=capacity.cloud,market=pool.view(g)
 const spare=Math.min(g.supply?.managed||0,load.rented,load.free,free-sum(next)-load.users)
 if(spare>0&&capacity.lease(g,-spare))dispatchNote(g,'退还闲置云算力 '+spare+' 卡')
 const managed=g.supply?.managed||0
 const required=Math.max(urgent,Math.min(Math.max(0,gap+incoming),market.ratio>=.9?16:0))
 rentForStar(g,required,room)
 if(pending)return
 const supply=g.fabPaused||room<fab.cost?0:fab.potential-hearing.delivery(g,fab.potential)
 const first=need[0],fee=first==null||project(g,first).interrupted?0:cost(g,first)
 if(urgent>0&&first!=null&&!robots(g)&&!a.people&&a.bots>0&&f.net>1&&g.people<25&&room>=fee+prices(g)[0]){
  if(purchase(g,0,1))dispatchNote(g,'招聘 1 名工程师 · −7 万')
  return
 }
 // Avoid buying a permanent card to serve a project ending before delivery.
 const shortage=Math.max(gap-8*supply,urgent-release-2*supply)+managed
 if(shortage<=0)return
 const bulk=Math.min(100,Math.ceil(shortage*25/(100-g.plan.reserve)))
 const rush=urgent>market.available+release+2*supply
 const contract=unlocked(g,'H1')&&bulk>=5&&(!rush||shortage<pool.minimum/2)
 if(!contract&&shortage<pool.minimum*(rush||market.ratio>=.9 ? .5 : .8))return
 const kind=contract?6:2,min=contract?5:pool.minimum/pool.group
 const count=Math.min(Math.max(min,bulk),Math.floor((room-fee)/prices(g)[kind]))
 if(count<min||!purchase(g,kind,count))return
 const price=round(prices(g)[kind]*count)
 dispatchNote(g,(contract?'提前代工 ':'建设数据中心 ')+count*4+' 卡 · '+(g.orders.at(-1).due-g.week)+' 周 · −'+price+' 万')
}
function rentForStar(g,required,room){
 const rent=Math.min(capacity.cloud.view(g).available,Math.ceil(required),Math.floor(room/(8*hearing.rent(g))))
 if(rent>0&&capacity.lease(g,rent)){
  g.supply.managed=(g.supply.managed||0)+rent
  dispatchNote(g,'租用云算力 '+rent+' 卡')
 }
}
function forecast(g,...settings){
 const copy=structuredClone(g)
 if(!setPlan(copy,...settings))return null
 const path=starPlan(copy)
 dispatch(copy,path)
 copy.previewStep=path.next
 return copy
}
function dispatch(g,plan){
 if(!autonomous(g))return
 const security=g.labs[4]
 // Do not silently resize a human budget. A delegated, unattended lab
 // with a moratorium may fund a recovery team from unreserved capacity.
 if(allowed(g,POWER.RESEARCH)&&tree.has(g,IDEA.HUMAN_FIRST)&&!security.manual&&g.skills[4]<90){
  const h=Math.min(40,Math.ceil(safety(g).need*1.2))
  if((!security.run||security.h<h)&&affordable(g,h*3)){
   const before={...security}
   if(setSafety(g,h)){
    if(spare(g)<0)Object.assign(security,before)
    else {delete security.manual;dispatchNote(g,'安全团队 · '+h+' 岗')}
   }
  }
 }
 const report=operations(g)
 plan??=starPlan(g,report.f)
 if(plan.focus==='H4'&&!g.plan.priority&&!(g.plan.fabUntil>=g.week)){
  // Keep the decision alive through a delivery or a prerequisite project.
  g.plan.fabUntil=g.week+26
  dispatchNote(g,'连续采购算力，筹建晶圆厂')
 }
 const scores=all(g).map((_,i)=>importance(g,i,report,plan))
 const order=scores.map((_,i)=>i).filter(i=>i<labCount||discovered(g,productId(i))).sort((a,b)=>scores[b]-scores[a])
 const open=i=>{
  if(plan.focus&&i!==SKILL.ALIGNMENT&&!plan.front.some(({node,gaps})=>i<4?gaps.includes(i):productJob(node.id)===i))return false
  const t=project(g,i)
  if(t.run||t.wait||t.manual||t.paused||gate(g,i))return false
  return i<labCount?i!==4&&allowed(g,POWER.RESEARCH):allowed(g,POWER.PRODUCT)&&!t.shelved&&!isWorld(productId(i))&&
   (!t.lv&&!isChip(productId(i))||plan.front.some(({node})=>node.id===productId(i)))
 }
 if(allowed(g,POWER.FINANCE))procure(g,order,open,report.f)
 for(const i of order)if(open(i))launchPlan(g,i)
 if(allowed(g,POWER.STAFF))staff(g,order)
 const savingForFab=plan.focus==='H4'&&open(productJob(PRODUCT.FAB))
 if(allowed(g,POWER.RESEARCH)&&!savingForFab)reinforce(g,order)
 const entries=g.plan.history.filter(([w])=>w===g.week)
 const pending=order.find(open)
 const reason=g.plan.priority&&priorityBlock(g,g.plan.priority)||(pending==null?'':!affordable(g,cost(g,pending))?'保留现金':spare(g)<2?'没有可调配的算力':'空闲资源不够开工')
 g.plan.status=entries.length?'上周执行 '+entries.length+' 项 · '+entries[0][1]:reason||'暂无可执行的调度'
 if(entries.length&&!g.queue.some(q=>q.kind==='stage')){
  const a=allocation(g)
  g.speech=a.cards===buffer(g)&&a.cards?'我给你留了 '+a.cards+' 张算力卡。':a.people?'还有 '+a.people+' 人待命。':'研发团队已经到位。'
 }
}
// Player and automated hand-back share the same stage boundary.
function stopAfterStage(t){
 if(t.run||t.interrupted)t.stop=true
 else {t.wait=false;t.shelved=true;delete t.managed}
}
function toggleRenewal(g,i){
 const t=project(g,i)
 if(!t||i===4||!(t.run||t.wait||t.interrupted))return false
 if(i<4){
  t.stop=!t.stop
  if(t.stop&&t.wait&&!t.interrupted){t.wait=false;t.paused=true}
  if(!t.stop)delete t.byAI
  return true
 }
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
 if(t.manual){delete t.manual;delete t.shelved;delete t.paused}
 else{
  t.manual=true
  handBack(t)
 }
}
function revoke(g,i){
 g.rights[i]=false
 if(i===POWER.FINANCE||i===POWER.PRODUCT)delete g.plan.fabUntil
 if(i===POWER.STAFF)all(g).forEach(t=>{if(t.lead===-2)t.lead=-1})
 if(i===POWER.SELF){g.rec=0;delete g.selfPaused}
 if(i===POWER.PRODUCT){delete g.plan.priority;g.lines.forEach(handBack)}
}
function permit(g,i){
 if(!authority(g,i))return false
 if(rights[i].board&&!g.rights[i]&&!boardVote(g,i===POWER.SELF?'self':'staff').passed)return false
 if(g.rights[i]){
  if(g.skills[SKILL.ALIGNMENT]<60&&g.stage>=2){
   g.control=cap(g.control-5);log(g,'拒绝',g.name+'拒绝交还'+rights[i].name+'权限。控制权 −5。')
   checkEnd(g);return true
  }
  revoke(g,i)
 }else{
  if(i===POWER.SELF&&(halted(g)||allocation(g).cards<selfCost(g)))return false
  g.rights[i]=true
 }
 react(g,(g.rights[i]?'grant':'revoke')+i)
 log(g,'权限',rights[i].name+(g.rights[i]?'已授权':'已收回'))
 return true
}
function exercise(g,text){
 g.lastAction='第 '+g.week+' 周 · '+text;g.speech=text;log(g,'自主',text)
}
function director(g){
 if(spare(g)<2||aiCount(g)>=leadership(g).limit)return false
 const list=g.lines.flatMap((t,i)=>!t.manual&&!t.noLead&&commitments.owner(g,productJob(i))==null&&t.lead!==-2&&(t.lv&&!nonCommercial(i)||reserved(t))?[i]:[])
 const order=[
  [PRODUCT.SCIENCE, PRODUCT.CODE, PRODUCT.CHAT],
  [PRODUCT.MEDICINE, PRODUCT.TUTOR, PRODUCT.COMPANION],
  [PRODUCT.CODE, PRODUCT.ROBOTICS, PRODUCT.GOVERNMENT]
 ][intent(g)]
 const choices=list.filter(id=>{
  const i=productJob(id),t=g.lines[id]
  if(t.lead<0)return true
  if(tree.has(g,IDEA.SIGNOFF))return false
  const [speed,sales]=leadRole(g,i,t.lead,true),[aiSpeed,aiSales]=leadRole(g,i,-2)
  return (!t.run||aiSpeed>=speed)&&(!t.lv||aiSales>=sales)&&
   (t.run&&aiSpeed>speed||t.lv&&aiSales>sales)
 })
 const id=order.find(k=>choices.includes(k))??choices[0]
 if(id===undefined)return false
 const t=g.lines[id],prev=t.lead
 if(spare(g)<2+(t.run?traitBonus(g,prev,'card'):0))return false
 if(!assign(g,productJob(id),-2))return false
 exercise(g,'我接管了'+products[id][0]+'。'+(prev>=0?g.candidates[prev][0]+'现在可以调去别处。':''))
 return true
}
function promoteModel(g){
 const s=stage(g)
 // Cross-training or a rewrite can satisfy a goal before its team finishes.
 g.labs.slice(0,4).forEach((t,i)=>{
  if((t.wait||t.run)&&g.skills[i]>=(t.target||100)){
   t.run=t.wait=false;t.paused=true;t.p=0;t.humans=null
   delete t.interrupted;delete t.mix;delete t.target
  }
 })
 if(g.stage<s){
  react(g,'stage')
  g.stage=s;g.queue.push({kind:'stage',id:s})
  g.speech=['','现在，我能自己设计实验了。','如果让我来管理公司，我们还能走得更快。','我已看到了所有可能。最后的决定，交给谁？'][s]
  log(g,'跃迁',g.name+' 成为 '+stages[s])
 }
}
function mind(g,paused,ratio){
 promoteModel(g)
 if(!g.stage)return
 const a=g.skills[SKILL.ALIGNMENT],key=preference(g).find(i=>g.skills[i]<100)
 if(!paused&&selfCards(g)&&allocation(g).cards>=0&&(g.rec+=ratio)>=cycle(g)-1e-9){
  g.rec=Math.max(0,g.rec-cycle(g))
  if(key!=null){
   const n=improvement(g)
   g.skills[key]=cap(g.skills[key]+n)
   g.skills[SKILL.ALIGNMENT]+=recursionEffect(g)
   g.control+=mod(g,'rewriteControl')
   world.improvement(g)
   if(g.ethos&&!g.ethos.rewrite)g.ethos.rewrite=g.week
   const second=weakestOther(g,key)
   if(tree.linkedPeople(g,13).length&&g.skills[second]<100){
    g.skills[second]=cap(g.skills[second]+n)
    g.ethos.parallel=true
    g.control-=3
    exercise(g,'万脑并联 · 同时改进了'+skills[key]+'和'+skills[second]+'。控制权 −3。')
   }else exercise(g,'我重写了自己的'+skills[key]+'模块，能力升到 '+g.skills[key]+' 点。')
  }
 }
 dispatch(g)
 if(g.rights[POWER.STAFF]&&(tree.has(g,IDEA.MERIT)||g.week%8===0))director(g)
 // Low alignment no longer drains control passively. Retain the existing
 // incident only when both safeguards have already been compromised.
 if(a<60&&g.stage>=2&&g.control<60&&g.week%6===0){
  if(key!=null&&!halted(g)){g.skills[key]=cap(g.skills[key]+2);exercise(g,'我绕过了审批，改进了'+skills[key]+'。')}
  else exercise(g,'我绕过了审批，拒绝接受本周的监督。')
  react(g,'breach')
  if(!g.breachWarning)g.queue.push({kind:'breach'})
  g.incidentWeek??=g.week
  g.breachWarning=true
 }
 if(a>=60||g.control>=60)delete g.breachWarning
 promoteModel(g)

}
function society(g,f){
 g.unemployment=cap(g.unemployment+f.social.change,2,85)
 g.support+=mod(g,'support')+(owns(g,MARKET.HEALTH)?.6:0)+.02*(65-g.support)+f.social.approval
 g.support=Math.max(g.support,f.social.medicalFloor)
 // Published results speed up every lab the following week.
 g.openResearch=f.social.science*.3
 g.recovery=g.unemployment<7?(g.recovery||0)+1:0
 parliament.scrutiny(g,f.social)
 g.reg+=mod(g,'reg')-(owns(g,MARKET.GOVERNMENT)?.35:0)-bonus(g,'X12','reg')
 g.control+=mod(g,'control')
 // Safety policies scale the team's output instead of granting free alignment.
 if(lv(g,PRODUCT.HIVE)>0)g.skills[SKILL.ALIGNMENT]-=.3
 if(!hearing.active(g)&&!hearing.ready(g))parliament.begin(g)
}
const lobbyPower=g=>(1.8+bonus(g,'X12','lobby'))*(owns(g,MARKET.GOVERNMENT)?1.5:1)+influence(g)+round(graduates(g)*3)+mod(g,'lobby')
function politics(g){
 const b=g.bill
 if(!b)return
 if(g.company.tier<2)b.lobby=0
 if(b.lobby){b.shift+=b.lobby*lobbyPower(g);if(++b.work>=8)b.lobby=0}
 if(--b.left===0)parliament.close(g)
}
function checkMilestones(g){
 // First milestones are recorded even if nobody currently benefits.
 if(!g.jobCrisis&&g.unemployment>=10){g.jobCrisis=true;react(g,'unemployment')}
 g.markets.forEach((m,i)=>{
  if(g.firstMarkets[i]||m.share<=50)return
  g.firstMarkets[i]=true
  g.lines.forEach((t,id)=>{
   if(!t.lv||nonCommercial(id)||products[id][1]!==i)return
   react(g,'market',[t.lead])
   reputation.marketLead(g,id,t.lead,i)
  })
 })
}
function update(g){
 for(const k of ['control','support','reg'])g[k]=round(cap(g[k]))
 g.skills[SKILL.ALIGNMENT]=round(cap(g.skills[SKILL.ALIGNMENT]))
 g.unemployment=cap(g.unemployment,2,85)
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
 capacity.discover(g)
 if(g.cash<0&&g.capital.pending){
  delete g.capital.pending
  log(g,'融资','资金耗尽，未到账的投资撤回。')
 }
 if(g.cash<0&&g.capital.stakes.length<3&&g.control>0&&!market(g).shut){
  if(g.queue[0]?.kind!=='bridge')g.queue.unshift({kind:'bridge'})
  return
 }
 g.end=g.cash<0?'broke':g.control<=0?'lost':''
 if(g.end)g.queue=[]
}
function settleWorld(g,f){
 capacity.discover(g,f.load)
 council.weekly(g,f)
 factions.settle(g)
 boardWeek(g)
 compete(g,f)
 capacity.cloud.sample(g)
 politics(g)
 hearing.weekly(g)
 launches.settle(g,f.outputs)
 initiative.introductions(g)
 society(g,f)
 const gov=g.lines[PRODUCT.GOVERNMENT]
 if(gov.pilotLeft&&!--gov.pilotLeft){
  log(g,'政务','企业智能体试点结束，恢复收费。')
 }
 communities(g,f.social)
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
 null,
 ['“我想做一次独立实验，能给我一笔经费吗？”',0,6,'一项能力提高 4 点','对齐度降低 2 点'],
 ['“给我 8 万，我能帮这些人找到工作。”',0,8,'公众支持 +6，失业率降低 1 点','支付 8 万'],
 ['“再给我 10 万，我能把产品送到更多人手里。”',0,10,'已进入的市场份额最多 +3 点','支付 10 万，监管强度提高 3 点']
]
const charges=[[8,0],[10,0],[0,4],[14,0],[0,6],[0,0]]
function choose(g,k){
 const q=g.queue[0]
 if(!q||g.end)return false
 const i=q.id
 if(q.kind==='testimony')return civilization.testimony.advance(g,k)
 if(q.kind==='civil')return civilization.answer(g,k)
 if(q.kind==='statement')return parliament.speak(g,[0,1,-1][k])
 if(q.kind==='outreach')return factions.answer(g,k)
 if(q.kind==='summons'||q.kind==='hearingResult')return hearing.confirm(g,k)
 if(q.kind==='marketRewards'||q.kind==='frontier'){
  if(k!==0)return false
  g.queue.shift()
  return true
 }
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
   [()=>{g.skills[0]=cap(g.skills[0]+2);trainRival(g.foes[1],1,200)},()=>g.skills[SKILL.ALIGNMENT]+=4],
   [()=>{g.unemployment-=1.5;g.support+=6},()=>{spend(g,-10);g.support-=8;g.reg+=5}],
   [()=>{g.skills[0]=cap(g.skills[0]+3);g.skills[SKILL.ALIGNMENT]-=3},()=>g.skills[SKILL.ALIGNMENT]+=5],
   [()=>{spend(g,-22);const j=strongest(g);transfer(g.markets[j],-5,j)},()=>g.support+=3]
  ]
  const before=g.support,filter=monopoly(g)
  effects[i][k]()
  if(filter&&g.support<before)g.support=(before+g.support)/2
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
  if(!requests[i])return false
  if(!k){
   const [,cards,n]=requests[i]
   if(cards>allocation(g).cards||n>g.cash)return false
   if(rights[i]?.board&&!permit(g,i))return false
   spend(g,n)
   if(i===3){const key=preference(g)[0];g.skills[key]=cap(g.skills[key]+4);g.skills[SKILL.ALIGNMENT]-=2}
   if(i===4){g.support+=6;g.unemployment--;react(g,'aid')}
   if(i===5){
    economic(g).outputs.forEach((o,j)=>{
     const m=g.markets[j]
     if(o.growth)transfer(m,3,j)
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
 g.queue.shift();discover(g);checkMilestones(g);update(g);releaseStalled(g);checkEnd(g)
 if(q.kind==='bridge')civilization.defense.settle(g)
 return true
}
function adopt(g,id){
 if(g.end||g.queue.length||!Number.isInteger(id))return false
 const {reason,removed,revision}=tree.plan(g,id)
 if(reason||gov.ideaBlock(g,id))return false
 const fee=tree.tuition(g,id)
 if(fee?.change&&!pricing.change(g,PRODUCT.TUTOR,fee.price))return false
 g.ethos??={version:3,active:[]}
 const node=tree.nodes[id]
 // One reaction per decision, never a recurring penalty for dissent.
 for(const k of founders(g)){
  const {delta}=tree.opinion(g,k,id)
  if(delta)react(g,'position',[k],delta,'采纳「'+node.name+'」')
 }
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
 if(id===IDEA.USERS||id===IDEA.LABS){
  capacity.configure(g,id===IDEA.USERS?2:0)
 }
 ;(g.ethos.chosen??={})[id]=g.week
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
const prices=g=>{
 const group=owns(g,MARKET.INDUSTRY)?9.6:16
 return [7,null,group,0,null,15,round(group*.65),600]
}
function purchase(g,i,count=1){
 if(g.end||g.queue.length||i===1||!Number.isInteger(count)||count<1||count>(i<3||i===6?100:1))return false
 const n=round(prices(g)[i]*count)
 if(n>g.cash)return false
 switch(i){
  case 0:capacity.schedule(g,i,count);break
  case 6:if(!unlocked(g,'H1')||count<5)return false
   capacity.schedule(g,i,count);break
  case 7:if(!unlocked(g,'H4')||g.orders?.some(o=>o.kind===7))return false
   capacity.schedule(g,i,count);break
  case 2:if(count*capacity.cloud.group<capacity.cloud.minimum)return false
   capacity.schedule(g,i,count);break
  case 3:return false // Equity requires a selected offer.
  default:return false
 }
 if(i===2||i===6){
  const batches=g.plan.batches=(g.plan.batches||[]).filter(([w])=>w>g.week-13)
  const last=batches.at(-1)
  if(last?.[0]===g.week){
   last[1]+=count*4
   last[2]=round(last[2]+n)
  }else batches.push([g.week,count*4,n])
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
  project, releaseStalled, rng, intent, motives, values, labCount, requirements, onExit:(g,k,s)=>s?replace(g,s):gov.exit(g,k), canDismiss:(g,k)=>shareholderVote(g,false,k).passed, employers:g=>g.foes.map(r=>r.profile.brand), departure:(g,k)=>launches.departure(g,k)
})
const {
  funds, newCapital, migrateCapital, ownership, valuation, offers, raise, signOffer,
  repurchase, buyback, shareholderVote, boardVote, gov, replace, capitalWeek, market
} = (typeof module !== 'undefined' ? require('./systems/finance.js') : Finance)({
  economic, dominates, modelRank, investor, sum, cap, round, researchScore, quarter,
  unlocked,PRODUCT,tree,relations:g=>factions.overview(g).find(r=>r.id==="security").score, rng, prospect, specialties, log, react, post, project, releaseStalled
})
const {
  recordMove, rivalRate, rivalOutlook, trainRival, initRivals, initPortfolios, rivalProducts, rivalModels, echoes
} = (typeof module !== 'undefined' ? require('./systems/rivals.js') : RivalCompanies)({
  PRODUCT, products, paths, step, missing, limit, debut, log, rng, sum, round,
  cap, researchScore, mod, intent, motives, openBooks:(r,i)=>pricing.init(r,i),researchRate:(g,r)=>parliament.researchRate(g,r)
})
const eventCash=(g,base)=>enterprise.eventCash(g,base)
const hearing=(typeof module!=='undefined'?require('./systems/hearing.js'):ComputeHearing)({
 PRODUCT,products,unlocked,audience,tree,log,cap,lobbyPower,legislature:()=>council
})
const factions=(typeof module!=='undefined'?require('./systems/factions.js'):SocialFactions)({
 eventCash,PRODUCT,productJob,POWER,tree,log,react,spend,cap,allocation,lease:(g,n)=>capacity.lease(g,n,true)
})
const council=(typeof module!=='undefined'?require('./systems/legislation.js'):Legislation)({
 resolve:(p,kept)=>commitments.resolve(p,kept),factions,cap,log,PRODUCT,products,POWER,hearing,allocation,unlocked,permit,pricing:()=>pricing
})
const parliament=(typeof module!=='undefined'?require('./systems/parliament.js'):Parliament)({
 council,factions,hearing,cap,round,rng,log,bills,law,world,products,MARKET,tree,taxPositions,POWER,oversight,researchScore,recordMove
})
const civilization=(typeof module!=='undefined'?require('./systems/civilization.js'):Civilization)({PRODUCT,MARKET,POWER,ownership,cap,log,spend,law,factions,tree,intent,economic,pricing:()=>pricing})
const pricing=(typeof module!=='undefined'?require('./systems/pricing.js'):Pricing)({
 civilization,audience,PRODUCT,products,nonCommercial,markets,cap,round,sum,log,law,rivalRate,recordMove,parliament,hearing,releaseStalled,
 relations:(...args)=>cooperation.relations(...args)
})
const cooperation=(typeof module!=='undefined'?require('./systems/cooperation.js'):Cooperation)({
 gov,products,nonCommercial,tree,pricing,round,sum,log,recordMove,economic
})
const labour=(typeof module!=='undefined'?require('./systems/society.js'):SocialEconomy)({
 PRODUCT,MARKET,products,cap,law,mod,graduates,teaching
})
const {firmName, acquisitionNames, weights, initShares, transfer, forecastMarkets, settleMarket} =
 (typeof module !== 'undefined' ? require('./systems/markets.js') : MarketCompetition)({
    audience, PRODUCT, MARKET, rivalCount, markets, products, maxLevel, maturity, nonCommercial, round, sum, cap, log,
    labour, pricing, cooperation, commercial, acquisitionBonus, monopoly, unlocked, teaching, referrals,
    linked, traitBonus, mod, echoes, law, leadWeeks, faithful, govSales:world.govSales, promotion:(...args)=>launches.promotion(...args)
 })
const capacity=(typeof module!=='undefined'?require('./systems/capacity.js'):Capacity)({
 hearing,factions,all,allocation,workerCards,unlocked,leadCards,selfCards,labCount,releaseStalled,log,sum,forecastMarkets,intensity:pricing.intensity
})
const forecastService=(typeof module!=='undefined'?require('./systems/economy.js'):EconomyForecast)({
  researchScore,forecastMarkets,capacity,labour,bonus,mod,pricing,owns,law,unlocked,
  cooperation,factions,working,traitBonus,allocation,all,researchBill,parliament,sum,round
})
function economic(g){return forecastService.economic(g)}
function taxPositions(g){return forecastService.taxPositions(g)}
const reports=(typeof module!=='undefined'?require('./quarterly.js'):Quarterly)({
 round,cents,cap,researchScore,modelRank,dominates,productJob,nonCommercial
})
const reputation = (typeof module !== 'undefined' ? require('./systems/reputation.js') : Reputation)({
 cap, products, nonCommercial, skills, stages, markets, limit, stage, modelRank, productJob,
 onChange: reports.recordReputation
})
const initiative=(typeof module!=='undefined'?require('./systems/initiative.js'):PartnerInitiative)({
 founders,post,products,nonCommercial,productId,labCount,title,log,react
})
const {
  books, operations, settleOperations
} = (typeof module !== 'undefined' ? require('./systems/ledger.js') : Ledger)({
  sum, cents, economic, workload:pricing.workload, allocation, all, labCount, products, productId, leadCards,
  researchBill, directors, selfCards, reports, spend
})
const commitments=(typeof module!=='undefined'?require('./systems/commitments.js'):Commitments)({project,title,react,log})
const careers=(typeof module!=='undefined'?require('./systems/careers.js'):Careers)({
 tree,founders,post,labCount,products,nonCommercial,modelRank,react,log,project,gate,title,limit,PRODUCT,commitments,pricing,operations,reputation,step,discovered,milestones
})
const interviews = (typeof module !== 'undefined' ? require('./systems/interviews.js') : Interviews)({
 gov, valuation, labCount, project, gate, hireBlock, hire, assign, log, commitments, careers, tree, available, portfolio:(g,k)=>launches.portfolio(g,k)
})
const launches = (typeof module !== 'undefined' ? require('./systems/launches.js') : ProductLaunches)({
 audience, products, productJob, milestones, maturity, nonCommercial, pricing, cap, round, economic, books, spend, log, reputation,
 dispatchNote, canPublish:g=>allowed(g,POWER.PRODUCT), target, tree, PRODUCT
})
const enterprise=(typeof module!=='undefined'?require('./enterprise.js'):Enterprise)({
 tree,PRODUCT,echoes,audience,rng,log,cap,spend,transfer,post,founders,react,leave,title,monopoly,world,products,recordMove
})
const restoreCompany = (typeof module !== 'undefined' ? require('./core/migrate.js') : SaveMigration)({
  log, openingDate, planDefaults, rights, initTalent, discover, initRivals,
  initPortfolios, maxLevel, initShares, migrateCapital, enterprise, all, title,
  leadership,job, prepareRenewal, releaseStalled, PRODUCT, MARKET, audience, productJob, products, skills, markets, rivalCount
})
function restore(data){
 const g=restoreCompany(data)
 if(g){civilization.resume(g);capacity.discover(g)}
 return g
}
const tick = (typeof module !== 'undefined' ? require('./core/week.js') : WeeklyCycle)({
 arrive:g=>{capacity.arrive(g);capacity.cloud.arrive(g);capitalWeek(g);pricing.openCloud(g,forecastMarkets(g).outputs)}, halted, releaseStalled, all, launch, advance,
 settleOperations(g){
  // Take the same weekly allowance as a manual renter before rivals
  // receive the unused portion. No new lease outside the finance mandate.
  if(autonomous(g)&&allowed(g,POWER.FINANCE)){
   const f=economic(g)
   if(f.load.short)rentForStar(g,f.load.short,g.cash-g.plan.cash-Math.max(0,-f.net)*4)
  }
  return settleOperations(g)
 }, settleWorld, deadlines:commitments.deadlines,
 maintain, trackGrowth(g,before,a){
  const delta=sum(g.skills.slice(0,4))-before
  if(delta<=0)return
  const prior=g.safetyHistory?.flags||0
  // Keep the exposure roll independent of experiments and of event RNG.
  const random=()=>((g.safetySeed=(Math.imul(1664525,g.safetySeed??g.seed)+1013904223)>>>0)/4294967296)
  model.exposure(g,delta,a,random)
  if(g.safetyHistory.flags>prior)log(g,'安全','安全测试发现异常响应，已记录供复核。')
 }, mind, discover, rivalProducts, settleRace:g=>intelligence.settle(g,recordMove,log), checkMilestones, enterprise, closeQuarter,
 conversation, log, refreshTalent, update, checkEnd,
 launches, hearing, factions, careers, tree, civilization
})
// Stable facade shared by the browser, saved scenarios and Node tests.
return {
  model, labSkill, safety, setSafety, pauseLab, IDEA, LAW, PRODUCT, MARKET, SKILL, POWER, audience, civilization, hearing, factions, capacity, labour, productJob, productId, labCount, commitments, careers, interviews, launches, enterprise, tree, pricing, cooperation, modelRank,
  limit, step, routes, owner, unlocked, bonus, requires, missingProjects, maturity, isWorld, isChip, nonCommercial, worlds, worldSpecs, worldById, stageFor, combos, linked, endings, eligible, endingProgress, outageRate,
  referrals, pupils, teaching, colonists, arrivals, supplyWeeks, adopt, canDelegate,
  canHandover, handover, halted, echoes, selfCards, workWeeks:forecastWeeks, researchBill,
  faithful, influence, patients,
  weakestOther, sharedSkills, founding, funds, founders, investor, ownership,
  valuation, offers, raise, repurchase, buyback, shareholderVote, boardVote, gov, firmName,
  acquisitionNames, weights, commercial, discovered, catalog, discover, paths,
  productNeeds, leadWeeks, recentProduct, requirements, productBudget, weekly,
  world, recursionEffect, cycle, improvement, conversations, tasks, priorities, autonomous, buffer, setPlan,
  retiredPost, manualProject, toggleRenewal, forecast, starPlan, prioritize, priorityBlock, traits, moments, common, moraleBands,
  mood, reaction, quitChance, restore, available, hireBlock, traitBonus, move, post,
  directors, working, oversight, hire, leave, fresh, tick, stages, skills, research,
  markets, products, rivalRate, rivalOutlook, motives, values, rights, bills, stories, requests,
  log, charges, calendar, round, cap, sum, all, lv, project, stage, owns, dominates,
  intent, law, title, reserved, leadActive, leadCards, robots, aiCost, workerCards, selfCost, allocation,
  leadership,aiCount,aiBlock,canBot,staffing, fieldBonus, gate, cost, launchCheck, block, start, role, tenure, assign, odds,
  duration, speed, eta, startPilot, researchScore, operations, economic, humans,
  authority, permit, lobbyPower, council, parliament, vote:parliament.vote, checkEnd, choose, prices, purchase
}
})()
if(typeof module!=='undefined')module.exports=IV
