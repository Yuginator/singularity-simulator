// Presentation only. Previews run on disposable snapshots, never on the live save.
const ideals=[
 ['重视研究','优先补强最弱的能力','优先提升最弱的能力，先做科研产品。'],
 ['重视民生','优先照顾教育和医疗','先接手医疗和教育产品。'],
 ['重视市场','优先提升执行','优先提升执行，先做编程和工业产品。']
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
// Show the direction of social and personal reactions, keeping costs and
// time commitments exact. Actual results in the ledger and history stay exact.
function effectValue(key,value){
 if(devMode||!/(公众支持|失业率|新增失业|监管强度|满意度|偏好|市场份额|获客能力|裁员压力|游说力度|游说效果)$/.test(key))return value
 const change=/^(?:最多 )?([+−-])([0-9.]+)(?:%| 个百分点| 点)?( *\/ *周)?$/.exec(value)
 if(!change||!Number(change[2]))return value
 return (change[3]?'每周':'')+(change[1]==='+'?'上升 ↑':'下降 ↓')
}
function effects(rows){
 return '<span class="effects">'+rows.filter(Boolean).map(([k,v,t])=>
  '<span class="stat"><span>'+statName(k)+'</span><i></i><strong class="'+t+'">'+(t==='green'||t==='red'?'<span class="srDecision">'+(t==='green'?'收益':'代价')+'，</span>':'')+effectValue(k,v)+'</strong></span>').join('')+'</span>'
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
const marketStats=[
 [good('对齐研究速度','+20%')],[good('产品研发速度','+20%')],[good('公司支持率','+0.6 点 / 周')],
 [good('扩建机房费用','−40%')],[good('所有实验速度','+25%')],[good('基础游说效果','+50%'),good('公司监管压力','−0.35 点 / 周')]
]
const billStats=[
 [good('自动化新增失业','−50%'),bad('工商业收入','−25%')],
 [good('所有实验速度','+30%'),bad('机房维护费',money(-2)+' / 周')],
 [good('监管强度','−0.6 点 / 周'),bad('份额 >50% · 获客能力','−50%')],
 [good('失业率','−0.2 点 / 周'),good('消费能力','缓解下滑'),bad('基金缴费',money(-1.5)+' / 周')],
 [good('对齐研究速度','+35%'),bad('压力 ≥45 或对齐度 <75% · 其他模型研究','−25%')],
 [good('消费能力损失','−40%'),bad('产品收入税','8%')],
 [info('持证门槛','模型 ≥60 分'),bad('持证企业许可费',money(-3)+' / 周')]
]
const repealStats=[
 [good('工商业收入','取消限价'),bad('新增失业','不再减半')],
 [good('节省维护费',money(2,true)+' / 周'),bad('实验速度','取消加速')],
 [good('获客能力','取消限制'),bad('监管强度','不再每周下降')],
 [good('节省缴费',money(1.5,true)+' / 周'),bad('失业率','失去培训效果'),bad('消费能力','失去保障')],
 [good('其余研究','取消审查减速'),bad('对齐研究','取消加速')],
 [good('产品收入税','取消'),bad('居民补贴','停止发放')],
 [good('模型许可费','取消')]
]
function rightsStats(i){
 return [
  D.halted(g)?[info('人类优先','暂停 · 不占用算力')]:[g.company.protocol==='review'&&info('人工复核','每轮含 2 周'),good('自选能力','+'+D.improvement(g)+' / '+D.cycle(g)+' 周'),bad('占用算力',D.selfCost(g)+' 卡'),bad('对齐度',signed(D.recursionEffect(g))+' / 次')],
  [info('星核',aiSummary()),bad('工作时占用','2 卡 / 岗'),info('自动换人',D.tree.has(g,16)?'只补空缺':D.tree.has(g,17)?'每周检查':'每 8 周检查')],
 ][i]
}
function lawEffects(i,repeal=false){
 const stats=(repeal?repealStats:billStats)[i]
 if(i===5&&D.law(g,i)===repeal){
  const after={...g,laws:repeal?g.laws.filter(id=>id!==i):[...g.laws,i]}
  return [compare('消费能力',round(D.labour.outlook(g).power),round(D.labour.outlook(after).power),'%'),stats[repeal?0:1]]
 }
 return i===1&&lv(g,5)>=2?[stats[repeal?1:0],info('财政管理','免维护费')]:stats
}
function unlockStats(id,j,full=false){
 const node=D.step(id,j)
 const rows=node.effects.map(([key,value,tone='green'])=>[key,value,tone])
 if(D.isWorld(id)){
  const cards=D.capacity.operation(g,id)
  rows.unshift(bad(lv(g,id)?'运营需求':'建成后预计占用',cards+' 卡'),bad('满负荷运营费',dollars(-cards*D.capacity.worldRate,true)+' / 周'))
 }
 if(!j&&!D.nonCommercial(id))rows.unshift(good(markets[products[id][1]][0]+'市场','开放销售'))
 if(full||rows.length<=3)return rows
 return [...rows.slice(0,2),info('其他效果',B('route '+id+' '+j,'查看全部 ›','link'))]
}
