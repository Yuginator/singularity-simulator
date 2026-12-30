// IDs 0–5 are also used by interviews and industry relations. An issue records
// the week and evidence that opened it, not a weekly obligation to answer it.
const ValueTree=(()=>{
const progress=typeof module!=='undefined'?require('./core/progression.js'):Progression
const {PRODUCT:P,products}=typeof module!=='undefined'?require('./content/catalog.js'):GameCatalog
const active=g=>g.ethos?.active??[]
const has=(g,id)=>active(g).includes(id)
const roots=['研究有风险，先做什么？','要公开模型权重吗？','科研和产品，谁先拿预算？']
const groups=['实验室','模型','产品']
const issues=[
 {key:'limits',group:0,icon:'project4',title:'谁能叫停实验？',choices:[7,9],
  discover(g){
   if(!g.stage)return
   if(g.skills[4]<80)return '对齐度跌到 '+Math.round(g.skills[4]*10)/10+'%，研究院要求暂停实验。'
   if(g.ethos.rewrite)return '星核第一次自己改写了模型。下一次还要等人签字吗？'
   if(has(g,0)&&g.labs[4].lv)return '评测组做完了对齐实验。他们想知道，下次发现风险时能不能直接叫停。'
   if(g.stage>=2)return '星核已经成为 ASI。评测组跟不上它的研究速度了。'
  }},
 {key:'rivals',group:1,icon:'project0',title:'允许同行训练新模型吗？',choices:[10,11],
  discover(g){
   if(has(g,2)&&g.foes.some(r=>!r.business.closed&&r.gen>=2)&&g.stage)return '同行已经推出第二代模型。开源社区希望拿到我们的训练记录。'
   if(g.foes.some(r=>r.deal?.kind==='sell'))return '同行买下了模型使用权。授权到期后，还继续合作吗？'
   if(g.foes.some(r=>!r.business.closed&&r.gen>=3)&&g.lines.some((t,id)=>t.lv>=Math.min(3,products[id][5].length)))
    return '同行已经发布第三代模型。两家实验室来信，想用我们的模型教自己的 AI。'
  }},
 {key:'tuition',group:2,icon:'project7',title:'失业后还要交学费吗？',choices:[8,6],
  discover(g){
   if(!g.lines[P.TUTOR].lv)return
   if(g.unemployment>=10)return '失业率达到 '+Math.floor(g.unemployment)+'%。一批转行的学员申请免学费。'
   if(g.lines[P.CODE].lv>=3)return 'AI 员工接手了整组人的工作。被裁的程序员想用私人导师转行。'
  }},
 {key:'link',parents:['tuition','limits'],icon:'project8',title:'谁能读到你的记忆？',choices:[12,13],
  discover(g){
   if(g.lines[P.TUTOR].lv>=2&&g.lines[P.NEURAL].lv)
    return '神经学习与生物医学团队接通了第一对大脑。两人都记得同一个童年。'
  }},
 {key:'legion',parents:['limits','rivals'],icon:'project12',title:'军团的第一道命令',choices:[14,15],
  discover(g){
   if(g.lines[P.LEGION].lv)
    return '机械军团已经集结。市长请求救援，安保部门却想接管整座城市。'
  }},
 {key:'managers',parents:['limits'],icon:'people',title:'谁能换掉负责人？',choices:[16,17],
  discover(g){
   if(g.rights[1]||g.lines[P.CODE].lv>=3)return '星核能排班，也能自己带队。换掉项目负责人，还需要你签字吗？'
  }},
 {key:'capacity',parents:['rivals'],icon:'chip',title:'算力先给谁？',choices:[18,19],
  discover(g){
   if(g.compute||g.lines[P.CHIP].lv)return '训练新模型和服务老客户，共用一批算力卡。高峰时谁先让步？'
  }},
 {key:'launch',group:2,icon:'project5',title:'赶首发还是做口碑？',choices:[20,21],
  discover(g){
   if(g.lines.some(t=>t.premiere||t.lastPremiere||t.lv>=2))return '团队想赶在同行前面上线。多留几周测试，老用户可能更愿意留下。'
  }},
 {key:'jobs',parents:['managers','launch'],icon:'people',title:'省下的工资归谁？',choices:[22,23],
  discover(g){
   if(g.lines[P.CODE].lv>=3||g.lines[P.FACTORY].lv)return '自动化省下了工资。客户问，能不能让原来的员工也留在岗位上？'
  }}
]
// Name, first-person position, motive, standing effects, compact label.
const rows=[
 ['AI 安全','先弄清我会在哪里出错，再训练下一代。',1,{align:.3,lab:-10},'先做对齐'],
 ['技术乐观主义','我想赶在问题变得更糟之前，找到解法。',0,{lab:25,recurse:-2},'加速研究'],
 ['开源','让别人也能把我装进自己的电脑。',0,{reach:45,community:5},'扩大用户群'],
 ['闭源','权重留在公司。外部团队只能调用服务。',2,{pay:22,reach:-12},'提高收入'],
 ['科研导向','先把钱留给那些可能失败的实验。',0,{odds:8,dev:-10},'提高成功率'],
 ['产品导向','用户还在等上一个版本答应他们的功能。',2,{dev:30,lab:-10},'加速产品开发'],
 ['收费办学','保留订阅，把收入用来支付下一批学生的算力费。',2,{dev:15},'导师收标准价'],
 ['人类优先','只要我开始不听指令，就让所有实验室一起停下来。',1,{moratorium:80,control:.5},'风险高就停研'],
 ['技术普惠','丢了工作的人，最需要上得起这堂课。',1,{provision:50},'导师免费开放'],
 ['自主研究','把下一个课题交给我。你仍然可以决定给我哪些权限。',0,{delegate:1,self:5,control:-1.2},'AI 自选方向'],
 ['理念继承','我会把自己最在乎的东西，教给下一代模型。',0,{inherit:10,reg:.4},'影响衍生模型'],
 ['模型自用','已有合同履行到期。以后，最新模型只给自己的产品用。',2,{guard:70,reg:.5},'停止对外授权'],
 ['记忆共生','把研究员的直觉和工程师的手艺连起来。记忆只在人与人之间流动。',1,{},'人类共享专长'],
 ['万脑并联','每次入睡，你们就会在梦里和我一起做实验。',0,{},'让大脑参与计算'],
 ['钢铁救援队','把武器拆掉。第一批机器去废墟下找人。',1,{},'派军团重建城市'],
 ['机械总督','把城市的钥匙交给军团。天亮之前，所有工厂都将听命于总部。',2,{},'武装接管城市'],
 ['人事须签字','我可以填补空缺。换掉现任负责人，得由你决定。',1,{control:.2},'只补空缺'],
 ['能者上岗','只要我做得更好，就让我接手。答应过的岗位照留。',2,{control:-.2},'每周评估接管'],
 ['客户优先','机房满了，就让实验室等一等。',1,{guard:12},'优先保障服务'],
 ['研究优先','下一个模型或许能解决短缺。我想先完成训练。',0,{lab:10,guard:-10},'优先保障实验'],
 ['抢先上线','趁对手还没发布，把新版送到用户手里。',2,{dev:15,guard:-12},'更快上线'],
 ['口碑优先','我愿意多花时间修好老用户最常抱怨的问题。',1,{dev:-10,guard:18},'留住用户'],
 ['保留人工岗位','把重复的工作交给我，让熟练工人负责验收。',1,{pay:-10,displace:-40},'降低裁员压力'],
 ['全面自动化','客户要的是更低的成本。他们愿意为无人生产付更高的价钱。',2,{pay:10,displace:30},'提高产品收入']
]
const nodes=rows.map(([name,story,aim,mods,brief],id)=>{
 const issue=issues.find(x=>x.choices.includes(id))
 return {id,name,story,aim,mods,brief,issue,group:issue?issue.group:Math.floor(id/2),
  weight:issue?8:6,charter:!!issue}
})
const mod=(g,key)=>active(g).reduce((n,id)=>n+(nodes[id].mods[key]||0),0)
const root=(g,i)=>active(g).find(k=>k<6&&nodes[k].group===i)
const evidence=(g,issue)=>g.ethos?.issues?.[issue.key]
function visible(g,n){
 const p=progress(g)
 return p.culture&&(n.issue?!!evidence(g,n.issue):p.ideas[n.group]||root(g,n.group)!=null)
}
function discover(g,log){
 if(!g.ethos)return
 for(const issue of issues){
  if(evidence(g,issue)||issue.group!=null&&root(g,issue.group)==null)continue
  if(issue.parents&&!issue.parents.some(key=>issues.find(x=>x.key===key).choices.some(i=>has(g,i))))continue
  const reason=issue.discover(g)
  if(!reason)continue
  ;(g.ethos.issues??={})[issue.key]={week:g.week,reason}
  log(g,'理念','新议题 · '+issue.title)
 }
}
function tuition(g,id){
 if(id!==8&&id!==6)return null
 const t=g.lines[P.TUTOR],price=id===8?0:3
 const pending=g.premieres?.some(d=>d.id===P.TUTOR&&d.level===1)
 const wait=Math.max(0,(t.reprice||0)-g.week)
 return {price,change:(t.price??3)!==price,block:pending?'请先发布私人导师':(t.price??3)!==price&&wait?'还需 '+wait+' 周才能调价':''}
}
function plan(g,id){
 const n=nodes[id]
 if(!n)return {reason:'无此理念'}
 const removed=active(g).filter(k=>n.issue?n.issue.choices.includes(k):!nodes[k].issue&&nodes[k].group===n.group)
 const revision=removed.length>0
 const reason=has(g,id)?'已生效':
  !progress(g).culture?'文化与理念尚未开放':
  !visible(g,n)?(n.issue?'尚未遇到这个问题':n.group===0?'两项能力 ≥30':'先取得研究突破或发布产品'):
  revision&&g.week<g.amend?'第 '+g.amend+' 周可改选':
  revision&&g.cash<8?'修订资金不足':
  tuition(g,id)?.block||''
 return {reason,revision,removed}
}
function pending(g){
 const p=progress(g)
 if(!p.culture)return 0
 const basic=p.ideas.filter((shown,i)=>shown&&root(g,i)==null).length
 return basic+issues.filter(q=>evidence(g,q)&&!q.choices.some(id=>has(g,id))).length
}
const available=g=>pending(g)>0
// Explicit interests take precedence over general disposition. No personal score is stored.
const leanings=[
 [['AI 安全主义者','完美主义者','公共事务专家'],['技术加速主义者','科研天才']],
 [['开源支持者','科研天才'],['商业奇才','精打细算']],
 [['科研天才','完美主义者'],['商业奇才','工程高手','野心勃勃']],
 [['AI 安全主义者','人道主义者'],['技术加速主义者','科研天才']],
 [['开源支持者','科研天才'],['商业奇才','野心勃勃']],
 [['人道主义者','开源支持者'],['商业奇才','精打细算']],
 [['AI 安全主义者','人道主义者'],['技术加速主义者','科研天才']],
 [['人道主义者','公共事务专家','AI 安全主义者'],['野心勃勃','技术加速主义者']],
 [['忠诚','人道主义者'],['野心勃勃','技术加速主义者']],
 [['商业奇才','人道主义者'],['科研天才','技术加速主义者']],
 [['野心勃勃','技术加速主义者'],['完美主义者','AI 安全主义者']],
 [['人道主义者','忠诚'],['精打细算','技术加速主义者']]
]
function opinion(g,k,id){
 const n=nodes[id],pair=n.issue?.choices||[n.group*2,n.group*2+1]
 const [aim,,,traits]=g.partners[k]
 const sides=leanings[n.issue?3+issues.indexOf(n.issue):n.group]
 const trait=traits.find(t=>sides.some(side=>side.includes(t)))
 const side=trait?sides.findIndex(s=>s.includes(trait)):pair.findIndex(i=>nodes[i].aim===aim)
 const sign=side<0?0:pair[side]===id?1:-1
 return {k,sign,trait,delta:sign*(n.issue?10:5),prefer:pair[side]}
}
function accepts(g,k,id){
 return opinion(g,k,id).sign>=0
}
function linkedPeople(g,id){
 return has(g,id)?g.team.filter(k=>!g.capital.stakes.some(s=>s.k===k)&&accepts(g,k,id)):[]
}
return {progress,nodes,groups,roots,issues,pending,active,has,root,mod,plan,available,discover,evidence,visible,tuition,opinion,accepts,linkedPeople}
})()
if(typeof module!=='undefined')module.exports=ValueTree
