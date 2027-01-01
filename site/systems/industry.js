// Company identity lives in the save. Market IDs are stable only within one run.
const RivalWorld=(()=>{
 const rules=typeof module!=='undefined'?require('./model.js'):ModelRules
 const {IDEA}=typeof module!=='undefined'?require('../content/policy.js'):GamePolicy
 const tree=typeof module!=='undefined'?require('../values.js'):ValueTree
 const {PRODUCT:P,MARKET}=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
 const sectors=[
  ['消费应用',0,1,['X3','C5','G4','D4']],
  ['智能教育',1,0,['X10','T3']],
  ['医疗科技',2,1,['X13','X11','X7']],
  ['工业自动化',3,2,['X1','X14','B3']],
  ['前沿科研',4,0,['X9','X11','R4']],
  ['企业服务',MARKET.INDUSTRY,2,['X12','N3']],
  ['数字娱乐',MARKET.ENTERTAINMENT,1,['G4','D4','G3']],
  ['国防科技',MARKET.GOVERNMENT,2,['X14','P4']],
  ['开发工具',3,3,['A4','X12']]
 ]
 const stems='白鹭 逐光 北辰 云岫 远帆 澄海 格物 南星 岩松 浮光 霁月 木棉 千舟 明河 青禾 方舟 群青 拾贝 观潮 远山 青空 千屿 松塔 百川'.split(' ')
 const models='潮汐 晨星 经纬 脉冲 萤火 远望 天琴 星尘 织云 沙丘 极光 霜华 弧光 回声 繁星 松果 雨燕 司南'.split(' ')
 const suffix=['智能','科技','算法','实验室','计算','研究院']
 function generate(seed){
  // Isolate generation from player events, interviews and each rival's later rolls.
  let state=seed>>>0
  const int=n=>{
   state=(state+0x9e3779b9)>>>0
   let x=Math.imul(state^(state>>>16),0x21f0aaad)
   x=Math.imul(x^(x>>>15),0x735a2d97)
   return Math.floor(((x^(x>>>15))>>>0)*n/4294967296)
  }
  const pick=a=>a[int(a.length)]
  const shuffle=items=>{
   const a=items.slice()
   for(let n=a.length;n>1;n--)a.push(...a.splice(int(n),1))
   return a
  }
  const firms=shuffle(stems),brands=shuffle(models),indices=shuffle(sectors)
  const incumbents=shuffle([0,1,2,3,4,5]).slice(0,2+int(2))
  const logos=new Set()
  return firms.slice(0,6).map((stem,i)=>{
   // At least four specialties, with room for multiple rivals in a hot sector.
   const [style,home,skill,targets]=i<4?indices[i]:pick(sectors)
   const secondary=pick(sectors.filter(s=>s[1]!==home))
   const goals=[...new Set([pick(targets),pick(secondary[3]),...shuffle(targets),pick(pick(sectors)[3])])].slice(0,4)
   const seller=incumbents.includes(i),tier=seller&&int(4)>0?1:0
   const capital=tier?2+int(2):int(3)
   const cash=[280,780,1600,4000][capital]+int([320,720,1800,4800][capital])
   const period=7+int(6),power=15+int(10)+capital
   const brand=[stem+pick(suffix),brands[i],style,home,period,period-4+int(3)]
   const funding=[cash,1+capital+int(3),3+capital+int(6),int(3)?0:4,120+capital*100]
   const market=[48+int(33),46+int(33)+tier*6]
   const training=[skill,pick([0,1,2,3].filter(j=>j!==skill))]
   const hardware=shuffle(['H2','H3',...(home===3||int(3)===0?['H4']:[])])
   const active=shuffle([int(2),2+int(2),4+(int(4)?Number(home!==4):int(2))]).slice(0,1+int(2))
   let logo
   do logo=0x2002|int(32768);while(logos.has(logo))
   logos.add(logo)
   return {power,gen:1,next:period-2,profile:{brand,goals,funding,market,training,hardware,logo,tier,seller},
    ethos:{active,history:[]}}
  })
 }
 // The fixed tutorial saves describe particular firms and trades. They use the
 // same decision functions as generated firms, with reproducible starting data.
 const rivals=[
   ['顶峰实验室','Apex','闭源旗舰',4,11,7],['云渊科技','澜','开源社区',1,8,5],['矩阵集团','M','企业渠道',0,10,6],
   ['映界','Prism','工业视觉',3,9,6],['月港研究所','Luna','医学研究',2,13,9],['车库联盟','Seed','公共服务',5,7,4]]
 function reference(i){
  // Training bias and commercial destinations in priority order.
  const strategies=[
   [0,2,['X9','X11','X13','R4']],     // frontier labs
   [3,0,['X10','C5','X11','T3']],     // education
   [2,3,['X12','X1','X14','N3']],     // enterprise
   [1,2,['X3','D4','X6','G3']],       // consumer robotics
   [1,0,['X13','X11','X10']],    // medicine
   [2,3,['X14','X1','X12','P4']]      // manufacturing
  ]
  const market=[[78,56],[69,60],[60,86],[58,66],[82,46],[50,64]]
  const funding=[
   [3000,5,13,0,500],[800,2,5,0,320],[10000,8,11,10,0],
   [1200,3,6,0,350],[1500,4,9,5,350],[200,1,2,0,120]
  ]
  const hardware=[
   ['H3','H2'],['H2'],['H4','H2','H3'],['H2','H4'],['H2','H3'],['H2']
  ]
  const [a,b,goals]=strategies[i]
  const profile={brand:rivals[i].slice(),market:market[i],funding:funding[i],hardware:hardware[i],goals,training:[a,b],seller:i===1||i===2,tier:0}
  return {gen:1,next:rivals[i][4]-2,power:26-i*2,profile,ethos:{active:[[3],[2],[5],[5],[4],[2]][i],history:[]}}
 }
 // A review needs actual evidence. Resolve at most one new question at a time.
 function develop(g,r,i,rng,record){
  const {active,history}=r.ethos
  if(g.week<(history.at(-1)?.week??0)+6)return
  const has=id=>tree.has(r,id),live=id=>r.portfolio.find(t=>t.id===id)?.lv||0
  const f=r.business.last,losing=rules.recurring(f)<0
  const behind=g.foes.some(o=>!o.business.closed&&o.power>r.power+5)
  const decisions=[
   [IDEA.RESEARCH,IDEA.PRODUCT,r.portfolio.length&&f?.sales>0,losing?'产品有了收入，公司仍在亏损':'产品开始创收',losing?.23:behind?.77:.47],
   [IDEA.OPEN,IDEA.CLOSED,r.gen>=2,behind?'新模型仍落后同行':'新一代模型发布',behind?.73:.34],
   [IDEA.SAFETY,IDEA.OPTIMISM,r.reg>=28||r.gen>=3,r.reg>=28?'监管压力上升':'模型已迭代至第三代或以上',r.reg>=28?.85:behind?.24:.52],
   [IDEA.FIRST,IDEA.QUALITY,(has(IDEA.RESEARCH)||has(IDEA.PRODUCT))&&r.portfolio.some(t=>t.lv>=2),'推出产品升级版',has(IDEA.PRODUCT)||losing?.72:.28],
   [IDEA.HUMAN_FIRST,IDEA.AUTONOMY,(has(IDEA.SAFETY)||has(IDEA.OPTIMISM))&&r.stage>=1,'模型达到 AGI',has(IDEA.SAFETY)?.86:.14],
   [IDEA.INHERIT,IDEA.PRIVATE,(has(IDEA.OPEN)||has(IDEA.CLOSED))&&(r.fulfilledUntil||r.gen>=4),r.fulfilledUntil?'模型授权到期':'模型已迭代至第四代或以上',has(IDEA.OPEN)||r.fulfilledUntil?.84:.21],
   [IDEA.ACCESS,IDEA.TUITION,(has(IDEA.RESEARCH)||has(IDEA.PRODUCT))&&live(P.TUTOR)&&(g.unemployment>=10||live(P.CODE)>=3),'转岗学员需要培训',losing?.1:has(IDEA.SAFETY)?.8:.42],
   [IDEA.USERS,IDEA.LABS,(has(IDEA.INHERIT)||has(IDEA.PRIVATE))&&r.hardware?.H1,'完成首款芯片设计',has(IDEA.PRODUCT)||f?.usage>f?.research*2?.8:.22]
  ]
  for(const [a,b,ready,reason,chance] of decisions){
   if(!ready||has(a)||has(b))continue
   const id=rng(r)<chance?a:b
   active.push(id)
   history.push({week:g.week,id,reason})
   record(g,i,'idea',id)
   break
  }
 }
 return {generate,reference,count:rivals.length,develop}
})()
if(typeof module!=='undefined')module.exports=RivalWorld
