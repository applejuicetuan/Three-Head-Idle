// Rewards are committed before the animation. No game state changes on completion.
let celebration=null
function celebrate(kind,title,subtitle,icon,done){
  if(celebration)return
  const main=$('main'),stage=node('div','celebrate '+kind,'',main)
  celebration=stage
  const controls=Array.from(main.querySelectorAll('nav,footer,#tabs,aside'))
  for(const el of controls)el.inert=true
  stage.setAttribute('role','status')
  const duration=kind==='clear'?1550:1740
  const quiet=calm()
  const ribbon=node('div','ribbon','',stage)
  const crest=node('div','crest',icon,ribbon)
  node('div','headline',title,ribbon)
  node('div','caption',subtitle,ribbon)
  if(!quiet){
    const delay=kind==='clear'?80:480
    const animate=(el,keyframes,ms,start=0)=>el.animate(keyframes,{duration:ms,delay:start,fill:'both',easing:'cubic-bezier(.2,.74,.32,1)'})
    stage.animate([{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.87},{opacity:0}],duration)
    animate(ribbon,[{transform:'scaleX(.08)',opacity:0},{transform:'scaleX(1)',opacity:1}],310)
    animate(crest,[{transform:'scale(.15)',opacity:0},{transform:'scale(1.18)',opacity:1,offset:.64},{transform:'scale(1)',opacity:1}],390,delay)
    for(const el of [ribbon.children[1],ribbon.children[2]])
      animate(el,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],230,delay)
    for(let i=0;i<24;i++){
      const spark=node('div','sparkle',i%4?'✦':'◆',stage)
      const a=i*2.4,r=25+(i*7)%23
      const out='translate('+Math.cos(a)*r+'cqw,'+Math.sin(a)*r+'cqw) scale(.65)'
      const inward=kind==='soul'&&i%2
      animate(spark,[{transform:inward?out:'scale(.15)',opacity:0},{opacity:1,offset:.33},{transform:inward?'scale(.1)':out,opacity:0}],inward?540:550+i*8,inward?0:delay)
    }
  }
  setTimeout(()=>{
    stage.remove();celebration=null
    for(const el of controls)el.inert=false
    done?.()
  },duration)
}
let victoryUntil=0,victoryTitle='',victoryNote=''
function victory(){
  if(s.end===completeTitle){
    celebrate('clear',completeTitle,s.cleared+' 波　◆　可領 '+payout(s)+' 龍魂',seal({level:8,trait:0}))
    return
  }
  victoryUntil=s.t+1.55
  victoryTitle=s.w?'♛ 首領擊破':'♛ 第 '+(s.chapter-1)+' 關突破'
  victoryNote=s.w?'轉生可領 '+payout(s)+' 龍魂':'城牆修復 · 進入第 '+s.chapter+' 關'
}

let crossing=false
async function crossGate(title,note,swap){
  if(crossing)return
  if(calm()||!Element.prototype.animate){swap();return}
  const main=$('main'),stage=node('div','gateFX','',main)
  crossing=true
  main.inert=true
  const veil=node('i','','',stage)
  const badge=node('div','',$('#meteor svg').outerHTML+title+'<small>'+note+'</small>',stage)
  const diamond=r=>'polygon(50% '+(50-r)+'%,'+(50+2*r)+'% 50%,50% '+(50+r)+'%,'+(50-2*r)+'% 50%)'
  const show=async(el,frames,duration)=>el.animate(frames,{duration,fill:'forwards',easing:'ease-in-out'}).finished.catch(()=>{})
  try{
    badge.style.opacity=0
    await show(veil,[{clipPath:diamond(0)},{clipPath:diamond(80)}],205)
    swap()
    await show(badge,[{opacity:0,transform:'scale(.85)'},{opacity:1,transform:'scale(1)',offset:.25},{opacity:1,offset:.8},{opacity:0}],410)
    await show(veil,[{clipPath:diamond(80)},{clipPath:diamond(0)}],175)
  }finally{
    stage.remove()
    main.inert=false
    last=performance.now()
    crossing=false
  }
}
