import {chapters,type Summer} from '../core/summer'
import {treehouse} from '../garden/Treehouse'
import type {SaveState} from '../types'

// Render one A4 master for the preview, system print and offline PDF.
function sheet(st:SaveState,s:Summer){
  const page=document.createElement('canvas')
  page.width=1680; page.height=2376
  const c=page.getContext('2d')!
  c.scale(2,2)
  const green='#185940', ink='#392d24'
  function label(text:string,x:number,y:number,size=20,color=ink,bold=false){
    c.fillStyle=color
    c.font=(bold?'bold ':'')+size+'px system-ui, sans-serif'
    c.fillText(text,x,y)
  }
  function line(x:number,y:number,to=774){
    c.fillStyle='#98afa5';c.fillRect(x,y,to-x,1.3)
  }
  c.fillStyle='white';c.fillRect(0,0,840,1188)
  label('KITA SONNENWINKEL    /    SOMMERFEST',66,89,17,green,true)
  label('Mein Projektheft',64,152,46,ink,true)
  label('Baumhaus „'+s.house+'“',66,195,26,green,true)
  c.drawImage(treehouse(st),588,40,186,186)
  label('Name',66,271);line(132,274,467);label('Datum',502,271);line(578,274)
  c.fillStyle='#e6f3eb';c.fillRect(64,321,712,54)
  label('Projekt',78,355,19,green,true);label('Das habe ich geübt',325,355,19,green,true)
  label('Sterne',679,355,19,green,true)
  chapters.forEach(([name,,topic],i)=>{
    const y=417+i*61
    label(name,78,y,20,ink,true);label(topic,325,y)
    label(s.scores.slice(i*3,i*3+3).reduce((a,b)=>a+b,0)+' / 9',681,y,20,green,true)
    line(66,y+18)
  })
  label('12 Aufgaben geschafft',78,664,21,green,true)
  label(s.scores.reduce((a,b)=>a+b,0)+' / 36',664,664,21,green,true)
  label('Wie erklärst du einem Kind, warum es in einer Reihe',66,753,21,ink,true)
  label('mehr Pflanzen als Abstände gibt?',66,783,21,ink,true)
  label('Welchen Rechenweg würdest du beim nächsten Fest',66,947,21,ink,true)
  label('wieder verwenden?',66,977,21,ink,true)
  for(const y of [833,877,1027,1071])line(66,y)
  page.setAttribute('role','img')
  page.setAttribute('aria-label','Erinnerungsblatt für '+s.house+' mit den Sternen aus deinem Projektheft und zwei Reflexionsfragen')
  return page
}

// A single embedded JPEG keeps this usable without a server or a PDF dependency.
function pdf(page:HTMLCanvasElement){
  const jpeg=Uint8Array.from(atob(page.toDataURL('image/jpeg',.95).split(',')[1]),ch=>ch.charCodeAt(0))
  const parts:BlobPart[]=[], offsets:number[]=[]
  let size=0
  function add(text:string){parts.push(text);size+=text.length} // ASCII only
  function object(data:string){
    offsets.push(size)
    add(offsets.length+' 0 obj\n'+data+'\nendobj\n')
  }
  add('%PDF-1.4\n')
  object('<< /Type /Catalog /Pages 2 0 R >>')
  object('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
  object('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Sheet 5 0 R >> >> /Contents 4 0 R >>')
  const paint='q 595 0 0 842 0 0 cm /Sheet Do Q'
  object('<< /Length '+paint.length+' >>\nstream\n'+paint+'\nendstream')
  offsets.push(size)
  add('5 0 obj\n<< /Type /XObject /Subtype /Image /Width '+page.width+' /Height '+page.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n')
  parts.push(jpeg);size+=jpeg.length
  add('\nendstream\nendobj\n')
  const xref=size
  add('xref\n0 6\n0000000000 65535 f \n')
  for(const start of offsets)add(String(start).padStart(10,'0')+' 00000 n \n')
  add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n')
  return new Blob(parts,{type:'application/pdf'})
}

export function previewSheet(st:SaveState,s:Summer){
  const preview=document.createElement('dialog')
  preview.className='summerSheet'
  preview.setAttribute('aria-label','Erinnerungsblatt · Druckvorschau')
  preview.innerHTML='<header><button type="button">Drucken</button><a target="_blank" rel="noopener">PDF speichern</a><button type="button" aria-label="Schließen">×</button></header><p role="status" hidden>Kein Druckdialog? Öffne die PDF und drucke sie von dort.</p>'
  const page=sheet(st,s)
  preview.append(page)
  const link=preview.querySelector('a')!
  link.download='Erinnerungsblatt-'+s.house+'.pdf'
  link.href=URL.createObjectURL(pdf(page))
  const [print,close]=preview.querySelectorAll('button')
  print.onclick=()=>{
    preview.querySelector('p')!.hidden=false
    try{window.print()}catch{link.focus()}
  }
  close.onclick=()=>preview.close()
  preview.onclick=e=>{if(e.target===preview)preview.close()}
  preview.onclose=()=>{URL.revokeObjectURL(link.href);preview.remove()}
  document.body.append(preview)
  preview.showModal()
}
