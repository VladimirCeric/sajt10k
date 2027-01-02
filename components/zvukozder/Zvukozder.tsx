'use client';
import { useCallback, useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { DIRS, H, ORDER, W, canGo, createGame, dirFromKey, pos, setDirection, stepFrom, update, type Dir, type Game } from '@/lib/zvukozder/engine.mjs';
import {podeli} from '@/lib/podela';
import Dialog from './Dialog';
import s from './Zvukozder.module.css';
import {ivica,nota,pojacanje,protivnik,srce,utisaj,vulkan,zidovi,zvukozder} from './crtezi';

export type ZvukozderProps = {
 /** Change only to intentionally isolate stored best score and settings. */
 storagePrefix?: string;
 /** Jezik stranice sajta (npr. "sr-cyrl", "sr-latn", "en"). Kada je zadat, igra prati pismo sajta, skriva svoj izbor Ћир/Lat i ne pamti ga; "sr-cyrl" daje ćirilicu, sve ostalo latinicu. */
 locale?: string;
 /** Radio 10K: kada je false, uputstvo se ne otvara samo pri prvom dolasku (dugme ? ostaje). */
 autoHelp?: boolean;
 /** Fixed canonical URL for sharing, if the game is embedded on several pages. */
 shareUrl?: string;
};
type Script='cyr'|'lat';
type Modal='help'|'over'|null;
type Fx={x:number;y:number;t:number;color:string};
type Natpis={x:number;y:number;t:number;txt:string;color:string};
type Faza='start'|'igra'|'pauza'|'kraj';
/** Visina trake sa rezultatom iznad lavirinta. */
const VRH=44;
const safeRead=(key:string)=>{try{return localStorage.getItem(key)}catch{return null}};
const safeWrite=(key:string,value:string)=>{try{localStorage.setItem(key,value);return true}catch{return false}};
const fmt=(n:number)=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const SWIPE=18;

/** Mali crtež u uputstvu. */
function Znak({crtaj}:{crtaj:(c:CanvasRenderingContext2D)=>void}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{const c=ref.current,x=c?.getContext('2d');if(!x)return;x.setTransform(3,0,0,3,0,0);x.clearRect(0,0,44,44);x.translate(22,22);crtaj(x)},[crtaj]);
 return <canvas ref={ref} className={s.znak} width={132} height={132} aria-hidden="true"/>;
}
const ZN={ja:(c:CanvasRenderingContext2D)=>zvukozder(c,32,'right',.7,0),vatra:(c:CanvasRenderingContext2D)=>{c.translate(-9,0);protivnik(c,false,23,0,'ljut',null);c.translate(20,0);protivnik(c,true,23,0,'ljut',null)},amp:(c:CanvasRenderingContext2D)=>pojacanje(c,36,1),mute:(c:CanvasRenderingContext2D)=>utisaj(c,36),nota:(c:CanvasRenderingContext2D)=>nota(c,34,0),srce:(c:CanvasRenderingContext2D)=>srce(c,34,0)};
/** Na početnom ekranu Zvukožder sam ide ka najbližoj tačkici. */
function sam(g:Game){
 const p=g.player;if(g.status==='playing'&&p.dir&&p.p<.5)return;
 const a=p.dir?stepFrom(p.c,p.r,p.dir):{c:p.c,r:p.r},vidjeno=new Set([a.r*W+a.c]),red:{c:number;r:number;d:Dir}[]=[];
 const opasno=(c:number,r:number)=>g.scared<=0&&g.mute<=0&&g.enemies.some(e=>e.mode==='normal'&&Math.abs(e.c-c)+Math.abs(e.r-r)<3);
 for(const d of ORDER)if(canGo(a.c,a.r,d,false)){const n=stepFrom(a.c,a.r,d);vidjeno.add(n.r*W+n.c);if(!opasno(n.c,n.r))red.push({...n,d})}
 for(let i=0;i<red.length;i++){const q=red[i];if(g.pellets[q.r*W+q.c]){if(q.d!==p.dir||g.status==='ready')setDirection(g,q.d);return}
  for(const d of ORDER)if(canGo(q.c,q.r,d,false)){const n=stepFrom(q.c,q.r,d),b=n.r*W+n.c;if(!vidjeno.has(b)&&!opasno(n.c,n.r)){vidjeno.add(b);red.push({...n,d:q.d})}}}
}

export default function Zvukozder({storagePrefix='zvukozder-v1',shareUrl,locale,autoHelp=true}:ZvukozderProps){
 const forced:Script|null=locale==null?null:/cyr/i.test(locale)?'cyr':'lat';
 const id=useId();const root=useRef<HTMLDivElement>(null);const wrap=useRef<HTMLDivElement>(null);const canvas=useRef<HTMLCanvasElement>(null);const copyRef=useRef<HTMLTextAreaElement>(null);
 const game=useRef<Game|null>(null);const walls=useRef<{c:HTMLCanvasElement;nivo:number}|null>(null);const snimak=useRef<HTMLCanvasElement|null>(null);const krajT=useRef<ReturnType<typeof setTimeout>>(undefined);
 const [script,setScript]=useState<Script>(forced??'cyr');const [mera,setMera]=useState({w:544,k:32});const [modal,setModal]=useState<Modal>(null);const [faza,setFazaS]=useState<Faza>('start');const [rekord,setRekord]=useState(false);
 useEffect(()=>{if(forced)setScript(forced)},[forced]);
 const [hud,setHud]=useState({score:0,lives:3,level:1});const [best,setBest]=useState(0);
 const [notice,setNotice]=useState('');const [copyText,setCopyText]=useState('');const [storageWarning,setStorageWarning]=useState(false);
 const bestRef=useRef(0);const oboren=useRef(false);const fazaRef=useRef<Faza>('start');const modalRef=useRef<Modal>(null);const hudRef=useRef(hud);const meraRef=useRef(mera);const scriptRef=useRef<Script>('cyr');
 const origin=useRef<{x:number;y:number;id:number}|null>(null);const fx=useRef<Fx[]>([]);const natpisi=useRef<Natpis[]>([]);const facing=useRef<Dir>('right');
 const setFaza=useCallback((f:Faza)=>{fazaRef.current=f;setFazaS(f)},[]);
 
 const t=(lat:string,cyr:string)=>script==='lat'?lat:cyr;
 const helpTitle=t('Kako se igra Zvukožder?','Како се игра Звукождер?');
 modalRef.current=modal;meraRef.current=mera;scriptRef.current=script;

 const saveBest=useCallback(()=>{if(bestRef.current>0&&!safeWrite(storagePrefix+'-best',String(bestRef.current)))setStorageWarning(true)},[storagePrefix]);

 // Lavirint je širok koliko i kartica; spoljni zid je presečen na pola da polja budu veća.
 useEffect(()=>{
  const el=wrap.current;if(!el)return;
  const fit=()=>{const w=el.clientWidth||544;setMera({w,k:Math.max(18,Math.min(w/14,33.5,Math.max(w/14*.8,(window.innerHeight-215)/16)))})};
  fit();const ro=new ResizeObserver(fit);ro.observe(el);window.addEventListener('resize',fit);
  return()=>{ro.disconnect();window.removeEventListener('resize',fit)};
 },[]);
 useEffect(()=>{const c=canvas.current;if(!c)return;const dpr=Math.max(2,window.devicePixelRatio||1);c.width=Math.round(mera.w*dpr);c.height=Math.round((VRH+16*mera.k)*dpr);walls.current=null},[mera]);

 const draw=useCallback(()=>{
  const c=canvas.current,g=game.current;if(!c||!g)return;const ctx=c.getContext('2d')!,{w,k}=meraRef.current,S=c.width/w;
  const cx=(x:number)=>w/2+(x-7)*k,cy=(y:number)=>VRH+y*k,mirno=matchMedia('(prefers-reduced-motion:reduce)').matches,t=mirno?0:g.time;
  if(walls.current?.nivo!==g.level){const z=document.createElement('canvas');z.width=c.width;z.height=c.height;const x=z.getContext('2d')!;x.scale(S,S);zidovi(x,k,w,VRH+16*k,cx,cy,ivica(g.level));walls.current={c:z,nivo:g.level}}
  ctx.setTransform(1,0,0,1,0,0);
  // Kad je nivo pređen, lavirint zatreperi.
  ctx.globalAlpha=g.status==='clear'&&!mirno?.65+.35*Math.cos(g.timer*16):1;ctx.drawImage(walls.current.c,0,0);ctx.globalAlpha=1;ctx.setTransform(S,0,0,S,0,0);
  // Kroz tunel se lik vidi na obe strane.
  const na=(x:number,y:number,f:()=>void)=>{for(const dx of (x>W-2?[0,-W]:x<1?[0,W]:[0])){ctx.save();ctx.translate(cx(x+dx),cy(y));f();ctx.restore()}};
  const warn=g.enemies.some(e=>e.warn);vulkan(ctx,cx(7),cy(4)-k*.1,cy(8)-k*.12,k,t,warn?1:0);
  for(let r=0;r<H;r++)for(let col=0;col<W;col++){const v=g.pellets[r*W+col];if(!v)continue;
   if(v===1){ctx.fillStyle='#ffc4ee';ctx.beginPath();ctx.arc(cx(col),cy(r),Math.max(2,k*.095),0,7);ctx.fill()}
   else{const q=k*(1+.08*Math.sin(t*6));na(col,r,()=>v===2?pojacanje(ctx,q,t):utisaj(ctx,q))}}
  if(g.bonus&&(g.bonus.t>3||Math.floor(g.time*6)%2===0))na(g.bonus.c,g.bonus.r,()=>nota(ctx,k*1.05,t));
  if(g.heart&&(g.heart.t>3||Math.floor(g.time*6)%2===0))na(g.heart.c,g.heart.r,()=>srce(ctx,k,t));
  for(const e of g.enemies){if(e.mode==='house')continue;const q=pos(e);
   const st=e.mode==='eaten'?'oci':g.mute>0?'nem':e.mode==='scared'?(g.scared<2&&Math.floor(g.time*6)%2===0?'beli':'plav'):'ljut';
   na(q.x,q.y,()=>protivnik(ctx,e.type==='bolt',k,t+e.idx,st,e.dir))}
  const p=pos(g.player);if(g.player.dir)facing.current=g.player.dir;
  na(p.x,p.y,()=>{
   if(g.status==='dying'){const f=Math.max(0,Math.min(1,(1.4-g.timer)/1.2));ctx.rotate(f*Math.PI*4);ctx.scale(Math.max(.02,1-f),Math.max(.02,1-f))}
   zvukozder(ctx,k*1.12,facing.current,g.player.dir&&g.status==='playing'?.5+.5*Math.sin(g.time*17):.35,t)});
  if(g.status==='ready'&&fazaRef.current==='igra'){const q=.5+.5*Math.sin(performance.now()/210);ctx.fillStyle='#fff';ctx.globalAlpha=.45+.55*q;
   for(const d of ORDER){if(!canGo(g.player.c,g.player.r,d,false))continue;ctx.save();ctx.translate(cx(p.x)+DIRS[d].dx*k*(1+q*.2),cy(p.y)+DIRS[d].dy*k*(1+q*.2));ctx.rotate(Math.atan2(DIRS[d].dy,DIRS[d].dx));ctx.beginPath();ctx.moveTo(k*.2,0);ctx.lineTo(-k*.14,-k*.24);ctx.lineTo(-k*.14,k*.24);ctx.closePath();ctx.fill();ctx.restore()}ctx.globalAlpha=1}
  const now=performance.now();fx.current=fx.current.filter(f=>now-f.t<650);
  for(const f of fx.current){const pr=(now-f.t)/650;for(const d of [0,.22]){const q=Math.max(0,pr-d);if(q<=0)continue;ctx.strokeStyle=f.color;ctx.globalAlpha=(1-q)*.8;ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx(f.x),cy(f.y),(.4+1.5*q)*k,0,7);ctx.stroke()}}
  natpisi.current=natpisi.current.filter(f=>now-f.t<1000);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`600 ${Math.round(k*.52)}px 'Montserrat Alternates',sans-serif`;ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='#0a0d1a';
  for(const f of natpisi.current){const q=(now-f.t)/1000,X=Math.max(k*1.2,Math.min(w-k*1.2,cx(f.x))),Y=cy(f.y)-k*(.7+q*.7);ctx.globalAlpha=Math.min(1,(1-q)*2.5);ctx.strokeText(f.txt,X,Y);ctx.fillStyle=f.color;ctx.fillText(f.txt,X,Y)}
  ctx.globalAlpha=1;
 },[]);
 /** Slika lavirinta za deljenje, bez trake sa rezultatom. */
 const slikaj=useCallback(()=>{natpisi.current=[];fx.current=[];draw();const c=canvas.current;if(!c)return;const {w}=meraRef.current,S=c.width/w,g=VRH*S,k=snimak.current??(snimak.current=document.createElement('canvas'));k.width=c.width;k.height=c.height-g;k.getContext('2d')?.drawImage(c,0,-g)},[draw]);

 useEffect(()=>{
  setScript(forced??(safeRead(storagePrefix+'-script')==='lat'?'lat':'cyr'));
  const b=Number(safeRead(storagePrefix+'-best'));bestRef.current=Number.isInteger(b)&&b>0?b:0;setBest(bestRef.current);
  game.current=createGame();if(autoHelp&&!safeRead(storagePrefix+'-intro'))setModal('help');
  fazaRef.current='start';setFazaS('start');let raf=0,last=performance.now();
  const tt=(lat:string,cyr:string)=>scriptRef.current==='lat'?lat:cyr;
  const frame=(now:number)=>{raf=requestAnimationFrame(frame);const dt=Math.max(0,Math.min((now-last)/1000,0.1));last=now;const g=game.current;if(!g)return;const f=fazaRef.current;
   if(f==='start'){ // pokazna partija iza naslova
    if(!modalRef.current&&!document.hidden&&!matchMedia('(prefers-reduced-motion:reduce)').matches){g.lives=3;if(g.status!=='dying'&&g.status!=='clear')sam(g);update(g,dt)}
    g.events.length=0;draw();return}
   const pre=g.score;if(f!=='pauza'&&!modalRef.current&&!document.hidden)update(g,dt);
   draw();
   if(g.score>bestRef.current){bestRef.current=g.score;setBest(g.score);oboren.current=true}
   const h=hudRef.current;if(h.score!==g.score||h.lives!==g.lives||h.level!==g.level){hudRef.current={score:g.score,lives:g.lives,level:g.level};setHud(hudRef.current)}
   if(g.events.length){const ev=g.events.splice(0),p=pos(g.player);
    for(const name of ev){
     if(name==='amp'){fx.current.push({x:p.x,y:p.y,t:performance.now(),color:'#4f86ff'});setNotice(tt('Pomodrili su. Pojedi ih!','Помодрили су. Поједи их!'))}
     else if(name==='mute'){fx.current.push({x:p.x,y:p.y,t:performance.now(),color:'#9aa1bd'});setNotice(tt('Utišani su i bezopasni na nekoliko sekundi.','Утишани су и безопасни на неколико секунди.'))}
     else if(name==='bonus'||name==='eat'){const color=name==='bonus'?'#22dcb0':'#8fb4ff';fx.current.push({x:p.x,y:p.y,t:performance.now(),color});natpisi.current.push({x:p.x,y:p.y,t:performance.now(),txt:'+'+(g.score-pre>=100?Math.floor((g.score-pre)/100)*100:g.score-pre),color})}
     else if(name==='heart'&&g.heart){fx.current.push({x:g.heart.c,y:g.heart.r,t:performance.now(),color:'#ff55cf'});setNotice(tt('Pojavilo se srce!','Појавило се срце!'))}
     else if(name==='extra'||name==='life'){fx.current.push({x:p.x,y:p.y,t:performance.now(),color:'#ff55cf'});natpisi.current.push({x:p.x,y:p.y-.8,t:performance.now(),txt:tt('+1 život','+1 живот'),color:'#ff55cf'});setNotice(tt('Dobio si još jedan život!','Добио си још један живот!'))}
     else if(name==='die')slikaj()}
    if(ev.some(x=>x==='die'||x==='over'||x==='clear'))saveBest();if(ev.includes('over')){setFaza('kraj');setRekord(oboren.current);krajT.current=setTimeout(()=>setModal('over'),700)}}
  };
  raf=requestAnimationFrame(frame);
  const hide=()=>{if(document.hidden&&fazaRef.current==='igra')setFaza('pauza')};
  document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',saveBest);
  return()=>{cancelAnimationFrame(raf);clearTimeout(krajT.current);document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',saveBest)};
 },[storagePrefix,draw,slikaj,saveBest,setFaza]);
 useEffect(()=>{if(!notice)return;const x=setTimeout(()=>setNotice(''),3500);return()=>clearTimeout(x)},[notice]);
 useEffect(()=>{if(copyText)copyRef.current?.select()},[copyText]);

 function input(dir:Dir){const g=game.current;if(!g||modalRef.current||fazaRef.current!=='igra')return;setDirection(g,dir)}
 function pauziraj(da:boolean){if(fazaRef.current!==(da?'igra':'pauza'))return;setFaza(da?'pauza':'igra');if(!da)root.current?.focus({preventScroll:true})}
 function nova(f:Faza){clearTimeout(krajT.current);const g=createGame();game.current=g;fx.current=[];natpisi.current=[];facing.current='right';oboren.current=false;hudRef.current={score:0,lives:3,level:1};setHud(hudRef.current);setModal(null);setFaza(f);setNotice('');setCopyText('');root.current?.focus({preventScroll:true})}
 const tasteri=useRef<(e:KeyboardEvent)=>void>(()=>{});
 tasteri.current=e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||modalRef.current)return;const target=e.target as HTMLElement|null;
  if(target&&(/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)||target.isContentEditable))return;
  const r=root.current?.getBoundingClientRect();if(!r||r.bottom<0||r.top>window.innerHeight)return;const f=fazaRef.current,razmak=e.code==='Space'&&target?.tagName!=='BUTTON';
  if(f==='start'){if(razmak&&!e.repeat){e.preventDefault();nova('igra')}return}
  const dir=dirFromKey(e.key,e.code);if(dir&&f==='igra'){e.preventDefault();input(dir);return}
  if((e.code==='KeyP'||e.key==='Escape'||razmak)&&(f==='igra'||f==='pauza')&&!e.repeat){e.preventDefault();pauziraj(f==='igra')}
 };
 useEffect(()=>{const f=(e:KeyboardEvent)=>tasteri.current(e);window.addEventListener('keydown',f);return()=>window.removeEventListener('keydown',f)},[]);
 function closeModal(){if(modal==='over'){nova('start');return}if(modal==='help')safeWrite(storagePrefix+'-intro','1');setModal(null);setCopyText('');setNotice('');root.current?.focus({preventScroll:true})}
 async function share(){
  const g=game.current;if(!g)return;const url=shareUrl||location.origin+location.pathname;
  const text='Zvukožder · '+t('rezultat ','резултат ')+fmt(g.score)+' · '+t('nivo ','ниво ')+g.level+'\n\n'+url;
  if(podeli({vrsta:'igra',id:'zvukozder',snimak:snimak.current?.toDataURL('image/png'),naslov:t('Zvuko|žder','Звуко|ждер'),rezultat:fmt(g.score),opis:t('poena','поена')+` · ${t('nivo','ниво')} ${g.level}`,tekst:text.replace('\n\n'+url,''),upit:'igra=zvukozder',sidro:'igre'}))return;
  try{await navigator.clipboard.writeText(text);setNotice(t('Rezultat je kopiran!','Резултат је копиран!'))}catch{setCopyText(text);setNotice(t('Kopiraj označeni rezultat.','Копирај означени резултат.'))}
 }
 function down(e:PointerEvent<HTMLElement>){root.current?.focus({preventScroll:true});origin.current={x:e.clientX,y:e.clientY,id:e.pointerId};try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}}
 function moveP(e:PointerEvent<HTMLElement>){
  const o=origin.current;if(!o||o.id!==e.pointerId)return;const dx=e.clientX-o.x,dy=e.clientY-o.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<SWIPE)return;
  input(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));origin.current={x:e.clientX,y:e.clientY,id:e.pointerId};
 }
  const pad:[Dir,string,string,string][]=[['up','▲',t('Gore','Горе'),s.up],['left','◀︎',t('Levo','Лево'),s.left],['down','▼',t('Dole','Доле'),s.down],['right','▶︎',t('Desno','Десно'),s.right]];
 return <div ref={root} className={s.root} lang={script==='cyr'?'sr-Cyrl':'sr-Latn'} tabIndex={-1}>
 <header className={s.header}><div className={s.title}><span className={s.brand}>{t('Zvuko','Звуко')}<em>{t('žder','ждер')}</em></span></div>
 <div className={s.tools}>{!forced&&<div className={s.language} aria-label={t('Pismo','Писмо')}>{(['cyr','lat'] as Script[]).map(x=><button key={x} aria-pressed={script===x} className={script===x?s.active:''} onClick={()=>{setScript(x);safeWrite(storagePrefix+'-script',x);setNotice('')}}>{x==='cyr'?'Ћир':'Lat'}</button>)}</div>}<button className={s.help} aria-label={helpTitle} onClick={()=>{pauziraj(true);setModal('help')}}>?</button></div></header>
 <section className={s.game} aria-label={t('Igra Zvukožder','Игра Звукождер')}>
 <div ref={wrap} className={s.polje}>
  <canvas ref={canvas} className={s.cv} style={{height:VRH+16*mera.k}} role="img" aria-label={t('Lavirint sa tačkicama. Pomeraj Zvukoždera strelicama ili prevlačenjem.','Лавиринт са тачкицама. Померај Звукождера стрелицама или превлачењем.')} onPointerDown={down} onPointerMove={moveP} onPointerUp={()=>{origin.current=null}} onPointerCancel={()=>{origin.current=null}}/>
  {faza==='igra'||faza==='kraj'?<><div className={s.levo}><button type="button" className={s.pauza} disabled={faza!=='igra'} aria-label={t('Pauza','Пауза')} title={t('Pauza','Пауза')} onClick={()=>pauziraj(true)}><i/><i/></button>
    <span className={s.zivoti} role="img" aria-label={`${t('Životi','Животи')}: ${hud.lives}`}>{Array.from({length:hud.lives>4?1:Math.max(3,hud.lives)},(_,i)=><svg key={i} viewBox="0 0 24 24" className={i<hud.lives?'':s.nema}><path d="M12 21C5 15.5 2 12 2 8a5.3 5.3 0 0 1 10-2.500A5.300 5.300 0 0 1 22 8c0 4-3 7.500-10 13Z"/></svg>)}{hud.lives>4&&<b>×{hud.lives}</b>}</span></div>
   <div className={s.poeni}>{fmt(hud.score)}</div>
   <div className={s.ugao}><span>{t('Nivo','Ниво')} <b>{hud.level}</b></span>{best?<span>{t('rekord','рекорд')} <b>{fmt(best)}</b></span>:null}</div></>:null}
  {faza==='start'&&<div className={`${s.preko} ${s.naslovna}`}>
   <div className={s.naziv} aria-hidden="true">{t('Zvuko','Звуко')}<em>{t('žder','ждер')}</em></div>
   <button type="button" className={s.pocni} onClick={()=>nova('igra')}>{t('Počni','Почни')}</button>
   <small>{best?<>{t('Tvoj rekord','Твој рекорд')} <b>{fmt(best)}</b></>:'\u00a0'}</small></div>}
  {faza==='pauza'&&<div className={`${s.preko} ${s.puno}`}><h3>{t('Pauza','Пауза')}</h3>
   <button type="button" className={s.pocni} onClick={()=>pauziraj(false)}>{t('Nastavi','Настави')}</button><button type="button" className={s.sporedno} onClick={()=>nova('start')}>{t('Nova igra','Нова игра')}</button></div>}
  <div className={s.skriveno} role="status" aria-live="polite">{modal?null:notice}</div>
 </div>
 <div className={s.pad} aria-label={t('Tasteri za pomeranje','Тастери за померање')}>{pad.map(([dir,sym,label,cls])=><button key={dir} className={`${s.padKey} ${cls}`} aria-label={label} onPointerDown={e=>{e.preventDefault();input(dir)}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();input(dir)}}}>{sym}</button>)}</div>
 </section>
 <Dialog open={modal==='help'} titleId={id+'-help'} onClose={closeModal} closeLabel={t('Zatvori','Затвори')}>
 <h2 id={id+'-help'}>{helpTitle}</h2><p>{t('Vodi zvučnik kroz lavirint i pojedi sve tačkice. Pomeraj ga strelicama ili tasterima W A S D, prevlačenjem prsta po tabli ili tasterima ispod table.','Води звучник кроз лавиринт и поједи све тачкице. Померај га стрелицама или тастерима W A S D, превлачењем прста по табли или тастерима испод табле.')}</p>
 <div className={s.examples}>
  <div className={s.example}><Znak crtaj={ZN.ja}/><p><strong>{t('Zvukožder','Звукождер')}</strong>{t('Tvoj lik. Ima tri života; dodatni stiže na 5.000 poena. Tačkica nosi 10 poena.','Твој лик. Има три живота; додатни стиже на 5.000 поена. Тачкица носи 10 поена.')}</p></div>
  <div className={s.example}><Znak crtaj={ZN.vatra}/><p><strong>{t('Toplo je opasno','Топло је опасно')}</strong>{t('Dodir košta život. Vatra juri, munja je brža. Izlaze iz vulkana, koji se pre toga zatrese.','Додир кошта живот. Ватра јури, муња је бржа. Излазе из вулкана, који се пре тога затресе.')}</p></div>
  <div className={s.example}><Znak crtaj={ZN.amp}/><p><strong>{t('Pojačanje: 50 poena','Појачање: 50 поена')}</strong>{t('Zvučni talas pretvara neprijatelje u plave. Plave možeš da pojedeš za 200, 400, 800 i 1600 poena.','Звучни талас претвара непријатеље у плаве. Плаве можеш да поједеш за 200, 400, 800 и 1600 поена.')}</p></div>
  <div className={s.example}><Znak crtaj={ZN.mute}/><p><strong>{t('Utišavanje: 50 poena','Утишавање: 50 поена')}</strong>{t('Neprijatelji se utišaju i nekoliko sekundi stoje, bezopasni.','Непријатељи се утишају и неколико секунди стоје, безопасни.')}</p></div>
  <div className={s.example}><Znak crtaj={ZN.nota}/><p><strong>{t('Bonus nota','Бонус нота')}</strong>{t('Povremeno se pojavi na sredini lavirinta i brzo nestane. Nosi 200 poena ili više.','Повремено се појави на средини лавиринта и брзо нестане. Носи 200 поена или више.')}</p></div>
  <div className={s.example}><Znak crtaj={ZN.srce}/><p><strong>{t('Srce: još jedan život','Срце: још један живот')}</strong>{t('Pojavi se kad jednim pojačanjem pojedeš dva plava, a ponekad i kad ti ostane poslednji život. Požuri, brzo nestaje!','Појави се кад једним појачањем поједеш два плава, а понекад и кад ти остане последњи живот. Пожури, брзо нестаје!')}</p></div>
 </div>
 <div className={s.callout}><strong>{t('Tunel i pauza','Тунел и пауза')}</strong><p>{t('Izlaz sa leve ivice vodi na desnu, i obrnuto. Pauza: taster P ili razmak.','Излаз са леве ивице води на десну, и обрнуто. Пауза: тастер P или размак.')}</p></div>
 {storageWarning&&<p role="status">{t('Pregledač ne dozvoljava čuvanje najboljeg rezultata.','Прегледач не дозвољава чување најбољег резултата.')}</p>}
 <button className={s.primary} onClick={closeModal}>{t('Igraj!','Играј!')}</button>
 </Dialog>
 <Dialog open={modal==='over'} titleId={id+'-over'} onClose={closeModal} closeLabel={t('Zatvori','Затвори')}><div className={s.result}><span className={s.spark} aria-hidden="true">✦&#xFE0E;</span><h2 id={id+'-over'}>{t('Kraj igre','Крај игре')}</h2><p>{fmt(hud.score)} {t('poena','поена')} · {t('nivo','ниво')} {hud.level}{rekord?t(' · novi rekord!',' · нови рекорд!'):best?` · ${t('rekord','рекорд')} ${fmt(best)}`:''}</p>
 <button className={s.primary} onClick={()=>nova('igra')}>{t('Nova igra','Нова игра')}</button><button className={s.secondary} onClick={()=>void share()}>{t('Podeli rezultat ↗︎','Подели резултат ↗︎')}</button><p role="status" aria-live="polite">{notice}</p>{copyText&&<textarea ref={copyRef} className={s.copy} readOnly value={copyText} aria-label={t('Rezultat za kopiranje','Резултат за копирање')}/>}</div></Dialog>
 </div>;
}
