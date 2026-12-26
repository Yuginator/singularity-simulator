const $=id=>document.getElementById(id)
const modal=$('modal'),key='adventIV.company.1'
let page=0,view='',arg=0,timer,frame=0,notifyTimer
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.res)g=saved}catch{}
migrateProjects()
g.civic??=civicState()
// Older saves stored the job implicitly in the seat index.
g.jobs??=g.team.map((k,j)=>k<0?-1:j)
g.titles??=Array(6).fill('')
const names=['人才','数据','算力'],units=['人','份','卡'],arts=['people','data','chip']
const icons={
 civic:'M2 8l10-6 10 6H2zm2 3v7m5-7v7m6-7v7m5-7v7M2 21h20',
 overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 lab:'M8 3h8M10 3v7L4 20q0 1 1 1h14q1 0 1-1l-6-10V3M8 14h8',
 product:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 5l9 5',
 team:'M16 21v-3a4 4 0 00-4-4H6a4 4 0 00-4 4v3M13 7a4 4 0 11-8 0 4 4 0 018 0M17 4q6 3 0 6M18 14q4 1 4 6',
 idea:'M9 21h6M9 17c0-4-4-4-4-9a7 7 0 0114 0c0 5-4 5-4 9zM12 17v-6l3-3M12 11L9 8',
 rank:'M8 21H3v-9h5m8 9H8V4h8zm0-12h5v12h-5',report:'M5 2h10l4 4v16H5zM9 11h6M9 15h6M9 7h2',
 right:'M9 5l7 7-7 7',next:'M4 5l7 7-7 7M13 5l7 7-7 7',edit:'M4 15L16 3l5 5L9 20l-6 1zM13 6l5 5',
 help:'M12 2a10 10 0 100 20 10 10 0 100-20M9 9a3 3 0 116 0c0 2-3 2-3 5m0 3v.2',
 ops:'M3 5h5m4 0h9M3 12h11m4 0h3M3 19h5m4 0h9M8 3h4v4H8zm6 7h4v4h-4zm-6 7h4v4H8z',
 news:'M3 9h5l12-5v16L8 15H3zM7 15l2 6h3l-2-5M8 9v6',plus:'M5 12h14M12 5v14',pause:'M8 5v14M16 5v14',play:'M6 4v16l13-8z',close:'M6 6l12 12M18 6L6 18'
}
const I=k=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'
const art=(k,big=false)=>'<canvas aria-hidden="true" class="'+(big?'art':'pixel')+'" width="'+(big?76:18)+'" height="'+(big?50:18)+'" data-art="'+k+'"></canvas>'
const paint=root=>root.querySelectorAll('[data-art]').forEach(drawArt)
const B=(a,t,c='',off=false,label='')=>'<button data-a="'+a+'" class="'+c+'" '+(off?'disabled':'')+(label?' aria-label="'+label+'" title="'+label+'"':'')+'>'+t+'</button>'
const row=(a,b)=>'<div class="line"><span class="dim">'+a+'</span><b>'+b+'</b></div>'
const block=(title,body,action='')=>'<section class="panel"><div class="between"><h3>'+title+'</h3>'+action+'</div><div class="gap">'+body+'</div></section>'
const bar=(ratio,cls='')=>'<div class="bar '+cls+'"><i style="width:'+clamp(ratio*100,0,100)+'%"></i></div>'
const note=s=>'<div class="note">'+s+'</div>'
const choose=(a,t,d,off=false,cls='')=>B(a,t+'<small>'+d+'</small>','choose wide '+cls,off)
const fmt=n=>Math.round(n).toLocaleString('en-US')
const sign=n=>(round(n)>0?'+':'')+round(n)
const delta=n=>'<span class="'+(n<0?'bad':'gold')+'">'+sign(n)+' 万</span>'
const wan=n=>round(n)+' 万'
const organization=f=>f.id?opponents[f.id-1][0]:g.name
const model=f=>(f.id?opponents[f.id-1][1]:'星核')+' '+f.gen+'.0'
const date=w=>(2027+Math.floor((w-1)/52))+' Q'+(Math.floor((w-1)/13)%4+1)
const staff=i=>g.team.flatMap((k,j)=>k>=0&&g.jobs[j]===i?[candidates[k][0]]:[])
const slotName=i=>g.team[i]<0?'空缺':candidates[g.team[i]][0]
const lineName=(i,id)=>id<0?'暂未立项':i?catalog[id][0]+' v'+((app(id)?.lv||0)+1):'星核 '+(g.gen+1)+'.0'
const tabs=['经营总览','核心团队','公司理念','模型榜单','季度报告','新闻档案','公共政策']
function save(){
 try{localStorage.setItem(key,JSON.stringify(g));$('saved').textContent='✓  进度已保存在此浏览器'}
 catch{$('saved').textContent='浏览器禁止存储，本局仅在当前页面有效'}
}
function toast(msg){$('toast').textContent=msg;clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>$('toast').textContent='',2600)}
function render(){
 const f=finance(),w=g.week
 $('head').innerHTML='<div class="brand flex">'+art('brand')+'<span>造神物语 <span class="gold">IV</span></span></div><div class="metrics">'+
 ['资金',...names].map((name,k)=>B('ops',art(k?arts[k-1]:'cash')+'<span><small>'+name+(k?' · 空闲':'')+'</small><b>'+(k?available()[k-1]+'/'+g.res[k-1]:wan(g.cash))+'</b></span>','resource flat')).join('')+
 '</div><div class="date"><small>'+date(w)+'</small><b>第 '+String((w-1)%52+1).padStart(2,'0')+' 周</b></div>'+
 B('tick',g.ended?'已清算':'下周 '+I('next'),'primary next',g.ended)+B('auto',I(timer?'pause':'play'),'square',g.ended,timer?'暂停':'自动推进')+B('help',I('help'),'square',false,'游戏说明')
 const recent=g.log[0]
 $('hero').innerHTML='<div class="cover"><div class="eyebrow">◆ &nbsp; '+(g.won?'行业领袖':g.apps.length?'成长阶段':'初创阶段')+' &nbsp; / &nbsp; '+(2027+Math.floor((w-1)/52))+'</div><h1 class="flex">'+g.name+B('rename',I('edit'),'flat',false,'公司改名')+'</h1><div class="stat">'+
 [['模型智力',g.iq],['活跃用户',fmt(users())],['预计周利润',delta(f.net)],['公司声誉',round(g.rep)]].map(([a,v])=>'<div><small>'+a+'</small><strong>'+v+'</strong></div>').join('')+
 '</div><div class="flex">'+B('ops',I('ops')+'　公司运营','ops')+B('goals','创业目标 '+[position()===1,users()>=50000,g.reports[0]?.profit>0].filter(Boolean).length+'/3 '+I('right'),'flat')+'</div></div>'+
 B('tab 5','<b>'+I('news')+'　行业快讯</b><small>W'+String(recent[0]).padStart(2,'0')+'</small><span class="grow">'+recent[2]+'</span>'+I('right'),'ticker')
 skyline($('city'),Math.floor((g.week-1)/13)%4,g.gen,frame)
 $('nav').innerHTML=(g.civic.open?[0,1,2,6,3,4,5]:[0,1,2,3,4,5]).map(i=>B('tab '+i,I(['overview','team','idea','rank','report','news','civic'][i])+tabs[i]+(i===6&&g.civic.bill||i===2&&g.points>=20&&g.ideas.length<3?'<i class="dot"></i>':''),page===i?'active':'')).join('')
 $('body').innerHTML=[overview,team,ideas,ranking,reports,news,publicPage][page]()
 paint(document.querySelector('header'));paint($('body'));save()
}
function project(i){
 const l=g.lines[i],id=l.id<0?l.next:l.id,rate=l.id<0?0:l.done/need(i),tone=i?'purple':'blue'
 return '<section class="panel project '+(i?'prod':'')+'">'+art(i?'product':'lab',true)+
 '<h3 class="flex '+tone+'">'+I(i?'product':'lab')+(i?'产品研发':'科学研究')+'</h3><h2>'+lineName(i,id)+'</h2>'+
 '<div class="dim desc">'+(id<0?'选择下一项研发':i?'基于星核 '+g.gen+'.0 · '+catalog[id][4]+' 元 / 人周':plans[id][0]+' · 智力 +'+gain(id))+'</div>'+
 '<div class="between"><b class="'+tone+'">'+Math.floor(rate*100)+'%</b><small>'+(l.id<0?'待立项 · 下方为可用资源':eta(i)==='暂停'?'待补充资源':'已锁定 · 还需 '+eta(i))+'</small></div>'+bar(rate,'segment '+tone)+
 '<div class="between alloc">'+(l.id<0?available():alloc(i)).map((v,j)=>'<span class="flex">'+art(arts[j])+v+'<small>'+names[j]+'</small></span>').join('')+'</div>'+
 row(i?'已上线产品':'突破概率',i?g.apps.length+' 款':'<span class="gold">'+chance(id)+'%</span>')+
 '<div class="between gap"><small>'+(i?'产品':'科研')+'团队</small>'+B('staff '+i,(staff(i).length?staff(i)[0]+(staff(i).length>1?' 等'+staff(i).length+'人':''):'+ 分配')+' ›','flat '+tone)+'</div>'+
 B('project '+i,(l.id<0?'分配资源并立项':'查看锁定 · 调整数据')+'　'+I('ops'),'wide')+'</section>'
}
function seats(){
 return '<div class="seats">'+['创始人',...g.team.map((k,i)=>k<0?'自由席位':g.titles[i]||roles[g.jobs[i]]||'待分工')].map((v,j)=>{
  const k=j?g.team[j-1]:-2
  return B(j?'seat '+(j-1):'rename',(k===-1?I('plus'):art('face'+(j?k+1:0)))+'<small>'+v+'</small>'+(j?(k<0?'招募':slotName(j-1)):'你'),'slot '+(k===-1?'':'filled'))
 }).join('')+'</div>'
}
function ranks(list=board(),detail=false,historic=false){
 return '<div class="rank rankhead"><small>#</small><small>模型 / 公司</small><small>智力</small></div>'+list.map((f,i)=>{
  const body='<b class="'+(i===0?'gold':'dim')+'">'+(i+1)+'</b><div class="flex">'+art('r'+f.id)+'<div class="grow"><b>'+model(f)+'</b><small>'+organization(f)+(f.id?'':' · 你')+(detail?'　'+fmt(f.users)+' 用户':'')+'</small></div></div><div class="score">'+f.iq+(f.delta?'<small><em>↑ '+f.delta+'</em></small>':'')+'</div>'
  return historic?'<div class="rank">'+body+'</div>':B('rival '+f.id,body,'rowbtn rank '+(f.id?'':'me'))
 }).join('')
}
function commercial(id,channel=0){
 const e=policyEffect(id,channel)
 return e.reach===0?'<span class="bad">暂停新增销售</span>':'获客 ×'+e.reach.toFixed(2)+' · 单价 ×'+e.pay.toFixed(2)
}
function civicStrip(){
 const c=g.civic,b=c.bill
 if(!c.open)return ''
 return '<div class="publicStrip between wraprow"><div class="flex wraprow"><b class="gold">'+I('civic')+'　社会动态</b><span>失业 '+round(g.job)+'%</span><span>反对度 <b class="bad">'+c.opposition+'%</b></span>'+B('tab 2','信徒 '+fmt(believers())+' ›','flat purple')+'</div>'+
 B('tab 6',b?laws[b.id][0]+' · '+b.left+' 周后表决 ›':'现行法规 '+c.laws.length+' 条 · 查看政策 ›','flat gold')+'</div>'
}
function charterPanel(){
 const c=g.civic
 if(!c.open)return ''
 const current=charters[c.charter],wait=Math.max(0,c.amend-g.week)
 return '<section class="panel charter"><div class="between"><h2>'+I('idea')+'　'+(current?current[0]:'发布 AI 宪章')+'</h2><span class="pill purple">公司理念</span></div>'+
 '<div class="gap">'+note(current?current[1]+'<br><small>'+current[2]+'</small>':'你希望用户把模型当作工具、终身伙伴，还是自己信奉的权威？选定承诺后，部分用户每周会成为信徒。')+'</div>'+
 '<div class="between gap"><b>信徒 <span class="purple">'+fmt(believers())+'</span> / '+fmt(users())+' 用户</b><small>反对度 '+c.opposition+'%</small></div>'+bar(believers()/Math.max(1,users()),'purple')+
 '<p class="dim">信徒计入活跃用户，免于自然流失，在议会支持公司的立场。改签宪章会使四分之一信徒转回普通用户。首次发布与改签均需 10 理念点，间隔 13 周。</p>'+
 '<div class="grid three gap">'+charters.map(([name,quote,desc],i)=>choose('charter '+i,(c.charter===i?'✓ ':'')+name,quote+'<br><br>'+desc,c.charter===i||wait>0||g.points<10,c.charter===i?'selected':'')).join('')+
 '<div class="between gap wraprow"><small>'+(wait?'距下次修订 '+wait+' 周':'可用理念点 '+g.points+' / 10')+'</small>'+
 (current?B('promote',c.campaign?'巡讲中 · 还剩 '+c.campaign+' 周':'宪章巡讲 · 转化翻倍 4 周 / 6 万','',c.campaign>0||g.cash<6):'')+
 B('tab 6','查看议会影响 ›','flat purple')+'</div></section>'
}
function chamber(probability){
 let dots='',seat=0
 for(let j=0;j<5;j++){
  const r=64+j*16,n=14+j*3
  for(let k=0;k<n;k++){
   const angle=Math.PI*k/(n-1)
   dots+='<circle cx="'+(140-Math.cos(angle)*r)+'" cy="'+(138-Math.sin(angle)*r)+'" r="5" fill="'+(seat++<probability?'#6be5c4':'#525978')+'"/>'
  }
 }
 return '<svg viewBox="0 0 280 151" style="width:100%;max-width:330px;margin:auto;display:block" aria-label="动议通过率 '+probability+'%">'+dots+'<text x="140" y="113" fill="#75f3d0" text-anchor="middle" font-size="25" font-weight="bold">'+probability+'%</text><text x="140" y="135" fill="#c3c9de" text-anchor="middle" font-size="12">动议通过率</text></svg>'
}
function hearing(){
 const c=g.civic,b=c.bill
 if(!b)return block('议会议程 · 休会中',note(reservedSession()?'政府已预留下一次听证，将在 '+Math.max(1,c.nextVote-g.week+1)+' 周内提交限制性法案。':'可以提出新法案或申请废止现行条款。每项动议花费 5 万，经过 4 周审议后表决。')+
  row('议会轮值多数党',c.party?'创新党':'劳动党')+row('生效法规',c.laws.length+' 条')+row('公共政策与宪章固定支出',wan(civicCost())+'/周'))
 const f=voteForecast(b)
 return block((b.government?'政府提案':'我方动议')+' · '+b.left+' 周后表决',
 '<h2>'+motionName(b)+'</h2><p class="dim gap">'+(b.repeal?'若通过将撤销以下条款。':'')+laws[b.id][1]+'</p>'+chamber(f.probability)+
 note('我方立场　<b class="'+(b.dir===1?'blue':'gold')+'">'+(b.dir===1?'推动通过':'争取否决')+'</b>　·　'+(c.party?'创新党':'劳动党')+'占多数<br>通过率取六方支持度均值，加上民意和政务修正。掷出不高于通过率的数字即通过。')+
 row('信徒动员',sign(f.loyal*b.dir)+' 个百分点')+row('反对者动员',sign(-f.resistance*b.dir)+' 个百分点')+row('政务团队',sign(f.administration)+' 个百分点')+
 '<h3 class="gap">各方对动议的支持度</h3><p class="dim">游说顺着我方立场改变支持度。每周最多一次，每方每案限一次，花费 4 万。</p>'+
 constituencies.map((v,j)=>'<div class="line"><span>'+v+'</span><div class="grow">'+bar(f.scores[j]/100,f.scores[j]>=50?'blue':'gold')+'</div><b>'+f.scores[j]+'%</b>'+
 B('lobby '+j,b.lobby[j]?'已游说':'游说','',!!b.lobby[j]||g.cash<4||c.lastAction===g.week)+'</div>').join(''))
}
function publicPage(){
 const c=g.civic
 return '<div class="grid two"><div class="grid" style="align-content:start">'+hearing()+
 block('议会记录',c.history.slice(0,10).map(v=>row('W'+v.week+' · '+v.result,v.dice+' / '+v.probability)).join('')||note('首次表决后显示掷点和当时的通过率。'))+
 '</div><div class="grid" style="align-content:start">'+block('就业与社会态度',
 row('失业率',round(g.job)+'%')+row('反对本公司的公众占比',c.opposition+'%')+row('信徒 / 活跃用户',fmt(believers())+' / '+fmt(users()))+
 '<p class="dim gap">高自动化和企业授权会加速岗位替代。失业激起抵制，规模越大，抵制对销售的影响越强。转岗培训可降低 1.2 个百分点失业率与 6 点反对度。</p>'+
 '<div class="flex gap wraprow">'+B('retrain',g.week<c.training?'培训冷却 '+(c.training-g.week)+' 周':'转岗培训 · 10 万','',g.cash<10||g.week<c.training)+B('tab 2','宪章与宣传 ›','flat purple')+'</div>')+
 block('法规与舆情对销售的影响',catalog.map(([name],i)=>row(name+(automation[i]>=.8?' · 高自动化':''),commercial(i,app(i)?.channel))).join('')+
 '<small>按当前渠道估算，未上市产品按个人订阅计算。停售不影响已有用户续费。</small>')+'</div></div>'+
 '<h2 class="gap">法规与提案</h2><div class="grid three gap">'+laws.map(([name,desc],i)=>{
  const active=enacted(i),ready=active||i>=3,inVote=c.bill?.id===i
  return block(name,'<p class="dim">'+desc+'</p>'+B('bill '+i,inVote?'审议中':!ready?'由政府提出':c.bill?'等待本案结束':reservedSession()?'政府优先排期':(active?'申请废止':'提出法案')+' · 5 万','gap wide',!ready||!!c.bill||reservedSession()||g.cash<5),
  '<span class="pill '+(active?'gold':'dim')+'">'+(active?'已生效':'未生效')+'</span>')
 }).join('')+'</div>'
}

function overview(){
 const f=finance()
 let status=[]
 if(g.crisis)status.push('机房故障 −35% · '+g.crisis+' 周')
 if(g.boost)status.push('训练优化 +25% · '+g.boost+' 周')
 if(g.points>=20&&g.ideas.length<3)status.push(B('tab 2','◆ 新理念可选 ›','flat gold'))
 if(g.cash+f.net*3<0)status.push(B('ops','现金预警 · 查看融资 ›','flat bad'))
 if(g.ended)status.push(B('reset','已清算 · 重新创业','flat bad'))
 return civicStrip()+(status.length?'<div class="note flex wraprow" style="margin-bottom:14px">'+status.join('　')+'</div>':'')+
 '<div class="grid layout"><div class="grid"><div class="grid two">'+project(0)+project(1)+'</div>'+
 block(I('team')+'　创始团队　<small>'+(g.team.filter(k=>k>=0).length+1)+' / 7 席</small>',seats(),B('tab 1','团队管理 ›','flat dim'))+
 block(I('product')+'　产品组合',apps(),B('project 1','产品路线 ›','flat dim'))+
 '</div><div class="grid">'+block(I('rank')+'　模型排行榜',
 '<div class="between"><b>全球第 <em>'+position()+'</em> / 7 名</b><small>距前沿 <b class="gold">'+gap()+'</b> 分</small></div>'+ranks(),B('tab 3','详情 ›','flat dim'))+
 block(I('idea')+'　公司理念',bar(g.points/20,'gold')+'<div class="legend">'+[0,1,2].map(k=>B('tab 2',g.ideas[k]==null?'＋ 空槽':policies[g.ideas[k]][0],'pill')).join('')+'</div>',B('tab 2',(g.ideas.length===3?'已定型':g.points+' / 20')+' ›','flat gold'))+
 block('本季损益',row('营业收入',wan(g.income))+row('总支出',wan(g.cost))+row('累计利润',delta(g.income-g.cost)),B('tab 4','季报 ›','flat dim'))+'</div></div>'
}
function apps(){
 return g.apps.length?g.apps.map(a=>row(catalog[a.id][0]+' v'+a.lv+'<br><small>'+fmt(a.users)+' 用户 · '+wan(sales(a))+'/周</small>'+(g.civic.open?'<br><small>'+commercial(a.id,a.channel)+'</small>':''),B('channel '+a.id,channels[a.channel||0][0]+' ›'))).join(''):note('首款产品上线后开始积累用户，次周收款。版本迭代能提高获客和付费水平。')
}
function person(k){
 const c=candidates[k]
 return '<div class="flex">'+art('face'+(k+1))+'<b>'+c[0]+'</b><span class="pill gold">'+roles[c[1]]+'</span><small>副修 '+roles[c[2]]+'</small></div>'
}
function team(){
 const empty=g.team.indexOf(-1)
 return '<div class="grid">'+block('创始团队 · '+(1+g.team.filter(k=>k>=0).length)+' / 7',seats()+
 '<p class="dim gap">六个自由席位，可以自定头衔、随时改分工。多人可做同一件事，按匹配度从高到低，贡献依次折半。</p>'+
 '<div class="legend gap">'+roles.map((v,i)=>staff(i).length?B('staff '+i,v+' · '+staff(i).length+' 人　'+Math.round(skill(i)*100)+'%','selected'):'').join('')+'</div>')+
 '<div class="between gap"><h2>人才池</h2><small>签约 10 万 · 周薪 0.55 万</small></div>'+
 '<div class="grid three">'+candidates.map((c,k)=>g.team.includes(k)?'':block(person(k),'<div class="dim">'+c[3]+'</div><div class="gap">'+B('join '+k,empty<0?'席位已满':'查看分工与签约 ›','wide',empty<0)+'</div>')).join('')+'</div></div>'
}
function ideas(){
 return charterPanel()+block('理念章程 · '+g.ideas.length+' / 3',note('每周 +'+(2+Math.round(2*skill(2)))+' 点，科研突破 +3，产品上线 +2。每项消耗 20 点。每类限选一个，写入后本局固定。')+
 '<div class="legend gap">'+[0,1,2].map(j=>'<span class="pill gold">'+(g.ideas[j]==null?'◇ 待选择':policies[g.ideas[j]][0])+'</span>').join('')+'</div>', '<b class="gold">'+g.points+' 点</b>')+
 '<div class="grid three gap">'+groups.map((t,i)=>block(t+'路线','<div class="stack">'+policies.map(([n,d,k],j)=>k===i?choose('idea '+j,(has(j)?'✓ ':'')+n,d,!has(j)&&g.ideas.some(v=>policies[v][2]===i),has(j)?'selected':''):'').join('')+'</div>')).join('')+'</div>'
}
function ranking(){
 return '<div class="grid two">'+block('全球模型榜 · 第 '+position()+' 名',note('按智力排序，同分时用户多者领先。领先者会分流用户。点击公司查看竞争策略。')+ranks(board(),true))+
 '<div class="grid">'+block('前沿差距 · '+gap()+' 分',trend()+row('本周行业失业率',round(g.job)+'%')+row('市场总用户',fmt(board().reduce((s,f)=>s+f.users,0))))+
 block('竞品动态',journal(g.log.filter(x=>x[1]==='竞品').slice(0,5)))+'</div></div>'
}
function trend(){
 const h=[...(g.reports[0]?.history||[]),...g.history].slice(-13)
 if(h.length<2)return note('推进两周后显示智力走势。')
 const lo=Math.min(...h.map(x=>x.iq))-2,hi=Math.max(...h.map(x=>x.top))+2
 return '<svg class="chart" viewBox="0 0 320 84" preserveAspectRatio="none">'+['top','iq'].map((k,i)=>'<polyline fill="none" stroke="'+(i?'#65edc7':'#ffcc78')+'" stroke-width="2" points="'+h.map((v,j)=>[j*320/(h.length-1),80-76*(v[k]-lo)/(hi-lo)].join(',')).join(' ')+'"/>').join('')+'</svg><div class="between"><small>最近 '+h.length+' 周</small><span><em>━ 星核</em>　<span class="gold">━ 前沿</span></span></div>'
}
function summary(q){
 const prev=g.reports.find(r=>r.week===q.week-13)
 const change=prev?row('利润环比增减',delta(q.profit-prev.profit))+row('排名变化',q.rank===prev.rank?'持平':(q.rank<prev.rank?'上升 ':'下降 ')+Math.abs(prev.rank-q.rank)+' 名'):''
 return '<div class="note between"><div>季度利润<br><strong>'+delta(q.profit)+'</strong></div><div>新增用户<br><strong>'+(q.growth>=0?'+':'')+fmt(q.growth)+'</strong></div></div>'+
 row('营业收入 / 支出',wan(q.income)+' / '+wan(q.cost))+row('期末资金',wan(q.cash))+row('活跃用户',fmt(q.users))+row('智力 / 排名',q.iq+' 分 · 第 '+q.rank+' 名')+row('距行业前沿',q.gap+' 分')+change+(q.public?row('失业率 / 反对度',q.public.job+'% / '+q.public.opposition+'%')+row('信徒 / 法规',fmt(q.public.loyal)+' 人 / '+q.public.laws+' 条'):'')+
 note(q.profit<=0?'尚未盈利。提高产品版本或转向高单价产品，留意扩张带来的固定成本。':q.gap?'已实现盈利。把闲置预算投入科研，争取缩小差距。':'保持产品迭代，守住榜首。')+ranks(q.board,true,true)
}
function reports(){
 return '<div class="grid two"><div class="grid">'+block(date(g.week)+' · 本季经营',bar((g.week-1)%13/13,'blue')+row('距离结算',13-(g.week-1)%13+' 周')+row('收入 / 支出',wan(g.income)+' / '+wan(g.cost))+row('利润',delta(g.income-g.cost))+row('净增用户',fmt(users()-g.startUsers))+row('模型排名',position()+' / 7')+trend())+block('各季度档案',g.reports.map((q,i)=>choose('report '+i,date(q.week)+'　'+delta(q.profit),'排名 #'+q.rank+' · '+fmt(q.users)+' 用户')).join('')||note('每 13 周结算一次。融资不计利润，招聘、签约和采购计入当季成本。'))+'</div>'+block('最近一期季报',g.reports.length?summary(g.reports[0]):'首份报告将在第 13 周结束时生成。')+'</div>'
}
function journal(list){
 return list.map(([w,t,s])=>'<div class="line journal"><small>W'+w+'</small><span class="pill gold">'+t+'</span><span class="grow">'+s+'</span></div>').join('')||note('暂无新消息。')
}
function news(){return block('公司与行业纪事',journal(g.log),' <small>保留最近 120 条</small>')}
function ops(){
 const f=finance()
 return note('可用资金 <b class="gold">'+wan(g.cash)+'</b>　'+(f.net<0?'按当前收支可维持 '+Math.floor(g.cash/-f.net)+' 周':'当前可自负盈亏'))+
 row('产品与其他收入',wan(f.income))+row('薪资 / 基建与推理',wan(f.payroll)+' / '+wan(f.infra))+row('研发 / 理念与政策',wan(f.dev)+' / '+wan(f.extra))+row('预计每周净收益（含财务减免）',delta(f.net))+
 '<div class="stack gap">'+['招募工程师　人才 +1','采购授权语料　数据 +3','扩建集群　算力 +2','股权融资　资金 +80 万'].map((t,i)=>choose('buy '+i,t+'<em>'+(i<3?wan(price(i)):g.fund+'/3 轮')+'</em>',i<3?'现有 '+g.res[i]+units[i]+' · 空闲 '+available()[i]+units[i]:'永久分出 10% 产品收入。现金为负时自动启用。',i<3?g.cash<price(i):g.fund>=3)).join('')+
 B('project 0','科研资源')+B('project 1','产品资源')+'</div><div class="gap">'+apps()+'</div>'
}
let draft
function preview(){
 const current=g.lines[arg],ok=validProject(arg,draft)
 $('content').querySelector('[data-a="apply"]').disabled=!ok
 if(!ok){
  $('estimate').innerHTML=note('至少需要 1 位人才、1 份数据和 1 卡算力。请等待结项或到公司运营扩充资源。')
  return
 }
 g.lines[arg]=draft
 try{
  $('estimate').innerHTML=note('预计 '+eta(arg)+'　·　公司周利润 '+delta(finance().net)+'<br>剩余可用 '+available().map((n,j)=>n+units[j]).join(' / '))
 }finally{g.lines[arg]=current}
}
function projectForm(i){
 const l=g.lines[i],active=l.id>=0,free=available()
 draft=proposal(i)
 return note(active?lineName(i,l.id)+' · 项目进行中。人才与算力已锁定，数据可以调配。':'立项后，人才和算力不可撤回或调换。结项后自动释放，失败也会释放。')+
 names.map((n,j)=>{
  const max=free[j]+alloc(i)[j],locked=active&&j!==1&&alloc(i)[j]>0
  return '<div class="flex gap">'+art(arts[j])+'<b>'+n+'</b><input aria-label="'+n+'" class="grow" type="range" min="'+Math.min(1,max)+'" max="'+max+'" value="'+draft.resources[j]+'" data-index="'+j+'" '+(locked||!max?'disabled':'')+'><b id="left'+j+'">'+draft.resources[j]+'</b><small>'+(locked?'已锁定':'/ '+max+units[j])+'</small></div>'
 }).join('')+
 (active?'':'<h3 class="gap">选择'+(i?'产品':'科研方向')+'</h3><div class="stack gap">'+
 (i?catalog:plans).map((p,k)=>{
  const off=i&&g.iq<p[1]
  return choose('pick '+k,(i?lineName(i,k):p[0])+'<em>'+(off?'需智力 '+p[1]:i?p[4]+' 元 / 人周':chance(k)+'% 成功')+'</em>',
   (i?['语言','语言','视觉','视觉','具身','具身'][k]+' · 基础获客 '+p[3]+' 人/周':'智力 +'+gain(k))+' · '+need(i,k)+' 单位工作量 · '+wan(fee(i,k))+'/周'+(i&&g.civic.open?'<br>'+commercial(k,app(k)?.channel):''),off,k===draft.id?'selected':'')
 }).join('')+'</div>')+
 '<div style="position:sticky;bottom:0;background:#1a2136;padding:10px 0"><div id="estimate"></div>'+B('apply',active?'保存分配':'确认立项并锁定','wide primary gap')+'</div>'
}
let selectedSeat,selectedJob
function pool(){
 return note('自由招募 · 签约费 10 万，周薪 0.55 万。可以让多位成员负责同一方向。')+
 '<div class="stack gap">'+candidates.map((c,k)=>g.team.includes(k)?'':choose('candidate '+k,person(k),c[3])).join('')+'</div>'
}
function member(i,k,job){
 selectedSeat=i;selectedJob=job
 const signed=g.team[i]>=0
 show(signed?'调整分工':'邀请合伙人',person(k)+'<p class="dim gap">'+candidates[k][3]+'</p>'+
 '<label class="gap stack">自定头衔（选填）<input id="jobTitle" maxlength="6" placeholder="例如 联合创始人、首席科学家"></label>'+
 '<p class="gap">选择工作方向 <small>· 可多人协作，头衔不影响效果</small></p><div class="stack gap">'+
 [...roles,'暂不分工'].map((name,j)=>{
  const task=j===roles.length?-1:j
  return choose('job '+task,name+(task<0?'':'<em>'+fit(k,task)*100+'% 匹配</em>'),task<0?'保留席位和薪酬，暂不提供加成。':'单人满效力 · '+benefits[task],false,task===job?'selected':'')
 }).join('')+'</div><div style="position:sticky;bottom:0;background:#1a2136;padding:10px 0">'+B('hire '+k,signed?'保存分工':g.cash<10?'资金不足':'签约 10 万 · 周薪 0.55 万','primary wide',!signed&&g.cash<10)+'</div>'+
 (signed?B('leave '+i,'协商离任','flat bad'):B('seat '+i,'‹ 返回人才池','flat dim')))
 $('jobTitle').value=g.titles[i]
}
function assignment(j){
 const empty=g.team.indexOf(-1)
 return note(benefits[j]+'（单人满效力）。当前团队效力 '+round(skill(j)*100)+'%。')+
 '<div class="stack gap">'+g.team.map((k,i)=>k<0?'':choose('move '+i,person(k),'当前 · '+(roles[g.jobs[i]]||'待分工')+'　匹配度 '+fit(k,j)*100+'%')).join('')+
 (empty<0?'':candidates.map((c,k)=>g.team.includes(k)?'':choose('recruit '+k,person(k),'招募 · 匹配度 '+fit(k,j)*100+'%')).join(''))+'</div>'
}
function openClassic(){
 const frame=document.createElement('iframe')
 frame.title='经典模式'
 frame.style.cssText='border:0;width:100%;height:100%;display:block'
 frame.src='classic.html'
 const back=document.createElement('button')
 back.textContent='‹ 返回创业纪元'
 back.onclick=()=>location.reload()
 document.body.style.cssText='display:grid;height:100dvh;grid-template-rows:auto minmax(0,1fr);overflow:hidden'
 document.body.replaceChildren(back,frame)
}
function stop(){clearInterval(timer);timer=null}
function show(t,s,lock=false){
 if(timer){stop();render()}
 $('title').textContent=t;$('content').innerHTML=s;$('close').hidden=lock
 $('close').style.display=lock?'none':'flex'
 paint($('content'));if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function pending(){
 const q=g.queue[0]
 if(!q)return
 stop();view='pending'
 const ok=B('ok','继续经营','primary wide gap')
 if(q.end)show('现金耗尽 · 公司清算',note('三轮融资已用完。你经营了 '+g.week+' 周，发布 '+g.gen+' 代模型，服务 '+fmt(users())+' 位用户。')+B('reset','重新创业','primary wide gap')+B('ok','查看经营记录','wide gap'),true)
 else if(q.idea)show('理念点已满 · 新的选择',note('已有 '+g.points+' 点。用 20 点制定一项长期政策，或保留点数稍后选择。')+B('readIdeas','选择公司理念','primary wide gap')+B('ok','稍后决定','wide gap'),true)
 else if(q.report)show(date(g.reports[0].week)+' 季度报告',summary(g.reports[0])+ok,true)
 else if(q.event!=null){
  const e=events[q.event]
  show(e[0],'<div class="eyebrow">行业新闻　/　'+(e.length>2?'等待决策':'快讯')+'</div><p class="gap">'+e[1]+'</p>'+
  (e.length>2?'<div class="gap stack">'+e.slice(2).map(([a,b,n],j)=>choose('respond '+(j+2),a,b+(g.cash<n?' · 资金不足':''),g.cash<n)).join('')+'</div>':ok),true)
 }else show(q.tag,(q.dice?'<div class="note center spin"><strong class="'+(q.ok?'':'bad')+'">'+q.dice+'</strong> / 100　掷出 ≤ '+q.p+(q.vote?' 动议通过':' 即成功')+'</div>':'')+'<p class="gap">'+q.msg+'</p>'+ok,true)
}
function finish(){modal.close();view='';render();pending()}
function advance(){
 tick()
 if(g.queue.length)stop()
 render();pending()
}
function openPanel(a,i){
 view=a;arg=i
 switch(a){
 case 'ops':show('公司运营',ops());break
 case 'project':show(i?'产品研发':'科学研究',projectForm(i));preview();break
 case 'channel':{
  const current=app(i)
  show(catalog[i][0]+' · 发行方案',note('每次转型需支付 3 万。客户重新签约，至少流失 5%。渠道覆盖缩减时，留存按覆盖比例计算。')+
   '<div class="stack gap">'+channels.map(([name,reach,price,text],k)=>{
    const same=k===current.channel
    const remaining=same?current.users:Math.round(current.users*Math.min(.95,reach/channels[current.channel][1]))
    return choose('distribute '+k,name+'<em>'+wan(sales({...current,users:remaining,channel:k}))+'/周</em>',
     text+(g.civic.open?'<br>政策与舆情 · '+commercial(i,k):'')+'<br>渠道获客 ×'+reach+' · 单价 ×'+price+' · '+(same?'当前方案':'留存 '+fmt(remaining)+' 人'),same||g.cash<3,same?'selected':'')
   }).join('')+'</div>');break
 }
 case 'seat':
  selectedSeat=i
  if(g.team[i]<0)show('自由席位 · 人才池',pool())
  else member(i,g.team[i],g.jobs[i])
  break
 case 'staff':show('分配'+roles[i]+'工作',assignment(i));break
 case 'join':member(g.team.indexOf(-1),i,candidates[i][1]);break
 case 'goals':show('创业目标',note(g.won?'已赢得创业纪元，可以无限继续经营。':'任一季度末同时满足三项条件即可获胜。没有硬性年限，现金耗尽且无法融资则清算。')+row('全球模型第一','第 '+position()+' 名')+row('活跃用户 ≥ 50,000',fmt(users()))+row('当季实现盈利',delta(g.income-g.cost))+B('tab 4','查看经营报表','wide gap'));break
 case 'idea':{
  const p=policies[i],blocked=g.ideas.some(j=>policies[j][2]===p[2])
  show(p[0],note(p[1])+'<p class="gap">每类仅能选择一项，本局不可更改。</p>'+B('adopt',has(i)?'已写入章程':blocked?'与现有路线冲突':g.ideas.length===3?'理念槽已满':g.points<20?'还需 '+(20-g.points)+' 点':'消耗 20 点，写入章程','primary wide gap',blocked||g.points<20||g.ideas.length===3));break
 }
 case 'rival':{
  const f=board().find(v=>v.id===i),o=opponents[i-1]
  show(organization(f),note(i?o[4]+' · '+o[5]:'你的公司 · '+(g.ideas.map(k=>policies[k][0]).join(' / ')||'尚未选择理念'))+row('旗舰模型',model(f))+row('模型智力',f.iq)+row('相对星核',sign(f.iq-g.iq))+row('活跃用户',fmt(f.users))+(i?row('每周基础发布概率',Math.round(o[6]*100)+'%'):B('project 0','规划下一代模型','wide gap')));break
 }
 case 'report':show(date(g.reports[i].week)+' 季报',summary(g.reports[i]));break
 case 'rename':show('为公司命名','<input class="wide" id="company" maxlength="8" aria-label="公司名">'+B('name','确认名称','wide primary gap')+'<small>限 1–8 个汉字、字母或数字</small>');$('company').value=g.name;break
 case 'reset':show('重新创业',note('将覆盖本浏览器的创业纪元进度，经典模式存档不受影响。')+B('restart','确认重新开始','wide gap')+B('close','返回','wide primary gap'),!!g.queue.length);break
 case 'help':show('造神物语 IV · 创业纪元','<div class="stack">'+note('先给两条线各分配 2 人、3 份数据和 3 卡，再推进 3 周发布对话助手。第 4 周见证训练结果。点播放可自动推进，出现决策时暂停。')+
 '<b>01　经营</b>每周先按当前用户收款并支付成本，再完成研发、争夺用户。人才、授权数据和算力都要分给两条线。每项至少投入 1 单位。立项锁定人才与算力，数据可调。结项后需重新立项。'+
 '<b>02　科研与市场</b>掷 1–100，点数不超过成功率即突破。失败保留旧模型，每次补偿 12 个百分点，最高补偿 40。模型领先、声誉、产品迭代都会促进获客。每五周，已上线的产品会反馈一份数据。'+
 '<b>03　董事会与理念</b>可自由招募六人。每人选择一个工作方向，可重复、可调岗，也可自定头衔。每 20 点可选择一条路线，最多三条。行业失业率升高会带来抗议。'+
 '<b>04　公共政策</b>首季过后，可在公司理念中发布宪章。监管部门会主动提案，每项动议有四周游说期。政府、公益组织、同行、公众和两党共同影响结果。'+
 '<b>05　胜负</b>季末同时达成盈利、榜首和五万用户即可获胜，可继续经营。股权融资限三次，用尽后资不抵债会清算。'+
 B('goals','查看目标')+B('rename','公司改名')+B('classic','进入经典模式 · 信仰与立法')+B('reset','重新创业','bad')+'</div>');break
 }
}
document.addEventListener('input',e=>{
 if(e.target.dataset.index==null)return
 const j=+e.target.dataset.index,v=+e.target.value
 draft.resources[j]=v;$('left'+j).textContent=v;preview()
})
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-a]')
 if(!btn||btn.disabled)return
 const [a,n]=btn.dataset.a.split(' '),i=Number(n)
 if(g.ended&&!['tab','reset','restart','ok','close','help','classic','report','rival','goals'].includes(a))return toast('公司已清算，请重新创业。')
 switch(a){
 case 'charter':show(charters[i][0],note(charters[i][1]+'<br>'+charters[i][2])+'<p class="gap">发布后 13 周不可修订。'+(g.civic.charter<0?'':'现有信徒的 25% 会转回普通用户。')+'</p>'+B('publishCharter '+i,'发布 · 10 理念点','primary wide gap'));return
 case 'publishCharter':setCharter(i);break
 case 'promote':promote();break
 case 'lobby':lobby(i);break
 case 'retrain':retrain();break
 case 'bill':{
  const b=motion(i)
  show(motionName(b),note(laws[i][1])+'<p class="gap">当前预计通过率 '+voteForecast(b).probability+'%，随民意、党派与游说变化。'+(b.repeal?'通过将移除这项规定。':'')+'</p>'+B('file '+i,'提交议会 · 5 万','primary wide gap'));return
 }
 case 'file':fileBill(i);finish();$('nav').scrollIntoView({block:'start'});return
 case 'auto':
  if(timer)stop();else timer=setInterval(advance,1500)
  render();return
 case 'tick':stop();advance();return
 case 'tab':stop();page=i;finish();$('nav').querySelector('.active').scrollIntoView({block:'nearest',inline:'nearest'});if($('nav').getBoundingClientRect().top<0)$('nav').scrollIntoView();return
 case 'close':finish();return
 case 'buy':buy(i);render();openPanel('ops');return
 case 'distribute':distribute(arg,i);break
 case 'recruit':member(g.team.indexOf(-1),i,arg);return
 case 'move':member(i,g.team[i],arg);return
 case 'candidate':member(selectedSeat,i,candidates[i][1]);return
 case 'job':
  selectedJob=i
  $('content').querySelectorAll('[data-a^="job "]').forEach(b=>b.classList.toggle('selected',b===btn));return
 case 'hire':{
  const title=$('jobTitle').value.trim().replace(/[^a-zA-Z0-9\u3400-\u9fff ]/g,'').slice(0,6)
  appoint(selectedSeat,i,selectedJob,title);break
 }
 case 'leave':show('确认离任',note(slotName(i)+' 将回到人才池。原签约费不退，重新签约需再次付费。')+B('release '+i,'确认离任','wide gap bad'));return
 case 'release':release(i);break
 case 'pick':draft.id=i;$('content').querySelectorAll('[data-a^="pick "]').forEach(b=>b.classList.toggle('selected',b===btn));preview();return
 case 'apply':
  if(!commitProject(arg,draft))return
  toast('研发安排已更新');break
 case 'adopt':adopt(arg);break
 case 'readIdeas':page=2;g.queue.shift();finish();$('nav').scrollIntoView({block:'start'});return
 case 'ok':g.queue.shift();break
 case 'respond':if(!resolveEvent(g.queue[0].event,i))return;g.queue.shift();break
 case 'name':{
  const v=$('company').value.trim()
  if(!/^[a-zA-Z0-9\u3400-\u9fff]{1,8}$/.test(v)){$('company').value='';$('company').placeholder='请输入 1–8 个汉字、字母或数字';return}
  g.name=v;log('公司','公司现名为「'+v+'」。');break
 }
 case 'restart':g=fresh();page=0;break
 case 'classic':openClassic();return
 default:openPanel(a,i);return
 }
 finish()
})
modal.addEventListener('cancel',e=>{e.preventDefault();if(!g.queue.length)finish()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer){stop();render()}})
render();pending()
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{
 if(!document.hidden&&!modal.open&&$('city'))skyline($('city'),Math.floor((g.week-1)/13)%4,g.gen,++frame)
},380)
