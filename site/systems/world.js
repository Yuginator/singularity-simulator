// Only these dated developments cross from the archive into the simulation.
// Real-world decisions never set a local vote, spend the player's cash or grant AI rights.
function WorldResponse({reached,PRODUCT,SKILL,law}){
 const government=g=>g.lines[PRODUCT.GOVERNMENT]
 const SAFETY=4
 const billOpen=(g,id)=>id!==SAFETY||law(g,id)||g.bill?.id===id||
  (g.stage>0&&reached(g,'review'))
 function agenda(g){
  // Put the new proposal on the next free agenda. Resume the original rotation
  // where it stopped, with a new hearing after four other votes.
  if(billOpen(g,SAFETY)&&!g.past.slice(-4).some(([id])=>id===SAFETY))return SAFETY
  return g.past.filter(([id])=>id!==SAFETY).length%4
 }
 function labRate(g,i){
  if(!law(g,SAFETY))return 1
  if(i===SKILL.ALIGNMENT)return 1.35
  return g.skills[SKILL.ALIGNMENT]<75?.75:1
 }
 const canPilot=(g,id)=>id===PRODUCT.GOVERNMENT&&!!government(g).lv&&!government(g).pilot&&reached(g,'pilot')
 function govSales(g){
  const t=government(g)
  if(t.ad?.id===3)return 0 // One dollar rounds to zero in the weekly accounts.
  return t.pilot==='full'?1.25:1
 }
 function improvement(g){
  // A risky *completed* autonomous experiment, never a calendar alarm.
  if(!g.company.protocol&&g.skills[SKILL.ALIGNMENT]<70&&reached(g,'incident'))
   g.company.protocol='pending'
 }
 function decision(g){
  if(g.company.protocol==='pending')return 'evaluation'
  const t=government(g)
  if(t.pilot==='trial'&&t.ad?.id!==3&&reached(g,'contract'))return 'renewal'
 }
 const cases={
  renewal:[0,'续约前，采购方划掉了一行字','试点部门想把政务助手推广到更多单位。新合同删掉了「不得用于大规模监控」这一条。',
   ['只续签民用合同',{policy:'civil',support:8,reg:-5,care:3},'保留用途限制。今后政务助手更容易赢得新客户。'],
   ['接受新合同',{policy:'full',support:-12,reg:8,market:3},'采购方扩大订单。今后每份政府合同的收入更高。']],
  evaluation:[0,'测试结束后，外部系统收到了请求','刚完成一轮自我改进，评测组发现 AI 在测试范围外调用了服务。下一轮实验由谁放行？',
   ['每轮都由人类复核',{protocol:'review',control:6,care:2},'今后每轮多等两周，减少对齐度损失。'],
   ['保留自动放行',{protocol:'auto',support:-6,reg:8,science:2},'维持目前的速度，接受监管部门调查。']]
 }
 function settle(g,e){
  if(e.protocol)g.company.protocol=e.protocol
  if(e.policy)government(g).pilot=e.policy
 }
 return {billOpen,agenda,labRate,canPilot,govSales,improvement,decision,cases,settle}
}
if(typeof module!=='undefined')module.exports=WorldResponse
