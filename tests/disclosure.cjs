// Render both modes against the same state, including hover and accessible labels.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const D=require('../site/genesis.js')
const g=D.fresh(41)
const ui=vm.createContext({
 D,IV:D,g,lv:D.lv,products:D.products,devMode:false,
 B:(action,html,cls,disabled,label)=>[action,html,cls,disabled,label].join('|'),
 ...require('../site/currency.js')
})
for(const script of ['glossary','tactics','studio']){
 vm.runInContext(fs.readFileSync(require.resolve('../site/'+script+'.js'),'utf8'),ui)
}
for(const [id,p] of D.products.entries()){
 for(let level=0;level<=D.limit(id);level++){
  g.lines[id].lv=level
  const before=JSON.stringify(g)
  for(const enabled of [false,true]){
   ui.devMode=enabled
   const path=ui.productPath(id)
   if(D.limit(id)===1){assert.equal(path,'');continue}
   for(const [step,[name]] of p[5].entries()){
    const visible=enabled||step<level||step===level&&D.discovered(g,id)&&(!step||!D.missingProjects(g,id,step).length)
    assert.equal(path.includes(name),visible,name)
    assert.equal(path.includes('route '+id+' '+step),visible)
   }
   assert.equal(JSON.stringify(g),before)
  }
 }
 g.lines[id].lv=0
}
ui.devMode=false
assert.match(ui.comboButton(),/研发图谱/)
assert.equal(ui.knownTerm('教团信徒'),false)
assert.doesNotMatch(ui.helpBody('资金'),/K 为千|M 为百万/)
assert.doesNotMatch(ui.helpBody('人类控制权'),/三条产品线/)
assert.match(ui.effectValue('公众支持','+1 / 周'),/每周上升/)
assert.match(ui.effectValue('失业率','最多 −1.2 个百分点'),/下降/)
assert.equal(ui.effectValue('成功率','70%'),'70%')
assert.equal(ui.effectValue('资金','−$60K'),'−$60K')
g.lines[D.PRODUCT.HIVE].lv=1
assert.equal(ui.knownTerm('教团信徒'),true)
assert.doesNotMatch(ui.helpBody('教团信徒'),/神权政治/)
g.lines[6].lv=2
assert.match(ui.comboButton(),/研发图谱/)
assert.equal(ui.comboButton(0),'')
ui.devMode=true
assert.match(ui.comboButton(),/研发图谱/)
assert.match(ui.helpBody('教团信徒'),/Hivemind/)
assert.equal(ui.effectValue('公众支持','+1 / 周'),'+1 / 周')
console.log('Player and developer visibility checks passed')
