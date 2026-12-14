// The same guests stay at the pavilion. Only the place settings change.
const groupsAtTable=[
  {name:'Sterne',badge:[263,731,944,943,300,301],spots:[[188,808],[240,790],[286,790],[342,808]]},
  {name:'Beeren',badge:[148,789,32,14,270,296],spots:[[124,861],[174,871],[210,915],[260,923]]},
  {name:'Blüten',badge:[384,789,314,641,309,284],spots:[[414,855],[360,870],[324,913],[282,870]]}
]
const guests=new Map()
function guestArt(id,cheer){
  const key=id*2+Number(cheer)
  if(guests.has(key))return guests.get(key)
  const art=document.createElement('canvas')
  art.width=art.height=156
  const c=art.getContext('2d')
  const src=sprites[cheer?13:12]
  c.drawImage(src,0,0)
  // Vary the clothing and hair while retaining the original outlines and skin.
  const data=c.getImageData(0,0,156,156), p=data.data
  const colors=['#c8333b','#ca8b19','#188d83','#755191','#428352','#af4166','#49729a','#b6512e']
  const rgb=colors[id%colors.length].match(/../g).map(x=>parseInt(x,16))
  for(let i=0;i<p.length;i+=4){
    if(!p[i+3])continue
    const r=p[i],g=p[i+1],b=p[i+2]
    if(r>g*1.6 && b>g*.82 && r>55 && g<105){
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
function guest(c,id,x,y,size,t,served=false,delay=0){
  const move=!stillAir.matches, elapsed=t-toastStart-delay-.45
  const cheers=served && (!move||elapsed>=0)
  const jump=move&&cheers?Math.max(0,Math.sin(t*3.6+id*.69))**4*5:0
  c.save();c.translate(x,y)
  c.fillStyle='#4225085c';c.beginPath();c.ellipse(0,0,size*.28,size*.068,0,0,7);c.fill()
  c.translate(0,-jump+(move?Math.sin(t*2.7+id)*1.3:0))
  if(x>265)c.scale(-1,1)
  c.drawImage(guestArt(id,cheers||(!served&&id===0)),-size/2,-size,size,size)
  if(cheers){
    const lift=move?Math.sin(t*3+id)*2:0
    c.drawImage(inventory,13,952,300,292,2,-size*.44+lift,19,19)
  }
  c.restore()
}
// The dialog backdrop receives pointer events outside Mila's card.
// Map the canvas positions to CSS pixels after each camera movement.
let groupTargets=[]
function chooseGuest(e){
  if(e.target!==panel||!box.querySelector('#round'))return
  const p=groupTargets.find(a=>Math.hypot(e.clientX-a.x,e.clientY-a.y)<a.radius)
  if(p)box.querySelector('[data-group="'+p.group+'"]')?.click()
}
function gathering(){return !!(s.served||s.tables)}
function pavilionGuests(c,t){
  if(!gathering()){
    if(s.dispenser){
      for(let i=0;i<3;i++)guest(c,i,[187,230,342][i],[816,793,816][i],68,t)
    }else if(s.growth===8)picnic(c,t)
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
  groupsAtTable.forEach(({spots,badge},group)=>{
    const served=s.served||s.tables.includes(group)
    if(select&&!served){
      const [x,y]=badge
      target(x,y,group)
    }
    spots.forEach(([x,y],j)=>{
      if(select&&!served)target(x,y-30,group)
      const id=group*4+j,delay=lastTable===group?j*.15:0
      guest(c,id,x,y,group?60+id%3*3:64,t,served,delay)
      if(!stillAir.matches&&served&&group===lastTable){
        const p=(t-toastStart-delay)/.45
        if(p>=0&&p<1)c.drawImage(inventory,13,952,300,292,295+(x-295)*p,770+(y-800)*p-55*Math.sin(Math.PI*p),20,20)
      }
    })
  })
  if(final){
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
