// Reveal existing information from the same milestones in every view.
// Only the player's actual progress can unlock actions, even in developer mode.
const Progression=(()=>{
 const {products,startingSkills,nonCommercial}=typeof module!=='undefined'?require('../content/catalog.js'):GameCatalog
 return function progress(g,full=false){
  const peak=Math.max(g.company.tier,g.company.skyline||0)
  const live=g.lines.some((t,id)=>!nonCommercial(id)&&t.lv>0)
  const industry=full||live||g.foes.some(r=>r.deal)
  const agi=full||g.stage>=1,asi=full||g.stage>=2
  const abilities=g.skills.slice(0,4)
  const breakthrough=abilities.some((v,i)=>v>startingSkills[i])
  const near=agi||abilities.filter(v=>v>=30).length>=2
  const lab=g.labs[4]
  const alignment=agi||live||breakthrough||g.skills[4]!==startingSkills[4]||g.control<100||
   lab.lead!==-1||lab.run||lab.wait
  const control=asi||g.control<100||g.rights.some(Boolean)
  const culture=agi||g.week>=5||!!g.ethos?.active?.length
  const ideas=[near||g.skills[4]<75,agi||live||breakthrough,true]

  // Demotion can revoke powers, but never withdraws a report. Urgent issues
  // and live legislation must remain visible even to a small company.
  const social=full||peak>=2||!!g.jobCrisis||g.reg>25||g.support<35
  const politics=social||!!g.factions||!!g.race?.[1]?.firms.includes(0)||peak>=1||!!g.hearing||!!g.bill||!!g.laws.length||!!g.verdict
  const publicOpinion=industry||politics
  const revenue=agi||peak>=1
  const reserves=asi||agi&&g.skills[0]>=50
  const wide=asi||g.skills[1]>=45||peak>=2&&g.skills[1]>=30
  const market=m=>wide||g.lines.some((t,id)=>t.lv&&!nonCommercial(id)&&products[id][1]===m)
  const trend=i=>{
   const rows=g.markets[i].shareHistory||[]
   return full||market(i)&&rows.length>=4&&(wide||g.week-g.markets[i].firstUserWeek>=4||rows.slice(0,-3).some(row=>row[1]>0))
  }
  const valuation=full||g.capital.round>0||g.capital.stakes.length>0
  return {breakthrough,trend,industry,agi,asi,near,alignment,control,culture,ideas,social,politics,publicOpinion,
   revenue,reserves,market,wide,valuation,nav:[true,true,true,industry,true,culture,politics,false]}
 }
})()
if(typeof module!=='undefined')module.exports=Progression
