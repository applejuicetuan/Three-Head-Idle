const sheet=$('#sheet'),content=$('#content'),saveKey=cfg.preview?'three-head-idle.preview.6.1':'three-head-idle.campaign.1'
let lastSave=0,saveBlocked=false,selection=0
function loadGame(){
  try{
    const raw=localStorage.getItem(saveKey)
    if(!raw)return fresh()
    const state=JSON.parse(raw)
    migrateCampaign(state)
    if(state.chapter>cfg.chapters||state.wait>0)advance(state)
    state.heads=stats(state)
    return state
  }catch{
    saveBlocked=true
    $('#notice').textContent='無法讀取存檔 · 本次不儲存'
    return fresh()
  }
}
function writeCampaign(state){
  const {heads,...data}=state
  localStorage.setItem(saveKey,JSON.stringify(data))
}
function saveGame(){
  if(!s||saveBlocked)return
  try{
    writeCampaign(campaign||s)
  }catch{
    $('#notice').textContent='無法儲存 · 請確認瀏覽器權限'
  }
}
window.addEventListener('pagehide',saveGame)
function badges(){
  const a=s.account
  $('#gear').classList.toggle('notify',a.items.some(g=>a.wear.includes(0)&&!a.wear.includes(g.id)||pair(a,g)))
  $('#tech').classList.toggle('notify',a.tech.some((_,i)=>techPrice(a,i)<=a.souls))
  $('#rebirth').classList.toggle('notify',payout(s)>0)
}
const live=$('#live')
live.tabIndex=-1
let refreshContent=null
function refreshSheet(){
  if(s.end&&!sheet.classList.contains('ended')){
    sheet.classList.add('ended')
    live.tabIndex=0
    live.textContent=s.end+' · 查看結算'
  }
  if(refreshContent)refreshContent()
}
live.onclick=()=>{if(s.end)closeSheet()}
function show(title){
  paused=!!s.end;panel.hidden=true;sheet.hidden=false;
  sheet.classList.remove('trialPage')
  sheet.classList.toggle('ended',!!s.end)
  live.tabIndex=s.end?0:-1
  live.textContent=s.end?s.end+' · 查看結算':'● 戰鬥中'
  refreshContent=null
  sheet.querySelector('section').scrollTop=0
  content.innerHTML='<h2>'+title+'</h2>'
}
function closeSheet(){
  sheet.hidden=true
  sheet.classList.remove('trialPage')
  if(s.end)menu()
  else paused=false
}
function node(tag,cls,html,parent=content){
  const n=document.createElement(tag)
  n.className=cls;n.innerHTML=html;parent.append(n)
  return n
}
function action(text,fn,parent=content,cls=''){
  const b=node('button',cls,text,parent)
  b.disabled=!fn;b.onclick=fn
  return b
}
function commit(){
  update();saveGame();draw()
}
function confirmRestart(){
  if(campaign||s.trial)return
  show('清除全部遊戲紀錄？')
  paused=true
  live.textContent='已暫停'
  node('div','shine','第 '+s.chapter+' 關 · 龍印 '+s.account.items.length+' 枚')
  node('div','sub','將永久清除本機的主線進度、金幣、龍頭等級、全部龍印、龍魂、科技、轉生與星核紀錄。<br>從第 1 關重新開始，無法復原。')
  const status=node('div','result','')
  action('取消',debug,content,'alt')
  action('確認清除並重來',()=>{
    const next=fresh()
    try{writeCampaign(next)}catch{
      status.textContent='無法寫入本機存檔，已保留原進度。'
      return
    }
    saveBlocked=false
    $('#notice').textContent=''
    selection=page=0
    speed=1
    $('#speed').textContent='1×'
    sheet.hidden=true
    start(next)
  },content,'danger')
}
function confirmClear(){
  show('清空全部裝備？')
  const a=s.account,serial=a.serial
  const count=a.wear.filter(Boolean).length
  node('div','sub','背包 '+(a.items.length-count)+' 件　穿戴中 '+count+' 件<br>將永久刪除全部龍印與詞條，無法復原。<br>關卡、金幣、龍魂及科技不受影響。')
  action('取消',debug,content,'alt')
  action('確認清空',a.items.length?()=>{
    if(serial!==a.serial)return confirmClear()
    clearGear(s);selection=page=0;evo=reaction=null;until=0
    commit();debug()
    node('div','result','已清空全部裝備')
  }:null,content,'danger')
}
function technology(){
  show('龍族科技')
  const a=s.account
  node('div','shine','◈ '+coins(a.souls)+' 龍魂')
  node('div','sub','永久生效 · 轉生後保留')
  techNames.forEach((name,i)=>{
    const lv=a.tech[i],pct=cfg.tech[i],price=techPrice(a,i)
    const row=node('div','row','')
    node('div','','<b>'+name+'　Lv.'+lv+'</b>+'+pct*lv+'% → +'+pct*(lv+1)+'%',row)
    action('◈ '+coins(price)+' 升級',a.souls>=price?()=>{research(s,i);commit();technology()}:null,row)
  })
  node('div','sub','攻速含裝備最高 4 倍')
  action('查看轉生',()=>prestige(),content,'alt')
}
function prestige(confirming=false){
  show(confirming?'確定重生？':'龍族轉生')
  const a=s.account
  const record=node('div','sub',''),reward=node('div','shine',''),progress=node('div','sub','')
  node('div','row','<div><b>永久保留</b>裝備、穿戴、科技、龍魂、最高紀錄</div>')
  node('div','row','<div><b>重新開始</b>第 1 關 · 三頭龍 1.0 · '+cfg.gold+' 金幣</div>')
  action('取消',closeSheet,content,'alt')
  const confirmButton=action(confirming?'確認轉生':'轉生',()=>{
    if(!confirming)return prestige(true)
    const amount=payout(s),next=rebirth(s)
    if(next){
      sheet.hidden=true;start(next)
      celebrate('soul','龍族重生','龍魂 +'+amount+'　◆　裝備與科技已保留',$('#rebirth svg').outerHTML,technology)
    }
  })
  let previous=-1
  refreshContent=()=>{
    if(previous===s.cleared)return
    previous=s.cleared
    record.textContent='本輪通過 '+s.cleared+' 波　歷史最佳 '+a.best+' 波　轉生 '+coins(a.rebirths)+' 次'
    reward.textContent='+ '+payout(s)+' 龍魂'
    const interval=cfg.soulEvery||4
    progress.innerHTML='每通過 '+interval+' 波獲得 3 龍魂'+(s.end===completeTitle?' · 全關通過':' · 還差 '+(interval-s.cleared%interval)+' 波')+(cfg.returnHP?'<br>轉生後，已通過的波次敵人生命 −30%，出怪間隔 −45%':'')+'<br>目前持有 '+coins(a.souls)+' 龍魂'
    confirmButton.disabled=!payout(s)
  }
  refreshContent()
}
sheet.querySelector('.close').onclick=closeSheet
sheet.onclick=e=>{if(e.target===sheet)closeSheet()}
$('#gear').onclick=()=>{
  selection=0
  page=0
  gear()
}
$('#tech').onclick=technology
$('#rebirth').onclick=$('#lostRebirth').onclick=()=>prestige()
$('#battle').onclick=debug
