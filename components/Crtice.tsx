'use client';
// Jedan strip: veliki kadar koji se sam smenjuje, ispod njega ceo strip u malom, pa potpis i dugme za arhivu.
import {useEffect,useState,type CSSProperties} from 'react';
import {podeli} from '@/lib/podela';
import type {Crtica,CrticeUi} from '@/lib/crtice';
export const IkonaPodeli=()=><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>;
type Kadar=Crtica['kadrovi'][number];
function Slika({k}:{k:Kadar}){
 return <span className="cr-kadar" style={{aspectRatio:`${k.w}/${k.h}`}}><img src={k.src} alt="" width={k.w} height={k.h}/>
  {k.tekst.map((t,i)=><span key={i} className="cr-tekst" style={{left:`${t.x}%`,top:`${t.y}%`,fontSize:`${t.v}cqw`}} dangerouslySetInnerHTML={{__html:t.h}}/>)}</span>;
}
export default function Crtice({crtice,ui,aktivno}:{crtice:Crtica[];ui:CrticeUi;aktivno:boolean}){
 const [koja,setKoja]=useState(0),[f,setF]=useState(0);
 const c=crtice[koja],n=c.kadrovi.length,vise=n>1;
 useEffect(()=>{if(!aktivno){setKoja(0);setF(0)}},[aktivno]);
 useEffect(()=>{if(!aktivno||!vise||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const t=setTimeout(()=>{if(!document.hidden)setF(x=>(x+1)%n)},f===n-1?8000:4200);return()=>clearTimeout(t)},[aktivno,vise,f,n,koja]);
 const k=c.kadrovi[f]??c.kadrovi[0];
 return <>
  <div className={'cr-scena'+(vise?' cr-vise':'')}>
   <div className="cr-veliki" style={{'--o':k.w/k.h} as CSSProperties} onClick={vise?()=>setF((f+1)%n):undefined}>{aktivno&&<Slika key={`${c.id}-${f}`} k={k}/>}</div>
   {vise&&<div className="cr-niz" style={{gridTemplateColumns:`repeat(${Math.max(n,3)},1fr)`}}>{c.kadrovi.map((x,i)=><button key={i} type="button" className={i===f?'on':''} aria-label={`${ui.kadar} ${i+1}`} aria-current={i===f} onClick={()=>setF(i)}>{aktivno&&<Slika k={x}/>}</button>)}</div>}
  </div>
  <div className="cr-dno"><span>{ui.crtez}: <a href={c.izvor} target="_blank" rel="noopener noreferrer">{c.autor}</a>, <a href={c.licencaUrl} target="_blank" rel="noopener noreferrer">{c.licenca}</a></span>
   <div className="cr-dugmad"><button type="button" className="cr-dugme cr-podeli" aria-label={ui.podeli} title={ui.podeli} onClick={()=>podeli({vrsta:'crtica',crtica:c,naslov:c.naslov,tekst:`${ui.ime} ${ui.ime2}: ${c.naslov}`,upit:`crtica=${c.id}`,sidro:'igre'})}><IkonaPodeli/></button>
   {koja<crtice.length-1?<button type="button" className="cr-dugme" onClick={()=>{setKoja(koja+1);setF(0)}}>{crtice[koja+1].nova?ui.novaDugme:ui.jos[koja]}</button>:<span className="cr-kraj" role="status">{ui.kraj}</span>}</div></div>
 </>;
}
