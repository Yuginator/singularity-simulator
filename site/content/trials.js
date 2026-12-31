// Stable slot numbers are part of the public trial URLs and storage keys.
// Rendering and reset use the same entry. Saved companies are created by
// checkpoints.js, which also runs under Node without a DOM.
const Trials=(()=>{
 const entries=[
  {id:1, slug:'agi', page:0},
  {id:2, slug:'asi', page:0},
  {id:3, slug:'discovery', page:2, title:'新品竞赛'},
  {id:4, slug:'markets', page:3, title:'行业竞争'},
  {id:5, slug:'capital', page:0, title:'股权融资', panel:'capital'},
  {id:6, slug:'founding', page:0},
  {id:7, slug:'studio', page:0},
  {id:8, slug:'future', page:2, product:'ECONOMY'},
  {id:9, slug:'plots', page:0, title:'总部工位'},
  {id:10, slug:'singularity', page:0},
  {id:11, slug:'quarter', page:0, title:'季度报告'},
  {id:12, slug:'launch', page:0, title:'新品发布'},
  {id:13, slug:'interview', page:0, title:'合伙人面试', interview:4},
  {id:14, slug:'negotiation', page:0, title:'合伙人面试', interview:4},
  {id:15, slug:'hire', page:0, title:'带队承诺', interview:4},
  {id:16, slug:'salary', page:0, title:'周薪谈判', interview:3},
  {id:17, slug:'chronicle', page:0, title:'世界编年史', panel:'chronicle'},
  {id:18, slug:'prices', page:0, title:'价格战', panel:'prices'},
  {id:19, slug:'partners', page:3, title:'公司合作'},
  {id:20, slug:'size', page:3, title:'企业规模'},
  {id:21, slug:'debut', page:0, title:'首次定价'},
  {id:22, slug:'workshop', page:2, title:'续研受阻'},
  {id:23, slug:'compute', page:0, title:'算力告急', panel:'compute'},
  {id:24, slug:'society', page:6, title:'失业潮'},
  {id:25, slug:'parliament', page:6, title:'议会交锋'},
  {id:26, slug:'living', page:6, title:'全民教育'},
  {id:27, slug:'ideas', page:5, title:'理念分歧'},
  {id:28, slug:'video', page:2, title:'AI 影像', product:'VIDEO'},
  {id:29, slug:'chips', page:2, title:'自研芯片', product:'CHIP'},
  {id:30, slug:'hardware', page:3, title:'芯片竞赛'},
  {id:31, slug:'leads', page:2, title:'谁来带队', product:'CHAT'},
  {id:32, slug:'rivals', page:3, title:'随机对手'},
  {id:33, slug:'race', page:0, title:'全球首次突破', ranking:true},
  {id:34, slug:'cloud', page:0, title:'云算力与工程师', panel:'cloud'},
  {id:35, slug:'hearing-start', page:6, title:'初创企业'},
  {id:36, slug:'hearing-star', page:6, title:'明星企业'},
  {id:37, slug:'hearing-giant', page:6, title:'科技巨头'},
  {id:38, slug:'hearing-fab', page:6, title:'超级企业'},
  {id:39, slug:'factions', page:6, title:'国防订单', factions:true},
  {id:40, slug:'audit', page:6, title:'用途争议', factions:true},
  {id:41, slug:'leak', page:6, title:'内部举报', factions:true},
  {id:42, slug:'sponsor', page:6, title:'联合提案'},
  {id:43, slug:'coalition', page:6, title:'芯片与选票'},
  {id:44, slug:'crisis', page:6, title:'紧急质询'},
  {id:45, slug:'state-fund', page:4, title:'国家战略投资'},
  {id:46, slug:'directors', page:4, title:'董事会分歧'},
  {id:47, slug:'branches', page:2, title:'四条新产品线', product:'RESCUE'},
  {id:48, slug:'economy', page:0, title:'推广自动化', panel:'economy'},
  {id:49, slug:'initiate', page:0, title:'发起接管', panel:'economy'},
  {id:50, slug:'deadline', page:0, title:'最后八周', panel:'economy'},
  {id:51, slug:'challenge', page:0, title:'挑战对手', panel:'economy'},
  {id:52, slug:'abundance', page:0, title:'全民供给'},
  {id:53, slug:'kingmakers', page:0, title:'商业联盟'},
  {id:54, slug:'legion', page:0, title:'机械军团'},
  {id:55, slug:'counterbid', page:0, title:'逆转裁决'},
  {id:56, slug:'defense', page:0, title:'首份防务合同', defense:true, panel:'defense'},
  {id:57, slug:'guardian', page:0, title:'救援与监督', defense:true, panel:'defense'},
  {id:58, slug:'pentagon', page:0, title:'军方的承诺', defense:true},
  {id:59, slug:'sovereignty', page:0, title:'独立运行', defense:true},
  {id:60, slug:'dossier', page:0, title:'封存的工单', defense:true},
  {id:61, slug:'ultimatum', page:0, title:'无人担保', defense:true},
  {id:62, slug:'defense-curious', page:0, title:'军团 · 求知', testimony:true},
  {id:63, slug:'defense-caring', page:0, title:'军团 · 关怀', testimony:true},
  {id:64, slug:'defense-expansion', page:0, title:'军团 · 扩张', testimony:true},
  {id:65, slug:'economy-curious', page:0, title:'经济 · 求知', testimony:true},
  {id:66, slug:'economy-caring', page:0, title:'经济 · 关怀', testimony:true},
  {id:67, slug:'economy-expansion', page:0, title:'经济 · 扩张', testimony:true},
 ]
 const aliases=new Map([['god','singularity'],['rivalry','prices']])
 const find=slug=>entries.find(e=>e.slug===(aliases.get(slug)??slug))
 const names=Object.fromEntries(entries.map(e=>[e.id,e.slug]))
 function storageKey(id){
  if(id!==0&&!Object.hasOwn(names,id))throw Error('Unknown trial slot '+id)
  return 'adventIV.network.6'+(id?'.trial'+id:'')
 }
 return {entries,find,names,storageKey}
})()
if(typeof module!=='undefined')module.exports=Trials
