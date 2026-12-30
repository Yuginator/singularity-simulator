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
  const stage='四项能力均 ≥'+g.stage*30+'，AI 已达到'+(g.stage===3?'奇点':' '+D.stages[g.stage])
  const live=g.lines.findIndex(t=>t.lv)
  const launch=live>=0?'「'+products[live][0]+'」上线了':'签下首份模型授权合同'
  const result=g.bulletins?.find(b=>b.i<4&&!b.failed&&b.week===g.week-1)
  const discovery=result?skills[result.i]+'研究取得突破，能力从 '+result.before+' 提升到 '+result.after:
   p.breakthrough?'模型能力首次提升':p.industry?launch:'对齐度 '+g.skills[4]+'%，人类控制权 '+g.control+'%'
  const intelligence=p.near?'两项能力 ≥30':g.rights.some(Boolean)?'你向 AI 开放了经营权限':'人类控制权降至 '+g.control+'%'
  const data=p.industry?'page 3 0':'page 3 2'
  const rivals=p.industry?'行业竞争':'全球模型榜'
  if(p.valuation)add('valuation','cash','估值与股权','公司完成了第一笔股权融资',
   '查看公司估值和各股东的持股比例。','资金','shop 0',true)
  if(p.culture){
   add('culture','culture','文化与理念',g.week>=5?'公司运营满 4 周，获得第一个理念点':stage,
    '用理念点选择公司方针。你的选择也会影响 AI 的偏好。','文化与理念','page 5')
   if(p.ideas[1])add('source','project6','开源与闭源',discovery,
    '现在可以决定是否公开模型。','文化与理念','page 5')
   if(p.ideas[0])add('safety','project4','AI 安全与技术乐观主义',p.near?intelligence:'对齐度降至 '+g.skills[4]+'%',
    '现在可以决定优先保障安全，还是加快研发。','文化与理念','page 5')
   for(const issue of D.tree.issues){
    const found=D.tree.evidence(g,issue)
    if(found)add('issue'+issue.key,issue.icon,issue.title,found.reason,
     ({limits:'决定谁有权暂停研究。',rivals:'决定同行能否继续使用你的模型。',tuition:'这项决定会改变私人导师的定价。',link:'合伙人会自己决定是否接入。',legion:'这项决定会改变军团能执行的任务。'})[issue.key],'文化与理念','page 5')
   }
   if(p.near||p.control)add('mind','project0','AI 偏好',intelligence,
    '查看 AI 最看重什么，以及它会优先做哪些工作。','文化与理念','page 5',true)
   if(p.control)add('control','project4','人类控制权',p.asi?stage:g.rights.some(Boolean)?'你向 AI 开放了经营权限':'人类控制权降至 '+g.control+'%',
    '查看你还能控制 AI 到什么程度。控制权归零，你就会失去公司。','文化与理念','page 5',true)
  }
  if(p.alignment)add('alignment','project4','对齐研究',discovery,
   '让 AI 更愿意服从你的决定。','研究院','project 4')
  if(g.compute)add('compute','chip','算力调度',load?.short?'本周需要 '+load.demand+' 张卡，自有 '+load.owned+' 张':'公司首次出现算力缺口',
   '选择优先保障研发还是用户服务，也可以临时租卡。','算力中心','shop 2')
  if(p.industry)add('industry','earth','行业竞争',launch,
   '比较同行的定价和市场份额，洽谈模型授权。','行业竞争','page 3 0')
  if(p.agi)add('agi','project0','自主经营',stage,
   '选择把哪些经营决策交给 AI。','自主经营','plan')
  if(D.canBot(g))add('bots','people','AI 员工',p.agi?stage:'编程助手已能独立完成工程任务',
   '工程师不足时，AI 可以自动补位。每个 AI 岗位占用算力。','工程师','shop 1')
  if(p.asi)add('finance','cash','财务管理',stage,
   '授权后，AI 可以在预算内自行招聘工程师或购买算力。','自主经营','plan')
  if(p.agi&&D.canDelegate(g))add('delegate','project2','自主决策',g.stage===3?stage:'公司采纳了「自主研究」',
   '可以让 AI 根据自己的偏好选择经营目标。','自主经营','plan')
  if(p.revenue)add('revenue','cash','对手收入估算',p.agi?stage:company,
   '比较各家公司的周收入。',rivals,data,true)
  if(p.agi)add('cashflow','journal','对手收支估算',stage,
   '查看对手每周花多少钱、赚多少钱。',rivals,data,true)
  if(p.reserves)add('reserves','cash','对手现金储备',p.asi?stage:'AI 已达到 AGI，推理能力达到 '+g.skills[0]+' 点',
   '查看对手的现金储备和亏损时还能撑几周。',rivals,data,true)
  if(p.asi)add('forecast','flask','模型发布预测',stage,
   '估算对手下一款模型的发布时间。','全球模型榜','page 3 2',true)
  if(p.industry&&p.wide)add('wide','earth','全行业市场份额',p.asi?stage:
   (g.skills[1]<45?company+'，':'')+'感知能力达到 '+g.skills[1]+' 点',
   '查看各家公司在六个市场的份额。','全球市场','page 3 1',true)
  const trend=g.markets.findIndex((_,i)=>p.trend(i))
  if(p.industry&&trend>=0)add('trends','earth','市场份额走势',markets[trend][0]+'市场已有 4 周的份额记录',
   '按周对比你和对手的市场份额。','全球市场','trends',true)

  const crisis=g.jobCrisis?'失业率曾达到 10%':g.reg>25?'对公司的监管升至 '+D.round(g.reg)+' 点':'公司支持率降至 '+D.round(g.support)+'%'
  const society=tier>=2?company:crisis
  const politics=tier>=1?company:g.bill?'议会开始审议《'+D.bills[g.bill.id][0]+'》':p.social?society:'议会已有表决结果'
  if(p.publicOpinion)add('support','people','公司支持率',p.industry?launch:politics,
   '支持你公司的人越多，产品越容易吸引新用户。','项目一览','report',true)
  if(p.politics)add('politics','hall','社会与议会',politics,
   '跟踪议会提案和行业法规，查看哪些限制会影响你的公司。','社会与议会','page 6',true)
  if(p.social)add('social','office','社会反馈',society,
   '查看失业率、生活水平和公司面临的监管压力。','社会与议会','page 6',true)
  if(g.company.tier>=2)add('lobby','hall','议会游说',company,
   '法案表决前，可以游说各方支持或反对提案。','社会与议会','page 6')

  for(const id of D.catalog(g)){
   if(id===D.PRODUCT.CHAT)continue
   const line=g.lines[id],first=line.debut?.rival
   const reason=line.discovery?.source==='market'&&first>=0?D.rivals[first][0]+'率先推出了同类产品':
    D.paths[id].map(([k,n])=>skills[k]+' ≥'+n).join('，')
   const job=D.productJob(id)
   const gaps=D.productNeeds(g,id,0).filter(([k,n])=>g.skills[k]<n)
   const entry='「'+products[id][5][0][0]+'」'
   const market=markets[products[id][1]][0]+'市场'
   const impact=gaps.length?'想用'+entry+'进入'+market+'，还差'+
    gaps.map(([k,n])=>skills[k]+' '+D.round(n-g.skills[k])+' 点').join('、')+'。':
    '可以开发'+entry+'，进入'+market+'。'
   add('line'+id,'project'+job,products[id][0],reason,impact,'产品工坊','project '+job)
  }
  for(const [key,[name,a,x,b,y,effect]] of Object.entries(D.combos)){
   if(D.linked(g,key))add(key,'parcel',name,products[a][0]+'达到第 '+x+' 阶段，'+products[b][0]+'达到第 '+y+' 阶段',effect,'产品组合','combos')
  }
  const gov=D.PRODUCT.GOVERNMENT,robot=D.PRODUCT.ROBOTICS
  if(g.lines[gov].lv>=6&&p.politics)add('veto','hall','否决提案','政务助手已完成「AI 内阁」',
   '可以在表决前否决议会提案。','社会与议会','page 6')
  if(g.lines[gov].lv===D.maxLevel)add('decree','hall','直接立法','政务助手已完成「机器主权」',
   '可以绕过议会，直接颁布或废止法律。','直接立法','powers '+gov)
  if(g.lines[robot].lv===D.maxLevel)add('brigades','project12','调遣军团','工业机器人已完成最后一个研发阶段',
   '在工业机器人页面分派军团，每座城市留守一支。','调遣军团','powers '+robot)
  if(D.world.canPilot(g,D.PRODUCT.GOVERNMENT))add('pilot','hall','一美元试点','政务助手已上线，政府开放试点',
   '可以向政府免费开放政务助手，争取更多用户。','政府合同','pilot '+D.PRODUCT.GOVERNMENT)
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
