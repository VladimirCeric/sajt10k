'use client';
import {useCallback,useEffect,useId,useRef,useState} from 'react';
import {podeli} from '@/lib/podela';
import Dialog from './Dialog';
import s from './Galaksija.module.css';
import {BOJE,meteor,protivnik,raketa,srce,tanjir,zvezda,type Vrsta} from './crtezi';

export type GalaksijaProps={storagePrefix?:string;locale?:string;autoHelp?:boolean;shareUrl?:string};
type Level='lako'|'srednje'|'tesko';
const CFG:Record<Level,{spd:number;fire:number;bul:number}>={lako:{spd:24,fire:1.4,bul:0.85},srednje:{spd:32,fire:1.0,bul:1},tesko:{spd:42,fire:0.72,bul:1.12}};
/** Tri reda protivnika po nivou: oblik i boja. Crteži su u crtezi.ts. */
const SETS:[Vrsta,string][][]=[[[0,BOJE.roze],[1,BOJE.plava],[2,BOJE.tirkizna]],[[3,BOJE.narandzasta],[4,BOJE.ljubicasta],[5,BOJE.limeta]],[[1,BOJE.zuta],[5,BOJE.roze],[0,BOJE.narandzasta]],[[2,BOJE.limeta],[3,BOJE.ljubicasta],[4,BOJE.plava]]];
const W=400,H=500,PY=H-42,COLS=7,DX=46,DY=38,LIVES=3;
const safeRead=(k:string)=>{try{return localStorage.getItem(k)}catch{return null}};
const safeWrite=(k:string,v:string)=>{try{localStorage.setItem(k,v);return true}catch{return false}};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
type En={r:number;c:number;alive:boolean;e:[Vrsta,string]};
type Bu={x:number;y:number;vx:number;vy:number};
type Boom={x:number;y:number;t:number;s:number;b:string};
type Iskra={x:number;y:number;vx:number;vy:number;z:number;b:string};
const mk=()=>({lvl:1,score:0,lives:LIVES,px:W/2,inv:0,fireT:0.3,dbl:0,en:[] as En[],total:1,fx:0,fy:94,dir:1,rows:3,
 boss:null as null|{x:number;y:number;hp:number;max:number;dir:number},eB:[] as Bu[],pB:[] as Bu[],ufo:null as null|{x:number;dir:number},ufoT:22,
 items:[] as {x:number;y:number;srce?:boolean}[],poruke:[] as {x:number;y:number;t:number;s:string;b:string}[],boom:[] as Boom[],iskre:[] as Iskra[],wait:1.3,banner:1.3,enT:1.2,t:0,stars:Array.from({length:70},()=>({x:Math.random(),y:Math.random()*H,z:0.3+Math.random()*0.9}))});

export default function Galaksija({storagePrefix='galaksija-v1',locale,autoHelp=true,shareUrl}:GalaksijaProps){
 const cyr=!locale||/cyr/i.test(locale);const t=(lat:string,c:string)=>cyr?c:lat;
 const id=useId();const root=useRef<HTMLDivElement>(null);const cv=useRef<HTMLCanvasElement>(null);const copyRef=useRef<HTMLTextAreaElement>(null);
 const [lvl,setLvl]=useState<Level>('srednje');const [,setScore]=useState(0);const [best,setBest]=useState<number|null>(null);
 const [modal,setModal]=useState<'help'|'over'|null>(null);const [notice,setNotice]=useState('');const [copyText,setCopyText]=useState('');const [res,setRes]=useState({score:0,level:1,nb:false});
 const [faza,setFaza]=useState<'start'|'igra'|'pauza'|'kraj'>('start');const [zivoti,setZivoti]=useState(LIVES);const [nivo,setNivo]=useState(1);
 const pauza=useRef(false);const snimak=useRef<HTMLCanvasElement|null>(null);const slikaj=useRef(0);const kraj=useRef<ReturnType<typeof setTimeout>>(undefined);const vidno=useRef({w:W,x0:0});
 const lvlRef=useRef<Level>('srednje');const bestRef=useRef<number|null>(null);const modalRef=useRef<typeof modal>(null);const phase=useRef<'ready'|'play'|'over'>('ready');const cyrRef=useRef(cyr);
 const keys=useRef({l:false,r:false});const g=useRef(mk());
 cyrRef.current=cyr;

 const setupLevel=useCallback((n:number)=>{
  const o=g.current;o.lvl=n;setNivo(n);o.wait=1.3;o.banner=1.3;o.pB=[];o.eB=[];o.ufo=null;o.ufoT=8+Math.random()*6;o.enT=1.2;o.en=[];o.boss=null;
  if(n%5===0){const hp=10+Math.floor(n/5)*2;o.boss={x:W/2,y:105,hp,max:hp,dir:1};o.total=1}
  else{o.rows=Math.min(6,3+Math.floor((n-1)/2));o.fx=(W-(COLS-1)*DX)/2;o.fy=94;o.dir=1;const set=SETS[(n-1)%SETS.length];
   for(let r=0;r<o.rows;r++)for(let c=0;c<COLS;c++)o.en.push({r,c,alive:true,e:set[r%set.length]});o.total=o.en.length}
 },[]);
 const readBest=useCallback((l:Level)=>{const x=Number(safeRead(`${storagePrefix}-best-${l}`));return Number.isInteger(x)&&x>0?x:null},[storagePrefix]);
 const reset=useCallback(()=>{g.current=mk();phase.current='ready';pauza.current=false;snimak.current=null;slikaj.current=0;clearTimeout(kraj.current);setFaza('start');setZivoti(LIVES);setupLevel(1);setScore(0);setNotice('');setCopyText('')},[setupLevel]);
 const startNew=useCallback((l:Level)=>{setLvl(l);lvlRef.current=l;setBest(readBest(l));setModal(null);reset()},[readBest,reset,storagePrefix]);
 useEffect(()=>{startNew('srednje');if(autoHelp&&!safeRead(storagePrefix+'-intro'))setModal('help')},[storagePrefix,startNew,autoHelp]);
 useEffect(()=>{modalRef.current=modal},[modal]);
 useEffect(()=>()=>clearTimeout(kraj.current),[]);
 useEffect(()=>{const f=()=>{if(document.hidden)pauziraj(true)};document.addEventListener('visibilitychange',f);return()=>document.removeEventListener('visibilitychange',f)},[]);
 useEffect(()=>{bestRef.current=best},[best]);
 useEffect(()=>{if(copyText)copyRef.current?.select()},[copyText]);

 useEffect(()=>{
  const c=cv.current;if(!c)return;const ctx=c.getContext('2d');if(!ctx)return;
  const mirno=matchMedia('(prefers-reduced-motion:reduce)').matches,S=2.5;
  // Polje je uvek 400 × 500. Na širokoj kartici sa strane ostaje mesta za dugme, živote i nivo.
  const mera=()=>{const w=c.clientHeight?Math.max(W,Math.round(H*c.clientWidth/c.clientHeight)):W;vidno.current={w,x0:(w-W)/2};c.width=Math.round(w*S);c.height=H*S};
  mera();const ro=new ResizeObserver(mera);ro.observe(c);
  let raf=0,last=performance.now();
  const addScore=(n:number)=>{g.current.score+=n;setScore(g.current.score)};
  const boom=(x:number,y:number,s2=34,b:string=BOJE.zuta)=>{const o=g.current;o.boom.push({x,y,t:0.4,s:s2,b});if(!mirno)for(let i=0;i<Math.min(26,4+s2/4);i++){const a=Math.random()*6.283,v=(30+Math.random()*110)*(s2>50?1.6:1);o.iskre.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,z:.3+Math.random()*.3,b:i%3?b:'#ffffff'})}};
  const end=()=>{
   const o=g.current;phase.current='over';let nb=false;
   const old=Number(safeRead(`${storagePrefix}-best-${lvlRef.current}`));
   if(o.score>0&&(!(old>0)||o.score>old)){safeWrite(`${storagePrefix}-best-${lvlRef.current}`,String(o.score));setBest(o.score);nb=true}
   setRes({score:o.score,level:o.lvl,nb});setFaza('kraj');setZivoti(0);kraj.current=setTimeout(()=>setModal('over'),1500);
  };
  const hitPlayer=()=>{const o=g.current;if(o.inv>0)return;o.lives--;setZivoti(o.lives);boom(o.px,PY,60,BOJE.roze);o.inv=2;o.eB=[];o.dbl=0;if(o.lives<=0)end()};
  const enPos=(o:ReturnType<typeof mk>,e:En)=>({x:o.fx+e.c*DX,y:o.fy+e.r*DY});
  const step=(dt:number)=>{
   const o=g.current;if(pauza.current)return;for(const st of o.stars){st.y+=st.z*28*dt;if(st.y>H){st.y=0;st.x=Math.random()}}
   for(const b of o.boom)b.t-=dt;o.boom=o.boom.filter(b=>b.t>0);for(const i of o.iskre){i.x+=i.vx*dt;i.y+=i.vy*dt;i.z-=dt}o.iskre=o.iskre.filter(i=>i.z>0);for(const m of o.poruke){m.t-=dt;m.y-=26*dt}o.poruke=o.poruke.filter(m=>m.t>0);
   if(slikaj.current>0){slikaj.current-=dt;if(slikaj.current<=0)slika()}
   if(phase.current==='ready'){o.t+=dt;if(!mirno){o.fx=(W-(COLS-1)*DX)/2+Math.sin(o.t*.9)*26;o.px=W/2+Math.sin(o.t*.7)*120}return}
   if(phase.current!=='play'||modalRef.current)return;
   const cfg=CFG[lvlRef.current];o.t+=dt;
   if(keys.current.l)o.px-=330*dt;if(keys.current.r)o.px+=330*dt;o.px=clamp(o.px,28,W-28);
   if(o.inv>0)o.inv-=dt;if(o.dbl>0&&o.wait<=0)o.dbl-=dt;
   if(o.banner>0)o.banner-=dt;
   // zvezda (dupli metak) i srce (život) padaju i između dva nivoa
   for(const it of o.items)it.y+=95*dt;
   o.items=o.items.filter(it=>{
    if(Math.abs(it.x-o.px)>=24||Math.abs(it.y-PY)>=22)return it.y<H+20;
    const javi=(s:string,b:string)=>o.poruke.push({x:clamp(o.px,45,W-45),y:PY-38,t:1.1,s,b});
    if(!it.srce){o.dbl=9;addScore(50);javi('+50','#ffc62e')}
    else if(o.lives<LIVES){o.lives++;setZivoti(o.lives);javi(cyrRef.current?'+1 живот':'+1 život','#ff55cf')}
    else{addScore(500);javi('+500','#ff55cf')}
    return false});
   if(o.wait>0){o.wait-=dt;return}
   o.fireT-=dt;if(o.fireT<=0){o.fireT=0.3;if(o.dbl>0){o.pB.push({x:o.px-9,y:PY-20,vx:0,vy:-540},{x:o.px+9,y:PY-20,vx:0,vy:-540})}else o.pB.push({x:o.px,y:PY-22,vx:0,vy:-540})}
   const fireInt=Math.max(0.35,cfg.fire*Math.pow(0.93,o.lvl-1));const bs=Math.min(300,(150+o.lvl*6)*cfg.bul);
   const alive=o.en.filter(e=>e.alive);
   if(o.boss){const b=o.boss;b.x+=b.dir*(70+o.lvl*3)*dt;if(b.x>W-50){b.x=W-50;b.dir=-1}if(b.x<50){b.x=50;b.dir=1}}
   else if(alive.length){
    let minC=99,maxC=-1,lowY=0;for(const e of alive){if(e.c<minC)minC=e.c;if(e.c>maxC)maxC=e.c;lowY=Math.max(lowY,o.fy+e.r*DY)}
    const v=Math.min(170,cfg.spd*(1+0.1*(o.lvl-1))*(1+1.5*(1-alive.length/o.total)));o.fx+=o.dir*v*dt;
    const left=o.fx+minC*DX-16,right=o.fx+maxC*DX+16;
    if(o.dir>0&&right>W-6){o.dir=-1;o.fy+=16;o.fx-=right-(W-6)}else if(o.dir<0&&left<6){o.dir=1;o.fy+=16;o.fx+=6-left}
    if(lowY+16>=PY-22){o.lives=0;end();return}
   }
   o.enT-=dt;
   if(o.enT<=0){o.enT=fireInt*(o.boss?1.4:1)*(0.6+Math.random()*0.8);
    if(o.boss){for(const a of [-0.35,0,0.35])o.eB.push({x:o.boss.x,y:o.boss.y+30,vx:Math.sin(a)*bs,vy:Math.cos(a)*bs})}
    else if(alive.length){const cols=[...new Set(alive.map(e=>e.c))];const col=cols[Math.floor(Math.random()*cols.length)];const low=alive.filter(e=>e.c===col).sort((a,b)=>b.r-a.r)[0];const p=enPos(o,low);o.eB.push({x:p.x,y:p.y+14,vx:0,vy:bs})}}
   o.ufoT-=dt;if(!o.boss&&!o.ufo&&o.ufoT<=0){const d=Math.random()<0.5?1:-1;o.ufo={x:d>0?-20:W+20,dir:d};o.ufoT=16+Math.random()*8}
   if(o.ufo){o.ufo.x+=o.ufo.dir*95*dt;if(o.ufo.x<-30||o.ufo.x>W+30)o.ufo=null}
   for(const b of o.pB){b.x+=b.vx*dt;b.y+=b.vy*dt}for(const b of o.eB){b.x+=b.vx*dt;b.y+=b.vy*dt}
   o.pB=o.pB.filter(b=>b.y>-12);o.eB=o.eB.filter(b=>b.y<H+12&&b.x>-12&&b.x<W+12);
   // pogoci igrača
   const dead=new Set<Bu>();
   for(const b of o.pB){
    if(o.boss){const k=o.boss;if(Math.abs(b.x-k.x)<38&&Math.abs(b.y-k.y)<34){dead.add(b);k.hp--;boom(b.x,b.y,16,BOJE.narandzasta);slikaj.current=.06;if(k.hp<=0){boom(k.x,k.y,90,BOJE.narandzasta);addScore(300*o.lvl);o.items.push({x:k.x,y:k.y,srce:true});o.boss=null;o.eB=[];setupLevel(o.lvl+1);return}continue}}
    if(o.ufo&&Math.abs(b.x-o.ufo.x)<20&&Math.abs(b.y-56)<14){dead.add(b);boom(o.ufo.x,56,44,BOJE.tirkizna);addScore(200);o.items.push({x:clamp(o.ufo.x,28,W-28),y:62,srce:o.lives===1});o.ufo=null;continue}
    for(const e of alive){if(!e.alive)continue;const p=enPos(o,e);if(Math.abs(b.x-p.x)<16&&Math.abs(b.y-p.y)<15){e.alive=false;dead.add(b);boom(p.x,p.y,34,e.e[1]);if(alive.length>6)slikaj.current=.06;addScore(10+5*(o.rows-1-e.r));break}}
   }
   if(dead.size)o.pB=o.pB.filter(b=>!dead.has(b));
   if(!o.boss&&o.en.every(e=>!e.alive)){addScore(100*o.lvl);o.eB=[];setupLevel(o.lvl+1);return}
   for(const b of o.eB){if(Math.abs(b.x-o.px)<17&&Math.abs(b.y-PY)<15){hitPlayer();break}}
  };
  const MA="'Montserrat Alternates',sans-serif";
  /** Crta igru. Za sliku za deljenje ide samo polje, bez brojeva. */
  const crtaj=(x:CanvasRenderingContext2D,w:number,x0:number,brojevi:boolean)=>{
   const o=g.current;x.setTransform(S,0,0,S,0,0);x.globalAlpha=1;x.fillStyle='#0a0d1a';x.fillRect(0,0,w,H);
   for(const st of o.stars){x.fillStyle=`rgba(195,200,222,${0.15+st.z*0.5})`;x.beginPath();x.arc(st.x*w,st.y,.5+st.z*.75,0,6.3);x.fill()}
   if(x0>20){x.strokeStyle='#2c3254';x.lineWidth=1.5;x.lineCap='round';x.setLineDash([5,9]);for(const a of [x0,w-x0]){x.beginPath();x.moveTo(a,5);x.lineTo(a,H);x.stroke()}x.setLineDash([])}
   x.save();x.translate(x0,0);
   for(const e of o.en){if(!e.alive)continue;const p=enPos(o,e);protivnik(x,e.e[0],e.e[1],p.x,p.y,mirno?0:o.t+e.c*.35+e.r)}
   if(o.boss){const k=o.boss;meteor(x,k.x,k.y,mirno?0:o.t);x.lineCap='round';x.lineWidth=5;x.strokeStyle='#2c3254';x.beginPath();x.moveTo(k.x-34,k.y-52);x.lineTo(k.x+34,k.y-52);x.stroke();x.strokeStyle=BOJE.roze;x.beginPath();x.moveTo(k.x-34,k.y-52);x.lineTo(k.x-34+68*Math.max(0,k.hp)/k.max,k.y-52);x.stroke()}
   if(o.ufo)tanjir(x,o.ufo.x,56,o.t);
   for(const it of o.items)(it.srce?srce:zvezda)(x,it.x,it.y,it.srce?13:11,o.t);
   x.lineCap='round';x.lineWidth=3.4;x.strokeStyle='#22dcb0';for(const b of o.pB){x.beginPath();x.moveTo(b.x,b.y-6);x.lineTo(b.x,b.y+5);x.stroke()}
   for(const b of o.eB){const gg=x.createRadialGradient(b.x,b.y,0,b.x,b.y,8);gg.addColorStop(0,'#fff');gg.addColorStop(.35,'#ff7440');gg.addColorStop(1,'rgba(255,116,64,0)');x.fillStyle=gg;x.beginPath();x.arc(b.x,b.y,8,0,6.3);x.fill()}
   if(o.lives>0&&!(o.inv>0&&Math.floor(o.inv*10)%2===0)){if(o.dbl>0){x.globalAlpha=Math.min(1,o.dbl)*.35;x.fillStyle='#ffc62e';x.beginPath();x.arc(o.px,PY,30,0,6.3);x.fill();x.globalAlpha=1}raketa(x,o.px,PY,o.t)}
   for(const b of o.boom){const k=1-b.t/.4;x.globalAlpha=(1-k)*.9;x.strokeStyle=b.b;x.lineWidth=3.5*(1-k)+.5;x.beginPath();x.arc(b.x,b.y,b.s*(.15+k*.5),0,6.3);x.stroke();if(k<.3){x.fillStyle='#fff';x.beginPath();x.arc(b.x,b.y,b.s*.22,0,6.3);x.fill()}}
   for(const i of o.iskre){x.globalAlpha=Math.min(1,i.z*4);x.fillStyle=i.b;x.beginPath();x.arc(i.x,i.y,1.8,0,6.3);x.fill()}x.globalAlpha=1;
   if(brojevi){x.textAlign='center';x.textBaseline='middle';
    if(phase.current!=='ready'){x.fillStyle='#fff';x.font=`600 24px ${MA}`;x.fillText(String(o.score),W/2,25)}
    if(phase.current==='play'&&o.banner>0){x.globalAlpha=Math.min(1,o.banner*2);x.fillStyle='#ff55cf';x.font=`600 32px ${MA}`;x.fillText(`${cyrRef.current?'Ниво':'Nivo'} ${o.lvl}${o.boss?(cyrRef.current?' · Метеор':' · Meteor'):''}`,W/2,H/2+40);x.globalAlpha=1}
    for(const m of o.poruke){x.globalAlpha=Math.min(1,m.t*2.5);x.fillStyle=m.b;x.font=`600 17px ${MA}`;x.fillText(m.s,m.x,m.y)}x.globalAlpha=1;
    x.textBaseline='alphabetic'}
   x.restore();
  };
  const draw=()=>crtaj(ctx,vidno.current.w,vidno.current.x0,true);
  const slika=()=>{const k=snimak.current??(snimak.current=document.createElement('canvas'));k.width=W*S;k.height=H*S;const x=k.getContext('2d');if(x)crtaj(x,W,0,false)};
  const tick=(now:number)=>{const dt=Math.min(0.033,(now-last)/1000);last=now;step(dt);draw();raf=requestAnimationFrame(tick)};
  raf=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(raf);ro.disconnect()};
 },[storagePrefix,setupLevel]);

 function begin(){if(phase.current!=='ready'||modalRef.current)return;g.current=mk();setupLevel(1);phase.current='play';setFaza('igra');root.current?.focus({preventScroll:true})}
 function pauziraj(da:boolean){if(phase.current!=='play'||pauza.current===da)return;pauza.current=da;keys.current.l=keys.current.r=false;setFaza(da?'pauza':'igra');if(!da)root.current?.focus({preventScroll:true})}
 function ptr(e:React.PointerEvent<HTMLCanvasElement>){if(phase.current!=='play'||pauza.current)return;const r=e.currentTarget.getBoundingClientRect(),v=vidno.current;g.current.px=clamp((e.clientX-r.left)/r.width*v.w-v.x0,28,W-28)}
 function key(e:React.KeyboardEvent,down:boolean){
  if(modal)return;const k=e.key;if((k===' '||k==='Enter')&&(e.target as HTMLElement).tagName==='BUTTON')return;
  if(down&&(k==='p'||k==='P'||k==='Escape')){e.preventDefault();pauziraj(!pauza.current);return}
  if(down&&pauza.current&&(k===' '||k==='Enter')){e.preventDefault();pauziraj(false);return}
  if(k==='ArrowLeft'||k==='a'||k==='A'){e.preventDefault();keys.current.l=down}
  else if(k==='ArrowRight'||k==='d'||k==='D'){e.preventDefault();keys.current.r=down}
  else if((k===' '||k==='Enter')&&down){e.preventDefault();begin()}
 }
 function closeModal(){if(modal==='over'){startNew(lvl);root.current?.focus({preventScroll:true});return}if(modal==='help')safeWrite(storagePrefix+'-intro','1');setModal(null);setCopyText('');setNotice('');root.current?.focus({preventScroll:true})}
 async function share(){
  const url=shareUrl||location.origin+location.pathname;
  const text=t('Osvajanje galaksije','Освајање галаксије')+` · ${res.score} ${t('poena','поена')} · ${t('nivo','ниво')} ${res.level}\n\n${url}`;
  if(podeli({vrsta:'igra',id:'galaksija',snimak:snimak.current?.toDataURL('image/png'),naslov:t('Osvajanje |galaksije','Освајање |галаксије'),rezultat:String(res.score),opis:t('poena','поена')+` · ${t('nivo','ниво')} ${res.level}`,tekst:text.replace('\n\n'+url,''),upit:'igra=galaksija',sidro:'igre'}))return;
  try{await navigator.clipboard.writeText(text);setNotice(t('Rezultat je kopiran!','Резултат је копиран!'))}catch{setCopyText(text);setNotice(t('Kopiraj označeni rezultat.','Копирај означени резултат.'))}
 }
 const helpTitle=t('Kako se igra Osvajanje galaksije?','Како се игра Освајање галаксије?');
 return <div ref={root} className={s.root} lang={cyr?'sr-Cyrl':'sr-Latn'} tabIndex={-1} onKeyDown={e=>key(e,true)} onKeyUp={e=>key(e,false)}>
 <header className={s.header}><div className={s.title}><span className={s.brand}>{cyr?<>Освајање <em>галаксије</em></>:<>Osvajanje <em>galaksije</em></>}</span></div><div className={s.tools}><button className={s.help} aria-label={helpTitle} onClick={()=>{pauziraj(true);setModal('help')}}>?</button></div></header>
 <section className={s.game} aria-label={t('Osvajanje galaksije','Освајање галаксије')}>
  <div className={s.polje}>
  <canvas ref={cv} className={s.cv} role="img" aria-label={t('Osvajanje galaksije, tabla','Освајање галаксије, табла')} onPointerDown={e=>{try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}root.current?.focus({preventScroll:true});ptr(e)}} onPointerMove={ptr}/>
  {(faza==='igra'||faza==='kraj')&&<><div className={s.levo}><button type="button" className={s.pauza} disabled={faza!=='igra'} aria-label={t('Pauza','Пауза')} title={t('Pauza','Пауза')} onClick={()=>pauziraj(true)}><i/><i/></button>
    <span className={s.zivoti} role="img" aria-label={`${t('Životi','Животи')}: ${zivoti}`}>{[0,1,2].map(i=><svg key={i} viewBox="0 0 24 24" className={i<zivoti?'':s.nema}><path d="M12 21C5 15.5 2 12 2 8a5.3 5.3 0 0 1 10-2.500A5.300 5.300 0 0 1 22 8c0 4-3 7.500-10 13Z"/></svg>)}</span></div>
   <div className={s.ugao}><span>{t('Nivo','Ниво')} <b>{nivo}</b></span>{best?<span>{t('rekord','рекорд')}<br/><b>{best}</b></span>:null}</div></>}
  {faza==='start'&&<div className={s.preko}>
   <div className={s.naziv} aria-hidden="true">{t('Osvajanje','Освајање')}<br/><em>{t('galaksije','галаксије')}</em></div>
   <button type="button" className={s.pocni} onClick={begin}>{t('Počni','Почни')}</button>
   <small>{best?<>{t('Tvoj rekord','Твој рекорд')} <b>{best}</b></>:'\u00a0'}</small></div>}
  {faza==='pauza'&&<div className={`${s.preko} ${s.puno}`}><h3>{t('Pauza','Пауза')}</h3>
   <button type="button" className={s.pocni} onClick={()=>pauziraj(false)}>{t('Nastavi','Настави')}</button><button type="button" className={s.sporedno} onClick={()=>startNew(lvl)}>{t('Nova igra','Нова игра')}</button></div>}
  </div>
 </section>
 <Dialog open={modal==='help'} titleId={id+'-help'} onClose={closeModal} closeLabel={t('Zatvori','Затвори')}>
  <h2 id={id+'-help'}>{helpTitle}</h2>
  <p>{t('Ti si raketa na dnu. Pritisni Počni, pa vuci prstom levo-desno (na računaru miš ili strelice). Taster P je pauza. Raketa puca sama, a ti izbegavaš pucnje protivnika.','Ти си ракета на дну. Притисни Почни, па вуци прстом лево-десно (на рачунару миш или стрелице). Тастер P је пауза. Ракета пуца сама, а ти избегаваш пуцње противника.')}</p>
  <p>{t('Imaš tri života. Ako protivnici stignu do tvoje rakete, igra je gotova. Kad pobiješ sve, počinje sledeći nivo: protivnici su brži, češće pucaju, a svaki peti nivo je meteor koji traži mnogo pogodaka. Kad ga pobediš, ispusti srce: uhvati ga i vraća ti se život. Iz letećeg tanjira pada zvezda, koja daje dupli metak na nekoliko sekundi, a kad ti ostane samo jedan život, pada srce.','Имаш три живота. Ако противници стигну до твоје ракете, игра је готова. Кад побијеш све, почиње следећи ниво: противници су бржи, чешће пуцају, а сваки пети ниво је метеор који тражи много погодака. Кад га победиш, испусти срце: ухвати га и враћа ти се живот. Из летећег тањира пада звезда, која даје дупли метак на неколико секунди, а кад ти остане само један живот, пада срце.')}</p>
  <button className={s.primary} onClick={closeModal}>{t('Igraj!','Играј!')}</button>
 </Dialog>
 <Dialog open={modal==='over'} titleId={id+'-over'} onClose={closeModal} closeLabel={t('Zatvori','Затвори')}><div className={s.result}><span className={s.spark} aria-hidden="true">✦&#xFE0E;</span>
  <h2 id={id+'-over'}>{t('Kraj igre','Крај игре')}</h2>
  <p>{res.score} {t('poena','поена')} · {t('nivo','ниво')} {res.level}{res.nb?' · '+t('novi rekord!','нови рекорд!'):''}</p>
  <button className={s.primary} onClick={()=>startNew(lvl)}>{t('Nova igra','Нова игра')}</button><button className={s.secondary} onClick={()=>void share()}>{t('Podeli rezultat ↗︎','Подели резултат ↗︎')}</button>
  <p role="status" aria-live="polite">{notice}</p>{copyText&&<textarea ref={copyRef} className={s.copy} readOnly value={copyText} aria-label={t('Rezultat za kopiranje','Резултат за копирање')}/>}</div></Dialog>
 </div>;
}
