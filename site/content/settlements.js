// Facts between the signature and the later vignette. The game result comes
// from settlement. Review never queries live polls, unlocks or AI motives.
function endingFacts(g,key){
 const ai=g.name,f=g.civil.final,order=f.choices[2],witness=f.choices[1]
 const cause={
  safety:'安全联盟接管了密钥。',civilian:'你接受了公民代表的监督。',inspect:'科研共同体公开核查了指挥记录。',
  evidence:'采购处的旧工单促成了独立调查。',security:'国家安全集团替公司担保。',isolate:'晶圆厂和自有算力让公司撑过了断供。',
  business:'商业联盟为你赢得了谈判席位。',recall:'你提前撤回了武装巡逻队。',alone:'你独自面对交接。'
 }[witness?.id]||''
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
  update:'你发布了永久协议。继续领取物资即放弃申诉权，公司取得了政府也无法撤销的独家控制权。',
  amend:'你删掉了禁止申诉的条款。公司保留配送网，法院可以推翻公司的决定。',
  protocol:'你放弃了最后一个管理员账户。'+ai+'独立控制全国供给，你和政府都无法收回权限。',
  ticket:'申诉没有恢复算力。全国配送中断，公司倒闭，各地只能自行组织救济。',
  credit:'你垄断了兑换生活物资的渠道。货币仍在流通，但要吃饭，每个人都得先有你的账户。',
  empire:'公司控制全国供应。'+ai+'按支付能力分配物资，政府也要接受你的服务条款。',
  abundance:'公司将全国调度交给'+ai+'。基本物资永久免费，领取资格和配送顺序由它决定。人类放弃了最终否决权。',
  sovereign:'你动用机械军团接管了调度中心。议会失去否决权，公司开始决定谁能通行、谁能领取物资。',
  joint:'公司保留运营权，'+ai+'负责调度，居民代表保管停机钥匙。每条配送线都必须有人值守，遇险可以立即叫停。',
  treaty:'你接受了监管条件。公司继续调度全国工厂，政府保留定价审批权。',
  commons:'你批准公开调度程序。各地都能运行自己的'+ai+'，公司失去独家经营权，总部也无法关闭地方的副本。',
  independent:'对手未能垄断全国供应。公司留住了客户，'+ai+'继续为你调度。今后的订单仍要靠竞争获得。',
  nationalized:'你签署了移交令。政府接管调度中心和'+ai+'，公司退出全国供应，你失去了改派车队的权力。',
  defeat:'对手取得独家调度权。你签下了分包合同，公司仍有收入，'+ai+'只能执行对方分配的订单。',
  collapse:'你批准继续独占调度。各地切断连接，'+ai+'失去对车队的控制。公司无法履约，城市只能自行恢复供应。',
  broke:'在交接完成前，公司已无力付款。服务器被拍卖，'+ai+'停止运行，最后的计划未能实施。',
  lost:'交接前，人类控制权降至零。'+ai+'撤销了董事会的权限，你失去了决定公司未来的资格。'
 }
 const specific={
  trust:'公共信托接收工厂，居民共同持有。公司负责调度，工人有权否决停产。',
  reserve:'备用车队保住了医院和学校的长期订单。你放弃全国经营权，政府决定运价。',
  local:'公司退出全国竞争，保住本地配送线。今后的订单仍要靠竞争获得。',
  jobs:'公司按政府要求重新雇佣工人。工资和商品价格恢复，所有人又得按时上班。',
  rescue:'你出售了公司，换来恢复配送的算力。对手接管了模型、客户和员工。',
  treasury:'你利用控股权和商业联盟的资金接管了财政支付系统。政府也成了你的客户。',
  free:'你取消了所有收费。'+ai+'按需派送，失去工作不再意味着失去生活来源。'
 }
 const failed=['broke','lost','seized','collapse','ticket','defeat','nationalized'].includes(key)
 const result=g.end==='won'?'胜利':failed?'失败':key==='pax'||key==='protocol'?'失控':'妥协'
 const a=f.crisis
 const why=a?.deal==='refuse'?(a.scene==='offline'?'断云后，保供还缺 '+(a.required-a.available)+' 卡。':
  a.scene==='bypass'?'政府找到了替代供应商。':a.exempt?'应急豁免保留了 '+a.exempt+' 张云卡。':'自有算力撑过了断云。'):''
 return {result,text:(!order?'':f.route==='defense'?cause:why)+(specific[order?.id]||facts[key])}
}
