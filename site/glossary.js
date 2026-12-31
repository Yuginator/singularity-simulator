// Help is shared by the roster, the decision panels and the reference menu.
const glossary={
 '教团信徒':['把 AI 奉为神明的伴侣用户','按实际获得服务的伴侣用户计算。完成 Hivemind 后，部分用户每周加入。低价或免费能加快入教。信徒不会转投竞品。每 '+headcount(IV.audience.people(0,250))+' 名信徒使游说效果 +0.5 点 / 周，最多 +3 点 / 周。改选理念会失去一半信徒。'],
 '延寿覆盖':['接受治疗的用户数','按实际用得起、能得到服务的人数计算。收费越高，越难靠延寿服务赢得支持。'],
 '直属军团':['听命于你的机械部队','每 3 周新编一支军团。每座城市永久驻留一支。驻军可豁免限售和市场公平法，救援队则负责恢复公共服务。'],
 '认同学生':['认同 AI 理念的学生','神经教育完成后，学生能降低失业引起的反对，增强游说，并按星核偏好强化一项效果。改选理念路线会失去四分之一的认同学生。'],
 '神经学习':['董事共享知识','人类负责人工作时，每项能力都取全体董事中的最高值。个人特质和理念仍然独立。'],
 '推理研究速度':['信息市场的用户越多，推理研究越快','推出个人助理后，推理研究至少加快 5%。信息市场的用户覆盖率越高，加速越多，最高 15%。'],
 '感知研究速度':['科研市场的用户越多，感知研究越快','完成深空探测器后，感知研究至少加快 5%。科研市场的用户覆盖率越高，加速越多，最高 15%。'],
 '产品发现':['研究突破，或跟进对手','研究提升能力，产品解锁后续项目。对手首发能降低能力要求，前置产品仍需自己完成。'],
 '首发优势':['先上线的公司获得 13 周优势','首发产品的获客能力 +50%，同期跟进的同类产品 −25%。'],
 '周收入':['本周预计产品收入','多款产品共用一个市场时，按各自争取新客户的能力估算收入。'],
 '周投入':['研究方向每周花多少钱','包括实验费用、负责人和员工的工资、算力费。项目账单里可查开工费和累计投入。'],
 '周成本':['产品每周花多少钱','包括研发费、负责人和员工的工资、机房和推理费。开工费和发布费另计入累计投入。'],
 '周净利':['每周能赚多少钱','产品周收入减去这条产品线的周成本。公司还要扣掉研究院投入和公共开支。累计盈亏见项目账单。'],
 '公共开支':['没有计入具体项目的费用','待命员工和董事的薪酬、闲置算力、自我改进、日常运营及政策费用。'],
 '求知':['希望 AI 学得更多','「求知」排第一时，星核会先提升最弱的能力。'],
 '关怀':['优先照顾民生','「关怀」排第一时，星核会先提升感知，优先接手医疗和教育。你让它管钱时，它会帮工人转岗。'],
 '扩张':['优先扩大市场','「扩张」排第一时，星核会先提升执行能力。'],
 '研究':['合伙人的科研能力','负责研究院项目时，提高实验速度和成功率。'],
 '工程':['开发产品的能力','担任产品负责人时，加快这条产品线的研发。'],
 '商业':['把产品卖给更多客户','担任产品负责人时，每周能争取更多市场份额。'],
 '组织':['协调团队的能力','无论负责实验还是产品，都能加快研发。'],
 '代表作':['这款产品让负责人出了名','技术演示或全球发布会大获成功，就会成为代表作。由本人再次发布这款产品时，能吸引更多人。离职后，产品的获客能力下降 8 周。'],
 '发布效果':['上线后观察 4 周','曝光逐周减弱。实际获客和竞品评分决定口碑，预算越高、名气越大，外界的期待也越高。'],
 '声望':['个人在业内的名气和口碑','影响日常获客和发布曝光。70 起为明星，90 起为行业传奇，能吸引更优秀的应聘者。发布失利或实验失败会降低声望。'],
 '个人理念':['合伙人希望星核重视什么','只有负责正在进行的研发时，合伙人才会让对应偏好每周增加 0.3 点。卸任后停止影响。'],
 '偏好':['星核自己想做什么','分数最高的一项决定星核怎么使用已获得的权限。合伙人、事件和公司理念都会影响偏好。'],
 '授权范围':['你允许它做什么','在总部设置自主经营。人事任免和自我改进须经董事会表决。'],
 '自我改进':['让星核自己研究','运行时占用 4 卡，研制出训练芯片后占用 2 卡。行业停研时暂停并归还算力。基础提升为每 4 周 5 点，ASI 起每 8 周 2 点。航天材料和公司理念能增加提升幅度。每次都会降低对齐度。'],
 '人事任免':['让星核接手团队','星核先带 1 个项目。执行达到 45 可带 2 个，ASI 可带 3 个，AI 管理层再加 1 个，奇点后不限。星核不会接管手动项目或承诺给合伙人的岗位。'],
 '对齐度':['星核愿不愿意服从你','AGI 起，对齐度 <60% 时每周损失控制权，≥75% 时每周恢复 0.6 点。ASI 起，对齐度 <60% 时会拒绝交还权限。可通过对齐研究恢复。'],
 '人类控制权':['你还能不能做最后的决定','奇点后可交权。全自动经济还须赢得表决。控制权和对齐度均 <60% 时，ASI 可能绕过审批。交权前控制权归零时失败。监督董事和对齐研究可以恢复控制权。'],
 '用户数':['各行业的活跃账户合计','同一行业的多款产品共用一批客户。跨行业使用会分别计数。'],
 '年化营收':['最近 4 周平均收入 × 52','包括产品收入、合同款和授权费。融资和一次性收入不计入。'],
 '用户覆盖率':['整个行业中使用你家产品的比例','行业 AI 渗透率 × 你的市场份额。晋级需要同一批行业连续达标，连续 13 周不达标会降一级。'],
 'AI 渗透率':['行业里有多少人在用 AI','行业里最强的在售模型决定 AI 能普及到什么程度。'],
 '行业周净利':['这个行业每周赚多少钱','把本行业所有产品的周净利加起来。已扣除产品成本。研究院和公司公共开支另算。'],
 '产品竞争力':['公司最强产品的得分','模型能力占 40%，产品等级占 25%，性价比占 15%，公众信任和商业能力各占 10%。点公司查看每款产品的分数。'],
 '新客选择':['有意选择这家公司的新客占比','按各款产品的竞争力、首发优势和政策计算。实际新增还受推广速度和算力限制。'],
 '模型能力':['这款产品能解决多难的问题','产品主能力占 62%，四项能力平均分占 38%。各家公司都用同一套算法。'],
 '产品等级':['产品已经做到哪一步','按最新产品的研发难度计分，最高 100 分。成熟的产品更容易留住老客户。'],
 '性价比':['同样的价格，客户能得到多少服务','效率越高、价格越低，性价比越高。最高 100 分。'],
 '公众信任':['客户对公司的信任程度','你的分数取自公众支持率。信任度越高，老客户越愿意留下。'],
 '商业能力':['团队能否把产品卖出去','没有负责人时为 50 分。负责人的商业和声望越高，评分越高。商业奇才额外提高获客能力。'],
 '行业降价':['同行压低了售价','对手在售产品的模型能力 >40 时，行业售价逐步下降，最多降 42%。周收入已经扣除这部分。'],
 '公司份额':['使用 AI 的客户中有多少选了你','份额 >50% 时获得行业奖励，≤50% 时失去奖励。'],
 '获客能力':['客户有多愿意选你的产品','翻倍会让更多新客户和换产品的人选你。实际份额还取决于对手和老客户的留存。'],
 '主导市场':['公司份额 >50%','悬停或点击市场卡片底部的奖励，查看具体效果。'],
 '公众支持':['公众有多支持你的公司','支持率越高，获客越容易。失业潮中，哪家公司替代的岗位多，哪家更容易遭到抵制。免费或低价服务能赢得支持。'],
 '监管强度':['政府对你公司的监管力度','主导市场、替代大量岗位或让 AI 越权会引来审查。留任人类董事能减轻压力。监管压力 >25 时，获客变难。每家公司单独计算。'],
 '行业监管':['全行业共同遵守的法律','根据生效法律显示。具体限制和费用见下方的法律清单。同一项法律也适用于竞争对手。'],
 '预计赞成票':['议会共 100 席，51 席通过','派系影响力决定席位。表态、游说和承诺会改变预计票数，表决当天最多浮动 4 票。'],
 '失业率':['找不到工作的人占劳动力的比例','各家公司推广自动化产品，岗位会逐渐减少。职业培训能帮助转岗，但可选岗位太少时，效果会减弱。'],
 '生活水平':['居民的基本需求能满足多少','居民能自己负担的部分，加上各家公司用免费、低价服务补上的部分。服务覆盖越广，失业越不容易引发抵制。算力不足会削弱效果。'],
 '普惠服务':['靠免费或低价服务满足的需求','包括各家公司提供的教育、医疗、日用品等。按实际用户、产品阶段和服务率计算。它能保障生活，但不会增加居民的现金收入。'],
 '消费能力':['居民还能负担多少日常开支','就业平稳时为 100%。失业越多，居民越容易退订。再就业基金和基本收入能缓解消费下滑。'],
 '经济影响':['与就业平稳时的同款产品相比','付费产品显示同样一批用户的订单变化，免费产品显示获客吸引力的变化。经济下行时，企业起初会增加自动化采购，后来也会削减订单。'],
 '本公司占比':['你的产品替代了多少岗位','在所有被 AI 替代的岗位中，你的产品占了多少。占比越大，就业恶化时你受到的抵制越强。'],
 '满意度':['合伙人对公司的看法','满意度 <50 才可能在季度末辞职。'],
 '监督董事':['没有带队的合伙人或投资董事','每人每周提供 0.2 点控制权和 0.2 点公众支持。合伙人照常领薪，投资董事免薪。创始人不计入加成。'],
 'AI 员工':['用算力代替人手','达到 AGI 或完成「Software Factory」后可自动补位。每名占 2 卡，效率 ≥60 或完成「AI 员工」后占 1 卡。推理芯片再节省约 30%，按项目取整。可切换用工方式，工程师留任并继续领薪。'],
 'AI 负责人':['由星核亲自带队','推理影响研发速度和成功率，感知影响商业能力。每个项目研发或运营时占 2 卡，停工且未上线时不占卡。'],
 '工程师':['还能派去研发的员工','研发中不能调走人手。项目受阻时，人手会自动归还。'],
 '算力':['研发可调 / 总算力','云卡和自有卡都可用于研发。云卡按周收费，退租后停收。调给研发可能降低服务率。红色表示总需求已超出容量。'],
 '公司估值':['投资人眼里公司值多少钱','技术实力、模型排名、智能阶段、市场覆盖、近期收入和增长决定业务价值。每季度投资环境会变化。加上现金得到公司估值，各家报价略有不同。'],
 '股东表决':['按实际持股比例投票','解除普通董事需持股过半支持。把人事决策交给 AI 的理念需至少 ⅔ 股权支持。未归属股份由创始人投票。'],
 '回购溢价':['按股份现值多付的钱','回购价 = 当前估值 × 股东持股比例 ×（1 + 溢价）。融资满 13 周才可整笔回购。'],
 '预留资源':['只限制 AI 新增的投入','发工资、付维护费和手动开项目时，仍然可以使用预留资源。'],
 '研发占用':['项目开工后锁定人手和算力','用户挤占算力时，原配置仍然保留。缺少开工条件时，资源自动归还。'],
 '招募':['每 3 周来一名候选人','理念相近或答应让对方带队，周薪可能更低。只能还价一次。'],
 '调任':['每人只能负责一个项目','调任后，原项目保留进度，负责人空缺。卸任后留在董事会。'],
 '投资董事':['投资机构派来的董事','监督期间免薪，带队时领薪。满意度 <50 时不接受新岗位，季末可能辞职。机构保留席位并另派代表。'],
 '分摊规则':['同一市场的客户按产品吸引力分配','推理费按客户占比分摊，收入按各自的售价计算。免费产品只产生费用。'],
 '能力分':['模型排名依据','按推理、感知、执行、效率的平均分排名。四项都达到 30、60、90 分时，分别进入 AGI、ASI、奇点。'],
 '资金':['现金透支时可紧急融资','已有三家投资机构时，再透支就会破产。'],
 '预计总投入':['开工费加预计研发费','按当前工期估算，最后一周按实际工期付费。工资和机房维护费另计。'],
 '现场周期':['工期里不能靠加人缩短的部分','试用、建设和部署都需要时间。增加人力、算力或更换负责人可以加快开发。停电仍会拖慢整个项目。'],
 '自动续研':['产品会自己研发下一阶段','沿用原班人马，不足时补到下阶段最低配置。现场周期 ≥6 周时，续研前需留够 4 周研发费。条件不足则归还资源，等条件满足再开工。'],
 '成功率':['本次实验能否成功','实验失败不退费，下一次有成功率加成。产品开发不会随机失败。'],
 '对齐':['专门研究星核如何接受人类的决定','这项研究同时恢复对齐度和人类控制权，不计入智能阶段的四项能力。'],
 '推理':['分析复杂问题','决定编程、科研、对话和教育产品能开发到哪个阶段。'],
 '感知':['理解图像和情感','提高医疗和情感类产品的竞争力。'],
 '执行':['用工具完成任务','决定政务和工业自动化产品能开发到哪个阶段。'],
 '效率':['用更少算力完成同一件事','同样多的用户需要更少的算力，推理费也更低。效率 ≥60 时，AI 员工的算力占用减半。'],
 '普通 AI':['星核的起点','推理、感知、执行、效率均 ≥30 后，成长为 AGI。'],
 'AGI':['通用人工智能','四项能力均 ≥30。在总部点「自主经营」，可让星核安排负责人、开项目和调配资源。'],
 'ASI':['超级人工智能','四项能力均 ≥60。可授权星核招人、采购算力。对齐度过低时，星核会拒绝交权。'],
 '奇点':['四项能力均 ≥90','可以让星核自选经营目标。在总部查看文明项目。全自动经济还须完成推广和表决。'],
 '自动化新增失业':['本周因 AI 取代工作而增加的失业','受行业普及程度、公司份额和产品类型影响。减少新增失业不会直接让已经失业的人找到工作。'],
 '研发速度':['团队每周能完成多少工作','100% 表示按基础工期完成。增加人手、算力或派合适的负责人都能缩短工期。'],
 '推理费':['运行产品要付的算力费','模型越强、客户越多，推理越贵。提高效率能降低这笔费用，机房维护费另算。'],
 '游说':['花时间影响议员投票','每项提案最多游说 8 周，费用随最近四周的销售额变化，每周至少 $10K。暂停会保留进度。']
}
const discoveries={'推理研究速度':[0,2],'感知研究速度':[4,4],
 '教团信徒':[15,1],'延寿覆盖':[3,5],'直属军团':[14,1],'认同学生':[2,1],'神经学习':[2,2]}
// Tooltips for a visible action always work, even before its full report opens.
function access(){return D.tree.progress(g,devMode)}
const termGroups={
 near:['偏好'],agi:['ASI','人事任免','授权范围','自我改进','预留资源','AI 负责人'],asi:['奇点'],
 control:['人类控制权'],alignment:['对齐','对齐度'],publicOpinion:['公众支持'],
 politics:['行业监管','预计赞成票'],social:['失业率','生活水平','普惠服务','消费能力','经济影响','本公司占比','监管强度','自动化新增失业'],
 industry:['分摊规则','获客能力','发布效果','行业周净利','产品竞争力','新客选择','产品等级','性价比','公众信任','商业能力','行业降价','公司份额','主导市场','AI 渗透率'],
 valuation:['股东表决','回购溢价','投资董事']
}
function knownTerm(key,p=access()){
 if(!devMode){
  if(Object.entries(termGroups).some(([k,terms])=>terms.includes(key)&&!p[k]))return false
  if(key==='游说'&&g.company.skyline<2)return false
  if(key==='AI 员工'&&!D.canBot(g))return false
 }
 const gate=discoveries[key]
 return devMode||!gate||lv(g,gate[0])>=gate[1]
}
function definition(key){
 const entry=glossary[key]
 if(devMode)return entry
 const brief={
  '奇点':'可以授权星核自己决定经营目标。在总部查看文明项目和终局进度。',
  '人类控制权':'归零时你将失去公司。任命监督董事或研究对齐，都能帮你拿回控制权。',
  'AI 员工':'可让 AI 补位或优先上岗。每名 AI 基础占用 '+D.aiCost(g)+' 卡。'+(D.unlocked(g,'H2')?'推理芯片再节省约 30%。':''),
  '自我改进':'让星核自己研究。运行时占用 '+D.selfCost(g)+' 卡，停研时归还。',
  '教团信徒':'部分伴侣用户会加入教团。他们不会转投竞品，还会帮你游说议员。',
  '认同学生':'认同星核理念的学生人数。',
  '延寿覆盖':'按实际接受治疗的人数估算。',
  '首发优势':'首发产品更容易吸引新客户，跟进的同类产品暂时处于劣势。',
  '产品竞争力':'客户更看重模型能力和产品成熟度，也会考虑价格、口碑和服务。',
  '模型能力':'产品最依赖的能力占比最高，其余能力也计入评分。',
  '个人理念':'合伙人带队研发时，会让星核逐渐认同自己的理念。'
 }[key]
 return brief?[entry[0],brief]:entry
}
for(const [name,t] of Object.entries(IV.traits))glossary[name]=[name,t.desc]
function moodHelp(k){
 const m=g.morale[k]
 if(!m&&k!=null)return '<b>入职满意度 75</b>'
 if(!m)return '<b>满意度与季末离职概率</b>'+
  '<div class="changes">'+D.moraleBands.map(([min,name,p],i)=>'<div><span>'+min+'–'+(i?D.moraleBands[i-1][0]-1:100)+'　'+name+'</span><b>'+p+'%</b></div>').join('')+'</div><small>「忠诚」使离职概率减半。</small>'
 const value=m.value,chance=D.quitChance(g,Number(k))
 const history=m.history.filter(([,n])=>n).map(([week,n,event])=>'<div><span>第 '+week+' 周 · '+event+'</span><b class="'+(n>0?'green':'red')+'">'+signed(n)+'</b></div>').join('')
 const risk=value>=50?'':
  '第 '+Math.ceil(g.week/13)*13+' 周末离职概率 '+chance+'%'+(D.traitBonus(g,k,'loyal')?'（忠诚已减半）':'')
 return '<b>'+g.candidates[k][0]+' · '+value+'/100　'+D.mood(value)[1]+'</b>'+
  (history?'<div class="changes">'+history+'</div>':'')+(risk?'<span class="red">'+risk+'</span>':'')
}
function traitHelp(t){
 const reactions=Object.entries(t.react||{}).map(([event,n])=>{
  const extra=D.common[event]?'额外 ':''
  return '<div><span>'+D.moments[event]+'</span><b class="'+(n>0?'green':'red')+'">满意度 '+(devMode?extra+signed(n):n>0?'上升':'下降')+'</b></div>'
 })
 return '<span>'+t.desc+'</span>'+(t.benefit?'<b class="green">'+t.benefit+'</b>':'')+(reactions.length?'<div class="changes">'+reactions.join('')+'</div>':'')
}
function term(key,text=key,person=false){
 if(text==='公众支持')text='公司支持率'
 if(text==='监管强度')text='对本公司的监管'
 if(!Object.hasOwn(glossary,key))return text
 return '<span class="term" role="button" tabindex="0" data-term="'+key+'"'+(person!==false?' data-person="'+person+'"':'')+' aria-label="'+text+'，查看解释">'+text+'</span>'
}
const belief=(v,person=false)=>term(motives[v],motives[v],person)
function helpBody(key,person){
 if(key==='满意度')return moodHelp(person)
 if(D.traits[key])return traitHelp(D.traits[key])
 const [short,desc]=definition(key)
 if(key==='声望'){
  const h=g.reputation?.[person]
  const details=h?.events.length&&People.matches(g,person,h)?'<div class="changes">'+h.events.map(e=>
   '<div><span>第 '+e.week+' 周 · '+e.reason+'</span><b class="'+(e.delta>0?'green':'red')+'">'+signed(e.delta)+'</b></div>').join('')+'</div>':''
  const rank=g.candidates[person]?.[1]?.[4]
  return '<b>'+(rank==null?short:D.launches.fame(rank)+' · 声望 '+rank)+'</b><span>'+desc+'</span>'+details
 }
 const who=person===''?'合伙人':g.candidates[person]?.[0]
 const impact=who?'<em>'+who+'带队研发时，星核的「'+key+'」'+(devMode?'每周 +0.3 点':'会逐渐增强')+'。</em>':''
 return ('<b>'+short+'</b><span>'+desc+'</span>'+impact).replaceAll('星核',g.name)
}
function manual(){
 const p=access()
 popup('概念速查','<input id="findTerm" class="wide" type="search" placeholder="搜索概念，例如「求知」" aria-label="搜索概念"><div id="definitions">'+
 guideDefinitions()+Object.keys(glossary).filter(key=>knownTerm(key,p)&&!guideEntries.some(item=>item.title===key)).map(k=>'<details><summary>'+k+'</summary><div>'+helpBody(k,motives.includes(k)?'':undefined)+'</div></details>').join('')+'</div><small id="noTerm" hidden>没有匹配的概念</small>')
 $('findTerm').focus({preventScroll:true})
 $('findTerm').oninput=e=>{
  let any=false
  for(const d of document.querySelectorAll('#definitions details')){
   d.hidden=!d.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase())
   if(!d.hidden)any=true
  }
  $('noTerm').hidden=any
 }
}
function installHints(){
 const tip=document.createElement('div')
 tip.id='explain';tip.setAttribute('role','tooltip')
 let target,pinned=false
 function hide(){
  target?.removeAttribute('aria-describedby')
  target=null;pinned=false;tip.remove()
 }
 function show(el,pin=false){
  if(el!==target)hide()
  target=el;pinned=pin
  const k=el.dataset.term||el.dataset.help
  const reason=el.dataset.reason
  tip.classList.toggle('exactUSD',!!reason||!!el.dataset.usd||!!el.dataset.tip)
  const cash=el.matches('#stock [data-do="shop 0"]')
  tip.classList.toggle('cashHint',cash)
  const stock=el.closest('#stock')
  tip.classList.toggle('loadHint',!!stock&&!cash)
  if(reason)tip.textContent=reason
  else if(el.dataset.reward!=null)tip.innerHTML=rewardHelp(Number(el.dataset.reward))
  else if(stock&&!cash){tip.innerHTML=resourceHint(k==='工程师');draw(tip)}
  else if(cash){
   tip.innerHTML='<div class="cashHintTitle">资金　'+dollars(g.cash,false,exactUSD)+'</div>'+
    weeklyRanking(weeklyBreakdown(D.operations(g)))
   draw(tip)
  }else if(el.dataset.tip)tip.textContent=el.dataset.tip
  else if(el.dataset.usd){
   tip.textContent=el.dataset.usd
   // Only link to read-only detail views. Tapping a price must never confirm a purchase.
   const action=pin?el.closest('button')?.dataset.do:''
   const link=action?.startsWith('ledger ')?'项目账单':action==='accounts'?'公司收支':action==='shop 0'?'公司资金':''
   if(link)tip.insertAdjacentHTML('beforeend',B(action,link+' ›','link'))
  }else tip.innerHTML='<strong>'+(D.traits[k]?D.traits[k].icon+' ':'')+k+'</strong>'+helpBody(k,el.dataset.person)
  tip.classList.toggle('pinned',pin)
  const layer=dialog.open?dialog:document.body
  layer.append(tip)
  el.setAttribute('aria-describedby',tip.id)
  const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight
  // Leave the whole partner row visible, including their position and pay.
  const anchor=el.closest('.memberline,.recruit,.listItem')?.getBoundingClientRect()||r
  const top=anchor.bottom+8+h>innerHeight-8?anchor.top-h-8:anchor.bottom+8
  tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+(r.width-w)/2))+'px'
  tip.style.top=Math.max(8,Math.min(innerHeight-h-8,top))+'px'
 }
 // Keep a tap inside the explanation from blurring the label and hitting a choice below it.
 tip.addEventListener('pointerdown',e=>e.preventDefault())
 document.addEventListener('pointerdown',e=>{
  const el=e.target.closest('[data-reason]')
  if(el&&e.pointerType!=='mouse'){
   // Native disabled controls otherwise shift focus to the dialog and dismiss the hint.
   e.preventDefault()
   show(el,true)
  }
 })
 document.addEventListener('pointerover',e=>{
  const el=e.target.closest('[data-reason]')||e.target.closest('[data-usd],[data-term],[data-help],[data-tip]')
  if(el&&el!==target&&e.pointerType==='mouse')show(el)
 })
 document.addEventListener('pointerout',e=>{
  if(target&&!pinned&&target.contains(e.target)&&!target.contains(e.relatedTarget))hide()
 })
 document.addEventListener('focusin',e=>{
  const el=e.target.closest('[data-reason]')||e.target.closest('[data-usd],[data-term],[data-help],[data-tip]')
  if(el&&el!==target)show(el)
  else if(!el)hide()
 })
 document.addEventListener('focusout',e=>{if(e.target===target)hide()})
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-reason]'))return
  const el=e.target.closest('[data-term],[data-usd]')
  // Mouse users already have hover. Leave clicks on the surrounding controls intact.
  if(!el||el.dataset.usd&&el.closest('button')&&e.pointerType==='mouse'){hide();return}
  e.preventDefault();e.stopImmediatePropagation()
  if(target===el&&pinned)hide()
  else show(el,true)
 },true)
 document.addEventListener('keydown',e=>{
  const el=e.target.closest('[data-term]')
  if(el&&['Enter',' '].includes(e.key)){e.preventDefault();el.click()}
  if(e.key==='Escape'&&target&&!target.dataset.tip){e.preventDefault();hide()}
 })
 // A pending document scroll can arrive just after pointerover. Keep the
 // explanation attached only while the pointer still rests on its anchor.
 document.addEventListener('scroll',e=>{
  if(!target||e.target===tip)return
  if(!pinned&&target.isConnected&&target.matches(':hover'))show(target)
  else hide()
 },true)
 window.addEventListener('resize',hide)
 dialog.addEventListener('close',hide)
 new MutationObserver(records=>{
  if(target&&(!target.isConnected||records.some(r=>r.target===target&&r.attributeName==='data-reason')))hide()
 }).observe(document.body,{subtree:true,childList:true,attributeFilter:['data-reason']})
}
