const assert=require('node:assert/strict')
global.cfg=require('./balance-preview.json')
const {fresh,buy,step,retry,wave,payout,rebirth,beginTrial}=require('./rules.js')
assert.equal(cfg.waves.length,6)
assert.equal(cfg.bossShares.reduce((a,b)=>a+b),100)
const first=fresh()
assert.equal(beginTrial(first,1).mobs[0].reward,180)
let buys=0,spent=0
const times=[],pays=[]
for(let i=0;i<12000&&first.chapter===1&&!first.end;i++){
 if(i%15===0){
  const idx=first.heads.findIndex(h=>h.rank===Math.min(...first.heads.map(x=>x.rank)))
  const price=first.heads[idx].cost
  if(buy(first,idx)){buys++;spent+=price;times.push(first.t)}
 }
 step(first,(kind,i,m,v)=>{if(kind==='installment')pays.push(v)})
}
assert.equal(first.cleared,6)
assert.equal(payout(first),6)
assert.equal(pays.length,8)
assert.equal(first.gold+spent-50,5508)
const gaps=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b)
const max=Math.max(...gaps,first.t-times.at(-1))
console.log('chapter 1',first.t,buys,spent,'p50',gaps[7],'p90',gaps[13],'max',max)
assert(first.t>=60&&first.t<=70&&buys>=15&&buys<=18&&max<12)
assert(gaps[7]>=3&&gaps[7]<=5&&gaps[13]<=9)
assert.equal(rebirth(first).account.souls,6)
function boss(){
 const s=fresh();s.w=s.cleared=2;s.mobs=[];wave(s)
 return s
}
function strike(s,frac){
 const m=s.mobs.find(x=>x.boss)
 s.cd=[60,0,60];s.heads[1].hit=m.max*frac
 step(s)
}
let s=boss()
strike(s,.55)
assert.equal(s.gold,50+Math.round(350*35/100))
s=JSON.parse(JSON.stringify(s))
const m=s.mobs.find(x=>x.boss)
m.travel=1e5;s.hp=1;s.cd=[60,60,60]
step(s);assert(s.end);assert.equal(s.salvage,0)
const money=s.gold
retry(s);strike(s,.55);assert.equal(s.gold,money)
strike(s,.45+1e-6)
assert.equal(s.gold,400)
const killed=boss();strike(killed,2)
assert.equal(killed.gold,400)
assert.equal(killed.bossPaid,0)
// With a strong test account, exercise every wave transition and end-of-run payout.
const all=fresh();all.account.tech=[5000,60,60]
all.gold=1e40
for(let k=0;k<30;k++)for(let i=0;i<3;i++)buy(all,i)
for(let f=0;f<500000&&!all.end;f++){
 if(f%15===0)buy(all,all.heads.findIndex(h=>h.rank===Math.min(...all.heads.map(x=>x.rank))))
 step(all)
}
assert.equal(all.cleared,240);assert.equal(payout(all),240)
console.log('boss reload, retry, overkill and 40 chapters OK')


const {empower,settleTrial}=require('./rules.js')
for(const rate of [1,4])for(let i=0;i<3;i++){
 const main=fresh();main.account.tech[1]=(rate-1)*20
 const run=beginTrial(fresh(main.account),1)
 const target=run.mobs[0];target.hp=target.max=1e15
 assert(empower(run,i));assert(!empower(run,i))
 const shots=[]
 for(let f=1;f<=750;f++)step(run,(event,j,m,dmg)=>{
  if(event!=='hit')return
  assert.equal(dmg,run.heads[j].hit*(j===i&&f<=600?2:1))
  if(i===j)shots.push(f)
 })
 const h=cfg.heads[i],period=h.period/rate
 const expected=[]
 for(let k=0;k*period<20;k++){
  for(const offset of h.burstGap?[0,h.burstGap/rate]:[0]){
   const time=k*period+offset
   if(1+time*30<=600+1e-8)expected.push(1+time*30)
  }
 }
 const boosted=shots.filter(f=>f<=600)
 assert.equal(boosted.length,expected.length)
 assert(boosted.every((f,k)=>Math.abs(f-expected[k])<1.01))
 assert(shots.at(-1)>600)
}
const main=fresh();main.account.stars=2
main.chapter=6
const third=beginTrial(main,3)
assert.equal(third.mobs[0].reward,Math.round(cfg.chapterGold.reduce((sum,v,i)=>sum+cfg.waves[i][1]*Math.ceil(v*cfg.coinScale**4),0)*6/110))
assert.equal(beginTrial(main,1).mobs[0].reward,180)
third.end='星核粉碎';third.kills=7
assert.equal(settleTrial(main,third).drops,3)
assert(main.account.items.every(o=>o.level===2))
const [one,two]=require('./progress.cjs')(2)
assert(one.seconds>=480&&one.seconds<=720)
assert(two.ratio>=.4&&two.ratio<=.65)
assert(two.cleared-one.cleared>=6&&two.cleared-one.cleared<=18)
console.log('10s double attack and speed, drops and first rebirth OK')

