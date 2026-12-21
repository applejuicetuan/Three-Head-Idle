// A single board for wearing, comparing and merging. Dragging merges immediately. Tapping retains the preview.
let page=0,drag=null
const tint=['#ffa267','#fff7e5','#76dfff','#e9adff']
const marks=['火','白','雷','全']
const affinity=g=>Math.floor(g.trait/3)
const coloredText=(i,text)=>'<span style="color:'+tint[i]+'">'+text+'</span>'
const traitLabel=g=>coloredText(affinity(g),traits[g.trait])
const legend=['火龍','白龍','雷龍','通用'].map((name,i)=>coloredText(i,name)).join(' · ')
const shapes=[
  'M32 6a26 26 0 1 1 0 52a26 26 0 1 1 0 -52Z',
  'M5 17H59V47H5Z',
  'M32 5L61 55H3Z',
  'M9 9H55V55H9Z',
  'M32 4L60 25L49 57H15L4 25Z',
  'M17 7H47L61 32L47 57H17L3 32Z'
]
function seal(g){
  const n=(g.level-1)%grades.length,d=shapes[n]
  const [edge,face,shadow]=g.level<=grades.length?
    ['#ffffff','#f6faff','#26304a']:['#9deaff','#40bdff','#10235b']
  const cy=n===2?38:32
  // Nested contours share the same centroid in both colour cycles.
  function contour(scale,fill,stroke,width){
    const transform='translate(32 '+cy+') scale('+scale+') translate(-32 '+(-cy)+')'
    return '<path d="'+d+'" transform="'+transform+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width/scale+'"/>'
  }
  const outer=n<2?.68:n<4?.91:1
  const middle=n>=4?.71:n===2?.6:.65
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round">'+
    contour(outer,shadow,edge,n>=4?4:n<2?2.4:2)+
    (n<2?'':contour(middle,'none',edge,n>=4?2.9:1.45))+
    contour([.47,.44,.28,.39,.43,.43][n],face,edge,n<4?1:1.4)+'</g></svg>'
}
const itemName=g=>'龍印 '+grade(g.level)
const worn=g=>s.account.wear.includes(g.id)
const stat=g=>g.slot===undefined?'全屬性 +'+cfg.seal[g.level-1]+'%':techNames[g.slot]+' +'+cfg.gear[g.level-1]+'%'
const match=(a,b)=>a&&b&&a.id!==b.id&&a.level<cfg.seal.length&&a.level===b.level
const itemBy=id=>s.account.items.find(g=>g.id===id)
function inventory(){
  return s.account.items.filter(g=>!worn(g)).sort((g,h)=>h.level-g.level||affinity(g)-affinity(h)||h.id-g.id)
}
function tile(g,parent,extra=''){
  const b=action(seal(g)+'<span class="grade '+(g.level>grades.length?'blue':'')+'">'+grade(g.level)+'</span>',()=>choose(g),parent,'tile '+extra)
  const mark=node('i','', marks[affinity(g)],b)
  mark.style.color=tint[affinity(g)]
  b.dataset.item=g.id
  b.setAttribute('aria-label',itemName(g)+' '+traits[g.trait]+(worn(g)?' 已穿戴':''))
  if(g.id===selection)b.classList.add('chosen')
  else if(selection?match(itemBy(selection),g):pair(s.account,g))b.classList.add('match')
  b.onpointerdown=e=>beginDrag(e,g,b)
  b.oncontextmenu=e=>e.preventDefault()
  return b
}
function choose(g){
  const picked=itemBy(selection)
  if(match(picked,g))return preview(picked,g)
  selection=g.id===selection?0:g.id
  if(selection)revealPartner(g)
  gear()
}
function revealPartner(g){
  const list=inventory()
  if(list.slice(page*10,page*10+10).some(o=>match(g,o)))return
  const index=list.findIndex(o=>match(g,o))
  if(index>=0)page=Math.floor(index/10)
}
function beginDrag(e,g,b){
  if(e.button!==0||!e.isPrimary||drag)return
  drag={x:e.clientX,y:e.clientY,g,b}
  b.setPointerCapture(e.pointerId)
  b.onpointermove=ev=>{
    if(!drag||!ev.isPrimary)return
    const x=ev.clientX,y=ev.clientY
    if(!drag.ghost&&Math.hypot(x-drag.x,y-drag.y)<7)return
    if(!drag.ghost){
      const ghost=node('div','flying',seal(g),document.body)
      ghost.style.width=b.offsetWidth+'px'
      drag.ghost=ghost
      if(!worn(g))for(const el of content.querySelectorAll('.rack .tile'))el.classList.add('destination')
      for(const el of content.querySelectorAll('[data-item]')){
        el.classList.toggle('match',(worn(g)||!el.closest('.rack'))&&!!match(g,itemBy(+el.dataset.item)))
        el.classList.toggle('chosen',el===b)
      }
    }
    drag.ghost.style.left=x+'px';drag.ghost.style.top=y+'px'
    const under=document.elementFromPoint(x,y)
    const rack=under?.closest('.rack')
    const target=rack?under.closest('.tile'):under?.closest('[data-item]')
    for(const el of content.querySelectorAll('.match,.destination'))el.classList.toggle('over',el===target)
  }
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=ev=>{
    if(!drag||drag.b!==b||!ev.isPrimary)return
    const {ghost}=drag
    drag=null
    if(!ghost)return
    ghost.remove();b.onclick=null
    if(ev.type!=='pointerup')return gear()
    const under=document.elementFromPoint(ev.clientX,ev.clientY)
    if(under?.closest('.rack')&&!worn(g)){
      const index=Number(under.closest('.tile')?.dataset.index)
      const replacing=s.account.wear[index]
      if(!equip(s,g.id,index))return gear()
      selection=0;commit()
      return gear((replacing?'已替換 · ':'已穿戴 · ')+itemName(g))
    }
    const target=itemBy(+under?.closest('[data-item]')?.dataset.item)
    if(match(g,target))return mergeItems(g,target)
    gear(target&&target!==g?'需同等級且未滿級才能合成':'')
  }
}
function gear(message=''){
  show('龍族裝備')
  // Keep the actual slots stable until the pointer is released.
  const serial=s.account.serial
  refreshContent=()=>{
    if(serial!==s.account.serial&&!drag&&!celebration){
      const scroll=sheet.querySelector('section').scrollTop
      gear('新裝備入袋 · '+itemName(s.account.items.at(-1)))
      sheet.querySelector('section').scrollTop=scroll
    }
  }
  const a=s.account,list=inventory(),picked=itemBy(selection)
  const board=node('div','board','')
  const rack=node('div','rack','',board)
  a.wear.forEach((id,i)=>{
    const g=itemBy(id)
    let b
    if(g){
      b=tile(g,rack,'worn')
      node('strong','',stat(g),b)
    }else{
      b=action('<b>＋</b><span>空位</span>',()=>{
        if(picked&&!worn(picked)){equip(s,picked.id,i);selection=0;commit();gear();return}
        gear(list.length?'將任意龍印拖到空位':'挑戰星核來襲取得龍印')
      },rack,'tile empty')
    }
    b.dataset.index=i
  })
  const pages=Math.max(1,Math.ceil(list.length/10))
  page=Math.min(page,pages-1)
  const bar=node('div','bagbar','<b>背包 · '+list.length+'</b><span>↑ 可合成</span>',board)
  if(pages>1){
    action('‹',page?()=>{page--;gear()}:null,bar,'alt')
    node('span','',(page+1)+' / '+pages,bar)
    action('›',page+1<pages?()=>{page++;gear()}:null,bar,'alt')
  }
  const grid=node('div','bag','',board)
  for(const g of list.slice(page*10,page*10+10))tile(g,grid)
  while(grid.children.length<10)node('div','socket','',grid)
  const info=node('div','inspect','',board)
  if(message)node('div','result',message,info)
  if(!picked){
    if(!message)node('b','',a.items.length?'背包往上拖穿戴 · 上排同級也能互拖合成':'龍印只在「星核來襲」掉落',info)
    if(a.items.length)node('div','sub',legend+'｜合成重抽詞條',info)
    else if(!s.end)action('前往星核來襲',()=>trialLobby(trialLimit(s)),info)
    else node('div','sub','返回主線後點選星核挑戰',info)
    return
  }
  node('b','',itemName(picked)+'　'+stat(picked),info)
  node('div','affix','◆ '+traitLabel(picked),info)
  if(!worn(picked)&&!a.wear.includes(0)){
    node('div','compare','選擇要替換的位置',info)
    a.wear.forEach((id,i)=>action(['左','中','右'][i]+' '+grade(itemBy(id).level),()=>{
      equip(s,picked.id,i);commit();selection=0;gear()
    },info))
    node('div','','',info)
  }else action(worn(picked)?'卸下':'穿戴',()=>{
    equip(s,picked.id);commit();selection=0;gear()
  },info)
  const other=list.find(o=>match(picked,o))||pair(a,picked)
  if(other)action('預覽合成',()=>preview(picked,other),info,'alt')
  else node('span','compare',picked.level===cfg.seal.length?'已滿級':'再收集 1 件同級龍印',info)
  action('取消',()=>{selection=0;gear()},info,'alt')
}
function preview(g,h){
  show('合成預覽')
  const mix=node('div','mix','')
  for(const o of [g,h]){
    node('div','',seal(o)+'<b>'+itemName(o)+'</b>'+stat(o)+'<br>'+traitLabel(o)+(worn(o)?'<br>◆ 穿戴中':''),mix)
    if(o===g)node('b','','＋',mix)
  }
  const next={level:g.level+1}
  node('div','outcome','▼'+seal(next)+'<b>'+itemName(next)+'</b>'+stat(next))
  node('div','sub','消耗這兩件裝備，重新抽取一條詞條。<br>'+(worn(g)||worn(h)?'含穿戴中裝備，合成後自動換上。':'新品會放入背包。'))
  action('返回',()=>gear(),content,'alt')
  action('確認合成',()=>mergeItems(g,h))
}
function mergeItems(g,h){
    const result=forge(s,g.id,h.id)
    if(!result)return gear('材料不足')
    selection=0;page=Math.max(0,Math.floor(inventory().indexOf(result)/10))
    commit();gear(itemName(result)+' · '+traitLabel(result)+(worn(result)?' · 已穿戴':''))
    if(!calm())content.querySelector('[data-item="'+result.id+'"] svg')?.animate([
      {transform:'scale(.68)',filter:'brightness(2.3)'},
      {transform:'scale(1.18)',filter:'drop-shadow(0 0 7px gold)'},
      {transform:'scale(1)'}
    ],{duration:270,easing:'ease-out'})
}
