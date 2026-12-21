const $=q=>document.querySelector(q), canvas=$('canvas'),c=canvas.getContext('2d')
c.scale(2,2);c.lineJoin=c.lineCap='round'
const ink='#292342',gold='#ffda60',colors=['#ff883d','#fff9eb','#4cbaff'],shade=['#d64629','#a69bcb','#3552c3']
function paint(p,f,b,w=3){
  if(f){c.fillStyle=f;c.fill(p)}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
}
function oval(x,y,r,h,f,b,w){
  const p=new Path2D();p.ellipse(x,y,r,h,0,0,7);paint(p,f,b,w)
}
function box(x,y,w,h,r,f,b,l){
  const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,f,b,l)
}
function path(d,f,b,w){paint(new Path2D(d),f,b,w)}
function local(x,y,k,fn){c.save();c.translate(x,y);c.scale(k,k);fn();c.restore()}
function both(fn){for(const d of [-1,1]){c.save();c.scale(d,1);fn();c.restore()}}
function label(t,x,y,size,color='white',stroke=0){
  c.font='1000 '+size+'px "Trebuchet MS","Microsoft JhengHei",sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.strokeText(t,x,y)}
  c.fillStyle=color;c.fillText(t,x,y)
}
function grad(y,h,a,b){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function star(x,y,r,f){local(x,y,r,()=>path('M0 -1 Q.12 -.12 .78 0 Q.12 .12 0 1 Q-.12 .12 -.78 0 Q-.12 -.12 0 -1',f))}
function coin(x,y,k){local(x,y,k,()=>{
  oval(0,0,11,11,'#ffaf17','#8b4723',2);oval(0,-1,8,8,'#ffcf37','#fff59b',2)
  path('M0 -7L4 -1L0 5L-4 -1Z','#fff7a4')
})}
const citadel=new Image(),relics=new Image()
citadel.src='data:image/png;base64,citadel_DATA'
relics.src='data:image/png;base64,relics_DATA'
const golems=new Image()
golems.src='data:image/png;base64,golems_DATA'
const rocks=[[56,184,606,409],[730,125,657,489],[1422,0,750,630]]
function golem(type,x,y,size){
  const [sx,sy,w,h]=rocks[type],height=size*h/w
  c.drawImage(golems,sx,sy,w,h,x-size/2,y-height/2,size,height)
}
const rampart=new Image()
rampart.src='data:image/png;base64,rampart_DATA'
function landscape(t){
  c.drawImage(citadel,0,-185,420,745)
  box(0,0,420,215,0,grad(0,200,'#070c22c0','#30204d55'))
}
function battlement(t){
  box(0,178,420,12,0,grad(178,12,'#08062100','#0906198a'))
  c.drawImage(rampart,0,190,420,460)
  for(let d=52;d<lengthOfRoad-24;d+=84){
    const p=locate({travel:d,lane:0})
    local(p.x,p.y,1,()=>{
      c.rotate(p.heading)
      c.globalAlpha=calm()?.65:.63+.3*Math.cos(t*4-d*.024)
      path('M-6 -9L4 0L-6 9',null,'#7b401d',6)
      path('M-6 -9L4 0L-6 9',null,'#ffde78',3)
    })
  }
  for(const [x,y] of [[36,313],[399,358],[24,494],[372,602],[282,230],[354,230]]){
    flare(x,y,27+Math.sin(t*9+x)*4,'#ff8312')
  }
  if(!calm())for(let j=0;j<22;j++){
    const q=(j*.61+t*.48)%1
    star([36,399,24,372][j%4]+Math.sin(j*3+q*5)*9,[313,358,494,602][j%4]-36*q,2*Math.sin(q*Math.PI),gold)
  }
}
const spreadIn=m=>m.born===undefined?0:Math.max(0,1-(s.t-m.born)/.23)**3
const screenX=m=>m.x+((m.origin??m.x)-m.x)*spreadIn(m)
const screenY=m=>m.y+((m.originY??m.y)-m.y)*spreadIn(m)
const mobSize=m=>s.trial?[62,118,190][m.depth]:m.boss?100:m.meteor?[23,36,60][m.depth]:m.guard?40:m.type?52:40
function starstone(m,size){
  local(0,0,size/60,()=>{
    flare(0,0,48,'#a73eff')
    c.rotate(calm()?0:m.travel/29)
    const g=c.createRadialGradient(-10,-12,2,0,0,30)
    g.addColorStop(0,'#fff6ff');g.addColorStop(.42,'#f663ff');g.addColorStop(1,'#6510de')
    oval(0,0,29,29,g,'#ffbcff',2)
    const gap=1-m.hp/m.max
    for(let i=0;i<8;i++){
      c.rotate(Math.PI/4)
      local(0,-gap*2,1,()=>{
        path('M-11 -26L-5 -30L9 -28L10 -20L4 -11L-5 -9L-9 -17Z',i%2?'#39224e':'#231c39','#ffb465',.8)
        path('M-11 -26L-5 -30L9 -28L3 -24L-6 -21Z','#9661ad')
        path('M-6 -21L3 -24L4 -11L-5 -9Z','#592679')
      })
    }
    path('M0 -12L9 -1L0 12L-9 0Z','#a642ff','#fff5ff',1.3)
    path('M0 -12L0 3L-9 0Z','#ffbdff')
    star(-14,-21,7,'white')
  })
}
function monster(m,t){
  if(m.bridge)return titan(m,t)
  const type=m.boss?2:m.type??(s.w%4===1?1:0)
  const age=s.t-(m.impact??-9)
  const push=age<0||age>.24?0:Math.sin(Math.PI*age/.24)*(1-age/.24)
  const size=mobSize(m)
  const hurt=m.hp/m.max
  local(screenX(m),screenY(m)+Math.sin(t*4+m.id)*2,1,()=>{
    oval(0,size*.37,size*.43,size*.1,'#02041199')
    c.save()
    c.translate(0,-push*(m.boss?6:13))
    c.scale(1+push*.24,1-push*.25)
    if(!calm()&&age>=0&&age<.065)c.filter='brightness(3)'
    const pulse=calm()?0:Math.sin(t*3+m.id)
    c.rotate(.036*pulse)
    if(m.meteor){starstone(m,size);c.restore();return}
    golem(type,0,0,size)

    if(!calm()){
      const hue=type===1?'#e652ff':'#ffa034'
      for(let j=0;j<4;j++){
        const a=t*1.9+j*1.57+m.id
        local(Math.cos(a)*size*.48,Math.sin(a)*size*.31,size/60,()=>{
          c.rotate(a)
          path('M-2 1L-1 -3L3 0L1 2Z','#392e44',hue,.6)
        })
      }
    }
    if(hurt<.55){
      local(0,0,size/48,()=>{
        path('M-8 -17L-3 -10L-6 -8L-2 -4M10 -15L7 -8L12 -5L8 0',null,'#ffac62',1.3)
        if(hurt<.25)path('M-16 5L-9 2L-5 6L0 4',null,'#fff299',2)
      })
    }
    c.restore()
  })
}
function enemyHealth(m,t){
  if(m.bridge)return titanHP(m)
  const size=mobSize(m)
  local(screenX(m),screenY(m)+Math.sin(t*4+m.id)*2,1,()=>{
    if(!m.boss&&!m.meteor){
      box(-14,-19,28,4,2,'#100823')
      box(-13,-18,26*m.hp/m.max,2,1,'#ff5837')
      return
    }
    if(m.fragment)return
    const y=m.boss?-48:-36
    box(-size*.34,y-6,size*.68,13,4,'#090b19dc')
    box(-size*.32,y+6,size*.64*Math.max(0,m.hp/m.max),2,1,'#ff6b48')
    if(m.boss&&cfg.bossShares)for(const d of [-1,0,1])box(d*size*.16,y+4,1.5,6,0,gold)
    else if(m.boss)for(const d of [-1,1])box(d*size*.32/3,y+4,1.5,6,0,gold)
    label(coins(Math.ceil(Math.max(0,m.hp))),0,y,m.boss?16:12,'#fff7db',2)
  })
}
const atlas=new Image()
atlas.src='data:image/png;base64,dragons_DATA'
// x, y, width, height, mouth depth, eye depth, half eye spacing
const frames=[
  [148,6,374,604,.459,.32,.174], [741,4,357,608,.493,.343,.14],
  [111,635,411,602,.565,.39,.139], [637,626,575,610,.597,.396,.114]
]
const auraColors=[['#ff370a','#ffcf53'],['#ffb31c','#fffad0'],['#394cff','#55faff']]
const halos=[]
function halo(i){
  if(halos[i])return halos[i]
  const layer=document.createElement('canvas')
  layer.width=735;layer.height=770
  const g=layer.getContext('2d'),[sx,sy,w,h]=frames[3]
  const stamp=()=>g.drawImage(atlas,sx,sy,w,h,80,80,w,h)
  for(const [blur,color] of [[58,0],[34,0],[16,0],[6,1]]){
    g.shadowColor=auraColors[i][color];g.shadowBlur=blur;stamp()
  }
  g.shadowBlur=0;g.globalCompositeOperation='destination-out';stamp()
  return halos[i]=layer
}
// Layer the elemental light behind the ink, following the neck pivot.
function aura(p,t){
  const {i,x,top,width,height,w,h,age,charge}=p
  const [base,bright]=auraColors[i],k=width/w
  const reduced=calm()
  const rise=!reduced&&evo?.i===i&&evo.f===3?Math.min(1,(s.t-evo.t)/evo.d):1
  const flash=Math.sin(Math.PI*Math.sqrt(rise))
  const pulse=reduced?0:Math.max(charge*.64,Math.max(0,1-age/.35),flash)
  const power=reduced?.6:.81+.09*Math.sin(t*2.6)+.32*pulse
  c.save()
  c.globalCompositeOperation='lighter'
  c.translate(x,190);c.rotate(p.tilt);c.translate(-x,-190)
  const cy=top+85
  c.globalAlpha=.68*power
  const light=c.createRadialGradient(x,cy,42,x,cy,143+18*pulse)
  light.addColorStop(0,bright)
  light.addColorStop(.37,base+'df')
  light.addColorStop(1,base+'00')
  box(x-168,cy-168,336,336,0,light)
  if(!reduced){
    // Fine rays spread from the crown on evolution, then fade into drifting motes.
    for(let n=0;n<34;n++){
      const a=(n+.5)*Math.PI/34
      const radius=83+13*Math.sin(n*71)+33*(1-(1-rise)**3)
      const dx=Math.cos(a),dy=-Math.sin(a)
      c.globalAlpha=.7*flash*(1-rise)
      path('M'+x+' '+cy+'L'+(x+dx*radius)+' '+(cy+dy*radius),null,n%3?base:bright,1+n%3)
    }
    for(let n=0;n<28;n++){
      const q=(n*.618+t*(.24+n%5*.031))%1
      const dx=(n%2?1:-1)*(71+n*19%51+5*Math.sin(t+n))
      const y=185-q*144
      c.globalAlpha=Math.sin(q*Math.PI)*(.71+.24*pulse)
      star(x+dx,y,1.4+n%4+flash*2,n%3?bright:base)
    }
  }
  const stamp=()=>c.drawImage(halo(i),x-width/2-80*k,top-80*height/h,735*k,770*height/h)
  c.globalAlpha=Math.min(1,power);stamp()
  if(!reduced){c.globalAlpha=.24+.65*pulse;stamp()}
  c.restore()
}
// Recolour the yellow scales once, keeping ink, eyes, teeth and tongues intact.
const skins=[]
function skin(i){
  if(skins[i])return skins[i]
  const layer=document.createElement('canvas')
  layer.width=atlas.naturalWidth;layer.height=atlas.naturalHeight
  const ctx=layer.getContext('2d')
  ctx.drawImage(atlas,0,0)
  const img=ctx.getImageData(0,0,layer.width,layer.height),d=img.data
  for(let n=0;n<d.length;n+=4){
    const r=d[n],g=d[n+1],b=d[n+2]
    if(!d[n+3]||g<=b||r<g||r-g>g*1.7)continue
    const mix=Math.min(1,(g-b)/50)
    const l=.46*r+.54*g
    const color=i===0?[r*1.08,g*.69,b*.55]:i===1?[l*1.09-13,l*1.1-4,l*1.08+20]:
      [Math.max(14,l*1.85-282),l*1.15-55,l*1.3+10]
    for(let j=0;j<3;j++)d[n+j]+=(color[j]-d[n+j])*mix
  }
  ctx.putImageData(img,0,0)
  return skins[i]=layer
}
const anchors=[72,210,348]
function glanceAt(i){
  if(!reaction||reaction.i===i||calm())return 0
  const u=(s.t-reaction.t)/.94
  if(u<=0||u>=1)return 0
  const v=Math.min(1,u*5,(1-u)*3.5)
  return Math.sign(reaction.i-i)*v*v*(3-2*v)
}
// Draw movement relative to the battlement. Overlapping pulses preserve the double shot.
function headMotion(i,charge,glance,roar){
  if(calm())return {lift:0,tilt:0}
  const phase=clock*[2.12,1.67,2.46][i]+i*2.1
  const windup=[1.55,3,1.25][i]
  let lift=1.45*Math.sin(phase)+windup*charge**2+3*roar
  let tilt=.008*Math.sin(phase*.7)+.028*glance
  for(const e of fx){
    if(e.kind!=='shot'||e.i!==i)continue
    const age=s.t-e.t,period=[.37,.46,.25][i]
    if(age<0||age>=period)continue
    const u=age/period
    const push=Math.sin(Math.PI*Math.min(1,u/.56))**2
    const recoil=Math.sin(Math.PI*Math.max(0,(u-.41)/.59))**2
    lift+=windup*Math.max(0,1-u*5)**2-[3.2,4.8,2.8][i]*push+[.9,2.3,.8][i]*recoil
    tilt+=Math.max(-1,Math.min(1,(e.v[0][0]-anchors[i])/160))*.021*push
  }
  return {lift,tilt}
}
function attackPose(i,f,large,dominant){
  const shot=fx.findLast(e=>e.kind==='shot'&&e.i===i)
  const age=shot?s.t-shot.t:2
  const charge=s.mobs.length&&s.cd[i]>0?Math.max(0,1-s.cd[i]/[.14,.49,.16][i]):0
  const duration=[.39,.25,.24][i]
  const roar=evo?.i===i?Math.max(0,Math.sin(Math.PI*Math.min(1,(s.t-evo.t)/evo.d))):0
  const bite=Math.max(0,Math.min(1,(duration-age)*8))*(.84+.16*Math.sin(age*24))
  const open=calm()?0:Math.max(roar,.68*charge,bite)
  const glance=glanceAt(i)
  const x=dominant<0?anchors[i]:[[109,260,364],[52,210,368],[56,160,311]][dominant][i]
  const {lift,tilt}=headMotion(i,charge,glance,roar)
  const top=[94,61,55,52][f]-(large?5:0)-lift
  const width=[96,large?156:143,175,212][f],height=[153,199,200,188][f]
  const mouth=height*frames[f][4]+[3,7,3,3][f]*open
  const pivot=190-top
  return {i,x,glance,top,width,height,f,pivot,tilt,w:frames[f][2],h:frames[f][3],age,charge,open,
    k:width/124,y:190+(mouth-pivot)*Math.cos(tilt)-15,muzzle:x+(pivot-mouth)*Math.sin(tilt)}
}
function jaw(p){
  const {open,f,width,height}=p
  if(!open)return
  const hinge=height*frames[f][4]
  if(f===0){
    local(0,hinge,width/96,()=>{
      oval(0,2,6,4*open,'#421b26','#22121e',1)
      oval(0,2+open,4,2*open,'#ff8b78')
    })
    return
  }
  if(f===1){
    local(0,hinge,width/143,()=>{
      c.scale(1,open)
      path('M-18 -2Q-3 3 18 -2L13 12Q0 19 -13 12Z','#360f12','#140f17',2)
      path('M-10 12Q-1 4 10 12Q0 16 -10 12','#f36458')
      for(const d of [-1,1])local(11*d,1,1,()=>path('M-3 0H3L0 8Z','#fff2ca','#21151c',1))
    })
  }
}
function portrait(p){
  const {i,x,width,height,f,charge,age,glance,open}=p
  const [sx,sy,w,h,,eyeY,eyeX]=frames[f]
  const image=skin(i),left=-width/2
  c.save()
  c.translate(x,190);c.rotate(p.tilt);c.translate(0,-p.pivot)
  c.drawImage(image,sx,sy,w,h,left,0,width,height)
  if(f>=2&&open>0){
    const cut=f===2?.565:.595,span=f===2?.27:.29
    const lift=7*open
    const y=height*cut,chin=height*.76
    c.drawImage(image,sx+w*(.5-span/2),sy+h*cut,w*span,h*(.76-cut),
      -width*span/2,y,width*span,chin-y+lift)
  }
  jaw(p)
  if(f!==0){
    const light=calm()?.13:Math.min(.86,charge*.63+.06+Math.max(0,1-age*5)*.4+(f===3?.34:0))
    for(const side of [-1,1]){
      local(width*eyeX*side,height*eyeY,width/164,()=>{
        c.rotate(-side*.37)
        if(Math.abs(glance)>.02){
          c.globalAlpha=Math.abs(glance)
          oval(0,0,10,4,'#ffce69','#36121a',1.3)
          oval(5*glance,0,1.8,4,'#171420')
        }
        c.globalAlpha=light*(1-Math.abs(glance))
        if(f===3&&!calm()){
          flare(0,0,22,auraColors[i][0])
          oval(0,0,13,2.6,auraColors[i][1])
        }
        flare(0,0,15,auraColors[i][0])
        oval(0,0,7,1.6,'#fffbdc')
      })
    }
  }else if(Math.abs(glance)>.01){
    c.globalAlpha=Math.abs(glance)
    for(const side of [-1,1]){
      const ex=width*eyeX*side,ey=height*(eyeY-side*.007)
      const pupil=ex+5.6*glance
      oval(ex,ey,11.7,10.4,'#fff','#1b1211',1.4)
      oval(pupil,ey-3,4.6,4.6,'#170f20')
      oval(pupil-1.4,ey-5,1.5,1.5,'white')
    }
  }
  c.restore()
}
// A delayed comic beat on the temple opposite the gaze.
function sweat(p){
  if(!p.glance)return
  const u=(s.t-reaction.t-.14)/.77
  if(u<=0||u>=1)return
  const side=-Math.sign(p.glance)
  const x=p.x+side*(p.f===0?34:41)
  const y=p.top+p.height*frames[p.f][5]-21+29*u*u
  const scale=Math.min(1,u*6)*(1+.16*Math.sin(Math.min(1,u*3)*Math.PI))
  local(x,y,scale,()=>{
    c.globalAlpha=Math.min(1,(1-u)*5)
    c.rotate(-side*.22)
    const drop='M0 -13C-1 -7 -8 0 -8 5A8 8 0 0 0 8 5C8 0 1 -7 0 -13Z'
    path(drop,null,'#071635',4)
    path(drop,grad(-10,22,'#dfffff','#008deb'),'#abf8ff',1.3)
    oval(-3,3,1.7,3.6,'white')
    oval(2,9,2.2,1,'#61eaff')
  })
}
function dragon(){
  const dominant=s.heads.findIndex(h=>h.form===3)
  const pos=s.heads.map(({form,large},i)=>attackPose(i,form,large,dominant))
  if(s.trial)for(const p of pos)if(s.trial.used[p.i]>s.t)boostAura(p)
  if(dominant>=0)aura(pos[dominant],calm()?0:clock)
  for(const p of pos.slice().sort((a,b)=>a.f-b.f||Number(a.i===1)-Number(b.i===1)))portrait(p)
  for(const p of pos)sweat(p)
  return pos
}
function chargeLight(pos){
  for(const p of pos){
    if(p.charge<=.01)continue
    const y=p.y+15
    flare(p.muzzle,y,p.charge*24,colors[p.i])
    star(p.muzzle,y,p.charge*8,'#fff')
  }
}
