const assert=require('node:assert/strict')
global.cfg=require('./balance.json')
const {fresh,step,buy,tier,targets}=require('./rules.js')
assert.deepEqual([9.99,10,40,49.99,50,89.99,90].map(tier),[0,1,1,1,2,2,3])
const a=fresh()
assert.equal(buy(a,2),false);assert.equal(a.gold,50)
assert(buy(a,0));assert(!buy(a,0));assert.equal(a.gold,0)
const g=fresh(),b=fresh()
g.gold=b.gold=10000
buy(g,2)
for(let i=0;i<5;i++)buy(b,1)
assert.equal(g.gold,9600);assert.equal(b.gold,9474)
assert(Math.abs(g.heads[2].power-b.heads[1].power)<1e-8)
assert.deepEqual(g.heads.map(h=>h.form),[1,1,2])
buy(g,2);assert.deepEqual(g.heads.map(h=>h.form),[0,0,3])
// With both other heads tied, test the exact transition levels.
for(const leader of [0,1]){
  const trial=fresh()
  trial.gold=10000
  for(let n=1;n<=8;n++){
    assert(buy(trial,leader))
    if(n===8){
      const h=trial.heads[leader]
      assert.equal(h.evolutionShare.toFixed(1),'90.2')
      assert.equal((h.hit/cfg.heads[leader].hit).toFixed(3),'1.851')
    }
    assert.equal(trial.heads[leader].form,n===1?1:n<8?2:3)
    assert.equal(trial.heads.filter(h=>h.form===0).length,n<6?0:2)
  }
}
// Cadence against a durable target, in frames at 60 Hz.
const dummy=fresh(),shots=[[],[],[]]
dummy.mobs.length=1
dummy.mobs[0].hp=1e6
dummy.left=0
for(let tick=0;tick<360;tick++)step(dummy,(event,i)=>{
  if(event==='shot')shots[i].push(tick)
})
const gaps=shots.map(a=>a.slice(1).map((t,i)=>t-a[i]))
assert.deepEqual(gaps[0].slice(0,3),[33,33,33])
assert.deepEqual(gaps[1].slice(0,2),[102,102])
assert.deepEqual(gaps[2].slice(0,4),[18,114,18,114])
const row=[0,120,240,500].map(x=>({x,y:0}))
assert.equal(targets(row,0).length,1)
assert.equal(new Set(targets(row,2)).size,3)
assert.equal(targets(row,1).length,1)
for(const route of [0,1,2,3,4]){
  let s=fresh(),first=0,roots=0,lost=0,rewards=0,guards=0,fragments=0
  for(let k=0;k<36000&&!s.end&&s.cleared<8;k++){
    if(route<4&&k%15===0)buy(s,route===3?s.heads.findIndex(h=>h.rank===Math.min(...s.heads.map(x=>x.rank))):route)
    if(!first&&s.heads.some(h=>h.form===3)){
      assert.equal(s.heads.filter(h=>h.form===0).length,2);first=Math.round(s.t)
    }
    step(s,(event,i,m)=>{
      if(event==='escape')lost+=m.reward
      if(event!=='coin')return
      rewards+=m.reward
      if(m.meteor&&!m.fragment)roots++
      if(m.guard)guards++
      if(m.fragment)fragments++
    })
  }
  console.log(route,s.end,s.w+1,s.lv,s.hp,Math.round(s.t),first)
  if(route<3)assert(first)
  if(route===4)assert.equal(s.end,'龍巢失守');else assert.equal(s.cleared,8)
  if(route!==4){
    assert.equal(guards,8)
    assert(fragments>0&&fragments<=36)
    if(route===3){assert.equal(fragments,36);assert.equal(lost,0)}
    console.log({fragments,lost})
    assert.equal(rewards+lost,cfg.waves.reduce((sum,w)=>sum+w[1]*w[3],0))
    assert.equal(s.kills-fragments-guards,cfg.waves.reduce((n,w)=>n+(w[0]==='分裂'?0:w[1]),0)+roots)
  }
}

// Same travel at split, reward only for destroyed pieces, no siege damage from escapes.
const {wave,locate,lengthOfRoad}=require('./rules.js')
const event=fresh()
event.w=2;event.mobs=[];wave(event);event.left=0
const rock=event.mobs[0]
rock.travel=310;rock.hp=1;locate(rock)
assert(rock.x<75&&rock.y>410&&rock.y<470)
event.cd=[0,99,99]
step(event)
assert.equal(event.mobs.length,2)
for(const m of event.mobs){
  assert.equal(m.depth,1)
  assert(Math.abs(m.travel-310-m.speed/60)<1e-6)
  m.travel=lengthOfRoad-.01
}
let missed=0
step(event,(kind,i,m)=>{if(kind==='escape')missed+=m.reward})
assert.equal(event.hp,cfg.health)
assert(event.mobs[0].boss)
assert.equal(event.gold-cfg.gold+missed,cfg.waves[2][3])
assert(missed>0)
assert.equal(event.wait,0)

const {grant,equip,forge,research,rebirth,retry,payout}=require('./rules.js')
const run=fresh(),meta=run.account
for(let frame=0;frame<20000&&run.chapter===1;frame++){
  if(frame%15===0)buy(run,run.heads.findIndex(h=>h.rank===Math.min(...run.heads.map(x=>x.rank))))
  step(run)
}
assert.equal(run.chapter,2)
assert.equal(run.cleared,8)
assert.equal(meta.items.length,0)
assert.equal(run.hp,cfg.health)
assert.equal(payout(run),6)
assert(run.lv.every(n=>n>1))
const g1=grant(meta),g2=grant(meta),ring=grant(meta,2)
g1.trait=1
equip(run,g1.id)
assert.equal(run.radius,94.5)
assert(!forge(run,g1.id,g1.id))
assert(!forge(run,g1.id,ring.id))
const merged=forge(run,g1.id,g2.id)
assert.equal(merged.level,2)
assert(merged.trait>=0&&merged.trait<12)
assert.equal(meta.wear[0],merged.id)
assert(!forge(run,merged.id,grant(meta).id))
assert(!forge(run,grant(meta,12).id,grant(meta,12).id))
const restarted=rebirth(run)
assert(!rebirth(restarted))
assert.equal(meta.souls,6)
assert.equal(meta.best,8)
assert.equal(restarted.gold,50)
assert.deepEqual(restarted.lv,[1,1,1])
assert.equal(restarted.account.wear[0],merged.id)
meta.souls+=3
const previous=restarted.heads[0].hit
for(let i=0;i<3;i++)assert(research(restarted,i))
assert(!research(restarted,0))
assert.equal(meta.souls,0)
assert(restarted.heads[0].hit>previous)
assert(restarted.income>1&&restarted.heads[1].speed>1)
const failed=fresh()
failed.w=3;failed.mobs=[];wave(failed)
failed.hp=1;failed.mobs[0].travel=lengthOfRoad
step(failed)
assert(failed.end&&failed.salvage>0)
const wallet=failed.gold
retry(failed)
assert.equal(failed.w,3)
assert.equal(failed.hp,100)
assert.equal(failed.gold,wallet)
assert.equal(failed.mobs.length,1)
console.log('campaign, forge, rebirth, tech, retry OK')

const full=fresh()
full.account.tech=[20,20,20]
for(let i=0;i<3;i++){
  const item=grant(full.account,6)
  item.trait=3*i
  equip(full,item.id)
}
for(let k=0;k<600000&&!full.end;k++){
  if(k%15===0)buy(full,full.heads.findIndex(h=>h.rank===Math.min(...full.heads.map(x=>x.rank))))
  const before=full.cleared
  step(full)
  if(before!==full.cleared&&!full.end)assert(full.mobs.length&&full.wait===0)
}
console.log(full.chapter,full.cleared,full.end,full.lv)
assert.equal(full.cleared,320)
assert.equal(full.account.items.length,3)
assert.equal(full.end,'全境守護成功')
retry(full);step(full)
assert.equal(full.chapter,40)
assert.equal(payout(full),240)
assert.equal(rebirth(full).chapter,1)

const {coins}=require('./rules.js')
assert.deepEqual([0,999,1000,1250,1234567,1e9,1e12,1e33,1e78,1e81,1e84,1e156,1e159].map(coins),
  ['0','999','1a','1.25a','1.23b','1c','1d','1k','1z','1aa','1ab','1az','1ba'])
console.log('alphabet units OK')

const unified=fresh()
const seals=[0,1,2,3].map(i=>{const g=grant(unified.account);g.trait=i*3;return g})
seals[0].slot=0;seals[1].slot=1
for(let i=0;i<3;i++)assert(equip(unified,seals[i].id,i))
assert(equip(unified,seals[3].id,2))
assert(!equip(unified,seals[2].id))
const newSeal=forge(unified,seals[0].id,seals[1].id)
assert.deepEqual(unified.account.wear,[0,newSeal.id,seals[3].id])
assert.equal(newSeal.level,2)
unified.account.souls=7;unified.account.tech[1]=2
require('./rules.js').clearGear(unified)
assert.deepEqual(unified.account.wear,[0,0,0])
assert.equal(unified.account.items.length,0)
assert.equal(unified.account.souls,7)
assert.equal(unified.heads[0].speed,1.1)
console.log('unified seals OK')

const {migrateCampaign}=require('./rules.js')
const legacy=fresh()
delete legacy.waveCount
Object.assign(legacy,{chapter:20,w:11,cleared:240,end:'全境守護成功',mobs:[]})
migrateCampaign(legacy)
assert.deepEqual([legacy.chapter,legacy.w,legacy.end,payout(legacy)],[31,0,'',180])
assert(legacy.mobs.length>0)
const mid=fresh()
delete mid.waveCount
Object.assign(mid,{chapter:1,w:10,cleared:10})
migrateCampaign(mid)
assert.deepEqual([mid.chapter,mid.w],[2,2])


const {grade}=require('./rules.js')
assert.deepEqual(cfg.seal.map((_,i)=>grade(i+1)),['D','C','B','A','S','SS','1D','1C','1B','1A','1S','1SS'])
for(let n=1;n<=12;n++){
  const state=fresh(),a=state.account
  const first=grant(a,n),second=grant(a,n)
  equip(state,first.id)
  const result=forge(state,first.id,second.id)
  if(n===12){assert(!result);assert.equal(a.items.length,2)}
  else {assert.equal(result.level,n+1);assert.equal(a.wear[0],result.id)}
}

const {beginTrial,empower,settleTrial}=require('./rules.js')
const story=fresh(),snapshot=JSON.stringify(story)
assert(!beginTrial(story,2))
const abandoned=beginTrial(story,1)
assert(empower(abandoned,1))
assert(!empower(abandoned,1))
assert.equal(abandoned.trial.used[1],10)
for(let i=0;i<140;i++)step(abandoned)
assert(!settleTrial(story,abandoned))
assert.equal(JSON.stringify(story),snapshot)
for(const expected of [3,2]){
  const trial=beginTrial(story,1)
  for(let i=0;i<60*cfg.trial.seconds+5&&!trial.end;i++){
    if(i===30)empower(trial,1)
    if(trial.kills){empower(trial,0);empower(trial,2)}
    step(trial)
  }
  assert(trial.t>12&&trial.t<20)
  const reward=settleTrial(story,trial)
  assert.equal(reward.drops,expected)
  assert.equal(reward.progress,100)
  assert.equal(reward.earned,500)
  assert(!settleTrial(story,trial))
}
assert.equal(story.account.items.length,5)
assert.equal(story.gold,1050)
assert.equal(story.t,0)
assert.equal(story.cleared,0)
assert(beginTrial(story,2))
const boostRun=beginTrial(story,2)
assert(empower(boostRun,1))
const hits=[]
for(let i=0;i<650;i++)step(boostRun,(kind,head,m,dmg)=>{
  if(kind==='hit'&&head===1)hits.push(dmg)
})
assert.equal(hits[0],boostRun.heads[1].hit*2.5)
assert.equal(hits.at(-1),boostRun.heads[1].hit)
assert(!empower(boostRun,1))
const miss=beginTrial(story,2)
assert.equal(miss.mobs[0].x,210)
const entryY=miss.mobs[0].y
miss.cd=[60,60,60]
for(let i=0;i<60;i++)step(miss)
assert.equal(miss.mobs[0].x,210)
assert(miss.mobs[0].y<entryY)
const lanes=beginTrial(story,2)
lanes.mobs[0].hp=1
lanes.cd=[0,60,60]
step(lanes)
assert.deepEqual(lanes.mobs.map(m=>m.x),[146,274])
lanes.mobs.forEach(m=>m.hp=1)
lanes.cd=[60,60,0]
step(lanes)
assert.deepEqual(lanes.mobs.map(m=>m.x),[114,178,242,306])
const ratio=miss.mobs[0].max/720
assert(Math.abs(ratio-cfg.lateHP**(5*8/12))<.002)
for(let i=0;i<60*cfg.trial.seconds&&!miss.end;i++)step(miss)
assert.equal(miss.end,'城門遭突破')
assert(Math.abs(miss.t-30)<.02)
assert.equal(settleTrial(story,miss).drops,0)
assert.equal(story.hp,cfg.health)
story.cleared=4
assert.equal(rebirth(story).account.stars,1)
console.log('star trial OK')
