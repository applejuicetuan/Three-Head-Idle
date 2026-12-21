// Local X runs from muzzle to target. Tapered silhouettes keep the three skills distinct.
const elements=[
  ['#ff3421','#ffb31c','#fffcc0'],
  ['#ff9925','#ffde74','#fffef4'],
  ['#4635ff','#26cfff','#e7ffff']
]
function flare(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color+'a0');g.addColorStop(1,color+'00')
  c.save();c.globalCompositeOperation='lighter'
  oval(x,y,r,r,g);c.restore()
}
function burst(x,y,i,u,boss){
  if(u>=1)return
  const [rim,mid,core]=elements[i]
  const size=(boss?1.22:i===1?1:.74)*(calm()?.55:1)
  local(x,y,size,()=>{
    const r=9+Math.sqrt(u)*37
    flare(0,0,54*(1-u)+9,mid)
    if(i===0){
      // An expanding bed of embers stays on the road after the jet cuts off.
      oval(0,0,r,r*.55,'#e53d1438','#ffb533',2*(1-u))
      for(let n=0;n<10;n++){
        const a=n*2.4,d=r*(.6+.38*Math.sin(n*13))
        local(Math.cos(a)*d,Math.sin(a)*d*.51-u*19,1-u*.94,()=>{
          c.rotate(Math.sin(n+u*4)*.5)
          path('M0 7Q-12 3 1 -15Q0 -8 5 -4Q11 6 0 7','#ff5512')
          path('M0 6Q-6 3 1 -6Q9 5 0 6','#ffe462')
        })
      }
    }else if(i===1){
      oval(0,0,r,r*.65,null,'#ffe099',3*(1-u))
      star(0,0,49*(1-u),core)
      c.rotate(.76)
      star(0,0,34*(1-u),mid)
    }else{
      for(let j=0;j<6;j++){
        c.rotate(Math.PI/3)
        path('M5 0L'+r*.53+' -5l-2 6L'+r+' -3',null,mid,2.3)
      }
    }
    for(let n=0;n<9;n++){
      c.rotate(2.4)
      const d=r*(.6+.8*Math.abs(Math.sin(4*n)))
      local(d,0,1-u*.9,()=>{
        path('M-11 0L2 -1.7L7 0L2 1.7Z',n%2?mid:core)
      })
    }
    star(0,0,19*(1-u),core)
  })
}
// One ground footprint per cast. Its outer edge stays on the gameplay radius.
function fireGround(){
  const shot=fx.findLast(e=>e.kind==='shot'&&e.i===0)
  if(!shot)return
  const age=s.t-shot.t
  if(age<0||age>=.51)return
  const [x,y]=shot.v[0],r=s.radius,u=age/.51
  c.save()
  c.beginPath();c.rect(0,246,420,405);c.clip()
  local(x,y,1,()=>{
    c.globalAlpha=Math.min(1,(1-u)*2.1)*(calm()?.62:1)
    const burn=c.createRadialGradient(0,0,0,0,0,r)
    burn.addColorStop(0,'#ffca5066')
    burn.addColorStop(.5,'#dd400243')
    burn.addColorStop(.83,'#ff440c60')
    burn.addColorStop(1,'#ff9b1488')
    oval(0,0,r,r,burn,'#d12c08',3)
    oval(0,0,r-1,r-1,null,'#ffdc67',1.6)
    if(calm())return
    const swell=Math.min(1,u*3.2)
    oval(0,0,swell*r,swell*r,null,'rgba(255,238,158,'+(1-swell)+')',3)
    for(let j=0;j<24;j++){
      const a=j*2.4,d=r-3-(j%5)*1.7
      const life=(j*.618+u*1.4)%1
      local(Math.cos(a)*d,Math.sin(a)*d-10*life,Math.sin(life*Math.PI),()=>{
        c.rotate(.37*Math.sin(j*7+u*8))
        path('M0 4Q-6 0 0 -10Q0 -5 3 -3Q6 3 0 4','#ff5a08')
        path('M0 3Q-3 0 0 -4Q4 1 0 3','#ffea81')
      })
    }
  })
  c.restore()
}
function inferno(l,t,k){
  const phase=t*23
  const flow=q=>Math.sin(q*Math.PI)*(Math.sin(9*q-phase)*6+Math.min(l*.06,24))
  for(const [width,color] of [[1.65,'#ff43033d'],[1.12,'#f2330b'],[.83,'#ff8405'],[.53,'#ffdc4a'],[.24,'#fffbea']]){
    const pts=[]
    for(const sign of [1,-1])for(let n=0;n<=54;n++){
      const q=sign===1?n/54:1-n/54
      const curl=Math.sin(q*32-phase*2+sign*2)+.6*Math.sin(q*54-phase*3.4)
      const w=k*width*(3+12*Math.sin(q*2.45))*(1+.19*curl)
      pts.push([q*l,flow(q)+sign*w])
    }
    path('M'+pts.join('L')+'Z',color)
  }
  if(calm())return
  for(let n=0;n<30;n++){
    const q=(n*.618+t*2.3)%1,side=n%2?1:-1
    const h=Math.sin(q*Math.PI)
    local(q*l,flow(q)+side*(10+n%6*4)*h,h*k,()=>{
      c.rotate(Math.cos(q*6-phase*.55)*.27)
      c.scale(1,side)
      if(n%3===0){
        path('M-27 -1Q-6 15 9 2L18 -9Q2 4 -27 -1','#ff5b0f')
        path('M-14 2Q4 9 13 -5Q4 5 -14 2','#ffde42')
      }else path('M-10 0L0 -1.6L3 0L0 1.6Z',n%2?'#fff4a8':'#ff9724')
    })
  }
}
function lance(l,t,k){
  const f=Math.max(.1,1-(t/.25)**2)
  const w=k*f*(.75+.25*Math.sin(t*25))
  for(const [r,color] of [[25,'#ff8a1433'],[15,'#ffb33380'],[10,'#ffbc20'],[7,'#ffed94'],[4,'#ffffff']]){
    const d=r*w
    path('M0 0L24 '+(-d)+'L'+l+' '+(-d*.5)+'l17 '+d*.5+'l-17 '+d*.5+'L24 '+d+'Z',color)
  }
  for(const q of [.17,.44,.75]){
    local(l*q,0,k*(1-q*.38),()=>{
      const r=21+t*40
      c.rotate(-.15)
      oval(0,0,r*.24,r,null,'#ffbd33',3)
      oval(0,0,r*.24,r,null,'#fffde7',1.3)
      star(0,-r,8,'#fff')
      star(0,r,6,gold)
    })
  }
  if(!calm())for(let j=0;j<12;j++){
    const q=(j*.618+t*2)%1
    star(l*q,(j%2?1:-1)*(15+j%5*4),3+j%4,'#fff3af')
  }
}
function lightning(l,t,k){
  const count=Math.max(5,Math.ceil(l/14)),points=[[0,0]]
  const seed=Math.floor(t*24)
  for(let n=1;n<count;n++){
    const x=l*n/count,y=Math.sin(n*37+seed*1.39)*Math.min(12,l/7)+Math.sin(n*2.1+seed)*5
    points.push([x,y])
    if(n%4===2&&l>80)local(x,y,k,()=>{
      c.scale(1,y<0?-1:1)
      path('M0 0L16 24L19 18L41 36L20 12L17 18Z','#52dfff')
      star(16,23,6,'#f4ffff')
    })
  }
  points.push([l,0])
  const d='M'+points.join('L')
  for(const [r,color] of [[24,'#3e27ff55'],[14,'#1443ffab'],[8,'#079dff'],[5,'#55edff'],[2.5,'#ffffff']])
    path(d,null,color,r*k)
}
function effects(pos){
  fx=fx.filter(e=>s.t-e.t<.85)
  for(const {kind,i,t,v} of fx){
    if(kind!=='shot')continue
    const age=s.t-t,p=pos[i],duration=[.39,.25,.35][i]
    if(age>=duration)continue
    const k=Math.min(1.6,.58+.36*p.k)*(s.trial?.used[i]>t?1.45:1)
    c.save()
    c.globalAlpha=Math.min(1,(duration-age)*9)*(calm()?.7:1)
    let x=p.muzzle,y=p.y+15
    flare(x,y,34*k,elements[i][0])
    if(!calm()){
      // Spill light onto the parapet under the mouth.
      const fraction=Math.min(1,(201-y)/Math.max(1,v[0][1]-y))
      flare(x+(v[0][0]-x)*fraction,201,48*k,elements[i][1])
    }
    for(let j=0;j<(i===2?v.length:1);j++){
      if(age<j*.067)break
      const [u,w]=v[j],l=Math.hypot(u-x,w-y)
      local(x,y,1,()=>{
        c.rotate(Math.atan2(w-y,u-x))
        if(l>1)[inferno,lance,lightning][i](l,age,k*(.82**j))
      })
      flare(u,w,38*k,elements[i][0])
      x=u;y=w
    }
    if(!calm()){
      flare(p.muzzle,p.y+15,20*k,elements[i][1])
      star(p.muzzle,p.y+15,12*k,elements[i][2])
    }
    c.restore()
  }
}

function boostAura({i,x,top,width}){
  const [base,bright]=auraColors[i],r=Math.min(83,width*.53)
  const age=cfg.trial.duration-(s.trial.used[i]-s.t)
  const y=top+60
  flare(x,y,r*1.42,base)
  if(calm())return
  local(x,y,1,()=>{
    if(age<.55){
      c.save()
      c.globalAlpha=1-age/.55
      oval(0,0,r*(.6+age*1.8),r*(.6+age*1.8),null,bright,4)
      c.restore()
    }
    for(let j=0;j<18;j++){
      const f=(age*.85+j*.618)%1
      const dx=(j%2?1:-1)*r*(.88+.14*Math.sin(j*23+f*5))
      const dy=70-142*f
      c.globalAlpha=Math.sin(f*Math.PI)
      path('M'+dx+' '+dy+'l'+(-dx*.06)+' 21',null,base,3)
      star(dx,dy,3+j%5,bright)
    }
  })
}
function boostMarks(pos){
  for(const {i,x,muzzle,y} of pos){
    const left=s.trial.used[i]-s.t
    if(left<=0)continue
    const age=cfg.trial.duration-left
    flare(muzzle,y+15,calm()?15:22+5*Math.sin(age*6),auraColors[i][0])
    local(x,63,calm()?1:1+.22*Math.max(0,1-age*3),()=>{
      box(-36,-10,72,20,9,'#100c20f5',colors[i],1.5)
      label(cfg.trial.haste?'輸出 ×4':burstText(),0,0,12,colors[i])
    })
  }
}
