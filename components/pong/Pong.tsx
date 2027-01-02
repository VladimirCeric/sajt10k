'use client';
import {useCallback,useEffect,useId,useRef,useState} from 'react';
import {podeli} from '@/lib/podela';
import Dialog from './Dialog';
import s from './Pong.module.css';

export type PongProps={storagePrefix?:string;locale?:string;autoHelp?:boolean;shareUrl?:string};
type Level='lako'|'srednje'|'tesko';
const LEVELS:{id:Level;lat:string;cyr:string}[]=[{id:'lako',lat:'Lako',cyr:'Лако'},{id:'srednje',lat:'Srednje',cyr:'Средње'},{id:'tesko',lat:'Teško',cyr:'Тешко'}];
/** ai i err: brzina i greška računara; ph: visina igračevog reketa; baza, ubrzanje, max: brzina loptice. */
const CFG:Record<Level,{ai:number;err:number;ph:number;baza:number;ubrzanje:number;max:number}>={lako:{ai:105,err:44,ph:86,baza:195,ubrzanje:7,max:330},srednje:{ai:165,err:30,ph:74,baza:215,ubrzanje:11,max:430},tesko:{ai:260,err:16,ph:64,baza:230,ubrzanje:14,max:520}};
const W=400,H=360,PH=64,PW=8,R=6,PX=16,AX=W-16,TARGET=7;
const safeRead=(k:string)=>{try{return localStorage.getItem(k)}catch{return null}};
const safeWrite=(k:string,v:string)=>{try{localStorage.setItem(k,v);return true}catch{return false}};
const mmss=(n:number)=>`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;
/** Boje iz vizuelnog vodiča: prva je za reket, druga jaka za udarac i poen. */
const IGRAC=['#e879c9','#ff55cf'],PROTIVNIK=['#5c8af0','#4f86ff'];
type Varnica={x:number;y:number;vx:number;vy:number;z:number;b:string};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));

export default function Pong({storagePrefix='pong-v1',locale,autoHelp=true,shareUrl}:PongProps){
 const cyr=!locale||/cyr/i.test(locale);const t=(lat:string,c:string)=>cyr?c:lat;
 const id=useId();const root=useRef<HTMLDivElement>(null);const cv=useRef<HTMLCanvasElement>(null);const copyRef=useRef<HTMLTextAreaElement>(null);
 const [lvl,setLvl]=useState<Level>('lako');const [score,setScore]=useState<[number,number]>([0,0]);const [best,setBest]=useState<number|null>(null);
 const [modal,setModal]=useState<'help'|'win'|'lose'|null>(null);const [notice,setNotice]=useState('');const [copyText,setCopyText]=useState('');const [res,setRes]=useState({t:0,nb:false});
 const [faza,setFaza]=useState<'start'|'igra'|'pauza'|'kraj'>('start');const pauza=useRef(false);const snimak=useRef<HTMLCanvasElement|null>(null);const kraj=useRef<ReturnType<typeof setTimeout>>(undefined);
 const lvlRef=useRef<Level>('lako');const modalRef=useRef<typeof modal>(null);const phase=useRef<'ready'|'play'|'over'>('ready');const cyrRef=useRef(cyr);
 const keys=useRef({up:false,down:false});
 const fx=useRef({trag:[] as number[][],varnice:[] as Varnica[],sjajP:0,sjajA:0,poen:0,strana:1,slikaj:0});
 const g=useRef({py:H/2,ay:H/2,bx:W/2,by:H/2,vx:0,vy:0,sp:CFG.lako.baza,off:0,wait:0,t:0,ps:0,as:0});
 cyrRef.current=cyr;

 const readBest=useCallback((l:Level)=>{const x=Number(safeRead(`${storagePrefix}-best-${l}`));return Number.isInteger(x)&&x>0?x:null},[storagePrefix]);
 const serve=useCallback((dir:number)=>{const o=g.current;o.bx=W/2;o.by=H/2;o.sp=CFG[lvlRef.current].baza;const a=(Math.random()-0.5)*0.7;o.vx=dir*o.sp*Math.cos(a);o.vy=o.sp*Math.sin(a);o.wait=0.7;o.off=(Math.random()*2-1)*CFG[lvlRef.current].err},[]);
 const reset=useCallback(()=>{const o=g.current;o.py=H/2;o.ay=H/2;o.ps=0;o.as=0;o.t=0;phase.current='ready';pauza.current=false;snimak.current=null;clearTimeout(kraj.current);setFaza('start');Object.assign(fx.current,{trag:[],varnice:[],poen:0,slikaj:0});serve(Math.random()<0.5?1:-1);setScore([0,0]);setNotice('');setCopyText('')},[serve]);
 const startNew=useCallback((l:Level)=>{setLvl(l);lvlRef.current=l;safeWrite(storagePrefix+'-lvl',l);setBest(readBest(l));setModal(null);reset()},[readBest,reset,storagePrefix]);
 useEffect(()=>{const l=safeRead(storagePrefix+'-lvl');startNew(l==='srednje'||l==='tesko'?l:'lako');if(autoHelp&&!safeRead(storagePrefix+'-intro'))setModal('help')},[storagePrefix,startNew,autoHelp]);
 useEffect(()=>{modalRef.current=modal},[modal]);
 useEffect(()=>()=>clearTimeout(kraj.current),[]);
 useEffect(()=>{const f=()=>{if(document.hidden)pauziraj(true)};document.addEventListener('visibilitychange',f);return()=>document.removeEventListener('visibilitychange',f)},[]);
 useEffect(()=>{if(copyText)copyRef.current?.select()},[copyText]);

 useEffect(()=>{
  const c=cv.current;if(!c)return;const ctx=c.getContext('2d');if(!ctx)return;
  c.width=W*3;c.height=H*3;
  const mirno=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let raf=0,last=performance.now();
  const end=(won:boolean)=>{
   const o=g.current;phase.current='over';const sec=Math.max(1,Math.round(o.t));let nb=false;
   if(won){const old=Number(safeRead(`${storagePrefix}-best-${lvlRef.current}`));if(!(old>0)||sec<old){safeWrite(`${storagePrefix}-best-${lvlRef.current}`,String(sec));setBest(sec);nb=true}}
   setRes({t:sec,nb});setFaza('kraj');kraj.current=setTimeout(()=>setModal(won?'win':'lose'),1500);
  };
  const udar=(x:number,y:number,dir:number,b:string)=>{if(mirno)return;for(let i=0;i<12;i++){const a=(Math.random()-.5)*2.4,v=60+Math.random()*150;fx.current.varnice.push({x,y,vx:dir*Math.cos(a)*v,vy:Math.sin(a)*v,z:.35+Math.random()*.2,b})}};
  const efekti=(dt:number)=>{const f=fx.current;if(pauza.current)return;f.sjajP=Math.max(0,f.sjajP-dt*3.5);f.sjajA=Math.max(0,f.sjajA-dt*3.5);f.poen=Math.max(0,f.poen-dt*1.3);for(const v of f.varnice){v.x+=v.vx*dt;v.y+=v.vy*dt;v.z-=dt}f.varnice=f.varnice.filter(v=>v.z>0);if(phase.current==='over')f.trag.shift()};
  const step=(dt:number)=>{
   const demo=phase.current==='ready';if((phase.current!=='play'&&!demo)||pauza.current||(modalRef.current&&!demo)||(demo&&mirno))return;
   const o=g.current;if(!demo)o.t+=dt;
   if(demo){const cilj=o.vx<0?o.by+Math.sin(o.by/40)*18:H/2;o.py+=clamp(cilj-o.py,-260*dt,260*dt)}
   if(keys.current.up)o.py-=330*dt;if(keys.current.down)o.py+=330*dt;const ph=CFG[lvlRef.current].ph;o.py=clamp(o.py,ph/2,H-ph/2);
   const cfg=demo?CFG.tesko:CFG[lvlRef.current];
   const tgt=o.vx>0?o.by+o.off:H/2;const sp=(o.vx>0?cfg.ai:cfg.ai*0.4)*dt;
   o.ay=clamp(o.ay+clamp(tgt-o.ay,-sp,sp),PH/2,H-PH/2);
   if(o.wait>0){o.wait-=dt;return}
   o.bx+=o.vx*dt;o.by+=o.vy*dt;if(!mirno){const t=fx.current.trag;t.push([o.bx,o.by]);if(t.length>16)t.shift()}
   if(o.by<R){o.by=R;o.vy=Math.abs(o.vy)}if(o.by>H-R){o.by=H-R;o.vy=-Math.abs(o.vy)}
   if(o.vx<0&&o.bx-R<=PX+PW/2&&o.bx>PX-PW&&Math.abs(o.by-o.py)<=ph/2+R){
    o.bx=PX+PW/2+R;o.sp=Math.min(cfg.max,o.sp+cfg.ubrzanje);const rel=clamp((o.by-o.py)/(ph/2),-1,1)*0.9;o.vx=o.sp*Math.cos(rel);o.vy=o.sp*Math.sin(rel);o.off=(Math.random()*2-1)*cfg.err;udar(o.bx-R,o.by,1,IGRAC[1]);fx.current.sjajP=1;if(!demo)fx.current.slikaj=.11;
   }else if(o.vx>0&&o.bx+R>=AX-PW/2&&o.bx<AX+PW&&Math.abs(o.by-o.ay)<=PH/2+R){
    o.bx=AX-PW/2-R;o.sp=Math.min(cfg.max,o.sp+cfg.ubrzanje);const rel=clamp((o.by-o.ay)/(PH/2),-1,1)*0.9;o.vx=-o.sp*Math.cos(rel);o.vy=o.sp*Math.sin(rel);udar(o.bx+R,o.by,-1,PROTIVNIK[1]);fx.current.sjajA=1;
   }
   if(demo){if(o.bx<-R||o.bx>W+R){fx.current.trag=[];serve(o.bx<0?1:-1)}else o.sp=Math.min(o.sp,300);return}
   let scored=0;if(o.bx<-R){o.as++;scored=-1}else if(o.bx>W+R){o.ps++;scored=1}
   if(scored){const f=fx.current;f.trag=[];f.poen=1;f.strana=scored;setScore([o.ps,o.as]);if(o.ps>=TARGET||o.as>=TARGET)end(o.ps>=TARGET);else serve(scored>0?1:-1)}
  };
  /** Crta tablu. Za sliku za deljenje ide bez velikih brojeva, jer je rezultat tamo ispisan ispod. */
  const crtaj=(x:CanvasRenderingContext2D,brojevi:boolean)=>{
   const o=g.current,f=fx.current,start=phase.current==='ready';
   const rr=(a:number,b:number,w:number,h:number,r:number)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();x.fill()};
   x.setTransform(3,0,0,3,0,0);x.globalAlpha=1;x.shadowBlur=0;x.fillStyle='#0a0d1a';x.fillRect(0,0,W,H);
   if(f.poen>0&&brojevi){const l=f.strana>0,s=x.createLinearGradient(l?0:W,0,l?W*.6:W*.4,0);s.addColorStop(0,l?IGRAC[1]:PROTIVNIK[1]);s.addColorStop(1,'#0a0d1a00');x.globalAlpha=f.poen*.32;x.fillStyle=s;x.fillRect(0,0,W,H);x.globalAlpha=1}
   x.strokeStyle='#3c4370';x.lineWidth=2;x.lineCap='round';x.setLineDash([7,10]);x.beginPath();x.moveTo(W/2,5);x.lineTo(W/2,H);x.stroke();x.setLineDash([]);
   if(brojevi&&!start){x.textAlign='center';x.textBaseline='alphabetic';[[o.ps,-1,IGRAC[1]],[o.as,1,PROTIVNIK[1]]].forEach(([n,st,b])=>{const svez=f.poen>0&&f.strana===-(st as number);x.font=`600 ${svez?46+f.poen*12:46}px 'Montserrat Alternates',sans-serif`;x.fillStyle=svez?b as string:'#5a5f86';x.fillText(String(n),W/2+(st as number)*46,58)})}
   f.trag.forEach(([a,b],i)=>{const k=i/f.trag.length;x.globalAlpha=k*.5;x.fillStyle=o.vx>0?IGRAC[1]:PROTIVNIK[1];x.beginPath();x.arc(a,b,R*(.35+k*.6),0,Math.PI*2);x.fill()});x.globalAlpha=1;
   for(const v of f.varnice){x.globalAlpha=Math.min(1,v.z*3);x.fillStyle=v.b;x.beginPath();x.arc(v.x,v.y,1.7,0,Math.PI*2);x.fill()}x.globalAlpha=1;
   const reket=(a:number,y:number,h:number,b:string[],sj:number)=>{x.shadowColor=b[1];x.shadowBlur=(8+sj*26)*3;x.fillStyle=sj>.05?b[1]:b[0];rr(a-PW/2,y-h/2,PW,h,4);x.shadowBlur=0};
   reket(PX,o.py,CFG[lvlRef.current].ph,IGRAC,f.sjajP);reket(AX,o.ay,PH,PROTIVNIK,f.sjajA);
   x.shadowColor='#ffffff';x.shadowBlur=24;x.fillStyle='#fff';x.beginPath();x.arc(o.bx,o.by,R,0,Math.PI*2);x.fill();x.shadowBlur=0;
  };
  const draw=()=>crtaj(ctx,true);
  const slikaj=()=>{const k=snimak.current??(snimak.current=document.createElement('canvas'));k.width=W*3;k.height=H*3;const x=k.getContext('2d');if(x)crtaj(x,false)};
  const tick=(now:number)=>{const dt=Math.min(0.033,(now-last)/1000);last=now;step(dt);efekti(dt);const f=fx.current;if(f.slikaj>0&&!pauza.current){f.slikaj-=dt;if(f.slikaj<=0)slikaj()}draw();raf=requestAnimationFrame(tick)};
  raf=requestAnimationFrame(tick);
  return()=>cancelAnimationFrame(raf);
 },[storagePrefix,serve]);

 function begin(){if(phase.current!=='ready'||modalRef.current)return;const o=g.current;o.py=H/2;o.ay=H/2;fx.current.trag=[];fx.current.varnice=[];serve(Math.random()<0.5?1:-1);phase.current='play';setFaza('igra');root.current?.focus({preventScroll:true})}
 function pauziraj(da:boolean){if(phase.current!=='play'||pauza.current===da)return;pauza.current=da;keys.current.up=keys.current.down=false;setFaza(da?'pauza':'igra');if(!da)root.current?.focus({preventScroll:true})}
 function ptr(e:React.PointerEvent<HTMLCanvasElement>){if(phase.current!=='play'||pauza.current)return;const r=e.currentTarget.getBoundingClientRect(),ph=CFG[lvlRef.current].ph;g.current.py=clamp((e.clientY-r.top)/r.height*H,ph/2,H-ph/2)}
 function key(e:React.KeyboardEvent,down:boolean){
  if(modal)return;const k=e.key;if((k===' '||k==='Enter')&&(e.target as HTMLElement).tagName==='BUTTON')return;
  if(down&&(k==='p'||k==='P'||k==='Escape')){e.preventDefault();pauziraj(!pauza.current);return}
  if(down&&pauza.current&&(k===' '||k==='Enter')){e.preventDefault();pauziraj(false);return}
  if(k==='ArrowUp'||k==='w'||k==='W'){e.preventDefault();keys.current.up=down}
  else if(k==='ArrowDown'||k==='s'||k==='S'){e.preventDefault();keys.current.down=down}
  else if((k===' '||k==='Enter')&&down){e.preventDefault();begin()}
 }
 function closeModal(){if(modal==='win'||modal==='lose'){startNew(lvl);root.current?.focus({preventScroll:true});return}if(modal==='help')safeWrite(storagePrefix+'-intro','1');setModal(null);setCopyText('');setNotice('');root.current?.focus({preventScroll:true})}
 async function share(){
  const url=shareUrl||location.origin+location.pathname;const L=LEVELS.find(l=>l.id===lvl)!;
  const text=t('Ping-pong','Пинг-понг')+' · '+t(L.lat,L.cyr)+` · ${score[0]}:${score[1]} · `+mmss(res.t)+`\n\n${url}`;
  if(podeli({vrsta:'igra',id:'pong',snimak:snimak.current?.toDataURL('image/png'),naslov:t('Ping-|pong','Пинг-|понг'),rezultat:`${score[0]} : ${score[1]}`,opis:t(L.lat,L.cyr)+' · '+mmss(res.t),tekst:text.replace('\n\n'+url,''),upit:'igra=pong',sidro:'igre'}))return;
  try{await navigator.clipboard.writeText(text);setNotice(t('Rezultat je kopiran!','Резултат је копиран!'))}catch{setCopyText(text);setNotice(t('Kopiraj označeni rezultat.','Копирај означени резултат.'))}
 }
 const helpTitle=t('Kako se igra Ping-pong?','Како се игра Пинг-понг?');
 const L=LEVELS.find(l=>l.id===lvl)!;
 return <div ref={root} className={s.root} lang={cyr?'sr-Cyrl':'sr-Latn'} tabIndex={-1} onKeyDown={e=>key(e,true)} onKeyUp={e=>key(e,false)}>
 <header className={s.header}><div className={s.title}><span className={s.brand}>{cyr?<>Пинг-<em>понг</em></>:<>Ping-<em>pong</em></>}</span></div><div className={s.tools}><button className={s.help} aria-label={helpTitle} onClick={()=>{pauziraj(true);setModal('help')}}>?</button></div></header>
 <section className={s.game} aria-label={t('Ping-pong','Пинг-понг')}>
  <div className={`${s.polje} ${faza==='start'||faza==='pauza'?s.tamno:''}`}>
  <canvas ref={cv} className={s.cv} role="img" aria-label={t('Ping-pong tabla','Пинг-понг табла')} onPointerDown={e=>{try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}root.current?.focus({preventScroll:true});ptr(e)}} onPointerMove={ptr}/>
  <span className={s.skriveno} role="status">{faza==='start'?'':`${t('Rezultat','Резултат')} ${score[0]} : ${score[1]}`}</span>
  {(faza==='igra'||faza==='kraj')&&<><button type="button" className={s.pauza} disabled={faza!=='igra'} aria-label={t('Pauza','Пауза')} title={t('Pauza','Пауза')} onClick={()=>pauziraj(true)}><i/><i/></button>
   <div className={s.ugao}><span>{t(L.lat,L.cyr)}</span>{best?<span>{t('rekord','рекорд')} <b>{mmss(best)}</b></span>:null}</div></>}
  {faza==='start'&&<div className={s.preko}>
   <div className={s.naziv} aria-hidden="true">{t('Ping-','Пинг-')}<em>{t('pong','понг')}</em></div>
   <div className={s.lv} role="group" aria-label={t('Težina','Тежина')}>{LEVELS.map(l=><button key={l.id} type="button" className={`${s.pill} ${l.id===lvl?s.pillOn:''}`} aria-pressed={l.id===lvl} onClick={()=>{if(l.id!==lvl)startNew(l.id)}}>{t(l.lat,l.cyr)}</button>)}</div>
   <button type="button" className={s.pocni} onClick={begin}>{t('Počni','Почни')}</button>
   <small>{best?<>{t('Najbrža pobeda','Најбржа победа')} <b>{mmss(best)}</b></>:'\u00a0'}</small></div>}
  {faza==='pauza'&&<div className={s.preko}><h3>{t('Pauza','Пауза')}</h3>
   <button type="button" className={s.pocni} onClick={()=>pauziraj(false)}>{t('Nastavi','Настави')}</button><button type="button" className={s.sporedno} onClick={()=>startNew(lvl)}>{t('Nova igra','Нова игра')}</button></div>}
  </div>
 </section>
 <Dialog open={modal==='help'} titleId={id+'-help'} onClose={closeModal} closeLabel={t('Zatvori','Затвори')}>
  <h2 id={id+'-help'}>{helpTitle}</h2>
  <p>{t(`Ti si pink reket sa leve strane. Odbij lopticu tako da je računar ne stigne. Prvi do ${TARGET} poena pobeđuje.`,`Ти си пинк рекет са леве стране. Одбиј лоптицу тако да је рачунар не стигне. Први до ${TARGET} поена побеђује.`)}</p>
  <p>{t('Pritisni Počni, pa vuci prstom gore-dole (na računaru mišem ili strelicama). Taster P je pauza. Što se loptica odbije bliže ivici reketa, to je ugao oštriji, a loptica ubrzava sa svakim odbijanjem.','Притисни Почни, па вуци прстом горе-доле (на рачунару мишем или стрелицама). Тастер P је пауза. Што се лоптица одбије ближе ивици рекета, то је угао оштрији, а лоптица убрзава са сваким одбијањем.')}</p>
  <div className={s.callout}><strong>{t('Težina','Тежина')}</strong><p>{t('Zavisi od brzine loptice, veličine tvog reketa i toga koliko protivnik greši: lako, srednje, teško. Najbolje vreme je najkraća pobeda na toj težini.','Зависи од брзине лоптице, величине твог рекета и тога колико противник греши: лако, средње, тешко. Најбоље време је најкраћа победа на тој тежини.')}</p></div>
  <button className={s.primary} onClick={closeModal}>{t('Igraj!','Играј!')}</button>
 </Dialog>
 <Dialog open={modal==='win'} titleId={id+'-win'} onClose={closeModal} closeLabel={t('Zatvori','Затвори')}><div className={s.result}><span className={s.spark} aria-hidden="true">✦&#xFE0E;</span>
  <h2 id={id+'-win'}>{t('Pobedio si!','Победио си!')}</h2>
  <p>{t(L.lat,L.cyr)} · {score[0]} : {score[1]} · {mmss(res.t)}{res.nb?' · '+t('novo najbolje vreme!','ново најбоље време!'):''}</p>
  <button className={s.primary} onClick={()=>startNew(lvl)}>{t('Nova igra','Нова игра')}</button><button className={s.secondary} onClick={()=>void share()}>{t('Podeli rezultat ↗︎','Подели резултат ↗︎')}</button>
  <p role="status" aria-live="polite">{notice}</p>{copyText&&<textarea ref={copyRef} className={s.copy} readOnly value={copyText} aria-label={t('Rezultat za kopiranje','Резултат за копирање')}/>}</div></Dialog>
 <Dialog open={modal==='lose'} titleId={id+'-lose'} onClose={closeModal} closeLabel={t('Zatvori','Затвори')}><div className={s.result}>
  <h2 id={id+'-lose'}>{t('Pokušaj ponovo','Покушај поново')}</h2>
  <p>{t(L.lat,L.cyr)} · {score[0]} : {score[1]}</p>
  <button className={s.primary} onClick={()=>startNew(lvl)}>{t('Nova igra','Нова игра')}</button><button className={s.secondary} onClick={()=>void share()}>{t('Podeli rezultat ↗︎','Подели резултат ↗︎')}</button>
  <p role="status" aria-live="polite">{notice}</p>{copyText&&<textarea ref={copyRef} className={s.copy} readOnly value={copyText} aria-label={t('Rezultat za kopiranje','Резултат за копирање')}/>}</div></Dialog>
 </div>;
}
