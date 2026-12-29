// Scenario tests still go through the same dialog as a player. Never dismiss
// a milestone, a choice, a launch or any other modal on the game's behalf.
module.exports=async p=>{
 const modal=p.locator('dialog[open][data-layer="unlocks"]')
 await p.addLocatorHandler(modal,()=>modal.getByRole('button',{name:'继续',exact:true}).click())
}
