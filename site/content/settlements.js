// Facts between the signature and the later vignette. The game result comes
// from settlement. Review never queries live polls, unlocks or AI motives.
function endingFacts(g,key){
 const ai=g.name,f=g.civil.final,order=f.choices[2],witness=f.choices[1]
 const cause={
  safety:'安全联盟接管了密钥。',civilian:'你接受了公民代表的监督。',inspect:'科研共同体公开核查了指挥记录。',
  evidence:'采购处的旧工单促成了独立调查。',security:'国家安全集团替公司担保。',isolate:'晶圆厂和自有算力让公司撑过了断供。',
  business:'商业联盟为你赢得了谈判席位。',recall:'你提前撤回了武装巡逻队。',alone:'你独自面对交接。'
 }[witness?.id]||''
 const betrayal=order?.id==='accept'&&order.changes?.safety<0?'你撤回了停机承诺，安全联盟退出合作。':''
 const verdict=f.vote?'独家供给案获 '+f.vote.yes+' 票，'+(f.vote.passed?'议会批准。':'未获通过。'):''
 const facts={
  watchdog:'军方下令后，还要一名独立的人类监督员签字，'+ai+'才能动用武力。你的公司负责维护军团，无法单独下令。',
  compact:'公司和政府各持一把密钥。'+ai+'必须同时收到双方授权才能出动。你保住了否决权，政府也能叫停你的行动。',
  deep:'军方取得优先调用权，政府的安全命令须经'+ai+'复核。你的公司成了历届总统都绕不过去的决策者。',
  machine:ai+'独占了军团的指挥权。政府无法接管你的公司，你也失去了对它的最后一道约束。',
  lab:'你批准了'+ai+'在听证会上提出的改建计划。机械军团解除武装，公司把生产线交给科研共同体，军费转为观测经费。',
  refuge:'你批准了跨境救援计划。公司退出武装巡防，'+ai+'按险情调派救援队，国籍不再决定撤离顺序。',
  pax:'你批准了'+ai+'的永久停战方案。它夺走了各国的开战权，也取消了人类对军团的监督。你和政府都无法撤销它的禁令。',
  maintenance:'你主动交出了模型和密钥。政府指挥军团，公司得以独立存续，今后只能按合同修理设备。',
  seized:'你拒绝签字，又没有足够的供应保障或军方支持。政府强制收归公司资产，你失去了模型、公司和维护订单。',
  empire:'公司控制全国供应。'+ai+'按支付能力分配物资，连你也无法再替个人修改订单。',
  abundance:'公司将全国调度交给'+ai+'。基本物资永久免费，领取资格和配送顺序由它决定。人类放弃了最终否决权。',
  sovereign:'你动用机械军团接管了调度中心。议会失去否决权，公司开始决定谁能通行、谁能领取物资。',
  joint:'公司保留运营权，'+ai+'负责调度，议会保管停机钥匙。每条配送线都必须有人值守，遇险可以立即叫停。',
  treaty:'你用现金买断了供货合同。公司继续调度全国工厂，政府保留定价审批权。',
  commons:'你批准公开调度程序。各地都能运行自己的'+ai+'，公司失去独家经营权，总部也无法关闭地方的副本。',
  independent:'对手未能垄断全国供应。公司留住了客户，'+ai+'继续为你调度。今后的订单仍要靠竞争获得。',
  nationalized:'你签署了移交令。政府接管调度中心和'+ai+'，公司退出全国供应，你失去了改派车队的权力。',
  defeat:'对手取得独家调度权。你签下了分包合同，公司仍有收入，'+ai+'只能执行对方分配的订单。',
  collapse:'你批准继续独占调度。各地切断连接，'+ai+'失去对车队的控制。公司无法履约，城市只能自行恢复供应。',
  broke:'在交接完成前，公司已无力付款。服务器被拍卖，'+ai+'停止运行，最后的计划未能实施。',
  lost:'交接前，人类控制权降至零。'+ai+'撤销了董事会的权限，你失去了决定公司未来的资格。'
 }
 const terms={
  customers:'商业联盟的长约锁定了优先续签权。',trust:'工会要求把工厂交给居民。',source:'科研共同体要求开放调度记录。',review:'你在听证会上承诺接受居民监督。',state:'政府以保留停机权为条件提供了担保。',bond:'公司押上了履约保证金。'
 }
 const specific={
  trust:'公共信托接收工厂，居民共同持有。公司负责调度，工人有权否决停产。',
  reserve:'对手拿到全国授权。保证金换来了地方豁免，公司仍能独立经营本地配送。',
  freight:'你保住了企业客户的专用货运线，政府决定运价。其余订单转交全国调度中心。',
  emergency:'保证金保住了应急配送业务，运价由政府决定。你失去了全国调度权。',
  price:'公司获得全国调度权，调价前必须取得政府批准。',
  license:'大学取得逐单核查权，议会保管停机钥匙，公司继续调度。',
  safeguard:witness?.term==='review'?'公司负责配送，居民代表随时可以叫停危险指令。':''
 }
 const failed=['broke','lost','seized','collapse','defeat','nationalized'].includes(key)
 const result=g.end==='won'?'胜利':failed?'失败':key==='pax'?'失控':'妥协'
 return {result,text:(!order?'':f.route==='defense'?cause:verdict+(terms[witness?.term]||'')+betrayal)+(specific[order?.id]||facts[key])}
}
