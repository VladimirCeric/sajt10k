'use client';
import {useCallback,useEffect,useId,useRef,useState} from 'react';
import {podeli} from '@/lib/podela';
import Dialog from './Dialog';
import s from './SuperPrase.module.css';
import {BOJE_HRANE,HRANE,bodlje,cigle,daska,hrana,instrument,oblak,odskocna,pocetak,pozadina,predeo,srce,vuk} from './crtezi';
import {GY,H,JUMP,LIVES,MAXL,PX,W,brzina,dodir,kreni,mk,oslonac,postavi,pusti,skoci,terr,type Stanje} from './logika';

export type SuperPraseProps={storagePrefix?:string;locale?:string;autoHelp?:boolean;shareUrl?:string};
const safeRead=(k:string)=>{try{return localStorage.getItem(k)}catch{return null}};
const safeWrite=(k:string,v:string)=>{try{localStorage.setItem(k,v);return true}catch{return false}};

export default function SuperPrase({storagePrefix='super-prase-v1',locale,autoHelp=true,shareUrl}:SuperPraseProps){
 const cyr=!locale||/cyr/i.test(locale);const t=(lat:string,c:string)=>cyr?c:lat;
 const id=useId();const root=useRef<HTMLDivElement>(null);const cv=useRef<HTMLCanvasElement>(null);const copyRef=useRef<HTMLTextAreaElement>(null);
 const [best,setBest]=useState<number|null>(null);
 const [modal,setModal]=useState<'help'|'over'|null>(null);const [notice,setNotice]=useState('');const [copyText,setCopyText]=useState('');const [res,setRes]=useState({score:0,level:1,nb:false});
 const bestRef=useRef<number|null>(null);const modalRef=useRef<typeof modal>(null);const phase=useRef<'ready'|'play'|'over'>('ready');const cyrRef=useRef(cyr);
 const g=useRef(mk());const pausedRef=useRef(false);
 const [faza,setFaza]=useState<'start'|'igra'|'pauza'|'kraj'>('start');const [zivoti,setZivoti]=useState(LIVES);const [nivo,setNivo]=useState(1);
 const snimak=useRef<HTMLCanvasElement|null>(null);const slikaj=useRef(0);const kraj=useRef<ReturnType<typeof setTimeout>>(undefined);const vid=useRef(W);
 cyrRef.current=cyr;

 const readBest=useCallback(()=>{const x=Number(safeRead(`${storagePrefix}-best`));return Number.isInteger(x)&&x>0?x:null},[storagePrefix]);
 const startNew=useCallback(()=>{g.current=mk();phase.current='ready';pausedRef.current=false;snimak.current=null;slikaj.current=0;clearTimeout(kraj.current);setFaza('start');setZivoti(LIVES);setNivo(1);setBest(readBest());setModal(null);setNotice('');setCopyText('')},[readBest]);
 useEffect(()=>{startNew();if(autoHelp&&!safeRead(storagePrefix+'-intro'))setModal('help')},[storagePrefix,startNew,autoHelp]);
 useEffect(()=>{modalRef.current=modal},[modal]);
 useEffect(()=>()=>clearTimeout(kraj.current),[]);
 useEffect(()=>{bestRef.current=best},[best]);
 useEffect(()=>{if(copyText)copyRef.current?.select()},[copyText]);


 useEffect(()=>{
  const c=cv.current;if(!c)return;const ctx=c.getContext('2d');if(!ctx)return;
  const mirno=matchMedia('(prefers-reduced-motion:reduce)').matches,S=2.5;
  // Visina je uvek 500, a na širokoj kartici se vidi više staze ispred praseta.
  const mera=()=>{vid.current=c.clientHeight?Math.max(W,Math.round(H*c.clientWidth/c.clientHeight)):W;c.width=vid.current*S;c.height=H*S};
  mera();const ro=new ResizeObserver(mera);ro.observe(c);
  const prsni=(x:number,y:number,b:string,n=9)=>{if(!mirno)for(let i=0;i<n;i++){const a=Math.random()*6.283,v=40+Math.random()*100;g.current.iskre.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,z:.3+Math.random()*.25,b:i%3?b:'#ffffff'})}};
  let raf=0,last=performance.now();
  const end=()=>{
   const o=g.current;phase.current='over';let nb=false;const old=Number(safeRead(`${storagePrefix}-best`));
   if(o.score>0&&(!(old>0)||o.score>old)){safeWrite(`${storagePrefix}-best`,String(o.score));setBest(o.score);nb=true}
   setRes({score:o.score,level:o.lvl,nb});setFaza('kraj');kraj.current=setTimeout(()=>setModal('over'),1500);
  };
  const step=(dt:number)=>{
   const o=g.current;if(pausedRef.current)return;
   for(const i of o.iskre){i.x+=i.vx*dt;i.y+=i.vy*dt;i.vy+=260*dt;i.z-=dt}o.iskre=o.iskre.filter(i=>i.z>0);o.trese=Math.max(0,o.trese-dt);
   if(slikaj.current>0){slikaj.current-=dt;if(slikaj.current<=0)slika()}
   if(phase.current==='ready'){ // početni ekran: prase trči i jede
    if(mirno){o.h=terr(o,o.dist+PX);if(!o.ents.length)for(let i=0;i<4;i++){const x=200+i*58;o.ents.push({kind:'food',wx:x,ay:terr(o,x)+18,e:i})}return}
    o.t+=dt;o.dist+=150*dt;o.h=terr(o,o.dist+PX);for(const k of o.clouds){k.x-=150*k.z*.25*dt;if(k.x<-60)k.x=vid.current+60}
    o.spawn-=150*dt;if(o.spawn<=0){const x=o.dist+vid.current+40;o.ents.push({kind:'food',wx:x,ay:terr(o,x)+18,e:Math.floor(Math.random()*HRANE)});o.spawn=62+Math.random()*50}
    o.ents=o.ents.filter(e=>{if(e.wx-o.dist-PX<20){prsni(PX+20,GY-e.ay,BOJE_HRANE[e.e]);return false}return true});return}
   if(phase.current!=='play'||modalRef.current){for(const f of o.floats){f.t-=dt;f.y-=30*dt}o.floats=o.floats.filter(f=>f.t>0);return}
   const speed=brzina(o.lvl),sta=kreni(o,dt,speed);
   if(sta==='glava')o.floats.push({x:PX,y:GY-o.h-48,t:0.7,txt:cyrRef.current?'Ау!':'Au!',c:'#ffd1e8'});
   if(sta==='odskok')prsni(PX,GY-o.h-8,'#ff55cf',10);
   o.kam+=(Math.max(0,o.h-215)-o.kam)*Math.min(1,dt*6);
   if(o.inv>0)o.inv-=dt;if(o.banner>0)o.banner-=dt;
   for(const k of o.clouds){k.x-=speed*k.z*0.25*dt;if(k.x<-60){k.x=vid.current+60;k.y=80+Math.random()*220}}
   while(o.dalje<o.dist+vid.current+260)postavi(o,vid.current);
   o.ents=o.ents.filter(e=>{
    const sx=e.wx-o.dist;if(sx+(e.w??0)/2<-80)return false;
    if(e.kind==='ledge'||e.kind==='pad')return true;const pipa=dodir(o,e);
    if(e.kind==='life'){if(pipa){if(o.lives<MAXL){o.lives++;setZivoti(o.lives)}else o.score+=50;prsni(PX,GY-o.h-20,'#ff55cf',16);o.floats.push({x:PX,y:GY-o.h-50,t:0.9,txt:cyrRef.current?'Њам!!!':'Njam!!!',c:'#ff55cf'});return false}return true}
    if(e.kind==='food'){if(pipa){o.score+=10;o.eaten++;prsni(sx,GY-e.ay,BOJE_HRANE[e.e]);slikaj.current=.05;o.floats.push({x:sx,y:GY-e.ay-30,t:0.6,txt:'+10',c:'#ffc62e'});const nl=1+Math.floor(o.eaten/10);if(nl>o.lvl){o.lvl=nl;setNivo(nl);o.banner=1.3}return false}return true}
    if(pipa){const naBodlje=e.kind==='spike',naVuka=e.kind==='vuk';if(o.inv<=0){o.lives--;setZivoti(o.lives);
     // Jedan niz bodlji odnosi najviše jedan život.
     o.inv=naBodlje?Math.max(1.6,(sx+(e.w??0)/2-PX)/speed+0.5):1.6;if(!mirno)o.trese=.3;prsni(naBodlje?PX:sx,naBodlje?GY-o.h-6:naVuka?GY-o.h-20:GY-e.ay,'#8fb4ff',14);o.floats.push({x:PX,y:GY-o.h-50,t:0.9,txt:naVuka?(cyrRef.current?'Њам, каже вук!':'Njam, kaže vuk!'):naBodlje?(cyrRef.current?'Јао!':'Jao!'):cyrRef.current?'Фуј!':'Fuj!',c:'#ff7440'});if(o.lives<=0)end()}return naBodlje||naVuka}
    return true;
   });
   for(const f of o.floats){f.t-=dt;f.y-=30*dt}o.floats=o.floats.filter(f=>f.t>0);
  };
  const pig=(ctx:CanvasRenderingContext2D,o:Stanje,x:number,feet:number,grounded:boolean,tt:number)=>{
   ctx.save();ctx.translate(x,feet-(grounded?Math.abs(Math.sin(tt*9))*1.6:0));
   ctx.scale(1.15,1.15);if(!grounded)ctx.rotate(Math.max(-0.25,Math.min(0.25,-o.vy/JUMP*0.22)));
   const leg=(hx:number,ph:number,col:string)=>{const a=grounded?Math.sin(tt*18+ph)*0.75:(hx>0?0.85:-0.85);const ex=hx+Math.sin(a)*12,ey=-12+Math.cos(a)*12;ctx.strokeStyle=col;ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(hx,-13);ctx.lineTo(ex,ey);ctx.stroke();ctx.fillStyle='#9d2f6b';ctx.beginPath();ctx.ellipse(ex+1,ey+0.5,3.2,2,0,0,Math.PI*2);ctx.fill()};
   leg(5,Math.PI,'#e879c9');leg(-15,0,'#e879c9');
   ctx.strokeStyle='#f472b6';ctx.lineWidth=2.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-20,-25);ctx.bezierCurveTo(-28,-29,-27,-37,-21,-34);ctx.bezierCurveTo(-17,-32,-21,-28,-24,-30);ctx.stroke();
   ctx.fillStyle='#fbb6d6';ctx.beginPath();ctx.ellipse(-2,-21,20,13,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#fdd5e8';ctx.beginPath();ctx.ellipse(-1,-15,14,6,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#f472b6';ctx.beginPath();ctx.moveTo(9,-34);ctx.lineTo(15,-42);ctx.lineTo(19,-32);ctx.closePath();ctx.fill();
   ctx.fillStyle='#fbb6d6';ctx.beginPath();ctx.arc(16,-25,11,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#f472b6';ctx.beginPath();ctx.ellipse(26,-23,6,4.6,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#9d2f6b';ctx.beginPath();ctx.ellipse(25,-23,1,1.5,0,0,Math.PI*2);ctx.ellipse(28.5,-23,1,1.5,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#111';ctx.beginPath();ctx.arc(19.5,-29,2,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(20.1,-29.7,0.7,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='rgba(244,114,182,.55)';ctx.beginPath();ctx.ellipse(14,-21,3,2,0,0,Math.PI*2);ctx.fill();
   leg(9,0,'#f9a8d4');leg(-11,Math.PI,'#f9a8d4');
   ctx.restore();
  };
  const MA="'Montserrat Alternates',sans-serif";
  /** Crta igru. Za sliku za deljenje ide bez natpisa. */
  const crtaj=(x:CanvasRenderingContext2D,natpisi:boolean)=>{
   const o=g.current,w=vid.current;x.setTransform(S,0,0,S,0,0);x.globalAlpha=1;
   const pr=predeo(o.dist),nebo=x.createLinearGradient(0,0,0,GY);nebo.addColorStop(0,pr.nebo[0]);nebo.addColorStop(.55,pr.nebo[1]);nebo.addColorStop(1,pr.nebo[2]);x.fillStyle=nebo;x.fillRect(0,0,w,H);
   if(o.trese>0&&natpisi)x.translate(Math.sin(o.trese*70)*o.trese*14,0);
   x.fillStyle='rgba(195,200,222,.55)';for(let i=0;i<46;i++){const sx=((i*97+w*4-o.dist*.02*(1+i%3))%w+w)%w;x.beginPath();x.arc(sx,(i*53)%(GY-170)+8,i%4?.7:1.1,0,6.3);x.fill()}
   for(const k of o.clouds)oblak(x,k.x,k.y,k.s);
   const ritam=mirno?0:o.t;pozadina(x,w,GY+10+o.kam*.35,o.dist,ritam);x.save();x.translate(0,o.kam);
   x.fillStyle=pr.tlo;x.beginPath();x.moveTo(-8,H);for(let a=-8;a<=w+8;a+=4)x.lineTo(a,GY-terr(o,o.dist+a));x.lineTo(w+8,H);x.closePath();x.fill();
   x.strokeStyle=pr.ivica;x.lineWidth=2.5;x.lineJoin='round';x.beginPath();for(let a=-8;a<=w+8;a+=4)x.lineTo(a,GY-terr(o,o.dist+a));x.stroke();
   x.strokeStyle='rgba(195,200,222,.16)';x.lineWidth=3;x.lineCap='round';const p0=Math.floor(o.dist/40);for(let k=-1;k<w/40+1;k++){const wx=(p0+k)*40,sx=wx-o.dist;x.beginPath();x.moveTo(sx,GY-terr(o,wx)+14+((p0+k)%3)*10);x.lineTo(sx+17,GY-terr(o,wx)+14+((p0+k)%3)*10);x.stroke()}
   for(const e of [...o.ents].sort((a,b)=>Number(b.kind==='spike'||b.kind==='vuk'||b.kind==='pad')-Number(a.kind==='spike'||a.kind==='vuk'||a.kind==='pad'))){const sx=e.wx-o.dist;if(sx+(e.w??0)/2<-100||sx-(e.w??0)/2>w+100)continue;const y=GY-e.ay,nj=mirno?0:Math.sin(o.t*5+e.wx*.05);
    if(e.kind==='spike')bodlje(x,sx-(e.w??0)/2,sx+(e.w??0)/2,w,a=>GY-terr(o,o.dist+a));else if(e.kind==='vuk')vuk(x,sx,GY-terr(o,e.wx),ritam,Math.max(0,Math.min(1,(150-Math.abs(sx-PX))/70)),e.e===1);
    else if(e.kind==='pad')odskocna(x,sx,GY-terr(o,e.wx),Math.abs(sx-PX)<130?Math.max(0,1-(o.t-o.padT)*3):0);
    else if(e.kind==='ledge'){if(e.v)daska(x,sx,GY-(e.ay+76),e.w??96,e.v===2);else cigle(x,sx,GY-(e.ay+76),e.w??96)}else if(e.kind==='food')hrana(x,e.e,sx,y+nj*1.5,nj*.12);else if(e.kind==='life')srce(x,sx,y,14,ritam);else if(e.x1!==undefined){x.save();x.translate(sx,y);x.rotate(-(e.x1-e.wx)/17);instrument(x,e.e,0,0,ritam);x.restore()}else instrument(x,e.e,sx,y,ritam)}
   const grounded=o.vy<=0&&o.h<=oslonac(o,o.h)+8;
   if(!(o.inv>0&&Math.floor(o.inv*10)%2===0&&natpisi))pig(x,o,PX,GY-o.h,grounded,o.t);
   for(const i of o.iskre){x.globalAlpha=Math.min(1,i.z*4);x.fillStyle=i.b;x.beginPath();x.arc(i.x,i.y,2,0,6.3);x.fill()}x.globalAlpha=1;
   if(!natpisi){x.restore();return}
   x.textAlign='center';x.textBaseline='middle';
   for(const f of o.floats){x.globalAlpha=Math.min(1,f.t*2);x.fillStyle=f.c;x.font=`600 17px ${MA}`;x.fillText(f.txt,f.x,f.y)}x.globalAlpha=1;x.restore();
   if(phase.current==='ready'){if(cyrRef.current)pocetak(x,w,ritam,MA,'Супер-','прасе');else pocetak(x,w,ritam,MA,'Super-','prase')}
   if(phase.current!=='ready'){x.fillStyle='#fff';x.font=`600 24px ${MA}`;x.fillText(String(o.score),w/2,25)}
   if(phase.current==='play'&&o.banner>0){x.globalAlpha=Math.min(1,o.banner*2);x.fillStyle='#ff55cf';x.font=`600 32px ${MA}`;x.fillText(`${cyrRef.current?'Ниво':'Nivo'} ${o.lvl}`,w/2,H/2-70);x.globalAlpha=1}
   x.textBaseline='alphabetic';
  };
  const draw=()=>crtaj(ctx,true);
  const slika=()=>{const k=snimak.current??(snimak.current=document.createElement('canvas'));k.width=vid.current*S;k.height=H*S;const x=k.getContext('2d');if(x)crtaj(x,false)};
  const tick=(now:number)=>{const dt=Math.max(0,Math.min(0.033,(now-last)/1000));last=now;step(dt);draw();raf=requestAnimationFrame(tick)};
  raf=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(raf);ro.disconnect()};
 },[storagePrefix]);

 function begin(){if(phase.current!=='ready'||modalRef.current)return;g.current=mk();phase.current='play';setFaza('igra');root.current?.focus({preventScroll:true})}
 function pauziraj(da:boolean){if(phase.current!=='play'||pausedRef.current===da)return;pausedRef.current=da;g.current.held=false;setFaza(da?'pauza':'igra');if(!da)root.current?.focus({preventScroll:true})}
 function togglePause(){if(!modalRef.current)pauziraj(!pausedRef.current)}
 useEffect(()=>{const f=()=>{if(document.hidden)pauziraj(true)};document.addEventListener('visibilitychange',f);return()=>document.removeEventListener('visibilitychange',f)},[]);
 function jump(){
  if(modalRef.current)return;
  if(pausedRef.current){togglePause();return}
  if(phase.current==='play'){skoci(g.current)}
 }
 function release(){pusti(g.current)}
 const fn=useRef({jump,release,togglePause,begin});fn.current={jump,release,togglePause,begin};
 useEffect(()=>{
  const h=(e:KeyboardEvent,down:boolean)=>{
   if(modalRef.current)return;
   const tg=e.target as HTMLElement|null;if(tg&&/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))return;
   const r=root.current?.getBoundingClientRect();if(!r||r.bottom<0||r.top>window.innerHeight)return;
   const k=e.key;
   if(k==='p'||k==='P'||k==='Escape'){if(down){e.preventDefault();fn.current.togglePause()}return}
   if(tg?.tagName==='BUTTON'&&k===' ')return;
   if(phase.current==='ready'){if(down&&!e.repeat&&k===' '){e.preventDefault();fn.current.begin()}return}
   if(phase.current!=='play')return;
   if(k===' '||k==='ArrowUp'||k==='w'||k==='W'){e.preventDefault();if(down){if(!e.repeat)fn.current.jump()}else fn.current.release()}
  };
  const d=(e:KeyboardEvent)=>h(e,true),u=(e:KeyboardEvent)=>h(e,false);
  window.addEventListener('keydown',d);window.addEventListener('keyup',u);
  return()=>{window.removeEventListener('keydown',d);window.removeEventListener('keyup',u)};
 },[]);
 function closeModal(){if(modal==='over'){startNew();root.current?.focus({preventScroll:true});return}if(modal==='help')safeWrite(storagePrefix+'-intro','1');setModal(null);setCopyText('');setNotice('');root.current?.focus({preventScroll:true})}
 async function share(){
  const url=shareUrl||location.origin+location.pathname;
  const text=t('Super-prase','Супер-прасе')+` · ${res.score} ${t('poena','поена')} · ${t('nivo','ниво')} ${res.level}\n\n${url}`;
  if(podeli({vrsta:'igra',id:'super-prase',snimak:snimak.current?.toDataURL('image/png'),naslov:t('Super-|prase','Супер-|прасе'),rezultat:String(res.score),opis:t('poena','поена')+` · ${t('nivo','ниво')} ${res.level}`,tekst:text.replace('\n\n'+url,''),upit:'igra=super-prase',sidro:'igre'}))return;
  try{await navigator.clipboard.writeText(text);setNotice(t('Rezultat je kopiran!','Резултат је копиран!'))}catch{setCopyText(text);setNotice(t('Kopiraj označeni rezultat.','Копирај означени резултат.'))}
 }
 const helpTitle=t('Kako se igra Super-prase?','Како се игра Супер-прасе?');
 return <div ref={root} className={s.root} lang={cyr?'sr-Cyrl':'sr-Latn'} tabIndex={-1}> 
 <header className={s.header}><div className={s.title}><span className={s.brand}>{cyr?<>Супер-<em>прасе</em></>:<>Super-<em>prase</em></>}</span></div><div className={s.tools}><button className={s.help} aria-label={helpTitle} onClick={()=>{pauziraj(true);setModal('help')}}>?</button></div></header>
 <section className={s.game} aria-label={t('Super-prase','Супер-прасе')}>
  <div className={s.polje}>
  <canvas ref={cv} lang="ru" className={s.cv} role="img" aria-label={t('Super-prase, tabla','Супер-прасе, табла')} onPointerDown={e=>{try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}root.current?.focus({preventScroll:true});if(phase.current==='play')jump()}} onPointerUp={release} onPointerCancel={release}/>
  {(faza==='igra'||faza==='kraj')&&<><div className={s.levo}><button type="button" className={s.pauza} disabled={faza!=='igra'} aria-label={t('Pauza','Пауза')} title={t('Pauza','Пауза')} onClick={()=>pauziraj(true)}><i/><i/></button>
    <span className={s.zivoti} role="img" aria-label={`${t('Životi','Животи')}: ${zivoti}`}>{Array.from({length:Math.max(LIVES,zivoti)},(_,i)=><svg key={i} viewBox="0 0 24 24" className={i<zivoti?'':s.nema}><path d="M12 21C5 15.5 2 12 2 8a5.3 5.3 0 0 1 10-2.500A5.300 5.300 0 0 1 22 8c0 4-3 7.500-10 13Z"/></svg>)}</span></div>
   <div className={s.ugao}><span>{t('Nivo','Ниво')} <b>{nivo}</b></span>{best?<span>{t('rekord','рекорд')} <b>{best}</b></span>:null}</div></>}
  {faza==='start'&&<div className={`${s.preko} ${s.naslovna}`}>
   <button type="button" className={s.pocni} onClick={begin}>{t('Počni','Почни')}</button>
   <small>{best?<>{t('Tvoj rekord','Твој рекорд')} <b>{best}</b></>:'\u00a0'}</small></div>}
  {faza==='pauza'&&<div className={`${s.preko} ${s.puno}`}><h3>{t('Pauza','Пауза')}</h3>
   <button type="button" className={s.pocni} onClick={()=>pauziraj(false)}>{t('Nastavi','Настави')}</button><button type="button" className={s.sporedno} onClick={startNew}>{t('Nova igra','Нова игра')}</button></div>}
  </div>
 </section>
 <Dialog open={modal==='help'} titleId={id+'-help'} onClose={closeModal} closeLabel={t('Zatvori','Затвори')}>
  <h2 id={id+'-help'}>{helpTitle}</h2>
  <p>{t('Pritisni Počni i prase trči samo. Dodirni tablu (ili pritisni razmak) da skočiš: kratak dodir je mali skok, duži je veći. Prase jede hranu i skuplja poene.','Притисни Почни и прасе трчи само. Додирни таблу (или притисни размак) да скочиш: кратак додир је мали скок, дужи је већи. Прасе једе храну и скупља поене.')}</p>
  <p>{t('Radio, gitaru i druge instrumente prase ne sme da pojede, preskoči ih! Mikrofon koji lebdi propusti ispod sebe, bez skoka. Imaš tri života, a povremeno se negde visoko pojavi srce koje vraća jedan život (najviše pet). Dugme za pauzu (gore levo, ili taster P) zaustavlja igru. Ispod ciglenih platformi možeš da protrčiš, ali je gore uvek više hrane. Kroz zelene i ljubičaste daske skačeš i odozdo, a opruga te baca uvis. Kad su dole bodlje ili vreba vuk, drži se gore! Na svakih deset pojedenih namirnica počinje novi nivo: prase trči malo brže, a stižu nove prepreke.','Радио, гитару и друге инструменте прасе не сме да поједе, прескочи их! Микрофон који лебди пропусти испод себе, без скока. Имаш три живота, а повремено се негде високо појави срце које враћа један живот (највише пет). Дугме за паузу (горе лево, или тастер P) зауставља игру. Испод циглених платформи можеш да протрчиш, али је горе увек више хране. Кроз зелене и љубичасте даске скачеш и одоздо, а опруга те баца увис. Кад су доле бодље или вреба вук, држи се горе! На сваких десет поједених намирница почиње нови ниво: прасе трчи мало брже, а стижу нове препреке.')}</p>
  <button className={s.primary} onClick={closeModal}>{t('Igraj!','Играј!')}</button>
 </Dialog>
 <Dialog open={modal==='over'} titleId={id+'-over'} onClose={closeModal} closeLabel={t('Zatvori','Затвори')}><div className={s.result}><span className={s.spark} aria-hidden="true">✦&#xFE0E;</span>
  <h2 id={id+'-over'}>{t('Prase je sito!','Прасе је сито!')}</h2>
  <p>{res.score} {t('poena','поена')} · {t('nivo','ниво')} {res.level}{res.nb?' · '+t('novi rekord!','нови рекорд!'):''}</p>
  <button className={s.primary} onClick={startNew}>{t('Nova igra','Нова игра')}</button><button className={s.secondary} onClick={()=>void share()}>{t('Podeli rezultat ↗︎','Подели резултат ↗︎')}</button>
  <p role="status" aria-live="polite">{notice}</p>{copyText&&<textarea ref={copyRef} className={s.copy} readOnly value={copyText} aria-label={t('Rezultat za kopiranje','Резултат за копирање')}/>}</div></Dialog>
 </div>;
}
