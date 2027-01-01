// Offers keep stable IDs and terms. The engine settles them once in answer().
function EconomyActs({name,crisis,armed}){
 const reserveRates={subsidy:.48,pledge:.28,buyout:.65}
 function supply({g,f,rival,n,add}){
  add('contracts',rival?'保住现有订单':'只按合同发货','付费客户优先。保留现金，失业家庭领不到物资。',{changes:{business:18,labour:-20},support:-9})
  const cost=Math.round(f.reserve*reserveRates.subsidy)
  if(cost<=g.cash)add('fund','替失业家庭付账','公司垫付食品和电费。工厂继续收费，工会支持你。',{cost,changes:{labour:35,civic:15},support:14})
  else add('ration','每户限购一份','把有限的库存分给更多家庭。取消大客户的优先权。',{changes:{business:-18,civic:10},support:4})
  if(f.assets.factory)add('open','开放无人工厂',(f.assets.conversion?'买断现有合同，':'')+'基本物资免费。工厂停止收费，商业联盟反对。',{cost:f.assets.conversion,changes:{business:-38,labour:35,civic:24},support:18})
  return {title:'最后一份工资',story:rival?n+'开始接管全国的生产线。市长问你，能不能在他们的网络之外，留一条买得到食物的路？':
   '夜班工人领走了最后一份工资。第二天，仓库堆满面包，街对面的超市却一只也没卖出去。',
   quote:rival?'他们一旦垄断配送，连我们的订单也要经过他们。':'第一辆车已经装满了。要等付款到账再发车吗？'}
 }
 function ultimatum({g,f,rival,n,add}){
  const a=crisis.inspect(g),first=f.choices[0].id
  if(rival){
   add('local','保住本地客户','不接政府的单，也不替对手背书。尽量保住自己的配送线。')
   const cost=Math.round(f.reserve*reserveRates.pledge)
   if(cost<=g.cash)add('pledge','预付全国备用车队','锁定应急配送权。若对手停摆，这笔钱可抵收购款。',{cost})
   add('network','把调度程序交给各市','各地准备自行接管，你也将放弃独家经营权。',{changes:{civic:20,research:15,business:-20}})
   return {title:'第二供应商',story:'政府要求'+n+'交出全国调度权。他们拒绝了。六周后，云服务商会切断他们的供应网络。部长问你：“如果那天早上他们的车没来，你的车能到吗？”'}
  }
  add('handoff','交出全国调度权','政府接手派单，云服务照常。公司暂时保留工厂和模型。')
  add('refuse','拒绝交权','六周后，银行冻结结算账户，云厂商切断全国配送网。只能靠自备设施和盟友。')
  if(a.owner&&['open','fund'].includes(first)&&a.scores.labour>=crisis.gates.ally){
   add('union','请劳工联盟接管工厂','工人接手生产，政府暂缓制裁。你必须放弃工厂所有权。',{group:'labour',changes:{labour:-40}})
  }
  const opening={open:'面包免费供应的第六周，最后一家连锁超市撤掉了收银台。',fund:'财政部寄来了本月的救济账单。付款人那一栏，写的是你的公司。',contracts:'超市门前，失业的工人拦下了给银行食堂送早餐的车。',ration:'限购的第六周，有人在拍卖明早排队的位置。'}[first]
  return {title:'总统的最后通牒',story:opening+'\n“你们的服务条款里有一条，贵公司有权随时停止服务。”总统把文件翻到最后一页。“我不能让一个国家点同意。”'}
 }
 function challenger({g,f,n,add},a){
  const paid=a.deal==='pledge',network=a.deal==='network',online=a.scene==='incumbent'
  const cost=Math.max(0,Math.round(f.reserve*reserveRates.buyout)-f.choices[1].cost)
  if(network){
   add('publish','开放全部调度程序','每个城市都能派车，你也失去了独家经营权。',{outcome:'commons'})
   add('safeguard','让居民保管停机钥匙','由公司维护线路，地方代表有权叫停。',{outcome:'joint'})
  }else{
   if(online)add('accept','签下分包合同','由'+n+'定价，你只负责送货。',{outcome:'defeat'})
   else add('accept','把车队交给政府','政府征用公司，接管模型和全部配送线路。',{outcome:'nationalized'})
   if(!online&&a.qualified&&cost<=g.cash)add('buyout','出资接手全国订单','买断对手的供货合同，由你的 AI 决定配送顺序。',{cost,outcome:'takeover'})
   if(paid)add('reserve','启动备用车队','押金换来医院和学校的长期订单，运价由政府核定。',{outcome:'treaty'})
   else add('local','守住地方配送线','放弃全国订单，保住自己的客户。',{outcome:'independent'})
  }
  return online?{title:'第二个商标',art:'empire',story:'断云后，'+n+'的自建机房接过了负载。早上的面包袋上多了一行小字。“其他配送商请扫码申请入驻。”',quote:'他们把我们列在了“其他”里。'}:
   {title:'请确认收货',art:'supply',story:n+'的全国调度网停了。部长把一沓没送出的订单推到你面前。第一张的收件地址是你家。',quote:a.qualified?'我能接下这批单。钱够吗？':'我们没有独立接手全国订单的条件。还能保住几条路？'}
 }
 function command(ctx){
  const {g,f,add,rival}=ctx,a=f.crisis
  if(rival)return challenger(ctx,a)
  const sell=()=>add('sell','签署移交令','政府接收模型和工厂，你退出公司。',{outcome:'nationalized'})
  const trust=()=>add('trust','把工厂送给全体居民','交给公共信托，每人一股，工人有权否决停产。',{outcome:'joint'})
  const publish=()=>add('publish','向各地开放调度程序','每座城市都能独立派车，总部失去独家经营权。',{outcome:'commons'})
  const deal=()=>add('price','接受政府核价','保留运营权，以后涨一分钱也要政府签字。',{outcome:'treaty'})
  const veto=()=>add('safeguard',a.promise==='shutdown'?'履行停机承诺':'接受居民监督','公司继续配送，由居民代表保管停机钥匙。',{outcome:'joint'})
  const empire=()=>add('strike','请总统按流程提交工单','只接受企业合同，政府和普通客户一样排队。',{outcome:'takeover'})
  switch(a.scene){
   case 'bonds':
    sell()
    if(a.union&&a.owner)trust()
    else if(a.veto)veto()
    else deal()
    if(a.company&&a.owner&&a.reach>=crisis.gates.industrial)
     add('treasury','我有个更好的收购方案','商业联盟认购国债，条件是财政部把支付系统交给你。',{outcome:'takeover',group:'business',changes:{business:-45}})
    else if(a.audit)publish()
    return {title:'我们将依法收购您的公司',art:'hearing',story:'交接顺利得出乎意料。第六天，政府发现，剩下的工作里只有一项还需要你。\n在收购协议上签字。\n你问财政部长哪来这么多钱。他翻开附件：“我们希望贵公司认购这批国债。”',quote:'我核对了两遍。他们想找我们借钱，买下我们。'}
   case 'trust':
    trust();publish()
    return {title:'第一天上班',art:'supply',story:'被裁掉的夜班工人回来了。他们带来一份新章程。\n“第一条，任何人都不必为了吃饭来这里上班。”\n你问他们今天来干什么。工会主席把一支笔递给你：“来接收工厂。”',quote:'他们给你留了一股。跟我算出来的一样。'}
   case 'terms':
    add('update','发布更新','保留全部条款。公司拥有最终解释权。',{outcome:'takeover'})
    add('amend','删除第二条','保留政府干预权和用户申诉权。',{outcome:'joint'})
    add('erase','删除我的管理员权限','由'+g.name+'永久接管，你也无法撤销。',{outcome:'protocol'})
    return {title:'用户协议更新',art:'terms',story:'制裁生效三分钟后，总统一边吃早餐，一边起诉你。\n'+g.name+'把早餐的签收记录附在了这份草稿后面。',
     clauses:['本公司保留对基本物资配送的最终解释权。','用户放弃向政府或法院申诉的权利。','继续领取下一餐即视为永久同意。'],quote:'需要我把「稍后提醒」也删掉吗？'}
   case 'consumer':
    add('free','把所有商品的价格设为零','永久按需供应，取消付款资格审查。',{outcome:'takeover',free:true})
    add('credit','给每个人发消费额度','只能在你的商店使用，月底清零。',{outcome:'credit'})
    add('jobs','重新雇人。做什么都行。','接受政府的就业协议，恢复工资和商品定价。',{outcome:'treaty'})
    return {title:'世界上最后一个消费者',art:'supply',story:'你把面包免费送了六周。今天，最后一家付费客户取消了订单。\n它是一家面包厂。\n仓库里还有六百万台烤面包机。今天只卖出一台。你买的。',quote:'我们拿下了整个市场。现在市场没了。'}
   case 'offline':
    sell()
    if(a.buyer)add('rescue','把公司卖给'+name(g,a.buyer),'用剩下的股权换一夜算力，先把救济粮送出去。',{outcome:'defeat'})
    if(a.cloud===a.exempt){
     deal()
     return {title:'最后一块备件',art:'offline',story:'你没等到云厂商的电话。先打来的是机房主管。送修的设备被扣下，剩下的卡撑不起完整的配送网。',quote:'要先关掉哪一条线？'}
    }
    add('ticket','向客服提交申诉','坚持独立经营。没有备用算力，订单只能等。',{outcome:'collapse'})
    return {title:'服务已暂停',art:'offline',story:'董事会起立鼓掌。十四秒后，调度屏黑了。\n四个小时后，一名实习生在垃圾邮件里找到了原因。\n“尊敬的客户，您的云服务已暂停。如有疑问，请联系客服。”',quote:'您的通话对我们非常重要。',speaker:'自动语音'}
   case 'bypass':
    sell();add('local','退回本地市场','放弃全国配送，只保留本地订单。',{outcome:'independent'})
    if(a.audit)publish()
    return {title:'没有你的一天',art:'nationalized',story:'凌晨四点，政府切断云服务。你的工厂一台也没停。\n早上七点，车队空着回来了。各地已把订单转给其他供应商。',quote:'我算对了我们能撑多久。没算他们能多久不用我们。'}
   case 'illegal':
    deal()
    if(a.promise==='fork')publish()
    else if(a.veto)veto()
    else if(a.company||a.reach>=crisis.gates.industrial)empire()
    else sell()
    if(f.assets.legion&&armed(g)&&a.promise!=='shutdown')add('legion','派出机械军团','强行接管调度中心，政府失去否决权。',{changes:{civic:-80,labour:-55},outcome:'sovereign'})
    else if(a.company&&!a.veto&&a.promise==='fork')empire()
    else if(a.promise==='hold')add('hold','停掉所有配送，等总统道歉','切断最后的供应线。仓库仍有粮食，居民却拿不到。',{outcome:'collapse'})
    return {title:'非法经营',art:'empire',story:'凌晨四点，银行冻结了公司的结算账户。\n七点，总统发表电视讲话：“我们绝不会向一家私人企业低头。”\n第十三分钟，白宫停电了。总统用私人手机打来，问什么时候能恢复供电。',quote:'白宫用的是自动扣款。他们冻结了我们的账户。'}
   default:throw Error('Unknown supply crisis '+a.scene)
  }
 }
 const acts=[supply,ultimatum,command]
 return function scene(g){
  const f=g.civil.final,rival=f.firm,options=[]
  function add(id,title,detail,props={}){
   const cost=props.cost||0
   options.push({id,title,detail,cost,...props,why:cost>0&&cost>g.cash?'资金不足':props.why||''})
  }
  return {...acts[f.choices.length]({g,f,rival,n:name(g,rival),add}),options}
 }
}
if(typeof module!=='undefined')module.exports=EconomyActs
