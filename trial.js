let campaign=null
function trialMode(active){
  $('main').classList.toggle('challenge',active)
  $('#tabs').hidden=active
  $('#tabs').inert=active
  $('#trialBar').hidden=!active
  $('#meteor').hidden=active||!!s.end
  $('#trialBar span').textContent='每頭限一次 · '+cfg.trial.duration+' 秒 '+burstText()
  for(const b of buttons){
    b.disabled=false
    b.classList.remove('boosting')
  }
}
function trialPanel(title){
  show(title)
  paused=true
  sheet.classList.add('trialPage')
  node('div','meteorArt',$('#meteor svg').outerHTML)
}
function trialLobby(level){
  if(s.end||s.trial)return
  trialPanel('星核來襲 · 深淵吊橋')
  const bar=node('div','picker','')
  action('‹',level>1?()=>trialLobby(level-1):null,bar,'alt')
  node('b','','第 '+level+' 階',bar)
  action('›',level<trialLimit(s)?()=>trialLobby(level+1):null,bar,'alt')
  const record=s.account.records?.[level]
  node('div','sub','星核生命 '+coins(trialHP(level))+'　◆　最佳 '+(record?.time?record.time.toFixed(2)+' 秒':(record?.best||0)+'%'))
  node('div','row','<div><b>在抵達城門前擊碎全部 7 個目標</b>遠古巨像分裂為雙子魔像，再分裂為 4 隻星核幼體。每顆龍頭可爆發一次，立即出招並在 '+cfg.trial.duration+' 秒內獲得 '+burstText()+'。'+(cfg.trial.haste?'持續命中時，理論上多打 30 秒的傷害。':'')+'</div>')
  node('b','','全破 '+coins(trialGold(s,level))+' 金幣 · 龍印 ×'+(record?.time?2:3))
  node('div','sub','破殼、全破、首次全破各得一枚 '+grade(dropLevel(level))+' 龍印<br>主線暫停，提前退出不結算')
  action('返回主線',closeSheet,content,'alt')
  action('開始挑戰',()=>launch(level))
}
function launch(level){
  const next=beginTrial(s,level)
  if(!next)return
  crossGate('深淵吊橋','星核來襲 · 第 '+level+' 階',()=>{
    campaign=s;sheet.hidden=true
    trialMode(true);start(next)
  })
}
function leaveTrial(){
  const main=campaign
  if(!main)return
  campaign=null;sheet.hidden=true
  trialMode(false);start(main)
}
function finishTrial(){
  const run=s
  run.t-=finish
  const t=settleTrial(campaign,run)
  if(!t)return
  const elapsed=run.t
  saveGame()
  crossGate(run.end,'擊碎 '+run.kills+' / 7　◆　龍印 ×'+t.drops,()=>{
    leaveTrial()
    trialResults(run,t,elapsed)
  })
}
function trialResults(run,t,elapsed){
  trialPanel(run.end)
  const record=s.account.records[t.level]
  node('div','shine','第 '+t.level+' 階 · '+t.progress+'%')
  node('div','sub','擊碎 '+run.kills+' / 7　◆　'+elapsed.toFixed(2)+' 秒　◆　最佳 '+(record.time?record.time.toFixed(2)+' 秒':record.best+'%'))
  node('b','', '+'+coins(t.earned)+' 金幣　 '+grade(dropLevel(t.level))+' 龍印 ×'+t.drops)
  node('div','sub',t.first?(t.level<cfg.trial.max?'首次全破 · 已解鎖下一階':'全部星核已擊碎'):run.kills<7?'回到主線強化龍頭後可再挑戰':'獎勵已入袋')
  action('回主線',closeSheet,content,'alt')
  action('再戰',()=>launch(t.level))
  if(t.level<trialLimit(s))action('下一階',()=>launch(t.level+1))
}
function trialHUD(){
  const t=s.trial
  label('星核 · '+t.level+' 階',210,23,18,'#f3d8ff',2)
  label('擊碎 '+s.kills+' / 7',210,46,14,'#fff1b2',2)
  const progress=Math.min(1,t.damage/t.total)
  box(79,196,262,35,9,'#110e25f5','#cfaa68',1.4)
  box(90,219,240,6,3,'#4a3359')
  if(progress)box(90,219,240*progress,6,3,'#d680ff')
  label('深淵吊橋   ◆   破壞 '+Math.floor(progress*100)+'%',210,208,13,'#fff2cf')
  buttons.forEach((b,i)=>{
    const remaining=t.used[i]-s.t
    b.disabled=!!t.used[i]
    b.classList.toggle('ready',!t.used[i])
    const active=remaining>0
    b.classList.toggle('boosting',active)
    b.title=!t.used[i]?'立即爆發':active?burstText():'本場已使用'
    b.querySelector('strong').textContent=!t.used[i]?'爆發':active?'爆發 '+Math.ceil(remaining)+' 秒':'已用完'
  })
}
$('#meteor').onclick=()=>trialLobby(trialLimit(s))
$('#retreat').onclick=()=>crossGate('返回龍巢','主線 · 第 '+campaign.chapter+' 關',leaveTrial)
