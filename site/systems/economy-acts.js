// Choice builders are pure. Existing saves keep choice IDs. Only answer()
// in civilization.js settles money, relationships and the terminal result.
function EconomyActs({name,status,forecast,MARKET,factions,armed,mobilize}){
 const hearing={morale:75,witnessCost:20,witnessVotes:5,allyCost:40,maxAllies:3,pledgeVotes:7}
 const final={allyCost:50,share:40}
 const reserveRates={subsidy:.48,pledge:.28,buyout:.65}
 function supply({g,f,rival,n,add}){
  add('contracts',rival?'保住现有订单':'只按合同发货','保留现金和定价权。商业联盟支持你，工会反对。',{changes:{business:18,labour:-20},support:-9})
  add('fund','替失业家庭付账','用现金补贴食品和电费，保留收费。工会支持你，留给最后谈判的钱会少一些。',
   {cost:Math.round(f.reserve*reserveRates.subsidy),changes:{labour:35,civic:15},support:14})
  if(f.assets.factory)add('open','开放无人工厂',(f.assets.conversion?'买断现有合同，':'')+'基本物资免费。无人工厂停止收费，商业联盟反对。',{cost:f.assets.conversion,changes:{business:-38,labour:35,civic:24},support:18})
  if(f.assets.companion&&g.markets[MARKET.INFORMATION].share>=15)
   add('voices','请 AI 伴侣联系用户','让老用户公开声援公司。公民权益联盟质疑你滥用私人对话。',{changes:{civic:-32,safety:-15},support:10})
  return {title:'最后一份工资',story:rival?n+'申请独家调度全国生产。市长打来电话，问你愿不愿意在他们的网络之外，留一条买得到食物的路。':
   '最后一批夜班工人领走了遣散费。第二天，流水线照常开工。面包堆到了仓库门口，街对面的超市却一单也没卖出去。',
   quote:rival?'一旦他们拿到独家授权，我们的订单就得经过他们。':'第一辆车已经装满了。要等付款到账再发车吗？'}
 }
 function testify({g,f,rival,n,add}){
  const v=forecast(g)
  const direction=rival?'反对':'支持'
  add('speak',rival?'亲自反对独家授权':'亲自为提案辩护','保留资金和人情，接受现有票势。')
  const loyal=g.team.filter(k=>g.morale[k].value>=hearing.morale&&!g.boardOnly.includes(k))
  if(loyal.length){
   const k=loyal.sort((a,b)=>g.morale[b].value-g.morale[a].value)[0]
   add('witness','请'+g.candidates[k][0]+'出席作证','以个人声誉担保，争取 '+hearing.witnessVotes+' 张摇摆票。',{witness:k,moraleCost:hearing.witnessCost,votes:hearing.witnessVotes})
  }
  const said=id=>f.testimony?.rounds.some(r=>r.flag===id)
  const excluded=r=>r.id==='research'&&said('exclusive')||r.id==='safety'&&said('hold')
  for(const r of v.rows.filter(r=>!excluded(r)&&r.score>=hearing.allyCost&&(rival?r.dir<2:r.dir>-2)).sort((a,b)=>b.total-a.total).slice(0,hearing.maxAllies)){
   const amount=Math.min(rival?r.yes:r.total-r.yes,mobilize(r.total))
   if(!amount)continue
   const fallback=r.id==='business'&&f.assets.share>=final.share?'联手签长期合约':r.id==='security'?'请他们介入谈判':''
   const warning=fallback&&r.score>=final.allyCost&&r.score-hearing.allyCost<final.allyCost?'若提案被否决，可能无法再'+fallback+'。':''
   add('ally-'+r.id,'请'+r.name+'动员议员','争取最多 '+amount+' 票'+direction+'提案。'+warning,
    {group:r.id,trust:r.score,changes:{[r.id]:-hearing.allyCost}})
  }
  // A public offer can reach a group below the normal alliance threshold.
  const partners=[['floor','labour','保障基本供给'],['ledger','research','公开库存'],['publish','research','公开运单算法'],['privacy','civic','允许用户复查'],['priority','business','优先兑付订单']]
  for(const [flag,id,term] of partners){
   if(!said(flag))continue
   const party=v.rows.find(r=>r.id===id)
   if(excluded(party)||party.score<=-50||(rival?party.dir===2:party.dir===-2))continue
   const votes=Math.min(4,rival?party.yes:party.total-party.yes)
   if(!votes)continue
   add('public-'+id,'请'+party.name+'联署','引用「'+term+'」的公开证词，争取 '+votes+' 票'+direction+'提案。',{votes,changes:{[id]:-15},sponsor:id})
   break
  }
  add('pledge','押上履约保证金','为'+(rival?'独立供应商':'全国配送')+'承担违约损失，争取 '+hearing.pledgeVotes+' 张摇摆票。保证金不退。',{votes:hearing.pledgeVotes,cost:Math.round(f.reserve*reserveRates.pledge)})
  const opening={
   open:'六周来，超市的小票上，面包的价格一直是零。',
   contracts:'门外，失业工人举着没能兑现的购物清单。',
   fund:'听证桌上摊着一叠电费单，付款人全是你。',
   voices:'会场大屏上，用户的声援和隐私投诉交替滚动。'
  }[f.choices[0].id]
  return {title:'国会听证会',story:opening+(rival?'听证席上，'+n+'的代表把全国配送图投上屏幕。图上没有第二家供应商。你还有一次发言机会。':
   '议长把一把仓库钥匙放到你面前。“今天你可以决定谁先拿到面包。明天，谁有权让你停下来？”'),
   quote:rival?'我们需要他们投反对票。':'他们在等你找人担保。'}
 }
 function command({g,f,rival,n,add}){
  const v=forecast(g)
  const groups=factions.overview(g),relation=id=>groups.find(x=>x.id===id).score
  const pass=v.passed,canRun=!rival||f.assets.bid
  const cost=Math.round(f.reserve*reserveRates.buyout)
  const promise=f.testimony?.rounds.at(-1).flag
  const army=f.assets.legion&&armed(g)&&promise!=='shutdown'
  if(rival){
   add('accept',pass?'签下分包合同':'保留独立经营权',pass?'接受对方定价，从此替他们履约。':'议会拒绝独家授权，你保住了自己的客户。',{outcome:pass?'defeat':'independent'})
  }else{
   add('accept',pass?'把钥匙交给'+g.name:'交出调度权',pass?(promise==='shutdown'?'推翻停机承诺。安全联盟关系 −40，公众支持 −15。':'执行授权案，放弃人类最后的否决权。'):'政府接管调度中心，公司退出全国供给。',{outcome:pass?'takeover':'nationalized',...(pass&&promise==='shutdown'?{changes:{safety:-40},support:-15}:{})})
   if(pass)add('joint','保留人类否决权','由议会保留停机钥匙，公司继续负责供应。',{outcome:'joint'})
  }
  if(rival||!pass){
   if(canRun&&!pass&&status(g).coverage>=1){
    add('buyout',rival?'出资接手全国订单':'出资签下特别协议',rival?'兑现备用供货承诺。买下被撤销的合同，交给自家 AI 调度。':'用现金买断供应合同，政府保留监督权，调度权归公司。',{cost,outcome:rival?'takeover':'treaty'})
    if(f.assets.share>=final.share&&relation('business')>=final.allyCost)
     add('strike','让企业客户集体签约','商业联盟兑现承诺。绕过独家授权，靠长期合约掌握全国订单。',{group:'business',changes:{business:-final.allyCost},outcome:'takeover'})
   }
   if(relation('security')>=final.allyCost)
    add('shield','请国家安全集团介入','动用最后的人情。换取联合经营权，政府持有停机钥匙。',{group:'security',changes:{security:-final.allyCost},outcome:'joint'})
   if(army&&canRun)add('legion','派出机械军团','调用自主防御系统，强行接管调度中心。议会不再有否决权。',{changes:{civic:-80,labour:-55},outcome:'sovereign'})
   if(promise==='shutdown'&&relation('security')<final.allyCost)add('safeguard','签署公共监督协议','履行听证承诺。议会保管停机钥匙，公司继续参与调度。',{outcome:'joint'})
   if(canRun&&!pass&&promise==='fork')add('publish','批准公开调度系统','按'+g.name+'的提议把系统交给各地，公司放弃独家经营权。',{outcome:'commons'})
   if(canRun&&!pass&&promise==='hold')add('hold','拒绝交还调度权','批准'+g.name+'继续独占调度。地方政府已警告将切断连接。',{outcome:'collapse'})
  }
  return {title:'最后的命令',story:rival?(pass?n+'拿到了独家授权。午夜一过，你的每张订单都必须经过它的系统。':'议长宣布否决。'+n+'的代表离席了，几十家供应商同时拨通了你的电话。'):
   (pass?'授权书已经送到。议长留下两把钥匙，一把启动全国调度，另一把能让它停下来。':'政府接管令贴上了总部大门。楼下的车队已经熄火，董事们在等你的最后一道命令。'),
   quote:pass?(rival?'如果签字，以后我们就得听他们的。':'零点到了。你还要留一把钥匙吗？'):'表决结束了。仓库的门还在我们手里。'}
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
