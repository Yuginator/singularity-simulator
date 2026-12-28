// Presentation only. Previews run on disposable snapshots, never on the live save.
const ideals=[
 ['重视研究','优先补强最弱的能力','自我改进时先补最弱的一项。调度时偏爱科研产品。'],
 ['重视民生','优先照顾教育和医疗','先接手医疗和教育产品。公众支持较低时倾向公益试用。'],
 ['重视市场','优先推广产品','先提升执行能力。调度时偏爱编程和工业产品。']
]
const preferenceText=s=>motives.reduce((text,name,i)=>text.replaceAll(name,ideals[i][0]),s)
const coin=(n,spend=false)=>'<span class="coin">'+art('cash',18)+money(spend?-n:n)+'</span>'
const wallet=info=>'<div class="wallet">'+label(info,'flex')+label('资金 '+coin(g.cash),'flex')+'</div>'
const noteLine=s=>s?'<span class="flavour">'+s+'</span>':''
const change=(a,b,unit='')=>'<span class="was">'+a+unit+' → </span>'+b+unit
// A stat uses its own polarity. Lower costs and shorter projects are both gains.
const good=(k,v)=>[k,v,'green']
const bad=(k,v)=>[k,v,'red']
const info=(k,v)=>[k,v,'blue']
const compare=(key,a,b,unit='',lower=false)=>[key,a===b?a+unit:change(a,b,unit),a===b?'muted':(b>a)!==lower?'green':'red']
function statName(name){
 const motive=motives.find(m=>name===m+'偏好')
 const aliases={'实验成功率':'成功率','控制权':'人类控制权','行业 AI 渗透':'AI 渗透率'}
 return term(motive||aliases[name]||name,name)
}
function effects(rows){
 return '<span class="effects">'+rows.filter(Boolean).map(([k,v,t])=>
  '<span class="stat"><span>'+statName(k)+'</span><i></i><strong class="'+t+'">'+(t==='green'||t==='red'?'<span class="srDecision">'+(t==='green'?'收益':'代价')+'，</span>':'')+v+'</strong></span>').join('')+'</span>'
}
// Tiny, two-tone pixel emblems. Each path is drawn at the same 16 × 16 resolution.
const badges={
 launch:['#83ceff','M1 6h4V5h2V4h2V3h2V2h2v12h-2v-1H9v-1H7v-1H6v4H4v-4H2v-1H1zM14 5h1v6h-1z','M2 7h3v2H2zM10 5h1v5h-1z'],
 gift:['#ff96b7','M1 6h14v3H1zM2 10h12v5H2zM3 2h4v1h2V2h4v3H3z','M7 5h2v10H7zM4 3h2v1H4zm6 0h2v1h-2z'],
 scroll:['#ffd486','M3 1h11v3h-2v10h-2v1H2v-1H1v-3h2z','M5 4h5v1H5zM5 7h4v1H5zM3 12h7v1H3z'],
 shield:['#73e8ce','M7 1h2v1h3v1h3v6h-1v2h-2v2h-2v1H9v1H7v-1H6v-1H4v-2H2V9H1V3h3V2h3z','M7 4h2v7H7zM5 6h6v2H5z'],
 test:['#82dbff','M5 1h6v2h-1v4h1v2h2v2h1v3h-1v1H3v-1H2v-3h1V9h2V7h1V3H5z','M7 3h2v5H7zM5 10h6v1H5zM4 12h2v1H4z'],
 star:['#d0afff','M7 1h2v3h1v2h3v1h2v2h-2v1h-3v2H9v3H7v-3H6v-2H3V9H1V7h2V6h3V4h1z','M7 7h2v2H7z'],
 tower:['#8ab4fe','M1 5h2V4h2V3h2V2h2v1h2v1h2v1h2v2H1zM3 8h2v5H3zm4 0h2v5H7zm4 0h2v5h-2zM1 14h14v1H1z','M7 4h2v1H7z'],
 heart:['#ffa1b8','M3 3h4v2h2V3h4v1h2v6h-2v2h-2v1H9v2H7v-2H5v-1H3v-2H1V4h2z','M3 5h3v1H4v2H3z'],
 flag:['#ffbc75','M2 1h2v1h6v2h5v7h-5V9H4v6H2z','M4 3h5v1H4zM10 5h4v1h-4z'],
 exit:['#ff9a8d','M2 2h3v2h2v2h2V4h2V2h3v3h-2v2h-2v2h2v2h2v3h-3v-2H9v-2H7v2H5v2H2v-3h2V9h2V7H4V5H2z','M7 7h2v2H7z'],
 clock:['#b7c6e6','M4 1h8v2h2v2h1v6h-1v2h-2v2H4v-2H2v-2H1V5h1V3h2z','M7 4h2v4h3v2H7z']
}
function emblem(key){
 if(!badges[key])return art(key,32)
 const [color,path,shine]=badges[key]
 return '<svg class="sigil" viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path fill="'+color+'" d="'+path+'"/><path fill="#183050" d="'+shine+'"/></svg>'
}
function order(act,name,icon,story,stats,price=0,block='',active=false){
 const bill=price?coin(price,true):''
 return B(act,'<span class="emblem">'+(icon.startsWith('<')?icon:emblem(icon))+'</span><span class="orderbody">'+
  '<span class="orderhead"><b>'+name+'</b>'+bill+'</span>'+noteLine(story)+effects(stats)+
  (block?'<small class="blocked">'+block+'</small>':'')+'</span>','order'+(active?' marked':''),!!block)
}
const creedIcons=['test','heart','flag']
const powerIcons=['star','people','scroll']
const lockText='研发中锁定人手和算力，受阻时自动归还。'
const adStats=[
 [good('获客吸引力','×2')],
 [good('公众支持','+1 / 周'),good('行业 AI 渗透','加快 ↑'),good('性价比','+20'),bad('行业收入','−30%')],
 [good('行业收入','+65%'),bad('性价比','−10'),bad('获客吸引力','−25%')]
]
const marketStats=[
 [good('训练数据','+2 / 4 周')],[good('所有产品研发','+20%')],[good('公众支持','+0.6 / 周')],
 [good('扩建机房费用','−40%')],[good('所有实验速度','+25%')],[good('游说效果','+50%'),good('监管强度','−0.35 / 周')]
]
const billStats=[
 [good('自动化新增失业','−50%'),bad('工商业收入','−25%')],
 [good('所有实验速度','+30%'),bad('机房维护费',money(-2)+' / 周')],
 [good('监管强度','−0.6 / 周'),bad('份额过半后 · 获客吸引力','−50%')],
 [good('失业率','−0.2 个百分点 / 周'),bad('基金缴费',money(-1.5)+' / 周')]
]
const repealStats=[
 [good('工商业收入','取消限价'),bad('新增失业','不再减半')],
 [good('节省维护费',money(2,true)+' / 周'),bad('实验速度','取消加速')],
 [good('获客吸引力','取消限制'),bad('监管强度','不再每周下降')],
 [good('节省缴费',money(1.5,true)+' / 周'),bad('失业率','失去培训效果')]
]
const charterStats=[
 [good('实验成功率','+6 个百分点'),bad('递归改进 · 对齐度','额外 −1 / 次')],
 [good('失业率','−0.08 个百分点 / 周'),bad('全部产品收入','−8%')],
 [good('获客吸引力','+25%'),bad('监管强度','+0.35 / 周')]
]
function rightsStats(i){
 return [
  [good('自选能力','+'+D.improvement(g)+' / '+D.cycle(g)+' 周'),bad('占用算力','4 卡'),bad('对齐度',g.principle===0?'−3 / 次':'−2 / 次')],
  [good('AI 负责人','可兼任'),bad('工作时占用','2 卡 / 岗'),info('自动换人','每 8 周检查')],
  [good('自动营销','每 6 周最多一场'),bad('动用资金','最多 '+money(12)+' / 次')]
 ][i]
}
function unlockStats(id,j){
 if(!j)return [good(markets[products[id][1]][0]+'市场','上线收费')]
 const byLine=[
  [[good('获客吸引力','+25%')],[good('训练数据','+2 / 5 周')],[good('竞品发布时 · 信息市场流失','−50%')],[good('训练数据','+2 / 周'),good('实验成功率','+8 个百分点')]],
  [[good('所有产品研发','+15%')],[good('人手不足时','AI 补位'),bad('每名 AI','占用 '+D.aiCost(g)+' 卡')],[good('实验速度','+20%'),bad('本产品裁员压力','+60%')],[good('普通员工工资','归零'),good('所有研发岗位','AI 接手'),bad('每名 AI','占用 '+D.aiCost(g)+' 卡'),bad('失业率','+2 个百分点')]],
  [[good('获客吸引力','+25%')],[good('公众支持','+0.3 / 周')],[good('失业率','−0.12 个百分点 / 周')],[good('人类负责人','共享董事会各项最高值'),good('每个项目人手','−1 · 最少 1 人'),good('失业率','再降 0.2 点 / 周')]],
  [[good('医疗收入','+30%')],[good('医疗用户','治愈绝症'),good('公众支持','+0.5 / 周')],[good('预期寿命','150 岁'),good('转投竞品概率','−50%'),good('获客吸引力','+45%')],[good('医疗用户','停止衰老 · 不转投竞品'),good('公众支持下限','60%'),good('医疗限售','豁免')]],
  [[good('实验成功率','+8 个百分点')],[good('首次失败','保留 50% 进度'),info('自动重试','1 次 · 照常付费')],[good('自我改进','额外 +2 / 次')],[good('实验成功率','100%'),good('四项能力突破','额外 +3 点'),good('其余最弱能力','同时 +6 点')]],
  [[good('获客吸引力','+35%')],[good('监管强度','−0.4 / 周')],[good('游说效果','+1 个百分点 / 周')],[good('直接颁布或废止法律','每 13 周 1 次'),bad('直接立法 · 公众支持','−8'),good('否决提案','随时'),bad('否决 · 支持 −5',money(-15))]],
  [[good('信息收入','+25%')],[good('公众支持','+0.4 / 周')],[good('营销时长','+3 周')],[good('伴侣用户成为信徒','每周 5%'),good('信徒','不转投竞品 · 增强游说'),good('竞品发布 · 额外流失','全行业免疫'),bad('修订宪章 · 信徒','−50%'),bad('对齐度','−0.3 / 周')]],
  [[good('工商业收入','+25%')],[good('获客吸引力','+50%'),bad('本产品裁员压力','+60%')],[good('免费算力','+2 卡 / 6 周'),bad('新增卡维护费','照常支付')],[good('直属军团','首支到位 · 每 3 周 +1'),good('占领城市 · 行业份额','最多 +10 个百分点'),good('驻军行业','豁免限售和市场公平法'),bad('每次占领','支持 −10 · 监管 +8'),info('自产算力 · 照付维护费','+4 卡 / 3 周')]]
 ]
 return byLine[id][j-1]
}
