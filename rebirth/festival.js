// The same guests stay at the pavilion. Only the place settings change.
const groupsAtTable=[
  {name:'Sterne',badge:[263,744,944,943,300,301],spots:[[164,824],[225,822],[306,815],[365,824]]},
  {name:'Beeren',badge:[129,756,32,14,270,296],spots:[[147,870],[192,864],[216,899],[246,865]]},
  {name:'Blüten',badge:[400,756,314,641,309,284],spots:[[382,869],[338,865],[311,900],[267,909]]}
]
const guests=new Map()
function guestArt(id,cheer){
  const key=id*3+cheer
  if(guests.has(key))return guests.get(key)
  const art=document.createElement('canvas')
  art.width=art.height=156
  const c=art.getContext('2d')
  c.drawImage(sprites[cheer===1?13:12],0,0)
  if(cheer===2){
    // Use the laughing face with a free hand for the cup.
    c.clearRect(0,0,156,62)
    c.drawImage(sprites[13],0,0,108,62,0,0,108,62)
    c.drawImage(sprites[12],108,0,48,62,108,0,48,62)
  }
  // Vary the clothing and hair while retaining the original outlines and skin.
  const data=c.getImageData(0,0,156,156), p=data.data
  const colors=['#c8333b','#ca8b19','#188d83','#755191','#428352','#af4166','#49729a','#b6512e']
  const rgb=colors[id%colors.length].slice(1).match(/../g).map(x=>parseInt(x,16))
  for(let i=0;i<p.length;i+=4){
    if(!p[i+3])continue
    const r=p[i],g=p[i+1],b=p[i+2]
    if(i>=156*4*72&&r>g*1.6 && b>g*.82 && r>55 && g<105){
      for(let j=0;j<3;j++)p[i+j]=rgb[j]*(r/186)+Math.max(0,g-55)*.75
    }else if(r>g*1.25&&g>b&&g<119&&r<211){
      const k=[1,.64,1.19,.47,.86][id%5]
      p[i]*=k;p[i+1]*=k;p[i+2]*=k
    }
  }
  c.putImageData(data,0,0);guests.set(key,art)
  return art
}
let toastStart=-Infinity, lastTable=-1
function cupsGiven(){return s.served?12:(s.tables||[]).length*4}
function celebrating(){return s.served && (chapter()===6?s.marks:s.records?.[6]?.marks)?.length===5}
// The feet stay planted. Look at the partner, then answer their wave.
// A toast starts with the group receiving the drink and travels down the row.
function guest(c,id,x,y,size,t,served=false,delay=0){
  const moving=!stillAir.matches, elapsed=t-toastStart-delay
  const received=served&&(!moving||elapsed>=.45)
  const period=8.6+(id%3)*.65
  const beat=moving?(t+Math.floor(id/2)*2.46+(id%2)*1.13)%period:0
  const near=c===ctx&&!panel.open&&Math.hypot(s.x-x,s.y-y)<108
  const hello=moving&&(beat>1&&beat<2.1||near&&beat>5.9&&beat<7.4)
  const facingFriend=beat>.55&&beat<3.05
  const left=near?s.x<x:facingFriend?id%2===1:x>265
  const respond=received&&moving&&elapsed<2
  const happy=respond||hello||(!moving&&received)
  const lean=moving?Math.sin(beat*2*Math.PI/period)*.034+(happy?.045:0):0
  const breath=moving?Math.sin(t*2.35+id*1.6)*.012:0
  c.save();c.translate(x,y)
  c.fillStyle='#45220d55';c.beginPath();c.ellipse(4,-1,size*.246,size*.063,0,0,7);c.fill()
  c.fillStyle='#45220d8c';c.beginPath();c.ellipse(0,0,size*.14,size*.029,0,0,7);c.fill()
  if(left)c.scale(-1,1)
  c.scale(size/156,size/156)
  const art=guestArt(id,happy?(received?2:1):0)
  // Soles end at source row 152. Keep the legs still below the hem.
  c.drawImage(art,0,118,156,38,-78,-34,156,38)
  c.save();c.translate(0,-33);c.rotate(lean);c.scale(1,1+breath)
  c.drawImage(art,0,0,156,120,-78,-119,156,120)
  if(received){
    const lift=respond?Math.sin((elapsed-.45)/1.55*Math.PI):hello?.85:0
    const sip=moving&&beat>4&&beat<5.9?Math.sin((beat-4)/1.9*Math.PI)**2:0
    const hx=30-16*sip+8*lift,hy=-19-29*sip-26*lift
    // Sleeve and hand connect the beaker to the shoulder.
    c.lineCap='round'
    for(const [color,w] of [['#612f20',14],['#ffbb7a',9]]){
      c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(20,-37);c.lineTo(24,-20);c.lineTo(hx,hy);c.stroke()
    }
    c.translate(hx,hy);c.rotate(-sip*.45)
    c.imageSmoothingEnabled=false
    c.drawImage(festCup(),-12,-19,25,24)
    c.fillStyle='#ffc18a';c.fillRect(-13,-6,8,7)
  }
  c.restore();c.restore()
}
let cupArt
function festCup(){
  if(cupArt)return cupArt
  const a=document.createElement('canvas')
  a.width=10;a.height=10
  const c=a.getContext('2d')
  for(let i=0;i<10;i++){
    const edge=i<5?0:1
    c.fillStyle='#6b3825';c.fillRect(edge,i,10-2*edge,1)
    if(i===9)break
    c.fillStyle=i<2?'#ffde87':i===8?'#d39450':'#c33829'
    c.fillRect(edge+1,i,8-2*edge,1)
  }
  c.fillStyle='#fff4c4';c.fillRect(1,0,6,1);c.fillRect(2,2,1,3)
  c.fillStyle='#f57438';c.fillRect(3,3,3,4)
  return cupArt=a
}
// The dialog backdrop receives pointer events outside Mila's card.
// Map the canvas positions to CSS pixels after each camera movement.
let groupTargets=[]
function chooseGuest(e){
  if(e.target!==panel||!box.querySelector('#round'))return
  const distance=a=>Math.hypot(e.clientX-a.x,e.clientY-a.y)
  const p=groupTargets.filter(a=>distance(a)<a.radius).sort((a,b)=>distance(a)-distance(b))[0]
  if(p)box.querySelector('[data-group="'+p.group+'"]')?.click()
}
function gathering(){return !!(s.served||s.tables)}
function pavilionGuests(c,t,layers){
  if(!gathering()){
    if(s.dispenser||placingJug()){
      const draw=()=>{
        for(let i=0;i<3;i++)guest(c,i,[164,225,365][i],824,68,t)
        foreground(furniture)
      }
      if(layers)layers.push([824,draw])
      else draw()
    }else if(s.growth===8){
      if(layers)layers.push([850,()=>picnic(c,t)])
      else picnic(c,t)
    }
    return
  }
  const final=celebrating()
  groupTargets=[]
  const select=panel.open&&!!box.querySelector('#round')
  const transform=c.getTransform(),dpr=canvas.width/width
  function target(x,y,group){
    const pt=transform.transformPoint({x,y})
    groupTargets.push({group,x:pt.x/dpr,y:pt.y/dpr,radius:Math.max(23,transform.a*29/dpr)})
  }
  const queue=[]
  groupsAtTable.forEach(({spots,badge},group)=>{
    const served=s.served||s.tables.includes(group)
    if(select&&!served){
      const [x,y]=badge
      target(x,y,group)
    }
    spots.forEach(([x,y],j)=>{
      if(select&&!served)target(x,y-30,group)
      queue.push({x,y,id:group*4+j,group,served,delay:group===lastTable?j*.15:0})
    })
  })
  // Restore the actual seat backs, vase and tabletop between the two rows.
  const stack=layers||[]
  stack.push([828,()=>foreground(furniture)])
  for(const {x,y,id,group,served,delay} of queue){
    stack.push([y,()=>guest(c,id,x,y,group?62+id%3*3:66,t,served,delay)])
    if(!stillAir.matches&&served&&group===lastTable){
      const p=(t-toastStart-delay)/.45
      if(p>=0&&p<1){
        const end=x+(x>265?-12:12)
        stack.push([930,()=>c.drawImage(festCup(),294+(end-299)*p,786+(y-814)*p-55*Math.sin(Math.PI*p),11,11)])
      }
    }
  }
  if(!layers)stack.sort((a,b)=>a[0]-b[0]).forEach(entry=>entry[1]())
  function decorations(){

    // Flowers frame the celebration even if 1.6 was opened directly.
    for(let i=0;i<18;i++){
      const side=i%2, x=(side?391:132)+Math.sin(i*2)*8,y=705+Math.floor(i/2)*15
      c.drawImage(inventory,314,641,309,284,x-9,y-9,18,17)
    }
    if(!stillAir.matches)for(let i=0;i<28;i++){
      const p=(t*(.13+i%4*.018)+i*.381)%1
      const x=89+i*73%350+Math.sin(i+p*7)*16,y=650+p*266
      c.save();c.translate(x,y);c.rotate(p*7+i)
      c.globalAlpha=Math.min(1,(1-p)*6,p*9)
      c.drawImage(inventory,314,641,309,284,-5,-5,10,10);c.restore()
    }
  }
  if(final){
    if(layers)layers.push([940,decorations])
    else decorations()
  }
}
// Render the three tap targets in front of the leaves and bunting.
function groupBadges(c,t){
  if(!box.querySelector('#round'))return
  groupsAtTable.forEach(({badge},i)=>{
    if(s.tables.includes(i))return
    const [x,y,...src]=badge
    const bob=stillAir.matches?0:Math.sin(t*3)*2
    c.save();c.shadowColor='#502d15';c.shadowBlur=5
    c.drawImage(inventory,...src,x-18,y-18+bob,36,36);c.restore()
  })
}
function pourRound(){
  const given=cupsGiven(),remaining=2000-given*125
  const choices=[]
  groupsAtTable.forEach(({name},i)=>{
    if(s.tables.includes(i))return
    choices.push([name,()=>{
      if(s.tables.includes(i)||s.served)return
      s.tables.push(i);lastTable=i;toastStart=performance.now()/1000
      s.served=s.tables.length===3
      save();caption()
      for(let j=0;j<4;j++)setTimeout(()=>tone(440+65*j),j*150)
      serveGroup()
      if(!stillAir.matches){
        for(const button of box.querySelectorAll('.actions button')){
          button.disabled=true
          setTimeout(()=>button.disabled=false,950)
        }
      }
    }])
  })
  show('Pavillon','Vier Becher pro Gruppe',
    '<p id="round" role="status"><b>'+given+' von 12 versorgt · '+remaining+' ml im Krug</b></p>'+
    '<p>4 × 125 ml = ½ Liter. Tippe auf eine Gruppe.</p>',choices)
  for(const button of box.querySelectorAll('.actions button')){
    button.dataset.group=groupsAtTable.findIndex(g=>g.name===button.textContent)
  }
  panel.onclick=chooseGuest
  focusSite(given===0)
}
function gardenParty(){
  show('Lindenhain · Gartenfest','Auf unseren Naschgarten!',
    portrait()+'<p>„Hör mal, alle stoßen an!'+(s.garland?' Die Wimpel tanzen im Wind.':'')+' Und für die Helfer ist noch ein halber Liter da. Komm, dein Platz ist hier bei uns.“</p>',
    [['Zum Ergebnis',()=>{s.partySeen=true;save();caption();summary()}]])
  focusSite()
  ;[392,494,587,784,659,784].forEach((n,i)=>setTimeout(()=>{if(panel.open&&panel.classList.contains('visit'))tone(n,.14,.58)},180*i))
}
