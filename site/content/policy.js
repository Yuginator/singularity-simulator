// Persisted IDs. Append a key, never reuse an old number. Positions are
// policy preferences, not company relations. Declare neutrality explicitly.
const GamePolicy=(()=>{
 const IDEA=Object.freeze({SAFETY:0, OPTIMISM:1, OPEN:2, CLOSED:3, RESEARCH:4, PRODUCT:5, TUITION:6, HUMAN_FIRST:7, ACCESS:8, AUTONOMY:9, INHERIT:10, PRIVATE:11, SYMBIOSIS:12, HIVE:13, HUMAN_COMMAND:14, AUTO_DEFENSE:15, SIGNOFF:16, MERIT:17, USERS:18, LABS:19, FIRST:20, QUALITY:21, JOBS:22, AUTOMATION:23, PEACE:24, NEUTRAL:25, STATE:26, AUTONOMOUS:27})
 const LAW=Object.freeze({AUTOMATION:0, COMPUTE:1, FAIRNESS:2, RETRAINING:3, SAFETY:4, INCOME:5, LICENCE:6})
 const bills=[],positions=[]
 function define(id,description,stance){
  if(bills[id])throw Error('Duplicate bill '+id)
  bills[id]=description
  positions[id]=stance
 }
 define(LAW.AUTOMATION,['自动化复核法','工厂裁员前必须接受审查。','自动化造成的新增失业减半','工商业收入降低 25%'],
  {business:-2, research:-1, safety:1, labour:2, civic:1, security:-1})
 define(LAW.COMPUTE,['公共算力计划','政府向研究机构开放机房。','所有实验加快 30%','每周交 2 万维护费'],
  {business:1, research:2, safety:0, labour:-1, civic:1, security:0})
 define(LAW.FAIRNESS,['市场公平法','限制大型平台签订独家合约。','每周公司监管压力下降 0.6 点','份额 >50% 的市场，获客能力减半'],
  {business:-2, research:1, safety:0, labour:1, civic:2, security:-1})
 define(LAW.RETRAINING,['再就业基金','企业共同资助职业培训。','每周失业率降低 0.2 点','每周支付 1.5 万'],
  {business:-1, research:0, safety:0, labour:2, civic:1, security:-1})
 define(LAW.SAFETY,['前沿模型安全法','高风险实验室须接受额外审查。','安全团队效能 +35%','对齐度 <75% 或监管压力 ≥45，其他模型研究减速 25%'],
  {business:-1, research:-1, safety:2, labour:1, civic:1, security:1})
 define(LAW.INCOME,['全民基本收入法','从 AI 产品收入中征税，按月发给居民。','消费能力损失减少 40%','征收产品收入的 8%'],
  {business:-2, research:0, safety:0, labour:2, civic:2, security:-1})
 define(LAW.LICENCE,['前沿模型许可法','模型评分 ≥60 的公司必须持证运营。','提高行业门槛','每周缴纳销售额的 2.5%，最低 $30K'],
  {business:1, research:-2, safety:2, labour:0, civic:-1, security:2})
 return {IDEA,LAW,bills,positions}
})()
if(typeof module!=='undefined')module.exports=GamePolicy
