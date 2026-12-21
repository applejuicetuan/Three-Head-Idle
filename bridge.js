// Orthographic bridge. Cache stonework at the canvas pixel density.
let spanArt
function buildSpan(){
  box(0,190,420,470,0,grad(190,460,'#140f2e','#492792'))
  local(210,0,1,()=>both(()=>{
    for(let i=0;i<18;i++){
      const y=205+i*28
      flare(179+33*Math.sin(i*3),y,53,i%3?'#462384':'#10659f')
      local(185+23*Math.cos(i*7),y,.48+.31*Math.sin(i*4),()=>{
        c.rotate(i*7)
        path('M-17 -7L5 -16L20 0L-3 32Z','#22194a','#6954a3',2)
        path('M-17 -7L5 -16L20 0L-2 4Z','#8360be')
      })
    }
  }))
  box(62,193,296,469,0,'#100e22')
  for(let j=0;j<15;j++){
    const y=209+j*31
    for(let i=0;i<5;i++){
      const x=76+i*54
      local(x,y,1,()=>{
        path('M1 5L6 1H48L53 5V26L48 30H5L1 26Z',grad(0,30,['#575375','#484767','#56486c'][(j*7+i*i)%3],'#2f294a'),'#211d36',1)
        path('M2 22V5L6 2H47',null,'#908bb674',1.4)
        if((i+j*2)%4===0)path('M26 1L17 9L22 12L12 24L19 13L15 10Z','#211936a6')
      })
    }
  }
  local(210,0,1,()=>both(()=>{
    for(const x of [112,117,136,146])box(x,204,2,460,0,x===136?'#ffc76b':'#a4835a')
    for(let j=0;j<30;j++){
      local(143,212+j*16,1,()=>{
        box(-5,-10,10,22,5,null,'#140f21',5)
        box(-5,-10,10,22,5,null,'#96704f',2)
        path('M-3 -8V2',null,'#ffda90',1)
      })
    }
    for(let j=0;j<5;j++){
      const y=bridge.gate+j*(bridge.start-bridge.gate)/4
      path('M100 '+y+'h32',null,'#ffdd9a',2)
      local(146,y,1,()=>{
        path('M-14 0L0 -18L14 0L0 18Z','#35244e','#dcaa61',2)
        path('M-6 0L0 -11L6 0L0 11Z','#bf7aff','#ffdaff',1)
      })
    }
  }))
  for(let y=277;y<625;y+=(bridge.start-bridge.gate)/4)local(210,y,1,()=>{
    path('M-31 10L0 -7L31 10L0 1Z','#bca3ff70','#ded7ff70',1)
  })
  for(let j=0;j<10;j++){
    const x=j*44-9
    box(x,191,44,40,3,grad(191,40,'#5c5475','#201b39'),'#151127',2)
    box(x,190,33,13,3,grad(181,22,'#9188ab','#48435c'),'#211531',2)
    box(x+2,192,29,4,1,'#c7b9b3')
  }
  box(0,229,420,5,0,'#997148','#26192d',1)
  spanArt=document.createElement('canvas')
  spanArt.width=840;spanArt.height=940
  spanArt.getContext('2d').drawImage(canvas,0,380,840,940,0,0,840,940)
}
function abyssBridge(t){
  if(!spanArt)buildSpan()
  else c.drawImage(spanArt,0,190,420,470)
  for(const x of [41,379])local(x,207,1,()=>{
    path('M-24 -12H24L18 32L0 50L-18 32Z','#352358','#cc9758',3)
    path('M-14 4L0 -27L14 4L0 27Z','#8f4ffa','#ffe4ac',2)
    path('M0 -25L0 21L-11 3Z','#ebd9ff')
  })
  const danger=s.mobs.some(m=>m.y<=bridge.gate+(bridge.start-bridge.gate)/4)
  if(calm())t=0
  for(const x of [41,379]){
    flare(x,207,46+5*Math.sin(t*4),danger?'#ff2916':'#9843fc')
    for(let j=0;j<5;j++)flare(x===41?64:356,bridge.gate+j*(bridge.start-bridge.gate)/4,19,danger&&j<2?'#ff2811':'#9c46ef')
  }
  for(let j=0;j<48;j++){
    const x=29+24*Math.sin(j*19+t*.5),y=645-(j*79+t*23)%389
    star(j%2?x:420-x,y,2+1.6*Math.sin(t*3+j),'#ecd5ff')
  }
  if(danger){
    box(76,235,268,129,0,grad(235,129,'#ff172b77','#fb291008'))
    for(const x of [77,332])box(x,235,11,129,1,'#ff3939')
    for(const x of [41,379])label('!',x,210,27,'#ffefd3',3)
  }
}
function titan(m,t){
  const size=mobSize(m),age=s.t-(m.impact??-1),ratio=m.hp/m.max
  const phase=calm()?0:t*(5-m.depth)+m.id
  local(screenX(m),screenY(m),size/190,()=>{
    oval(0,52,86,21,'#0b0821a8')
    if(!calm()){
      const u=(phase/Math.PI)%1
      oval(0,52,77+29*u,16+12*u,null,'rgba(204,158,255,'+(.55*(1-u))+')',2)
      c.translate(0,-Math.abs(Math.sin(phase))*6)
      c.rotate(.043*Math.sin(phase))
      if(age>=0&&age<.14)c.translate(0,7*Math.sin(age*22))
    }
    flare(0,0,121,'#9736ee')
    c.save()
    if(!calm()&&age>=0&&age<.06)c.filter='brightness(2)'
    golem(m.depth,0,0,190)
    c.restore()
    if(ratio<.68)both(()=>{
      path('M34 -42L27 -29L42 -24L30 -9',null,'#421747',5)
      path('M34 -42L27 -29L42 -24L30 -9',null,'#ffbaff',2)
      if(ratio<.32)path('M42 -24L59 -20L55 -7L73 6',null,'#fff0b4',2)
    })
  })
}
function titanHP(m){
  const w=mobSize(m)*.8
  local(screenX(m),screenY(m)+mobSize(m)*.393,1,()=>{
    box(-w/2,-8,w,17,5,'#120e28ef','#af86c8',1)
    box(-w/2+2,4,(w-4)*Math.max(0,m.hp/m.max),3,1,'#ff6865')
    label(coins(Math.ceil(m.hp)),0,-2,m.depth?14:11,'#fff3c2',2)
  })
}
