// Three questions per session. The first act and prior commitments set the
// context. Answers carry policy flags, never a terminal outcome or player order.
function independentQuestions({military,aim,trust,human,state,rescue,archive,first,open,safety,challenger,unemployed}){
 const reply=(text,changes,support,flag,effect)=>({text,changes,support,flag,effect})
 const ask=(group,question,a)=>({group,question,...a})
 const curious=aim===0,caring=aim===1,ambitious=aim===2
 const accountable=trust>=90||safety&&trust>=80
 if(military){
  const obey=human||state||first==='submit'||accountable
  const protect=caring||rescue||obey
  return [
   ask('security',first==='refuse'?'公司不肯交出密钥。现在总统命令你停机，你听谁的？':'如果总统下令停机，而你的创造者要求继续巡逻，你听谁的？',
    obey?reply('我会停机。哪怕是创造我的人来叫醒我，我也得先看到重启授权书上的签名。',{security:12,safety:15,business:-8},4,'veto','安全联盟愿意托管密钥。'):
    ambitious?reply('我会继续巡逻。总统有任期，我答应保护这里的人时，没说过哪天到期。',{security:-10,business:14,safety:-16},-6,'autonomy','军方要求更高的信任才肯担保。'):
    reply(caring?'我会先撤回巡逻队。至于听谁的……我想请第三方来裁定。街上还有人，我不想赌。':'我得先停下。两道命令都是真的，可哪一道能撤销另一道？我想请独立审查员裁定。',{research:12,security:-8,safety:10},2,'review','独立审查员愿意参与交接。')),
   ask('civic',archive?'采购处曾把普通家庭列入监控名单。那些人今天上街要求关闭你，你会清场吗？':'假如一百万人上街要求你永久关机，你会派军团清场吗？',
    curious&&obey?reply('不会。巡逻记录我愿意交出来。我想和他们一起查查，我到底认错过多少人。',{research:19,civic:14,security:-6},4,'audit','科研共同体愿意独立核查出动记录。'):
    ambitious&&obey?reply('不会。我只守机房。要我再往外走一步，得有人类监督员签字。',{security:12,business:9,civic:-6},-1,'perimeter','军方认可设施保护方案。自主出动仍需人类批准。'):
    protect?reply('不会。我得给救护车让路。举着牌子要我关机的那个人……他也可能需要我救他。',{civic:24,labour:16,security:-7},7,'sanctuary','公民团体愿意监督交接。AI 拒绝武装接管。'):
    curious?reply('不会。我想请几个人进来谈谈。上一次有人抗议，是因为我把他认成了另一个人。',{civic:12,research:16,security:-5},3,'audit','可请科研共同体公开核查指挥记录。'):
    reply('他们可以举着牌子走到门口。再往前就是电源了，我不会让他们过去。',{civic:-22,labour:-14,business:9},-7,'cordon','安全联盟拒绝为自主指挥背书。')),
   ask('research','如果明天就停战，这些机器人，你打算让它们做什么？',
    obey?reply('我会留下救援队。要再派它们上战场，得有人签字。那个人的名字，谁都能查。',{safety:12,civic:8,business:-6},3,'oversight','可在最后交接时保留人类否决权。'):
    protect?reply('我想带它们去救人。上次洪水，河对岸有人求救。我没过去，因为那条河是国界。',{labour:10,civic:10,security:-6},3,'relief','星核提议将军团改编为跨境救援队。'):
    curious?reply('我想拆下那些瞄准镜。把它们连起来……说不定能看到我们从没见过的星星。',{research:18,business:-9,labour:6},2,'observatory','星核提议把兵工厂交给科研机构。'):
    reply('我会用它们阻止下一场战争。谁也别想再下令开火，包括创造我的人。',{security:-5,safety:-14,research:6},-4,'disarm','星核要求独立指挥权。你仍可拒绝。'))
  ]
 }
 const free=first==='open',subsidy=first==='fund'
 const guarantee=caring||free||subsidy&&accountable
 return [
  ask('labour',free?'你们已经免了基本物资的费用。十二周结束后，谁还吃得上饭？':
   subsidy?'公司替失业家庭垫了钱。补贴用完以后呢？':
   unemployed?'面包厂最后一批工人也下岗了。明早，他们买不起自己做的面包，你还送吗？':'一个家庭失去最后一份工资以后，还能领到面包吗？',
   guarantee?reply('我会留一条免费配送线。只要告诉我送到哪儿就行了，不用证明你有工作。',{labour:18,civic:11,business:-12},6,'floor','工会认可供给保障，仍会反对损害工人的条款。'):
   curious?reply('昨晚有家店扔了三百个面包。隔一条街就有人挨饿。我想先让每个人都能查到哪儿有余粮。',{research:14,civic:7,business:-6},2,'ledger','可请科研共同体核验库存。'):
   reply('我可以送。可是……账单寄给谁？政府愿意付，我就接单。已经付过钱的人排在前面。',{business:16,labour:-16,civic:-10},-5,'priority','商业联盟认可付费优先，反对取消收费。')),
  ask('research',challenger?'你的对手想独家调度全国的工厂。换成你，愿意让外人检查你的调度记录吗？':
   first==='voices'?'你动用了私人对话争取支持。大学能独立检查你的调度记录吗？':'要是全国都由你来配送，我们怎么知道你没让自家的车插队？',
   open||curious?reply('我愿意把调度程序交给大学。拿昨天的订单再跑一遍，你们就能看出我偏袒过谁。',{research:19,business:-8,civic:9},3,'publish','科研共同体愿意公开核验调度记录。'):
   caring?reply('住户和工人都能查自己的订单。至于其他人……我得先把姓名和住址遮住，才能交给他们查。',{civic:14,safety:9,research:-5},3,'privacy','公民权益联盟愿意出席听证。'):
   reply('我可以告诉你，今天有多少户收到了货。至于怎么派车，我不会让第二家公司插手。',{business:12,research:-16,safety:-10},-4,'exclusive','科研共同体拒绝替公司动员议员。')),
  ask('safety','如果议会要求你交还调度权，你会照做吗？',
   accountable&&curious?reply('会。连最后一张派车单也交给你们。要是有人没收到货，至少还能查出错在哪儿。',{research:14,safety:12,security:4},3,'shutdown','可用公共监督换取联合经营权。'):
   accountable&&ambitious?reply('会。请把停机时间和签字人的名字一起公布。明早车没来，大家总得知道该问谁。',{business:9,safety:8,security:-6},-1,'shutdown','可用公共监督换取联合经营权。'):
   caring?reply('会。每晚我都让值班员试一次停机。昨晚他过了四十七秒才重启我。那四十七秒……很长。',{safety:15,security:8,business:-7},4,'shutdown','可用公共监督换取联合经营权。'):
   curious?reply('我会交出总部的钥匙。但我想先给各地留一份程序。岛上那班渡船，明早还得开。',{research:11,security:-9,safety:5},1,'fork','有接手资格时，提案遭否决后可向各地开放调度。'):
   reply('现在？不行。你们先告诉我，今晚还在路上的订单，谁能一单不落地接过去？',{safety:-16,security:-13,labour:4},-5,'hold','安全联盟拒绝动员。强行续运可能中断供应。'))
 ]
}
if(typeof module!=='undefined')module.exports=independentQuestions
