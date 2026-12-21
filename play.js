let s,fx,paused=true,speed=1,msg,until,damage,acc=0,last=0,clock=0
let freeze=0,shake=0,reaction,speaker=0,evo,seen,wallet=0,finish=0
const panel=$('aside')
const calm=()=>$('#calm').checked
$('#calm').checked=matchMedia('(prefers-reduced-motion: reduce)').matches
const version=i=>((cfg.heads[i].version+s.lv[i]-1)/10).toFixed(1)
const suffix=['Mini','','Pro','Ultra']
function say(text,i=1,d=1.45){msg=text;until=s.t+d;speaker=i}
function start(state){
  s=state;fx=[];paused=false;panel.hidden=true
  acc=damage=freeze=shake=until=wallet=finish=clock=0
  victoryUntil=0;evo=null;seen=new Set();reaction=null
  $('#meteor').hidden=!!s.trial||!!s.end
  update();draw();saveGame()
}
const buttons=cfg.heads.map((h,i)=>{
  const b=document.createElement('button')
  b.style='--t:'+colors[i]+';--b:'+['#a33310','#827344','#1345a4'][i]
  b.innerHTML='<canvas width="128" height="128"></canvas><b>'+h.name+' <em></em></b><strong></strong>'
  $('footer').append(b)
  let timer,long=false
  b.oncontextmenu=e=>e.preventDefault()
  b.onpointerdown=e=>{
    long=false
    b.setPointerCapture(e.pointerId)
    timer=setTimeout(()=>{if(!paused&&!s.trial){long=true;menu(i)}},460)
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>clearTimeout(timer)
  b.onclick=e=>{
    const eventFromPointer=e.detail>0
    if(paused||s.end||(long&&eventFromPointer)){long=false;return}
    if(s.trial){empower(s,i);return}
    const before=s.heads.map(h=>h.form)
    if(!buy(s,i)){say('還差 '+coins(s.heads[i].cost-s.gold)+' 金幣',i,1);return}
    if(!calm())b.querySelector('em').animate([{fontSize:'5.6cqw',color:'white'},{fontSize:'4.05cqw'}],260)
    const f=s.heads[i].form,key=i+'-'+f
    if(f>=2&&f>before[i]){
      evo={i,f,t:s.t,d:seen.has(key)?.46:f===3?1.1:.78,title:h.name+' '+version(i)+' '+suffix[f]}
      seen.add(key)
      say(f===3?['上下文，全燒光。','推理預算已解除限制。','剛才只是省電模式。'][i]:'模型升級！',i,2.1)
    }else if(before.some((v,j)=>v>0&&!s.heads[j].form))say('我怎麼變 Mini 了？',s.heads.findIndex(a=>!a.form))
    else if(s.lv[i]%4===0)say(['整批處理！','讓我再想一秒。','一次接三單。'][i],i)
    if(f>before[i])reaction={i,t:s.t,form:f}
    else if(reaction&&s.heads[reaction.i].form!==reaction.form)reaction=null
    update();saveGame()
  }
  return b
})
function update(){
  badges()
  buttons.forEach((b,i)=>{
    const h=cfg.heads[i],a=s.heads[i]
    b.querySelector('em').textContent=version(i)
    b.querySelector('strong').textContent=coins(a.cost)
    b.classList.toggle('ready',a.cost<=s.gold)
    if(s.trial){b.title='立即爆發';return}
    b.title=h.skill+' · '+coins(a.cost)+' 金幣 · 長按查看詳情'
  })
}
function menu(i=-1){
  if(!s||!sheet.hidden)return
  paused=true;panel.hidden=false
  const h=cfg.heads[i],a=s.heads[i]
  $('h1').textContent=h?h.name+' '+version(i):s.end||'龍巢保衛戰'
  $('p').innerHTML=h?forms[a.form]+' · '+h.skill+'<br>'+'每 '+(h.period/a.speed).toFixed(2)+' 秒'+['噴火，半徑 '+Math.round(s.radius)+'，最多五個目標','重砲，優先首領及高生命目標','雙發，最多 '+s.chain+' 連擊，每跳保留 '+(100*s.decay).toFixed(1)+'%'][i]+'<br>對首領傷害 ×'+cfg.boss.hitScale[i]*(i===1?s.bossBoost:1)+'<br>進化占比 '+a.evolutionShare.toFixed(1)+'%<br>單擊傷害 '+coins(Number(a.hit.toFixed(1)))+' → '+coins(Number((a.hit*cfg.growth**h.stride).toFixed(1)))+'<br>戰力 +'+h.stride+' 級 · 費用 '+coins(a.cost)+' 金幣':
    '第 '+(s.w+1)+' 波　擊倒 '+coins(s.kills)+' 隻　'+coins(Math.floor(s.t))+' 秒<br>'+
    (s.end==='龍巢失守'?'保留等級與裝備，城牆修復後重試'+(s.salvage?'<br>首領傷害獎勵 +'+coins(s.salvage)+' 金幣':''):'點擊升級，長按查看技能<br>星核沿路分裂，抵達城門前擊碎可獲金幣')+
    '<hr>進化占比低於 10% 變 Mini<br>40% 放大 · 50% Pro · 90% Ultra<br>1／2／3 升級，空白鍵暫停，D 查看數值'
  if(s.trial){$('h1').textContent='星核挑戰暫停';$('p').textContent='每頭可爆發一次，'+cfg.trial.duration+' 秒內 '+burstText()+'。'}
  $('#resume').hidden=!!s.end
  if(s.end===completeTitle)$('p').innerHTML='已守住 '+cfg.chapters+' 關 · '+s.cleared+' 波<br>可轉生領取 '+payout(s)+' 龍魂<br>裝備與科技將永久保留'
  $('#reset').hidden=s.end!=='龍巢失守'
  $('#lostRebirth').hidden=!s.end||!payout(s)
}
function debug(){
  show('戰鬥數值')
  node('div','report','')
  action('Debug · 清空全部裝備',confirmClear,content,'danger')
  action('清除全部紀錄並重來',confirmRestart,content,'danger')
  renderReport()
  let prev=''
  refreshContent=()=>{const key=s.gold+'|'+s.hp;if(key!==prev){prev=key;renderReport()}}
}
function renderReport(){
  $('.report').innerHTML='<table><tr><th>龍頭</th><th>戰力</th><th>理論 DPS</th><th>進化占比</th></tr>'+s.heads.map((h,i)=>'<tr><td>'+cfg.heads[i].name+'</td><td>'+h.rank+'</td><td>'+coins(Math.round(h.power))+'</td><td>'+h.evolutionShare.toFixed(1)+'%</td></tr>').join('')+'</table><hr>金幣 '+coins(s.gold)+' · 生命 '+s.hp
}
$('#pause').onclick=()=>menu()
$('#resume').onclick=()=>{paused=false;panel.hidden=true}
$('#reset').onclick=()=>{if(s.end==='龍巢失守'){retry(s);start(s)}}
$('#speed').onclick=e=>{speed=speed===1?2:1;e.currentTarget.textContent=speed+'×'}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&s){saveGame();if(sheet.hidden)menu()}else last=performance.now()})
onkeydown=e=>{
  if(e.repeat||!s||celebration||crossing)return
  if(!sheet.hidden){if(e.code==='Escape')closeSheet();return}
  if(e.code==='KeyD'&&!s.trial)debug()
  if(e.code==='Space'){e.preventDefault();if(!s.end)paused?$('#resume').click():menu()}
  if(!paused&&['1','2','3'].includes(e.key))buttons[+e.key-1].click()
}
function emit(kind,i,m,v,j){
  if(kind==='installment'){
    update();wallet=s.t+.77
    if(j<4&&m.hp>0)say('首領 '+(100-j*25)+'%　+'+coins(v)+' 金幣',1,1.15)
    return
  }
  if(kind==='escape'&&s.trial){damage=s.t+.3;shake=.9;fx.push({kind:'breach',t:s.t,x:m.x,y:m.y,m});return}
  if(kind==='escape'){say('星核抵達城牆，剩餘金幣流失',1,1);return}
  if(kind==='hurt'){damage=s.t+.18;shake=.5;return}
  if(kind==='shot'){
    const points=m.map(o=>[screenX(o),screenY(o)])
    // Match the rule-space AoE center even while a newly split rock is spreading.
    if(i===0)points[0]=[m[0].x,m[0].y]
    fx.push({kind,i,t:s.t,v:points})
    return
  }
  const t=s.t+(i===2?j*.067:0)
  if(kind==='coin'){
    if(s.trial&&m.depth&&!calm()){freeze=.085;shake=.8}
    
    update()
    if(m.reward)wallet=t+.77
  }else{
    m.impact=t
    if(!j){
      shake=Math.max(shake,m.boss?.68:i===1?.42:.15)
      if(!calm()&&(m.boss&&m.hp<=0||i===1&&m.hp<=0))freeze=m.boss?.09:.04
    }
  }
  fx.push({kind,i,t,x:screenX(m),y:screenY(m),v,m})
}
function impacts(pos){
  for(const e of fx){
    const {kind,i,x,y,t,v,m}=e,age=s.t-t
    if(kind==='shot')continue
    if(age<0){if(kind==='coin')monster({...m,hp:1},clock);continue}
    c.save()
    if(kind==='breach'){
      const u=Math.min(1,age/.24)
      if(u<1)local(0,-(y-236)*u,1,()=>{c.globalAlpha=1-u*u;monster(m,clock)})
      if(age>.13&&age<.52)burst(x,236,0,(age-.13)/.39,true)
    }else if(kind==='hit'){
      const u=Math.min(1,age/.38)
      c.globalAlpha=1-u
      burst(x,y,i,u,m.boss)
      c.globalAlpha=Math.max(0,1-age*1.7)
      label(coins(Math.round(v)),x+(i-1)*9,y-20-42*u,14+3*(1-u),colors[i],3)
    }else{
      if(age<.12)local(x,y,1-age*7,()=>{c.translate(-x,-y);monster(m,clock)})
      const k=Math.min(1,age/.55)
      c.globalAlpha=1-k
      for(let n=0;n<(m.boss||m.bridge&&m.depth?32:9);n++){
        const a=n*2.4,r=(m.boss||m.bridge&&m.depth?96:46)*Math.sqrt(k)*(1-n%3*.16)
        local(x+r*Math.sin(a),y+r*Math.cos(a)+k*k*20,1,()=>{
          c.rotate(a+k*5)
          if(m.bridge&&n%2===0)path('M-5 3L-3 -10L6 -4L3 5Z','#513784','#efbaff',1.4)
          else if(n%3===0)path("M-4 2L-3 -6L4 -3L3 4Z","#39304a","#ef854a",1)
          else if(i===0)oval(0,0,3,8,n%2?'#ff571a':gold)
          else if(i===1)path('M-4 0L2 -10L3 4Z',n%2?gold:'#fff')
          else path('M-3 -8L2 0H-2L4 7',null,'#99edff',2)
        })
      }
      c.globalAlpha=1
      for(let n=0;n<(m.reward?(m.boss?20:3):0);n++){
        const u=Math.min(1,age/.77),r=Math.sin(u*Math.PI),q=u**3
        if(u<1)coin(x+(31-x)*q+Math.cos(n*2.4)*r*(m.boss?91:26),y+(32-y)*q-r*(20+Math.sin(n*13)*(m.boss?69:20)),.61+.1*n%0.25)
      }
    }
    c.restore()
  }
}
function banner(title,y,color=gold){
  box(52,y-19,316,38,4,'#080b19eb','#b79557',1)
  for(const x of [52,368])star(x,y,12,color)
  label(title,210,y,18,color,2)
}
function draw(){
  c.save()
  const kick=calm()?0:shake**2*$('#shake').value*.085
  landscape(clock)
  const age=evo?(s.t-evo.t)/evo.d:2
  if(age<1)box(0,0,420,590,0,'rgba(2,4,14,'+(.56*Math.sin(age*Math.PI))+')')
  const pos=dragon()
  if(s.trial)abyssBridge(clock)
  else battlement(clock)
  chargeLight(pos)
  fireGround()
  for(const m of s.mobs)monster(m,clock)
  effects(pos)
  if(s.trial)boostMarks(pos)
  c.save()
  c.translate(kick*Math.sin(clock*124),kick*Math.cos(clock*97))
  impacts(pos)
  c.restore()
  for(const m of s.mobs)enemyHealth(m,clock)
  if(age<1){
    const {i,title}=evo
    banner(title, 299,colors[i])
  }else if(s.t<victoryUntil){
    local(284,417,1,()=>{
      c.globalAlpha=Math.min(1,(victoryUntil-s.t)*3)
      if(!calm())c.translate(0,Math.max(0,victoryUntil-s.t-1.25)*50)
      box(-95,-29,190,58,8,'#0a0c22ee','#ffcd72',1.4)
      label(victoryTitle,0,-10,17,gold)
      label(victoryNote,0,12,13,'#fff2d0')
    })
  }else if(until>s.t){
    const x=Math.max(101,Math.min(319,pos[speaker].x))
    box(x-94,236,188,25,12,'#070b19e8','#af9059',1)
    label(msg,x,249,13,colors[speaker])
  }
  c.restore()
  if(damage>s.t&&!calm())box(0,0,420,600,0,'#ff334424')
  box(0,0,420,86,0,grad(0,86,'#06081bf5','#080d2100'))
  box(12,15,105,35,16,'#090c19db','#bf9f62',1)
  coin(31,32,1.03+Math.max(0,1-Math.abs(wallet-s.t)*6)*.4)
  label(coins(s.trial?s.trial.earned:s.gold),76,33,17,gold)
  if(s.trial)trialHUD()
  else {
  label('第 '+s.chapter+' 關',205,24,19,'#ffebc1',3)
  if(s.w<cfg.waves.length-1&&age>=1){
    const next=cfg.waves[s.w+1][0]
    if(next==='分裂')local(264,23,1,()=>starstone({travel:0,hp:1,max:1},21))
    else golem(['密集','分散','首領'].indexOf(next),264,23,34)
    label('›',241,23,16,gold)
  }
  label(cfg.preview?'v1.1 六波':'v1.0 八波',63,63,12,'#ffd989',2)
  if(cfg.preview){
    label((s.w+1)+' · '+cfg.stages[s.w],210,67,13,'#ffedc6',2)
  }
  path('M133 48H287',null,'#a48951',1)
  for(let j=0;j<cfg.waves.length;j++){
    const x=133+154*j/(cfg.waves.length-1),fill=j<=s.w?gold:'#585466'
    if(cfg.waves[j][0]==='首領')label('♛',x,47,15,fill,2)
    else local(x,48,1,()=>{c.rotate(.785);box(-3,-3,6,6,0,fill,'#ffdf94',.7)})
  }
  }
  box(0,624,420,32,0,grad(624,32,'#080b1800','#090b16'))
  box(0,655,420,125,0,'#090b16')
  if(!s.trial){
  box(124,209,172,16,8,'#100c1a','#e8c179',1)
  if(s.hp)box(127,212,166*s.hp/cfg.health,11,5,grad(212,11,'#ff8071','#a80c27'))
  label('♥  '+s.hp+' / '+cfg.health,210,218,12,'white',2)
  local(123,216,1,()=>{
    path('M-11 -10L0 -14L11 -10V0Q11 8 0 14Q-11 8 -11 0Z','#791029','#ffe39b',1.6)
    path('M-6 5V-6H-3V-3H-1V-8H1V-3H3V-6H6V5H2V1H-2V5Z','#fff3c2')
  })
  }
  let x=128
  for(let i=0;i<3;i++){
    const w=164*s.heads[i].evolutionShare/100
    if(!s.trial)box(x,227,w,3,1,colors[i])
    x+=w
    const h=cfg.heads[i]
    const cd=(i===2?(s.double?h.burstGap:h.period-h.burstGap):h.period)/s.heads[i].speed
    const ready=1-Math.min(1,Math.max(0,s.cd[i])/cd)
    const charge=s.trial?(s.trial.used[i]?Math.max(0,(s.trial.used[i]-s.t)/cfg.trial.duration):1):ready
    buttons[i].style.setProperty('--charge',charge.toFixed(3))
  }
}
function frame(now){
  const elapsed=Math.min(.15,(now-last)/1000);last=now
  if(!crossing&&!paused&&!document.hidden){
    shake=Math.max(0,shake-elapsed*2.6)
    freeze=Math.max(0,freeze-elapsed)
    if(s.end){
      finish+=elapsed;s.t+=elapsed
      if(s.trial&&finish>.65){finishTrial();requestAnimationFrame(frame);return}
      if(finish>.95&&!celebration){paused=true;saveGame();if(sheet.hidden)menu()}
    }else if(!freeze){
      clock+=elapsed*speed;acc+=elapsed*speed
      while(acc>=dt&&!s.end&&!freeze){
        const previous=s.cleared
        step(s,emit);acc-=dt
        if(s.end)$('#meteor').hidden=true
        if(s.cleared!==previous){badges();saveGame();if(cfg.waves[(s.cleared-1)%cfg.waves.length][0]==='首領')victory()}
      }
    }
    if(!sheet.hidden)refreshSheet()
    if(now-lastSave>1800){saveGame();lastSave=now}
    draw()
  }
  requestAnimationFrame(frame)
}
Promise.all([atlas,citadel,relics,golems,rampart].map(im=>im.decode())).then(()=>{
  buttons.forEach((b,i)=>{
    skin(i)
    b.querySelector('canvas').getContext('2d').drawImage(relics,i*512,464,512,552,0,0,128,128)
  })
  start(loadGame());$('#tabs').inert=false;requestAnimationFrame(frame)
})
