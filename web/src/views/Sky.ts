import {sprite} from './Summer'
import {puzzle, evaluate, guide, type Op} from '../core/sky';
import {island,spirit,sparks,worlds} from '../garden/SkyArt';
import {saveState} from '../core/state';
import {playSfx} from '../core/audio';
import type {SaveState} from '../types';
import './sky.css';

const label=([sign,n]:Op)=>sign==='%'?n+' %':sign+n;
const pos=(n:number,col:number)=>n?[36+60*col,212-52*n]:[96,209];
const forms=['Funke','Blattfuchs','Sonnenfuchs','Mondwächter','Sternenfuchs'];
export function mountSky(root:HTMLElement,st:SaveState,exit:()=>void,refresh:()=>void,back:string){
  const assistance=st.skyHelp??=Array(16).fill(false);
  const best=st.skyStars??=Array(16).fill(0);
  let level=best.indexOf(0);
  if(level<0)level=15;
  let frame=0, cleanup=()=>{};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const total=()=>best.reduce((a,b)=>a+b,0);
  const form=()=>Math.floor(best.filter(Boolean).length/4);
  function open(){
    cleanup();
    const zone=Math.floor(level/4), p=puzzle(level);
    let path:number[]=[],help=assistance[level],retries=0,tip='',marked=-1;
    root.innerHTML=`<section class="sky sw-storybook">
      <div class="sky-head">${sprite('lumi',form())}<div><small>LUMIS BILDERBUCH　${level+1} / 16</small><h1>${worlds[zone]}</h1></div>
      <button id="atlas" aria-expanded="false">★ ${total()}/48　☷</button></div>
      <div id="atlasbody" hidden></div>
      <div class="sky-stage scene-${zone}">
       <canvas width="768" height="872" aria-hidden="true"></canvas>
       <div class="sky-meter"><span id="now"></span><span>Ziel　<b>${p.target}</b></span></div>
       ${p.rows.map((row,j)=>row.map((op,i)=>`<button class="stone" data-row="${j}" data-col="${i}" style="top:${(pos(j+1,i)[1]-15)/2.18}%;left:${(36+60*i)/1.92}%">${label(op)}</button>`).join('')).join('')}
       <span class="sky-start">Start ${p.start}</span>
      </div>
      <div class="sky-info"><div id="log" aria-live="polite"></div><div class="sky-actions"></div>
      <button id="return">${back}</button></div></section>`;
    const el=(id:string)=>root.querySelector<HTMLElement>('#'+id)!;
    const c=root.querySelector('canvas')!.getContext('2d')!;
    const atlas=el('atlasbody');
    el('return').onclick=exit;
    el('atlas').onclick=()=>{
      atlas.hidden=!atlas.hidden;
      el('atlas').setAttribute('aria-expanded',String(!atlas.hidden));
      atlas.innerHTML=`<b>Fuchsform · ${forms[form()]}</b><p>Vier gelöste Inseln verwandeln Lumi. Drei Sterne beim ersten Versuch, zwei nach einem Umweg, einer mit Tipp.</p>`+
      worlds.map((world,w)=>`<div>${world}</div>`+best.slice(w*4,w*4+4).map((score,i)=>{
        const id=w*4+i;
        return `<button data-id="${id}" ${id&&!best[id-1]?'disabled':''}>${id+1} ${'★'.repeat(score)}</button>`;
      }).join('')).join('');
      atlas.querySelectorAll('button').forEach(b=>b.onclick=()=>{level=Number(b.dataset.id);open()});
    };
    let reward=0;
    let from=pos(0,0),to=from,started=-1000,won=false;
    const stones=root.querySelectorAll<HTMLButtonElement>('.stone');
    function update(){
      const result=evaluate(p,path,help,retries);
      const values=result.values, value=values.at(-1)!;
      won=result.won;
      from=to;to=pos(path.length,path.at(-1)??0);started=performance.now();
      if(won){
        const improved=Math.max(0,result.stars-best[level]);
        best[level]+=improved;reward=improved;
        if(improved||help){
          assistance[level]=false
          st.sun+=improved;saveState(st);refresh()
        }
        el('atlas').textContent='★ '+total()+'/48　☷';
        playSfx('win');
      }
      el('now').innerHTML='Lumi　<b>'+value+'</b>';
      stones.forEach(b=>{
        const row=Number(b.dataset.row),col=Number(b.dataset.col);
        b.disabled=row!==path.length;
        b.classList.toggle('taken',path[row]===col);
        b.classList.toggle('marked',!b.disabled&&col===marked);
        b.setAttribute('aria-label','Reihe '+(row+1)+', '+b.textContent);
      });
      const done=path.length===3;
      const explanation=path.map((v,i)=>label(p.rows[i][v])+' → '+values[i+1]).join('　');
      let msg=path.length===0?'Springe von unten nach oben. Wähle pro Reihe eine Insel.': 'Wähle die nächste leuchtende Insel.';
      if(!path.length&&zone===3)msg='Die erste Insel nimmt den angegebenen Prozentanteil deiner Startzahl.';
      if(help&&!done)msg+=' · Mit Tipp'
      if(done)msg=won?'★'.repeat(result.stars)+(reward?"　+"+reward+" ☀":"")+'　'+(level===15?'Alle vier Gärten blühen!':level%4===3?'Neue Form · '+forms[form()]:'Ziel erreicht!'):
        'Du bist '+Math.abs(result.delta)+(result.delta>0?' unter':' über')+' dem Ziel. Ändere deinen Weg.';
      el('log').innerHTML=`<strong>${tip||msg}</strong><div>${explanation?p.start+'　'+explanation:'Erreiche mit drei Sprüngen genau '+p.target+'.'}</div>`;
      const actions=root.querySelector<HTMLElement>('.sky-actions')!;
      actions.innerHTML=won?`<button id="again">Noch mal</button><button id="next">${level===15?'Sterne sammeln':'Weiter →'}</button>`:
        `<button id="back" ${path.length?'':'disabled'}>↶ Zurück</button><button id="reset">Pfad leeren</button><button id="hint">Tipp ✧</button>`;
      if(won){
        el('next').onclick=()=>{if(level===15){el('atlas').click();return}level++;open()};
        el('again').onclick=open;
      }else{
        el('back').onclick=()=>{path.pop();retries++;marked=-1;tip='';update()};
        el('reset').onclick=()=>{if(path.length)retries++;path=[];tip='';marked=-1;update()};
        el('hint').onclick=()=>{
          help=assistance[level]=true;saveState(st);
          const hint=guide(p,path);
          marked=hint.back?-1:hint.next;
          tip=hint.back?'Gehe '+hint.back+' '+(hint.back===1?'Sprung':'Sprünge')+' zurück. Von hier ist das Ziel unerreichbar.':
            'Versuche '+label(p.rows[path.length][marked])+'. Plane von dort bis zur '+p.target+'.';
          update();
        };
      }
    }
    stones.forEach(b=>b.onclick=()=>{
      if(b.disabled)return;
      path.push(Number(b.dataset.col));marked=-1;tip='';playSfx('point');update();
    });
    let last=-100;
    function draw(ms:number){
      frame=requestAnimationFrame(draw);
      if(ms-last<32)return;
      last=ms;
      const t=reduced?0:ms/1000;
      c.setTransform(4,0,0,4,0,0);c.clearRect(0,0,192,218);
      sparks(c,t,won);
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        const [x,y]=pos(j+1,i);
        island(c,x,y,zone,path.length===j,path[j]===i||won);
      }
      island(c,96,209,zone,false,true);
      c.strokeStyle='#fff4a8';c.setLineDash([2,3]);c.lineWidth=1.5;
      c.beginPath();c.moveTo(96,203);
      path.forEach((v,i)=>{const [x,y]=pos(i+1,v);c.lineTo(x,y-5)});c.stroke();
      const f=reduced?1:Math.max(0,Math.min(1,(ms-started)/340));
      const x=from[0]+(to[0]-from[0])*f,y=from[1]+(to[1]-from[1])*f;
      spirit(c,x,y-4-Math.sin(f*Math.PI)*20+Math.sin(4*t),t,form(),to[0]<from[0],f<1);
    }
    cleanup=()=>cancelAnimationFrame(frame);
    update();frame=requestAnimationFrame(draw);
  }
  open();
  return ()=>{cleanup();root.innerHTML=''};
}
