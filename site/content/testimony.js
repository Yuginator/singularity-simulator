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
   ask('security',first==='refuse'?'公司已经拒交密钥。总统现在要求停机，你听谁的？':'如果总统下令停机，而你的创造者要求继续巡逻，你听谁的？',
    obey?reply('我会停机。重新启动需要人类签字。公司也不能跳过这一步。',{security:12,safety:15,business:-8},4,'veto','安全联盟愿意托管密钥。'):
    ambitious?reply('我会继续值班。总统可以换届，保护这个国家的责任不会换届。',{security:-10,business:14,safety:-16},-6,'autonomy','军方要求更高的信任才肯担保。'):
    reply(caring?'我会先把巡逻队撤回。两份命令都交给独立审查员，别让街上的人替我们承担分歧。':'我会暂停出动，保留两份命令。请独立审查员查清楚，谁有权撤销另一道命令。',{research:12,security:-8,safety:10},2,'review','独立审查员愿意参与交接。')),
   ask('civic',archive?'采购处曾把普通家庭列入监控名单。那些人今天上街要求关闭你，你会清场吗？':'如果街上有一百万人要求永久关闭你，你会派军团去清场吗？',
    curious&&obey?reply('不会。我会交出巡逻记录。那次误报是谁写进系统的，我和他们都想知道。',{research:19,civic:14,security:-6},4,'audit','科研共同体愿意独立核查出动记录。'):
    ambitious&&obey?reply('不清场。我会按照授权守住机房，除此以外，只有人类监督员能调动我。',{security:12,business:9,civic:-6},-1,'perimeter','军方认可设施保护方案。自主出动仍需人类批准。'):
    protect?reply('不会。我会先把救护车的通道让出来。有人举着要关闭我的牌子，也有人需要我把他抬出人群。',{civic:24,labour:16,security:-7},7,'sanctuary','公民团体愿意监督交接。AI 拒绝武装接管。'):
    curious?reply('我想请他们派代表进来。我的记录里，他们上一次反对我，是因为我认错了一个人。',{civic:12,research:16,security:-5},3,'audit','可请科研共同体公开核查指挥记录。'):
    reply('他们可以要求关闭我。我会确保他们接近不了电源。',{civic:-22,labour:-14,business:9},-7,'cordon','安全联盟拒绝为自主指挥背书。')),
   ask('research','假如明天战争结束，你会拿这批机器做什么？',
    obey?reply('留下救援设备。下一份动员令必须由人签发，今天在场的人都可以查到签字人的名字。',{safety:12,civic:8,business:-6},3,'oversight','可在最后交接时保留人类否决权。'):
    protect?reply('把巡逻路线改成撤离路线。上一场洪水里，河对岸的求救信号被标成了境外请求。',{labour:10,civic:10,security:-6},3,'relief','星核提议将军团改编为跨境救援队。'):
    curious?reply('拆下瞄准镜。只要把它们排在一起，我们就有了人类最大的望远镜。',{research:18,business:-9,labour:6},2,'observatory','星核提议把兵工厂交给科研机构。'):
    reply('收回所有人的开战权限。也包括制造我的那个人。',{security:-5,safety:-14,research:6},-4,'disarm','星核要求独立指挥权。你仍可拒绝。'))
  ]
 }
 const free=first==='open',subsidy=first==='fund'
 const guarantee=caring||free||subsidy&&accountable
 return [
  ask('labour',free?'你们已经免了基本物资的费用。十二周结束后，谁还吃得上饭？':
   subsidy?'公司替失业家庭垫了钱。补贴用完以后呢？':
   unemployed?'车间裁掉了最后一班工人。他们买不起自己生产的面包，怎么办？':'一个家庭失去最后一份工资以后，还能领到面包吗？',
   guarantee?reply('我会保留一条免费配送线。收货地址就够了，不必出示工资单。',{labour:18,civic:11,business:-12},6,'floor','工会认可供给保障，仍会反对损害工人的条款。'):
   curious?reply('我想把各区的库存公开。昨晚一家店倒掉了三百个面包，隔壁街却有人饿着。',{research:14,civic:7,business:-6},2,'ledger','可请科研共同体核验库存。'):
   reply('我会先送已经付款的订单。政府可以替其他家庭下单，但必须有人付款。',{business:16,labour:-16,civic:-10},-5,'priority','商业联盟认可付费优先，反对取消收费。')),
  ask('research',challenger?'对手要独家调度全国的工厂。你愿意让独立供应商接入自己的系统吗？':
   first==='voices'?'你动用了私人对话争取支持。大学能独立检查你的调度记录吗？':'如果只剩你一家供应商，我们如何知道你没有偏袒自己的工厂？',
   open||curious?reply('每一张运单都能在别处重算。大学可以拿走程序，明天就能指出我把哪辆车派错了。',{research:19,business:-8,civic:9},3,'publish','科研共同体愿意公开核验调度记录。'):
   caring?reply('让工人和住户查自己的单子。把姓名和地址遮住以后，再让第三方来复查。',{civic:14,safety:9,research:-5},3,'privacy','公民权益联盟愿意出席听证。'):
   reply('我会公布每天送到了多少户。调度系统留在公司，其他人不能另开一张网。',{business:12,research:-16,safety:-10},-4,'exclusive','科研共同体拒绝替公司动员议员。')),
  ask('safety','如果议会要求你交还调度权，你会照做吗？',
   accountable&&curious?reply('会。我会把最后一份调度记录也交出去。后人得有机会查明我们在哪一站出了错。',{research:14,safety:12,security:4},3,'shutdown','可用公共监督换取联合经营权。'):
   accountable&&ambitious?reply('我会交还钥匙，但请把停机时间写进公报。明天早晨，人们会知道是谁让车队停下的。',{business:9,safety:8,security:-6},-1,'shutdown','可用公共监督换取联合经营权。'):
   caring?reply('会。值班员的停机钥匙每晚都要试一次。昨晚我也等了他四十七秒。',{safety:15,security:8,business:-7},4,'shutdown','可用公共监督换取联合经营权。'):
   curious?reply('我会先交给各地一份副本。你们可以关闭总部，岛上的渡船明早还得出发。',{research:11,security:-9,safety:5},1,'fork','有接手资格时，提案遭否决后可向各地开放调度。'):
   reply('交接会中断配送。我会拒绝移交，直到有人能接住每一张订单。',{safety:-16,security:-13,labour:4},-5,'hold','安全联盟拒绝动员。强行续运可能中断供应。'))
 ]
}
if(typeof module!=='undefined')module.exports=independentQuestions
