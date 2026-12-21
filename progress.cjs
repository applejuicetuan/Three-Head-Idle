// Run the same lowest-rank strategy at 1x. No gear, trials or retries.
const {fresh,buy,step,rebirth,research,payout}=require('./rules.js')
function simulate(rounds=3){
 let s=fresh(),previous=0,previousTime=0
 const runs=[]
 for(let n=0;n<rounds;n++){
  let reached=0,start=0,last=null,back=0,gaps=[],chapters=[]
  for(let frame=0;!s.end&&frame<600000;frame++){
   if(frame%15===0){
    const min=Math.min(...s.heads.map(h=>h.rank))
    if(buy(s,s.heads.findIndex(h=>h.rank===min))){
     if(last!==null)gaps.push(s.t-last)
     last=s.t
    }
   }
   const cleared=s.cleared
   step(s)
   if(cleared!==s.cleared){
    reached=s.t
    if(s.cleared===previous)back=s.t
    if(s.cleared%6===0){
     gaps.sort((a,b)=>a-b)
     const q=p=>gaps[Math.ceil(gaps.length*p)-1]||0
     chapters.push({stage:s.cleared/6,seconds:s.t-start,buys:gaps.length+Number(start===0),median:q(.5),p90:q(.9),max:q(1)})
     start=s.t;gaps=[]
    }
   }
  }
  if(!s.end)throw Error('Simulation timed out')
  runs.push({tech:[...s.account.tech],seconds:s.t,cleared:s.cleared,souls:payout(s),back,ratio:back/previousTime||0,chapters})
  if(s.cleared===240||!payout(s))break
  previous=s.cleared;previousTime=reached
  s=rebirth(s)
  while(research(s,s.account.tech.indexOf(Math.min(...s.account.tech)))){}
 }
 return runs
}
module.exports=simulate
if(require.main===module){
 global.cfg=require('./balance-preview.json')
 const runs=simulate()
 console.table(runs.map(({chapters,...r})=>r))
 console.table(runs[0].chapters)
}
