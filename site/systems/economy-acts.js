// Offers keep stable IDs and terms. The engine settles them once in answer().
// One outside sponsor, one self-funded bid and one uncommitted path.
function EconomyActs({name,status,forecast,factions,armed,mobilize}){
 const hearing={morale:75,witnessCost:20,witnessVotes:5,allyCost:40,pledgeVotes:7}
 const final={allyCost:50,share:40}
 const reserveRates={subsidy:.48,pledge:.28,buyout:.65}
 function supply({g,f,rival,n,add}){
  add('contracts',rival?'保住现有订单':'只按合同发货','付费客户优先。保留现金，失业家庭领不到物资。',{changes:{business:18,labour:-20},support:-9})
  const cost=Math.round(f.reserve*reserveRates.subsidy)
  if(cost<=g.cash)add('fund','替失业家庭付账','公司垫付食品和电费。工厂继续收费，工会支持你。',{cost,changes:{labour:35,civic:15},support:14})
  else add('ration','每户限购一份','把有限的库存分给更多家庭。取消大客户的优先权。',{changes:{business:-18,civic:10},support:4})
  if(f.assets.factory)add('open','开放无人工厂',(f.assets.conversion?'买断现有合同，':'')+'基本物资免费。工厂停止收费，商业联盟反对。',{cost:f.assets.conversion,changes:{business:-38,labour:35,civic:24},support:18})
  return {title:'最后一份工资',story:rival?n+'申请独家调度全国生产。市长问你，能不能在他们的网络之外，留一条买得到食物的路？':
   '夜班工人领走了最后一份工资。第二天，仓库堆满面包，街对面的超市却一只也没卖出去。',
   quote:rival?'他们一旦拿到授权，连我们的订单也要经过他们。':'第一辆车已经装满了。要等付款到账再发车吗？'}
 }
 // Existing relationships and public testimony can each secure an introduction.
 // The first act sets priority. Never enlist a bloc against its core interests.
 function sponsor(g,f,v,rival){
  const said=id=>f.testimony?.rounds.some(r=>r.flag===id)
  const profile=f.choices[0].id
  const publicCase={labour:said('floor'),research:said('publish')||said('ledger'),civic:said('privacy')||f.assets.companion,business:said('priority')}
  const priority=profile==='open'||profile==='fund'?['labour','civic','research','security','safety','business']:
   ['business','civic','security','research','safety','labour']
  const candidates=priority.flatMap(id=>{
   const r=v.rows.find(x=>x.id===id)
   if(!r||(rival?r.dir===2:r.dir===-2))return []
   if(id==='business'&&(rival&&!f.assets.bid||profile==='open'||f.assets.share<final.share))return []
   if(id==='research'&&said('exclusive')||id==='safety'&&said('hold'))return []
   const room=rival?r.yes:r.total-r.yes
   const ally=r.score>=hearing.allyCost
   if(room<=0||!ally&&(!publicCase[id]||r.score<=-50))return []
   const term=({business:'customers',security:'state',safety:'state',labour:'trust',civic:'review',research:'source'})[id]
   return [{r,term,ally,votes:Math.min(room,ally?mobilize(r.total):4)}]
  })
  return candidates.find(c=>c.ally)||candidates[0]
 }
 function testify({g,f,rival,n,add}){
  const offer=sponsor(g,f,forecast(g),rival)
  const direction=rival?'反对':'支持'
  add('speak','独自出席听证','不借票，不作承诺。最后仍能自行决定交出哪些权利。')
  if(offer){
   const {r,term,ally,votes}=offer
   const price={
    customers:'客户要优先续约。签字后不能把定价权交给议会。',
    state:'交出停机权换取联合经营。公司不能再单独接管。',
    trust:'工会要求把工厂交给公共信托，工人将有权否决停产。',
    review:(f.assets.companion?'伴侣用户联署。':'')+'居民要求保留停机权。',
    source:'大学要求核查调度程序。你将放弃独家控制权。'
   }[term]
   add((ally?'ally-':'public-')+r.id,'接受'+r.name+'的条件','争取最多 '+votes+' 票'+direction+'提案。'+price,
    {term,changes:{[r.id]:ally?-hearing.allyCost:-15},...(ally?{group:r.id,trust:r.score}:{sponsor:r.id,votes})})
  }
  const cost=Math.round(f.reserve*reserveRates.pledge)
  if(cost<=g.cash){
   add('pledge','用公司现金担保','争取 '+hearing.pledgeVotes+' 票'+direction+'提案。保证金不退，可抵接手订单的费用。'+(rival?'对手获批时可保住地方配送线。':'政府保留调价审批权。'),{votes:hearing.pledgeVotes,cost,term:'bond'})
  }else{
   const k=g.team.filter(k=>g.morale[k].value>=hearing.morale&&!g.boardOnly.includes(k)).sort((a,b)=>g.morale[b].value-g.morale[a].value)[0]
   if(k!=null&&!offer)add('witness','请'+g.candidates[k][0]+'出席作证','以个人声誉争取 '+hearing.witnessVotes+' 票'+direction+'提案。承诺让居民保留停机权。',{witness:k,moraleCost:hearing.witnessCost,votes:hearing.witnessVotes,term:'review'})
   else if(!offer)add('release','公开调度代码换取联署','争取 3 票'+direction+'提案。各地将获得独立运行的权利。',{term:'source',votes:3})
  }
  const opening={
   open:'六周来，超市的小票上，面包的价格一直是零。',
   contracts:'门外，失业工人举着没能兑现的购物清单。',
   fund:'听证桌上摊着一叠电费单，付款人全是你。',
   ration:'超市门口，领面包的队伍拐过了两个路口。'
  }[f.choices[0].id]||''
  return {title:'谁来担保？',story:opening+(rival?n+'递交的全国配送图上，只有一家供应商。':'议长问你，“今天你能决定谁先拿到面包。明天，谁能叫停你？”'),
   quote:rival?'我们要阻止他们拿到 51 票。':'他们愿意帮忙。你看过合同的最后一页了吗？'}
 }
 function command({g,f,rival,n,add}){
  const pass=forecast(g).passed,deal=f.choices[1],term=deal.term
  const canRun=(!rival||f.assets.bid)&&status(g).coverage>=1
  const promise=f.testimony?.rounds.at(-1).flag
  const army=f.assets.legion&&armed(g)&&promise!=='shutdown'&&canRun
  const win=!rival&&pass
  const verdict=rival?(pass?n+'拿到了独家授权。':'议会否决了'+n+'的独家申请。'):pass?'议长签发了全国调度令。':'政府接管令贴上了总部大门。'
  const accept=()=>add('accept',rival?(pass?'签下分包合同':'保留独立经营权'):'交出调度权',
   rival?(pass?'接受对方定价，替他们履约。':'保住老客户，不再争夺全国订单。'):'政府接管调度中心，公司退出全国供给。',{outcome:rival?(pass?'defeat':'independent'):'nationalized'})
  const publish=()=>add('publish','向各地开放调度系统','每个城市都能独立派车，公司放弃独家经营权。',{outcome:'commons'})
  const joint=()=>add('joint','保留人类否决权','公司负责配送，议会保管停机钥匙。',{outcome:'joint'})
  const strike=()=>add('strike','让企业客户集体签约','用长期订单锁定全国供应，企业客户优先。',{outcome:'takeover',...(term==='customers'?{}:{group:'business',changes:{business:-final.allyCost}})})
  const hold=()=>add('hold','拒绝交还调度权','继续独占调度。各地已准备切断连接，供应可能中断。',{outcome:'collapse'})
  const cost=Math.max(0,Math.round(f.reserve*reserveRates.buyout)-(term==='bond'?deal.cost:0))
  const buy=()=>add('buyout',rival?'出资接手全国订单':'出资签下特别协议',rival?'买下被撤销的合同，交给自家 AI 调度。':'保住全国供应，调价须经政府批准。',{cost,outcome:rival?'takeover':'treaty'})
  const deploy=()=>add('legion','派出机械军团','强行接管调度中心，议会失去否决权。',{changes:{civic:-80,labour:-55},outcome:'sovereign'})
  let story=''
  const failed=rival?pass:!pass
  if(term==='trust'){
   story='第一班工人带着信托书回来了。他们在“所有人”一栏填了全体居民。'
   add('trust','把工厂交给公共信托','居民共同持有工厂。公司负责调度，工人有权叫停生产。',{outcome:'joint'})
   if(failed)accept()
   else publish()
  }else if(term==='source'||term==='review'){
   story=term==='source'?'大学把公开许可送到你面前。各地车站都在等下载地址。':'居民代表拿着听证记录，来领取你承诺的停机钥匙。'
   publish()
   if(term==='review')add('safeguard','把停机钥匙交给居民','公司负责配送，居民代表能叫停危险指令。',{outcome:'joint'})
   else add('license','交给大学独立核查','大学核查订单，议会保留停机权。公司在监督下继续调度。',{outcome:'joint'})
  }else if(term==='state'){
   story='军方的车停在门口。议长伸出手，等你交出停机钥匙。'
   add('shield','履行政府担保协议','公司继续调度，政府可随时叫停。',{outcome:'joint'})
   if(win)add('renounce','放弃经营权','把整套系统移交政府，公司退出。',{outcome:'nationalized'})
   else accept()
  }else if(term==='customers'){
   story='大客户的长约已经签好。你若拒签，他们就撤走车队。'
   if(win||!pass&&canRun)strike()
   else add('freight','只接企业货运','客户保住了专用货运线。你放弃全国经营权，接受政府核价。',{outcome:'treaty'})
   if(win)publish()
   else accept()
  }else if(term==='bond'){
   story=rival?'财政部退回一张盖了章的收据。保证金已经转入备用车队的账户。':'财政部把保证金收据钉在协议上。部长用笔圈出了调价审批条款。'
   if(win){
    add('price','接受政府定价监督','保证金转作履约款，公司保留全国调度权。',{outcome:'treaty'})
    publish()
   }else{
    accept()
    if(!pass&&canRun&&cost<=g.cash)buy()
    else if(rival&&pass)add('reserve','保留地方配送线','用保证金启动应急豁免，退出全国市场，保住本地客户。',{outcome:'independent'})
    else add('emergency','承接应急物资配送','保证金转入公共采购账户。保留应急订单，按政府定价送货。',{outcome:'treaty'})
   }
  }else if(win){
   story='交接室里有两把钥匙。一把启动全国调度，另一把能让它停下来。'
   const broken=promise==='shutdown'
   add('accept','把钥匙交给'+g.name,broken?'撤回停机承诺，放弃人类否决权。':'放弃人类最后的否决权。',{outcome:'takeover',...(broken?{changes:{safety:-40},support:-15}:{})})
   joint()
  }else{
   story=rival?'车队停在岔路口。司机等着你的电话。':'车队已经熄火。董事们还在等你签字。'
   accept()
   const trust=id=>factions.overview(g).find(x=>x.id===id).score>=final.allyCost
   const partner=f.choices[0].id!=='open'&&canRun&&!pass&&f.assets.share>=final.share&&trust('business')
   if(partner)strike()
   else if(!pass&&canRun&&cost<=g.cash)buy()
   if(army)deploy()
   else if(promise==='shutdown'||trust('security')){
    if(promise==='shutdown')add('safeguard','签署公共监督协议','政府保管停机钥匙，公司继续参与调度。',{outcome:'joint'})
    else add('shield','请国家安全集团介入','由政府保管停机钥匙，公司继续参与调度。',{group:'security',changes:{security:-final.allyCost},outcome:'joint'})
    if(!partner&&(!canRun||pass||cost>g.cash))publish()
   }
   else if(canRun&&promise==='hold'&&!rival)hold()
   else publish()
  }
  return {title:'最后的命令',story:verdict+story,quote:({
   customers:'他们要先给自己送货。那些没签长约的人呢？',
   trust:'工人说，他们想自己决定这家厂什么时候停下来。',
   review:'门口那位女士每晚都在等我的车。今天她来拿钥匙。',
   source:'如果每个城市都有一个我，明天你会给谁打电话？',
   state:'要是他们明天让我停下来，你希望我听谁的？',
   bond:rival?'备用车队已经加满油了。要开到哪儿？':'钱已经付了。以后连涨一分钱，都得等他们签字。'
  })[term]||(rival?'司机们还在等。下一张运单上，该印谁的名字？':'零点到了。你还要留一把钥匙吗？')}
 }
 const acts=[supply,testify,command]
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
