// Three independent questions. Siblings are alternatives, descendants add to their parents.
const ValueTree=(()=>{
const progress=typeof module!=='undefined'?require('./core/progression.js'):Progression
const groups=['如何面对风险','要不要公开模型','公司优先做什么']
const nodes=[]
// Parent, name, AI speech, preferred motive, effects, short label.
const rows=[
 [-1,'AI 安全','先证明我不会伤害人，再让我变得更强。',1,{align:.3,lab:-10},'提高对齐度'],
 [-1,'技术乐观主义','如果下一代智能能解决今天的危机，等待也有代价。',0,{lab:25,recurse:-2},'加速研究'],
 [-1,'开源','任何人都可以拿走模型，训练自己的版本。',0,{reach:45,community:5},'扩大用户群'],
 [-1,'闭源','我只通过你的服务器回答问题。每次调用都要付费。',2,{pay:22,reach:-12},'赚取授权费'],
 [-1,'科研导向','先搞懂世界，再考虑什么能卖出去。',0,{odds:8,dev:-10},'提高成功率'],
 [-1,'产品导向','先把现有能力做成用户每天都离不开的产品。',2,{dev:30,lab:-10},'加速产品开发'],

 [0,'审慎推进','向政府公开测试结果。只要通过审查，就继续实验。',1,{support:.6,lobby:.8,lab:5},'争取政府和公众支持'],
 [0,'人类优先','一旦出现安全风险，我会叫停实验，要求全行业一起停。',1,{moratorium:80,control:.5},'全行业停研'],
 [1,'物质丰裕','让机器生产的东西，失去工作的人也能用得起。',1,{provision:50,support:1,pay:-15},'普及平价服务'],
 [1,'AI 全权托管','从研究方向到城市运转，交给我决定。',2,{delegate:1,self:5,dev:35,control:-1.2},'加速自我改进'],
 [2,'理念继承','别人用我的模型训练下一代时，也会继承我最看重的价值观。',2,{inherit:10,reg:.4},'影响衍生模型'],
 [3,'集中式 AI','各行业接入同一个智能中枢。迁走一项服务，就要重建整套系统。',2,{guard:70,pay:18,reg:.5},'巩固垄断'],
 [4,'科研纯粹主义','研究经费不再取决于销量。只要问题重要，就值得回答。',0,{gain:5,pay:-15},'突破时获得更多能力'],
 [12,'自主科学','我自己选课题、做实验。你们可能得花几年才能看懂结果。',0,{lab:40,self:4,recurse:-3},'自主探索'],
 [5,'全面商业化','最好的服务只提供给付费用户。',2,{pay:30,support:-.4},'提高收入'],
 [14,'赛博朋克','城市的每一扇门都认得我。付不起订阅费的人只能留在门外。',2,{pay:45,reach:25,jobRate:.12,reg:.6},'企业统治城市']
]
rows.forEach(([parent,name,story,aim,mods,brief],id)=>{
 const root=parent<0?id:nodes[parent].root,depth=parent<0?0:nodes[parent].depth+1
 const charter=!rows.some(row=>row[0]===id)
 nodes.push({id,parent,name,story,aim,mods,brief,root,depth,group:Math.floor(root/2),charter,
  cost:charter?3:depth+1,weight:charter?8:depth?3:6})
})
const active=g=>g.ethos?.active??[]
const points=g=>Math.max(0,Math.floor((g.week-1)/4)+2*g.stage-(g.ethos?.spent??0))
const mod=(g,key)=>active(g).reduce((n,id)=>n+(nodes[id].mods[key]||0),0)
function plan(g,id){
 const node=nodes[id],current=active(g)
 if(!node)return {reason:'无此理念'}
 const {parent,charter,group,depth,cost}=node
 const known=current.some(k=>nodes[k].group===group)
 const removed=current.filter(k=>nodes[k].group===group&&nodes[k].depth>=depth)
 const revision=removed.length>0
 const reason=current.includes(id)?'已生效':
  !known&&!progress(g).ideas[group]?(group===0?'两项能力达到 30 点':'先取得研究突破或发布产品'):
  parent>=0&&!current.includes(parent)?'先选择「'+nodes[parent].name+'」':
  charter&&g.stage<1?'达到 AGI 后开放':
  revision&&g.week<g.amend?'第 '+g.amend+' 周可改选':
  revision&&g.cash<8?'修订资金不足':
  points(g)<cost?'还差 '+(cost-points(g))+' 点理念':''
 return {reason,revision,removed}
}
const available=g=>points(g)>0&&nodes.some(n=>{
 const p=plan(g,n.id)
 return !p.reason&&!p.revision
})
return {progress,nodes,groups,points,active,mod,plan,available}
})()
if(typeof module!=='undefined')module.exports=ValueTree
