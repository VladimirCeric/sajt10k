'use client';
// Izvini, Milka! — traktor bez kočnica vozi lubenice na pijacu. Sama igra je u igra.js, a ovde su naslov, uputstvo, kartica i deljenje.
// three.js se učitava iz public/izvini-milka tek kad se igra prikaže, pa ne opterećuje ostatak sajta i ne traži novi npm paket.
import {useEffect,useId,useRef,useState} from 'react';
import {podeli} from '@/lib/podela';
import Dialog from './Dialog';
import {pokreni,uCirilicu} from './igra';
import s from './IzviniMilka.module.css';
import './slova.css';

export type IzviniMilkaProps={storagePrefix?:string;locale?:string;autoHelp?:boolean;shareUrl?:string};
type Stavka={ime:string;iznos:string;sitno?:string};
type Rezultat={stigao:number;naslov:string;razlog:string;redovi:string[][];kazna:Stavka;ukupno:Stavka;vozac:string;nivo:number;rekord:boolean;najbolje:string};
type Igra=ReturnType<typeof pokreni>;
const BIBLIOTEKA='/izvini-milka/three-0.160.0.module.min.js';
const POMOC:[string,string][]=[['krava','Kad udariš kravu, balu, strašilo ili WC, gubiš lubenice.'],['lub','Udarac koji odnese poslednju lubenicu je kraj vožnje.'],['nafta','Skupljaj naftu, bez nje traktor staje. Kroz useve brže curi, a šteta ti se na kraju naplati.'],['koka','Kokoške množe poene.'],['papr','Ljuta paprika daje turbo.'],['radio','Uz tranzistor svi igraju, a poeni idu duplo.']];
const safeRead=(k:string)=>{try{return localStorage.getItem(k)}catch{return null}},safeWrite=(k:string,v:string)=>{try{localStorage.setItem(k,v)}catch{}};

export default function IzviniMilka({storagePrefix='izvini-milka-v1',locale,autoHelp=true,shareUrl}:IzviniMilkaProps){
 const cyr=locale==='sr-cyrl',t=(x:string)=>cyr?uCirilicu(x):x,id=useId();
 const root=useRef<HTMLDivElement>(null),tabla=useRef<HTMLDivElement>(null),igra=useRef<Igra|null>(null),copyRef=useRef<HTMLTextAreaElement>(null);
 const [modal,setModal]=useState<'help'|'over'|null>(null),modalRef=useRef(modal);modalRef.current=modal;
 const [res,setRes]=useState<Rezultat|null>(null),[slike,setSlike]=useState<Record<string,string>>({}),[stanje,setStanje]=useState<'ucitava'|'radi'|'nema'>('ucitava');
 const [dodir,setDodir]=useState(false),[notice,setNotice]=useState(''),[copyText,setCopyText]=useState('');
 useEffect(()=>{setDodir(matchMedia('(pointer:coarse)').matches);if(autoHelp&&!safeRead(storagePrefix+'-intro'))setModal('help')},[autoHelp,storagePrefix]);
 useEffect(()=>{
  const el=tabla.current;if(!el)return;let ziv=true;setStanje('ucitava');
  // Čeka se da kartica dođe blizu ekrana, pa se tek onda preuzima 3D biblioteka.
  const io=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;io.disconnect();
   import(/* webpackIgnore: true */ /* turbopackIgnore: true */ BIBLIOTEKA).then(THREE=>{
    if(!ziv)return;
    igra.current=pokreni(THREE,el,{cir:cyr,kljuc:storagePrefix,celina:root.current!,prozor:()=>modalRef.current!==null,naKraj:(r:Rezultat)=>{setRes(r);setModal('over')}});
    setSlike(igra.current.slike as Record<string,string>);setStanje('radi');
   }).catch(()=>{if(ziv){el.replaceChildren();setStanje('nema')}});
  },{rootMargin:'300px'});io.observe(el);
  return()=>{ziv=false;io.disconnect();igra.current?.unisti();igra.current=null};
 },[cyr,storagePrefix]);
 useEffect(()=>{if(copyText)copyRef.current?.select()},[copyText]);
 function openHelp(){igra.current?.prozorOtvoren(true);setModal('help')}
 function closeModal(){
  if(modal==='help'){safeWrite(storagePrefix+'-intro','1');igra.current?.prozorOtvoren(false)}else if(modal==='over')igra.current?.pocetak();
  setModal(null);setCopyText('');setNotice('');root.current?.focus({preventScroll:true});
 }
 function voziOpet(){setModal(null);setCopyText('');setNotice('');root.current?.focus({preventScroll:true});igra.current?.novaVoznja()}
 async function share(){
  if(!res)return;
  const url=shareUrl||location.origin+location.pathname,opis=t(res.stigao?`poena · stigao u Albukerki${res.stigao>1?`, ${res.stigao}. put`:''}`:`poena · nivo ${res.nivo}`),tekst=t('Izvini, Milka!')+` · ${res.ukupno.iznos} ${opis}`;
  if(podeli({vrsta:'igra',id:'izvini-milka',naslov:t('Izvini, |Milka!'),rezultat:res.ukupno.iznos,opis,racun:{naslov:res.naslov,razlog:res.razlog,redovi:res.redovi,kazna:res.kazna,ukupno:res.ukupno,potpis:[res.vozac,t(`nivo ${res.nivo}`)].filter(Boolean).join(' · ')},tekst,upit:'igra=izvini-milka',sidro:'igre'}))return;
  const text=`${tekst}\n\n${url}`;
  try{await navigator.clipboard.writeText(text);setNotice(t('Rezultat je kopiran!'))}catch{setCopyText(text);setNotice(t('Kopiraj označeni rezultat.'))}
 }
 const helpTitle=t('Kako se igra „Izvini, Milka!“?');
 return <div ref={root} className={s.root} lang={cyr?'sr-Cyrl':'sr-Latn'} tabIndex={-1}>
 <header className={s.header}><div className={s.title}><span className={s.brand}>{t('Izvini,')} <em>{t('Milka!')}</em></span></div><div className={s.tools}><button type="button" className={s.help} aria-label={helpTitle} onClick={openHelp}>?</button></div></header>
 <section className={s.game} aria-label={t('Izvini, Milka!')}>
  <div className={s.tabla}><div ref={tabla}/>{stanje!=='radi'&&<div className={s.poruka} role="status">{stanje==='ucitava'?t('Traktor se greje…'):t('Ovaj pregledač ne može da prikaže 3D igru. Probaj u drugom pregledaču ili na drugom uređaju.')}</div>}</div>
 </section>
 <Dialog open={modal==='help'} titleId={id+'-help'} onClose={closeModal} closeLabel={t('Zatvori')}>
  <h2 id={id+'-help'}>{helpTitle}</h2>
  <p>{t('Dovezi što više lubenica do pijace. Tamo se sve proda, a nove skupljaš usput. Posle svake pijace je novi predeo, a na 20. nivou je Albukerki. Ko stigne do njega, prešao je igru, ali može i dalje.')}</p>
  <ul className={s.spisak}>{POMOC.map(([k,x])=><li key={k}>{slike[k]?<img src={slike[k]} alt=""/>:<i/>}<span>{t(x)}</span></li>)}</ul>
  <p>{dodir?t('Drži levu ili desnu stranu ekrana da skreneš. Crveno dugme je sirena, ona rasteruje krave.'):t('Strelicama ← → skrećeš. Razmak je sirena, ona rasteruje krave. Strelica ↓ je kočnica, navodno.')}</p>
  <button type="button" className={s.primary} onClick={closeModal}>{t('Igraj!')}</button>
 </Dialog>
 <Dialog open={modal==='over'&&!!res} titleId={id+'-over'} onClose={closeModal} closeLabel={t('Zatvori')} klasa={s.racunProzor}>{res&&<div className={s.racun}>
  <h2 id={id+'-over'}>{res.naslov}</h2><p className={s.razlog}>{res.razlog}</p>
  <ul className={s.redovi}>{res.redovi.map(([a,b])=><li key={a}><span>{a}</span><b>{b}</b></li>)}</ul>
  <div className={s.rukom}><div className={s.kazna}><span>{res.kazna.ime}<small>{res.kazna.sitno}</small></span><b>{res.kazna.iznos}</b></div>
   <svg viewBox="0 0 380 16" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 8C70 3 130 11 200 6S330 9 376 4"/><path pathLength="1" d="M10 13C90 9 170 15 240 11S340 13 372 10"/></svg>
   <div className={s.ukupno}><span>{res.ukupno.ime}</span><b>{res.ukupno.iznos}</b></div></div>
  <p className={s.vozac}>{res.vozac&&res.vozac+' · '}{t(`nivo ${res.nivo}`)}{(res.rekord||res.najbolje)&&<span>{res.rekord?t('Ovo ti je novi rekord!'):t('Najbolje do sada: ')+res.najbolje}</span>}</p>
  <div className={s.dugmad}><button type="button" className={s.vozi} onClick={voziOpet}>{t('Vozi opet')}</button><button type="button" className={s.podeli} onClick={()=>void share()}>{t('Podeli rezultat')} ↗︎</button></div>
  <p className={s.status} role="status" aria-live="polite">{notice}</p>{copyText&&<textarea ref={copyRef} className={s.copy} readOnly value={copyText} aria-label={t('Rezultat za kopiranje')}/>}
 </div>}</Dialog>
 </div>;
}
