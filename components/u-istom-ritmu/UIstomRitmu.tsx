'use client';
// U istom ritmu — fanovi istog žanra treba da se pogledaju. Sama igra je u igra.js, a ovde su naslov, uputstvo i deljenje.
// Slike likova (public/u-istom-ritmu) učitavaju se tek kad kartica dođe blizu ekrana.
import {useEffect,useRef,useState} from 'react';
import {podeli,type Karta} from '@/lib/podela';
import {pokreni,uCirilicu} from './igra';
import s from './UIstomRitmu.module.css';

export type UIstomRitmuProps={storagePrefix?:string;locale?:string;autoHelp?:boolean;shareUrl?:string};
type Rezultat={poeni:number;nivo:number;niz:number;rekord:boolean;ekipa:Karta[]};

export default function UIstomRitmu({storagePrefix='u-istom-ritmu-v1',locale,shareUrl}:UIstomRitmuProps){
 const cyr=locale==='sr-cyrl',t=(x:string)=>cyr?uCirilicu(x):x;
 const root=useRef<HTMLDivElement>(null),tabla=useRef<HTMLDivElement>(null),igra=useRef<ReturnType<typeof pokreni>|null>(null),[radi,setRadi]=useState(false);
 useEffect(()=>{
  const el=tabla.current;if(!el)return;const c=(x:string)=>cyr?uCirilicu(x):x;
  const naDeljenje=async(r:Rezultat,javi:(x:string)=>void)=>{
   const opis=c(`${r.rekord?'moj rekord':'poena'} · nivo ${r.nivo}${r.niz>1?` · najduži niz: ${r.niz}`:''}`),tekst=c(`U istom ritmu · ${r.poeni} poena · nivo ${r.nivo}`);
   if(podeli({vrsta:'igra',id:'u-istom-ritmu',naslov:c('U istom |ritmu'),rezultat:String(r.poeni),opis,ekipa:r.ekipa,tekst,upit:'igra=u-istom-ritmu',sidro:'igre'}))return;
   try{await navigator.clipboard.writeText(`${tekst}\n\n${shareUrl||location.origin+location.pathname}`);javi('Rezultat je kopiran!')}catch{javi('Kopiranje nije uspelo.')}
  };
  const io=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;io.disconnect();igra.current=pokreni(el,{cir:cyr,kljuc:storagePrefix,celina:root.current!,naDeljenje});setRadi(true)},{rootMargin:'300px'});io.observe(el);
  return()=>{io.disconnect();igra.current?.unisti();igra.current=null;setRadi(false)};
 },[cyr,storagePrefix,shareUrl]);
 return <div ref={root} className={s.root} lang={cyr?'sr-Cyrl':'sr-Latn'} tabIndex={-1}>
 <header className={s.header}><div className={s.title}><span className={s.brand}>{t('U istom')} <em>{t('ritmu')}</em></span></div><div className={s.tools}><button type="button" className={s.help} aria-label={t('Kako se igra „U istom ritmu“?')} onClick={()=>igra.current?.pomoc()}>?</button></div></header>
 <section className={s.game} aria-label={t('U istom ritmu')}><div ref={tabla} className={radi?undefined:s.ceka}/></section>
 </div>;
}
