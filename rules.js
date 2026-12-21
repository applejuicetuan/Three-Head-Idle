// Base 1000, bijective lowercase suffixes: a ... z, aa ... az, ba ...
function coins(n){
  if(n<1000)return String(n)
  if(!Number.isFinite(n))return '∞'
  let group=Math.floor(Number(n.toExponential().split('e')[1])/3)
  let value=Number((n/1000**group).toPrecision(3))
  if(value>=1000){group++;value=1}
  let suffix=''
  while(group>0){
    group--
    suffix=String.fromCharCode(97+group%26)+suffix
    group=Math.floor(group/26)
  }
  return value+suffix
}
const tier=p=>p<10?0:p<50?1:p<90?2:3
const forms=['可愛龍','普通龍','超級龍','究極龍']
const grades=['D','C','B','A','S','SS']
function grade(level){
  const cycle=Math.floor((level-1)/grades.length)
  return (cycle||'')+grades[(level-1)%grades.length]
}
const techNames=['攻擊','攻速','收益']
const traits=[
  '火龍 傷害 +40%','火龍 噴火半徑 +35%','火龍 攻速 +25%',
  '白龍 傷害 +40%','白龍 對首領傷害 +80%','白龍 攻速 +25%',
  '雷龍 傷害 +40%','雷龍 彈射次數 +2','雷龍 彈射衰減 −50%',
  '通用 金幣收益 +25%','通用 究極龍傷害 +60%','通用 每隻可愛龍讓主力傷害 +25%'
]
function account(){
  return {items:[],wear:[0,0,0],serial:0,tech:[0,0,0],souls:0,best:0,rebirths:0}
}
function grant(a,level=1){
  const item={id:++a.serial,level,trait:Math.floor(Math.random()*traits.length)}
  a.items.push(item)
  return item
}
function equip(s,id,index=s.account.wear.indexOf(0)){
  const a=s.account,g=a.items.find(o=>o.id===id)
  if(!g)return false
  const current=a.wear.indexOf(id)
  if(current>=0)a.wear[current]=0
  else if(Number.isInteger(index)&&index>=0&&index<3)a.wear[index]=id
  else return false
  s.heads=stats(s)
  return true
}
function clearGear(s){
  s.account.items=[]
  s.account.wear=[0,0,0]
  s.heads=stats(s)
}
function pair(a,g){
  return g&&g.level<cfg.seal.length&&a.items.find(o=>o!==g&&o.level===g.level)
}
function forge(s,id,second){
  const a=s.account,g=a.items.find(o=>o.id===id),other=a.items.find(o=>o.id===second)
  if(!g||!other||g===other||g.level!==other.level||g.level>=cfg.seal.length)return
  a.items=a.items.filter(o=>o!==g&&o!==other)
  const result=grant(a,g.level+1)
  const wornIndex=a.wear.includes(second)?a.wear.indexOf(second):a.wear.indexOf(id)
  a.wear=a.wear.map((id,i)=>i===wornIndex?result.id:(id===g.id||id===other.id)?0:id)
  s.heads=stats(s)
  return result
}
const techPrice=(a,i)=>Math.ceil(cfg.techCost*cfg.techGrowth**a.tech[i])
function research(s,i){
  const a=s.account,price=techPrice(a,i)
  if(!Number.isFinite(price)||a.souls<price)return false
  a.souls-=price;a.tech[i]++;s.heads=stats(s);return true
}
const payout=s=>Math.floor(s.cleared/(cfg.soulEvery||4))*3
function rebirth(s){
  if(!payout(s))return
  s.account.souls+=payout(s);s.account.rebirths++
  s.cleared=0
  return fresh(s.account)
}
const completeTitle='全境守護成功'
function advance(s){
  if(cfg.bossShares)s.bossPaid=0
  s.wait=0
  if(s.cleared>=cfg.chapters*cfg.waves.length){
    s.chapter=cfg.chapters;s.w=cfg.waves.length-1;s.end=completeTitle
    s.mobs=[];s.left=0;return
  }
  if(++s.w===cfg.waves.length){s.w=0;s.chapter++;s.hp=cfg.health}
  wave(s)
}
function retry(s){
  if(s.end!=='龍巢失守')return
  s.hp=cfg.health;s.mobs=[];s.end='';s.cd=[0,.8,.26];s.double=false;wave(s)
}
function stats(s){
  const meta=s.account,mods=Array(traits.length).fill(0)
  const bonus=[0,0,0]
  for(const id of meta.wear){
    const g=meta.items.find(o=>o.id===id)
    if(!g)continue
    mods[g.trait]++
    // Legacy items keep their original attribute until merged.
    if(g.slot!==undefined)bonus[g.slot]+=cfg.gear[g.level-1]
    else for(let j=0;j<3;j++)bonus[j]+=cfg.seal[g.level-1]
  }
  const [attack,rate,income]=bonus.map((pct,i)=>(1+cfg.tech[i]*meta.tech[i]/100)*(1+pct/100))
  s.radius=cfg.fireRadius*(1+.35*mods[1]);s.chain=cfg.chainCap+2*mods[7]
  s.decay=1-(1-cfg.decay)*.5**mods[8];s.income=income*(1+.25*mods[9])
  s.bossBoost=1+.8*mods[4]
  const a=cfg.heads.map((h,i)=>{
    const n=(s.lv[i]-1)*h.stride,bonus=1+.4*mods[i*3]
    const speed=Math.min(4,rate*(1+.25*([mods[2],mods[5],0][i])))
    const hit=h.hit*cfg.growth**n*attack*bonus
    const levels=s.lv[i]-1
    const cost=Math.floor(h.latePrice&&levels>=2?h.latePrice*cfg.coinScale**(levels-2):h.price*(h.inflation??cfg.inflation)**levels)
    return {rank:n+1,hit,speed,score:cfg.evolutionGrowth**n*bonus*speed,power:hit*h.weight*(h.burstGap?2:1)*speed/h.period,cost}
  })
  const total=a.reduce((t,h)=>t+h.score,0)
  for(const h of a){
    h.evolutionShare=100*h.score/total
    h.form=tier(h.evolutionShare)
    h.large=h.form===1&&h.evolutionShare>=40
  }
  const leader=a.reduce((x,y)=>x.score>=y.score?x:y)
  for(const h of a){
    const boost=1+(h.form===3?.6*mods[10]:0)+(leader===h?.25*mods[11]*a.filter(o=>!o.form).length:0)
    h.hit*=boost;h.power*=boost
  }
  return a
}
function fresh(meta=account()){
  const s={waveCount:cfg.waves.length,account:meta,chapter:1,cleared:0,lv:[1,1,1],gold:cfg.gold,hp:cfg.health,w:0,t:0,wait:0,cd:[0,.8,.26],double:false,mobs:[],left:0,spawn:0,id:0,end:'',kills:0}
  s.heads=stats(s); wave(s); return s
}
function migrateCampaign(s){
  if(s.waveCount===cfg.waves.length)return
  s.waveCount=cfg.waves.length
  s.chapter=Math.floor(s.cleared/s.waveCount)+1
  s.w=s.cleared%s.waveCount
  if(s.wait>0||s.end===completeTitle){
    s.wait=0;s.end='';s.hp=cfg.health;s.mobs=[];wave(s)
  }
}
// Keep the original opening economy through wave 12, independent of chapter length.
function waveRow(s){
  return s.chapter===2&&s.w<cfg.bridge.length?cfg.bridge[s.w]:cfg.waves[s.w]
}
function wave(s){s.left=waveRow(s)[1];s.spawn=0;spawn(s)}
// Arc length in canvas units, from lower gate to upper battlement.
const road=[[312,626],[68,463],[54,450],[51,441],[55,430],[70,416],[306,262]]
let lengthOfRoad=0
const legs=road.slice(1).map(([u,v],i)=>{
  const [x,y]=road[i],len=Math.hypot(u-x,v-y),start=lengthOfRoad
  lengthOfRoad+=len
  return {start,x,y,dx:(u-x)/len,dy:(v-y)/len}
})
const bridge={start:538,gate:306,offset:24}
function locate(m){
  if(m.bridge){
    const p=(m.travel-bridge.offset)/(lengthOfRoad-bridge.offset)
    m.x=210+m.lane
    m.y=bridge.start+(bridge.gate-bridge.start)*p
    m.heading=-Math.PI/2
    return m
  }
  const {start,x,y,dx,dy}=legs.findLast(l=>l.start<=m.travel)
  const d=m.travel-start
  m.x=x+dx*d-dy*m.lane
  m.y=y+dy*d+dx*m.lane
  m.heading=Math.atan2(dy,dx)
  return m
}
// Preview chapters start from a separate six-wave baseline after the tutorial.
function hpScale(steps){
  const early=Math.min(steps,cfg.earlySteps||0)
  return (cfg.earlyHP||1)**early*cfg.lateHP**(steps-early)
}
function waveValues(s){
  const [, ,baseHP,baseGold]=waveRow(s)
  if(cfg.preview){
    if(s.chapter===1)return [baseHP,baseGold]
    return [Math.ceil(cfg.chapterHP[s.w]*hpScale(s.chapter-2)),
      Math.ceil(cfg.chapterGold[s.w]*cfg.coinScale**(s.chapter-2))]
  }
  const progress=((s.chapter-1)*cfg.waves.length+s.w)/cfg.growthWaves-1
  const kind=waveRow(s)[0]
  return progress<0?[baseHP,baseGold]:[
    Math.ceil(cfg.chapterHP[s.w%4]*cfg.hpScale**Math.min(2,progress)*cfg.lateHP**Math.max(0,progress-2)),
    Math.ceil(2200000*cfg.coinScale**progress*(kind==='首領'?10:kind==='分裂'?4:1))]
}
// Keep the paid threshold on the wave, including across retries and reloads.
function bossPay(s,m,emit){
  const shares=cfg.bossShares
  let paid=s.bossPaid||0
  const threshold=m.hp<=0?4:[.75,.50,.25].filter(x=>m.hp<=x*m.max).length
  const total=Math.round(m.reward*s.income)
  const part=k=>Math.round(total*shares.slice(0,k).reduce((a,b)=>a+b,0)/100)
  while(paid<threshold){
    const amount=part(paid+1)-part(paid)
    s.gold+=amount;s.bossPaid=++paid
    emit('installment',0,m,amount,paid)
  }
}
function spawn(s){
  const [kind,,,,speed]=waveRow(s),boss=kind==='首領',wide=kind==='分散'
  const [base,reward]=waveValues(s)
  const returning=cfg.returnInterval&&s.account.rebirths&&s.cleared<s.account.best
  const hp=returning?Math.ceil(base*cfg.returnHP):base
  const meteor=kind==='分裂',n=Math.min(s.left,boss||meteor?1:wide?3:5)
  for(let j=0;j<n;j++){
    const travel=meteor?15:boss?46:wide?10+(n-1-j)*96:15+Math.floor((n-1-j)/2)*40
    const lane=wide||boss||meteor?0:j%2?18:-18
    s.mobs.push(locate({id:++s.id,phase:0,meteor,depth:meteor?2:0,type:wide?1:0,
      travel,lane,hp,max:hp,boss,reward,speed:speed*(meteor?cfg.meteorScale:cfg.travelScale),cd:0}))
  }
  s.left-=n;s.spawn=meteor?4.1:wide?2.45:2.2
  if(returning)s.spawn*=cfg.returnInterval
}
// Descendants inherit the parent's distance and share its remaining bounty.
function fragments(s,m){
  const hp=Math.ceil(m.max*cfg.split.hp),reward=Math.floor(m.reward/4)
  for(const side of [-1,1]){
    s.mobs.push(locate({id:++s.id,depth:m.depth-1,meteor:true,fragment:true,
      bridge:m.bridge,travel:m.travel,lane:m.lane+side*(m.bridge?32:8)*(m.depth===2?2:1),hp,max:hp,speed:m.speed*cfg.split.speed,
      reward,cd:0,born:s.t,origin:m.x,originY:m.y}))
  }
  m.reward-=2*reward
}
function summon(s,m){
  const hp=Math.ceil(m.max*cfg.boss.guardHp)
  m.phase++
  m.travel=Math.max(0,m.travel-cfg.boss.retreat*cfg.travelScale)
  locate(m)
  for(const side of [-1,1])s.mobs.push(locate({id:++s.id,depth:0,type:1,guard:true,
    travel:Math.min(lengthOfRoad,m.travel+68),lane:side*21,hp,max:hp,speed:18*cfg.travelScale,
    reward:0,cd:0,born:s.t,origin:m.x,originY:m.y}))
}
function buy(s,i){
  if(s.end||s.gold<s.heads[i].cost)return false
  s.gold-=s.heads[i].cost;s.lv[i]++;s.heads=stats(s);return true
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function targets(m,i,state){
  const a=m.slice().sort((x,y)=>y.travel-x.travel)
  if(i===1)return a.sort((x,y)=>Number(y.boss)-Number(x.boss)||y.hp-x.hp).slice(0,1)
  const groups=a.map(first=>{
    if(!i)return [first,...a.filter(b=>b!==first&&dist(first,b)<=(state?.radius??cfg.fireRadius))].slice(0,cfg.fireCap)
    const line=[first]
    while(line.length<(state?.chain??cfg.chainCap)){
      const last=line.at(-1)
      const b=a.filter(o=>!line.includes(o)&&dist(last,o)<=cfg.jump).sort((u,v)=>dist(last,u)-dist(last,v))[0]
      if(!b)break
      line.push(b)
    }
    return line
  })
  return groups.sort((x,y)=>y.length-x.length)[0]||[]
}
const dt=1/60
function trialHP(level){
  // Use the steady campaign curve, excluding the introductory waves.
  const waves=(level-1)*cfg.trial.chaptersPerTier*cfg.waves.length
  return Math.ceil(cfg.trial.hp*hpScale(waves/cfg.growthWaves))
}
function trialGold(s,level){
  if(cfg.preview){
    const budget=cfg.waves.reduce((total,w,i)=>total+w[1]*waveValues({...s,w:i})[1],0)
    const limit=budget*cfg.trial.capSeconds/(s.chapter===1?65:110)
    return Math.round(Math.min(limit,cfg.trial.gold*cfg.coinScale**((level-1)*cfg.trial.chaptersPerTier))*s.income)
  }
  // Keep repeat rewards on the current run's economy after a rebirth.
  const cap=cfg.waves[Math.min(s.cleared,7)][3]
  const limit=s.cleared<8?Math.max(500,cap):2200000*cfg.coinScale**Math.max(0,s.cleared/cfg.growthWaves-1)
  return Math.round(Math.min(limit,500*4.5**(level-1))*s.income)
}
function trialLimit(s){return Math.min(cfg.trial.max,1+(s.account.stars||0))}
function beginTrial(main,level){
  if(main.trial||main.end||!Number.isInteger(level)||level<1||level>trialLimit(main))return
  const hp=trialHP(level)
  const rock=locate({id:1,depth:2,meteor:true,bridge:true,travel:bridge.offset,lane:0,hp,max:hp,
    speed:(lengthOfRoad-bridge.offset)/cfg.trial.seconds,reward:trialGold(main,level),cd:0})
  return {...main,mobs:[rock],left:0,id:1,wait:0,cd:[0,.8,.26],double:false,t:0,kills:0,
    trial:{level,earned:0,used:[0,0,0],damage:0,total:hp+2*Math.ceil(hp*cfg.split.hp)+4*Math.ceil(Math.ceil(hp*cfg.split.hp)*cfg.split.hp)}}
}
function burstText(){return cfg.trial.haste?'攻擊 ×2 · 攻速 ×2':'傷害 ×'+cfg.trial.power}
function empower(s,i){
  if(!s.trial||s.end||s.trial.used[i]!==0)return false
  s.trial.used[i]=s.t+cfg.trial.duration
  s.cd[i]=0
  return true
}
function dropLevel(level){
  return cfg.trial.gradeEvery?Math.min(cfg.seal.length,1+Math.floor((level-1)/cfg.trial.gradeEvery)):1
}
function settleTrial(main,run){
  const t=run.trial
  if(!t||!run.end||t.paid)return
  const a=main.account,win=run.kills===7
  t.paid=true
  t.first=win&&t.level>(a.stars||0)
  t.progress=win?100:Math.min(99,Math.floor(100*t.damage/t.total))
  a.records??={}
  const prev=a.records[t.level]
  a.records[t.level]={best:Math.max(prev?.best||0,t.progress),time:win?Math.min(prev?.time??Infinity,run.t):prev?.time}
  if(t.first)a.stars=t.level
  main.gold+=t.earned
  t.drops=Number(run.kills>0)+Number(win)+Number(t.first)
  for(let j=0;j<t.drops;j++)grant(a,dropLevel(t.level))
  return t
}
function step(s,emit=()=>{}){
  if(s.end)return
  s.t+=dt
  if(s.wait>0){advance(s);return} // Resume older inter-wave saves.
  if(s.left&&(s.spawn-=dt)<=0)spawn(s)
  for(let i=0;i<3;i++){
    const active=s.trial?.used[i]>s.t-(cfg.trial.haste?1e-8:0)
    const haste=active&&cfg.trial.haste
    // Cooldowns use normal attack time, including the second lightning strike.
    const carry=s.trial&&cfg.trial.haste&&s.cd[i]>0&&s.mobs.length
    s.cd[i]-=dt*(haste||1)
    if(s.cd[i]>1e-8||!s.mobs.length)continue
    const h=cfg.heads[i]
    const remainder=carry?s.cd[i]:0
    s.cd[i]=h.period
    if(h.burstGap){
      s.cd[i]=s.double?h.period-h.burstGap:h.burstGap
      s.double=!s.double
    }
    s.cd[i]=s.cd[i]/s.heads[i].speed+remainder
    const line=targets(s.mobs,i,s)
    emit('shot',i,line)
    line.forEach((m,j)=>{
      const dmg=s.heads[i].hit*(active?cfg.trial.power:1)*(m.boss?cfg.boss.hitScale[i]*(i===1?s.bossBoost:1):1)*(i===2?s.decay**j:1)
      if(s.trial)s.trial.damage+=Math.min(m.hp,dmg)
      m.hp-=dmg;emit('hit',i,m,dmg,j)
      if(m.boss&&cfg.bossShares)bossPay(s,m,emit)
      if(m.hp<=0){
        if(m.depth)fragments(s,m)
        if(s.trial)s.trial.earned+=m.reward
        else if(!m.boss||!cfg.bossShares)s.gold+=Math.round(m.reward*s.income)
        s.kills++;emit('coin',i,m,0,j)
      }else if(m.boss&&m.phase<2&&m.hp<=m.max*(2-m.phase)/3)summon(s,m)
    })
    s.mobs=s.mobs.filter(m=>m.hp>0)
  }
  for(const m of s.mobs){
    const limit=lengthOfRoad-(m.boss?38:0)
    m.travel=Math.min(limit,m.travel+m.speed*dt)
    locate(m)
    if(m.travel<limit)continue
    if(m.meteor){m.escaped=true;emit('escape',0,m);continue}
    if((m.cd-=dt)<=0){
      m.cd=1;s.hp=Math.max(0,s.hp-(m.boss?5:m.fragment||m.guard?1:2));emit('hurt')
      if(!s.hp){
        // A stalled boss has no normal kill income. Credit partial progress once.
        const boss=s.mobs.find(o=>o.boss)
        s.salvage=boss&&!cfg.bossShares?Math.floor(.25*boss.reward*s.income*(1-boss.hp/boss.max)):0
        s.gold+=s.salvage
        s.end='龍巢失守';return
      }
    }
  }
  if(s.mobs.some(m=>m.escaped))s.mobs=s.mobs.filter(m=>!m.escaped)
  if(!s.left&&!s.mobs.length){
    if(s.trial){s.end=s.kills===7?'星核粉碎':'城門遭突破';return}
    s.cleared=(s.chapter-1)*cfg.waves.length+s.w+1
    s.account.best=Math.max(s.account.best,s.cleared)
    advance(s)
  }
}
if(typeof module!=='undefined')module.exports={beginTrial,empower,settleTrial,grade,migrateCampaign,clearGear,coins,fresh,buy,step,tier,targets,lengthOfRoad,locate,wave,grant,equip,forge,research,rebirth,retry,payout}
