// Explanations of actual milestones. Never consult the developer-mode preview.
// A single cause can reveal several controls or reports in the same window.
const Unlocks=(()=>{
 function entries(D,g,load){
  const p=D.tree.progress(g),list=[]
  const {skills,products,markets}=D
  const add=(id,icon,title,reason,impact,place,action,intel=false)=>
   list.push({id,icon,title,reason,impact,place,action,intel})
  const tier=Math.max(g.company.tier,g.company.skyline||0)
  const company='公司成为'+D.enterprise.ranks[tier].name
  const stage=g.stage?D.model.benchmarks(g.stage)+'，AI 已达到'+(g.stage===3?'奇点':' '+D.stages[g.stage]):''
  const live=g.lines.findIndex(t=>t.lv)
  const launch=live>=0?'「'+products[live][5][0][0]+'」上线了':'签下首份模型授权合同'
  const result=g.bulletins?.find(b=>b.i<4&&!b.failed&&b.week===g.week-1)
  const discovery=result?skills[result.i]+'研究取得突破，能力从 '+result.before+' 提升到 '+result.after:
   p.breakthrough?'模型能力首次提升':p.industry?launch:'对齐度 '+g.skills[4]+'%，人类控制权 '+g.control+'%'
  const intelligence=p.near?'两项能力 ≥30':g.rights.some(Boolean)?'你向 AI 开放了经营权限':'人类控制权降至 '+g.control+'%'
  const data=p.industry?'page 3 0':'page 3 2'
  const rivals=p.industry?'行业竞争':'全球模型榜'
  if(p.valuation)add('valuation','cash','估值与股权','公司完成了第一笔股权融资',
   '查看公司估值和各股东的持股比例。','资金','shop 0',true)
  if(p.culture){
   add('culture','culture','文化与理念',g.week>=5?'公司运营满 4 周':stage,
    '决定优先投入科研还是产品开发。你的选择会影响 AI 的偏好。','文化与理念','page 5')
   if(p.ideas[1])add('source','project6','开源与闭源',discovery,
    '现在可以决定是否公开模型。','文化与理念','page 5')
   if(p.ideas[0])add('safety','project4','AI 安全与技术乐观主义',p.near?intelligence:'对齐度降至 '+g.skills[4]+'%',
    '现在可以决定优先保障安全，还是加快研发。','文化与理念','page 5')
   for(const issue of D.tree.issues){
    const found=D.tree.evidence(g,issue)
    if(found)add('issue'+issue.key,issue.icon,issue.title,found.reason,
     ({managers:'决定星核能不能换掉人类负责人。',capacity:'决定算力吃紧时谁先用。',launch:'决定开发节奏和自动发布方式。',jobs:'决定自动化的收入和就业影响。',limits:'决定谁有权暂停研究。',rivals:'决定同行能否继续使用你的模型。',tuition:'这项决定会改变私人导师的定价。',link:'合伙人会自己决定是否接入。',mandate:'决定可签的国防合同。',legion:'决定谁能下达防御命令。',sovereignty:'决定最高指挥权的归属。'})[issue.key],'文化与理念','page 5')
   }
   if(p.near||p.control)add('mind','project0','AI 偏好',intelligence,
    '查看 AI 最看重什么，以及它会优先做哪些工作。','星核','page 1',true)
   if(p.control)add('control','project4','人类控制权',p.asi?stage:g.rights.some(Boolean)?'你向 AI 开放了经营权限':'人类控制权降至 '+g.control+'%',
    '查看你还能控制 AI 到什么程度。控制权归零，你就会失去公司。','星核','page 1',true)
  }
  if(p.alignment)add('alignment','project4','AI 安全团队',discovery,
   '持续投入岗位和算力，降低能力增长时出现异常的概率。','星核','project 4')
  if(g.compute)add('compute','chip','算力调度',load?.short?'本周需要 '+load.demand+' 张卡，现有 '+load.total+' 张':'公司首次出现算力缺口',
   '选择优先保障研发还是用户服务。','算力中心','shop 2')
  if(p.industry)add('industry','earth','行业竞争',launch,
   '比较同行的定价和市场份额，洽谈模型授权。','行业竞争','page 3 0')
  if(p.agi)add('agi','project0','自主经营',stage,
   '选择把哪些经营决策交给 AI。','自主经营','plan')
  if(D.canBot(g))add('bots','people','AI 员工',p.agi?stage:'Software Factory 已上线',
   '缺人时 AI 会补位。也可以让 AI 接手研发，原有员工留任。','工程师','shop 1')
  if(p.asi)add('finance','cash','财务管理',stage,
   '授权后，AI 可以在预算内自行招聘工程师或购买算力。','自主经营','plan')
  if(p.agi&&D.canDelegate(g))add('delegate','project2','自主决策',g.stage===3?stage:'公司采纳了「自主研究」',
   '可以让 AI 根据自己的偏好选择经营目标。','自主经营','plan')
  if(p.revenue)add('revenue','cash','对手收入估算',p.agi?stage:company,
   '比较各家公司的周收入。',rivals,data,true)
  if(p.agi)add('cashflow','journal','对手收支估算',stage,
   '查看对手的收支和模型训练进度。',rivals,data,true)
  if(p.reserves)add('reserves','cash','对手现金储备',p.asi?stage:'AI 已达到 AGI，推理能力达到 '+g.skills[0]+' 点',
   '查看对手的现金储备和亏损时还能撑几周。',rivals,data,true)
  if(p.asi)add('forecast','flask','模型训练预测',stage,
   '预计对手何时完成训练。验证通过后才会发布。','全球模型榜','page 3 2',true)
  if(p.industry&&p.wide)add('wide','earth','全行业市场份额',p.asi?stage:
   (g.skills[1]<45?company+'，':'')+'感知能力达到 '+g.skills[1]+' 点',
   '比较各家公司在不同行业的市场份额。','全球市场','page 3 1',true)
  const trend=g.markets.findIndex((_,i)=>p.trend(i))
  if(p.industry&&trend>=0)add('trends','earth','市场份额走势',markets[trend][0]+'市场已有 4 周的份额记录',
   '按周对比你和对手的市场份额。','全球市场','trends',true)

  const crisis=g.jobCrisis?'失业率曾达到 10%':g.reg>25?'对公司的监管升至 '+D.round(g.reg)+' 点':'公司支持率降至 '+D.round(g.support)+'%'
  const society=tier>=2?company:crisis
  const politics=tier>=1?company:g.hearing?'议会审议《国家算力保障法》':g.bill?'议会开始审议《'+D.bills[g.bill.id][0]+'》':p.social?society:'议会已有表决结果'
  if(p.publicOpinion)add('support','people','公司支持率',p.industry?launch:politics,
   '支持你公司的人越多，产品越容易吸引新用户。','项目一览','report',true)
  if(D.factions?.visible(g))add('factions','people','派系关系',tier?company:g.race?.[1]?.firms.includes(0)?'公司率先实现 AGI':'议会记录了公司的立场',
   '派系会记住你的选择。关系友好、立场一致时，可以在休会期联合提案。','派系关系','page 6 1',true)
  if(p.politics)add('politics','hall','社会与议会',politics,
   '跟踪议会提案和行业法规，查看哪些限制会影响你的公司。','社会与议会','page 6',true)
  if(p.social)add('social','office','社会反馈',society,
   '查看失业率、生活水平和公司面临的监管压力。','社会与议会','page 6',true)
  if(g.company.tier>=2)add('lobby','hall','议会游说',company,
   '法案表决前，可以游说各方支持或反对提案。','社会与议会','page 6')

  for(const id of D.catalog(g)){
   if(id===D.PRODUCT.CHAT)continue
   const line=g.lines[id],first=line.debut?.rival
   const reason=line.discovery?.source==='market'&&first>=0?g.foes[first].profile.brand[0]+'率先推出了同类产品':
    [...D.requires(id,0).map(p=>p.name+'完成'),...D.paths[id].map(([k,n])=>skills[k]+' ≥'+n)].join('，')
   const job=D.productJob(id)
   const reasonBlocked=D.gate(g,job,true)
   const entry='「'+products[id][5][0][0]+'」'
   const market=markets[products[id][1]][0]+'市场'
   const impact=line.lv||line.run?entry+(line.lv?'已完成。':'研发中。'):
    reasonBlocked?'已发现'+entry+'。'+reasonBlocked+'。':
    D.isChip(id)?'可研发'+entry+'。完成后在算力中心使用。':
    D.isWorld(id)?'可以立项研发'+entry+'。达到奇点后，由你决定它的用途。':
    '可以开发'+entry+'，进入'+market+'。'
   add('line'+id,'project'+job,products[id][0],reason,impact,'产品工坊','project '+job)
  }
  for(const [key,[name,a,x,b,y,effect]] of Object.entries(D.combos)){
   if(D.linked(g,key))add(key,'parcel',name,'已完成「'+D.step(a,x-1).name+'」和「'+D.step(b,y-1).name+'」',effect,'产品组合','combos')
  }
  const robot=D.PRODUCT.LEGION
  if(g.lines[robot].lv)add('defense','project'+D.productJob(robot),'国家防务','机械军团已投入运营',
   '履行防务合同，决定谁有权指挥星核。','查看防务进度','defense')
  if(D.world.canPilot(g,D.PRODUCT.GOVERNMENT))add('pilot','hall','一美元试点','企业智能体已上线，政府开放试点',
   '可以向政府免费开放企业智能体，争取更多用户。','政府合同','pilot '+D.PRODUCT.GOVERNMENT)
  // Keep the feature tied to the current promotion above unrelated discoveries.
  const q=g.queue[0]
  const priority=q?.kind==='stage'?stage:q?.kind==='promotion'?company:null
  if(priority)list.sort((a,b)=>Number(b.reason===priority)-Number(a.reason===priority))
  return list
 }
 // Existing games and trial checkpoints start with their current knowledge.
 // Persist only stable keys. The actual messages always come from the game.
 function track(g,items){
  const ids=items.map(item=>item.id)
  if(!g.guidance){g.guidance={known:ids,pending:[]};return}
  const {known,pending}=g.guidance
  for(const id of ids){
   if(known.includes(id))continue
   known.push(id)
   pending.push(id)
  }
  g.guidance.pending=pending.filter(id=>ids.includes(id))
 }
 return {entries,track}
})()
if(typeof module!=='undefined')module.exports=Unlocks
