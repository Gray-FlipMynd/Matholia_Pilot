// The model and text entry share one answer. A slider's initial position is never submitted.
type Model={min:number,max:number,by:number,unit:string,label:string,paint:(n:number)=>string};
const seq=(n:number,draw:(i:number)=>string)=>Array.from({length:n},(_,i)=>draw(i)).join('');
function row(n:number,size:number,kind=''){
  return '<div class="yb-row '+kind+'">'+seq(size,i=>'<i class="'+(i<n?'yb-on':'')+'"></i>')+'</div>';
}
const fmt=(n:number)=>n.toLocaleString('de-DE',{maximumFractionDigits:3});
const models:Record<string,Model>={
 '0.0':{min:-8,max:12,by:1,unit:'°C',label:'Stell das Thermometer ein',paint:n=>row(n+8,20,'yb-temp')},
 '0.1':{min:0,max:2,by:.25,unit:'l',label:'Fülle den Rest in Viertellitern ab',paint:n=>row(n*4,8,'yb-cups')},
 '0.2':{min:0,max:8,by:1,unit:'Becher',label:'Wie viele Becher stellst du bereit?',paint:n=>row(n,8,'yb-cups')},
 '2.2':{min:1,max:16,by:1,unit:'Kerne',label:'Lege ein Quadrat',paint:n=>'<div class="yb-square" style="--count:'+n+'">'+seq(n*n,()=>'<i></i>')+'</div>'},
 '4.1':{min:1,max:8,by:1,unit:'Tische',label:'Stell die Tische auf',paint:n=>row(n,8,'yb-tables')+'Platz für '+n*6+' Gäste'},
 '5.1':{min:0,max:16,by:1,unit:'Karten',label:'Rekonstruiere den Kassenbon',paint:n=>row(n,16,'yb-till')+n+' Karten · '+(16-n)+' Sterne · '+(n*3+(16-n)*2)+' €'},
 '6.1':{min:0,max:6,by:1,unit:'l Saft',label:'Mische Saft und Tee',paint:n=>row(n,6,'yb-tea')+n+' l Saft und '+(6-n)+' l Tee'},
 '7.1':{min:0,max:16,by:1,unit:'Kerzen',label:'Verkaufe Kerzen',paint:n=>row(n,16,'yb-candles')+'Ergebnis nach Standmiete · '+(3*n-18)+' €'},
 '7.2':{min:0,max:20,by:1,unit:'Kerzen',label:'Plane den Bücherkauf',paint:n=>row(n,20,'yb-candles')+'Nach Miete und Buch · '+(3*n-42)+' €'},
 '8.1':{min:0,max:3,by:.25,unit:'m',label:'Hänge den Stern bei x = 1 auf',paint:n=>'<svg width="200" height="106" viewBox="0 0 200 106" aria-hidden="true"><path d="M25 92Q85 -28 145 92M15 92H160" fill="none" stroke="#226b58" stroke-width="3"/><path d="M55 92V2" stroke="#99643b" stroke-dasharray="3 3"/><text x="55" y="'+(98-30*n)+'" fill="#c57819" font-size="21" text-anchor="middle">★</text></svg>'},
 '9.1':{min:0,max:60,by:3,unit:'Karten',label:'Jeder Balken steht für drei Karten',paint:n=>row(n/3,20)},
 '11.0':{min:0,max:10,by:1,unit:'',label:'Setze den Spiegelpunkt auf die Achse',paint:n=>'<div class="yb-axis">'+seq(11,i=>'<span style="color:'+(i===5?'#933b2f':'inherit')+'">'+(i===n?'●':i===2?'○':i===5?'│':'·')+'<br>'+i+'</span>')+'</div>'},
 '15.2':{min:0,max:30,by:1,unit:'Würfel',label:'Packe die Kiste Schicht für Schicht',paint:n=>'<div class="yb-box">'+seq(2,k=>'<div>'+seq(3,j=>row(n-12*k-4*j,4))+'</div>')+'</div>'+(n>24?(n-24)+' bleiben draußen':'')},
 '16.0':{min:0,max:8,by:1,unit:'Vögel',label:'Markiere die Höhe des Medians',paint:n=>'<div class="yb-stats">'+[2,8,3,5,2].map(v=>'<i style="height:'+v*12.5+'%">'+v+'</i>').join('')+'<b style="bottom:'+n*12.5+'%"></b></div>'},
 '18.1':{min:0,max:8,by:1,unit:'Verdopplungen',label:'Beobachte das Wachstum',paint:n=>row(n,8)+5*Math.pow(2,n)+' Blätter'},
 '20.0':{min:0,max:100,by:12.5,unit:'%',label:'Markiere die Gewinnfelder',paint:n=>'<div class="yb-wheel" style="--share:'+n+'%"></div>'}
};
export function workbench(li:number,step:number){
 const m=models[li+'.'+step];
 if(!m)return '';
 return `<div class="yb"><label for="yr-range">${m.label}</label><div class="yb-picture">${m.paint(m.min)}</div><input id="yr-range" type="range" min="${m.min}" max="${m.max}" step="${m.by}" value="${m.min}"><div><span>${m.min}</span><output>Regler bewegen</output><span>${m.max}</span></div></div>`;
}
export function attachBench(form:HTMLFormElement,li:number,step:number){
 const m=models[li+'.'+step];
 if(!m)return;
 const range=form.querySelector<HTMLInputElement>('#yr-range')!,field=form.querySelector<HTMLInputElement>('input[name=answer]')!;
 const paint=(n:number)=>{
   const valid=Number.isFinite(n)&&n>=m.min&&n<=m.max&&Number.isInteger((n-m.min)/m.by);
   form.querySelector('output')!.textContent=valid?fmt(n)+' '+m.unit:'Freie Eingabe';
   form.querySelector<HTMLElement>('.yb-picture')!.innerHTML=valid?m.paint(n):'';
   if(valid)range.value=String(n);
 };
 range.oninput=()=>{field.value=range.value.replace('.',',');paint(+range.value)};
 field.oninput=()=>paint(field.value.trim()?Number(field.value.replace(',','.')):NaN);
}
