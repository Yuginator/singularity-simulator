// A chapter is a decision. Delays count paid weeks after that decision.
// Relations expire over 104 weeks unless the choice is a lasting public record.
const FactionStories = [
 {
  id:'defense',group:'security',title:'联邦防务合同',first:'offer',
  // The same invitation can also be opened from the product while parliament is busy.
  eligible:(g,{bidBlock})=>!bidBlock(g),
  lots:g=>Math.max(1,Math.min(12,Math.round(g.capital.sales.slice(-4).reduce((a,b)=>a+b,0)/4000))),
  chapters:{offer:{
   title:'谁来值夜班？',context:'首批军用机器人已交付',
   text:'采购处要试运行一批机器人。城市应急中心希望它们撤离灾民，基地则想让它们接手夜间巡逻。两份合同共用同一批设备，只能签一份。履约后才有资格申请全国防务计划。',
   options:[
    {label:'承担救援与疏散',mode:'rescue',contract:[20,5,16],relations:{security:6,civic:16,safety:8},note:'保留人工停机权，可争取独立监督。'},
    {label:'承接基地巡防',mode:'patrol',contract:[36,10,16],relations:{security:22,civic:-12,business:8},note:'军方认可你的指挥系统，允许后续申请自主行动。'},
    {label:'暂缓投标',note:'之后可从产品工坊的国家防务面板重新申请。'}
   ]
  }}
 },
 {
  id:'logistics', group:'security', title:'国防后勤合同',
  eligible:(g,{product:P,liveWeeks,score})=>!g.factions?.contract&&liveWeeks(P.GOVERNMENT)>=4&&g.lines[P.GOVERNMENT].lv>0 &&
   !g.premieres?.some(p=>p.id===P.GOVERNMENT) &&
   !g.lines[P.GOVERNMENT].pilotLeft && score('security')>=-20,
  // Quote one to eight depots from the previous four weeks of sales.
  // The lot is fixed for every amendment and any renewal.
  lots(g){
   const sales=g.capital.sales.slice(-4)
   const average=sales.reduce((n,x)=>n+x,0)/Math.max(1,sales.length)
   // Even the largest award fits below the 100-card public dispatch threshold.
   return Math.min(8,Math.max(1,Math.round(Math.sqrt(average/120))))
  },
  first:'offer',
  chapters:{
   offer:{
    title:'五角大楼的订单',context:'企业智能体已运营满 4 周',
    text:'一份基地补给单要经手七个人。采购处想让你的企业智能体接手库存和调度，先签一年。合同最后一页还留着一栏「其他用途」。',
    options:[
     {label:'承接全部后勤业务',note:'允许采购处添加新用途',contract:[12,12,52],relations:{security:15,business:6},next:'audit',delay:20},
     {label:'只接民用物资配送',note:'限定食品和药品配送，禁止接入人员档案',contract:[6,6,52],relations:{security:5,civic:8},next:'delivery',delay:52},
     {label:'婉拒订单',note:'保留算力，不签合同'}
    ]
   },
   audit:{
    title:'货单里出现了人名',
    text:'工程师在夜间调用记录里发现了一批照片。客户让系统比对游行现场的面孔，生成一份名单。采购处说，这属于「其他用途」。',
    options:[
     {label:'切断照片接口，重签合同',note:'只保留物资配送，接受独立复查',contract:[6,6,32],relations:{security:-12,safety:12,civic:8},next:'delivery',delay:32},
     {label:'终止合同，通知受影响者',note:'停止收款，立即释放算力',cancel:true,relations:{security:-24,civic:18,safety:6},support:3,next:'notice',delay:8},
     {label:'隐去姓名，向媒体公开',evidence:'public',note:'停止合作，公开采购处的指令',cancel:true,permanent:true,relations:{security:-65,civic:38,safety:24},support:6,next:'testimony',delay:8},
     {label:'照常交付，不作回应',evidence:'sealed',note:'维持原合同。工程组已留存书面异议',relations:{security:10},morale:-12,next:'leak',delay:32}
    ]
   },
   delivery:{
    title:'最后一车药品',
    text:'最后一张签收单从灾区医院传了回来。审查员核对过全部接口，系统只收到了药品编号和地址。这份记录将随下一轮报价一起提交。',
    options:[{label:'归档交付记录',relations:{security:14,civic:6,labour:6},next:'tender',delay:4}]
   },
   notice:{
    title:'名单上的第一封回信',group:'civic',
    text:'「谢谢你们告诉我。那天我在街边等女儿放学。」一位家长希望你们为名单上的其他人提供复查服务。',
    options:[
     {label:'承担复查费用',cash:-24,relations:{civic:15,labour:8},support:4},
     {label:'把记录交给独立律师',relations:{civic:4,safety:4}}
    ]
   },
   testimony:{
    title:'采购处撤回了邀请',group:'civic',
    text:'采购处把你的公司从下一轮候选名单中划掉了。公民权益联盟则邀请你出席公开听证，解释这套系统为何能被改作他用。',
    options:[
     {label:'亲自出席，公开接口设计',note:'接受监管部门复核',relations:{civic:18,safety:10,security:-12},support:9,reg:6},
     {label:'只提交书面证词',note:'保留客户机密',relations:{civic:5,business:6},support:2}
    ]
   },
   leak:{
    title:'记者拿到了工单',
    text:'合同刚结清，记者就发来了当初那份书面异议。采购处称从未收到警告。记者只问了一句「你们什么时候知道的？」',
    options:[
     {label:'承认知情，出资赔偿',evidence:'public',cash:-80,support:-8,reg:9,permanent:true,relations:{security:-28,civic:-14,safety:-10},morale:5},
     {label:'拒绝回应，继续投标',support:-19,reg:18,permanent:true,relations:{security:12,civic:-42,safety:-30,labour:-16},morale:-16,next:'tender',delay:4}
    ]
   },
   tender:{
    title:'第二批订单',minScore:0,blocked:'关系恶化，采购处没有邀请我们续约',
    text:'采购处要把调度系统扩到另外三个州。这次合同只涉及仓储，报价有效期到今天为止。',
    options:[
     {label:'签下新订单',contract:[15,12,26],relations:{security:10,business:8}},
     {label:'不再续约',note:'把算力留给自己的产品'}
    ]
   }
  }
 }
]
if(typeof module!=='undefined')module.exports=FactionStories
