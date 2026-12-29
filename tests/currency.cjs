// node tests/currency.cjs
const assert=require('node:assert/strict')
const {headcount,userCount,dollars,money,moneyInText,exactUSD}=require('../site/currency.js')
for(const [n,expect] of [
 [0,'$0'],[-0,'$0'],[.01,'$100'],[.1,'$1K'],[.85,'$8.5K'],[-12,'−$120K'],
 [20.02,'$200K'],[99.94,'$999K'],[99.95,'$1M'],[260,'$2.6M'],
 [99950,'$1B'],[125000,'$1.25B']
])assert.equal(dollars(n),expect)
assert.equal(dollars(0,true),'$0')
assert.equal(dollars(.1+.2,true),'+$3K')
assert.equal(dollars(-12,true),'−$120K')
assert.equal(dollars(1234.56,false,exactUSD),'$12,345,600')
assert.match(money(20.02,true),/data-usd="\+\$200,200".*>\+\$200K</)
assert.equal(moneyInText('调度 · −1.5 万，预算 6–12 万',dollars),'调度 · −$15K，预算 $60K–$120K')
assert.equal(moneyInText('净收益 -20.02 万，融资 100 万',dollars),'净收益 −$200K，融资 $1M')
assert.equal(moneyInText('百万用户、万卡集群，份额 20%'),'百万用户、万卡集群，份额 20%')
console.log('USD display, rounding, exact amounts and legacy records passed')
assert.equal(headcount(999),'999')
assert.equal(headcount(1200),'1.2K')
assert.equal(headcount(1000000),'1M')
assert.equal(headcount(-12500,true),'−12.5K')
assert.equal(userCount(12500,true),'<span data-tip="+12,500">+12.5K</span>')
assert.equal(userCount(-1000000,true),'<span data-tip="−1,000,000">−1M</span>')
assert.equal(moneyInText('下次成功率提高 16 个百分点。'),'下次成功率提高 16 点。')
