'use client';
// Leva kartica u „Dok slušaš radio“. Na računaru: izbor (gore Tajna reč, dole Crtice), pa izabrano preko cele kartice.
// Na telefonu nema izbora: Tajna reč i Crtice su dve kartice, jedna ispod druge.
import {useCallback,useEffect,useRef,useState} from 'react';
import GameCard from '@/components/GameCard';
import TajnaRec from '@/components/tajna-rec/TajnaRec';
import Crtice from '@/components/Crtice';
import {display,score} from '@/lib/tajna-rec/engine.mjs';
import type {PaketCrtica,CrticeUi,Primer} from '@/lib/crtice';
type Pogled='izbor'|'rec'|'crtice';
export default function IgraIliCrtica({locale,ui,paket,primer,crtez,pocetni='izbor'}:{pocetni?:Pogled;locale:string;ui:CrticeUi;paket:PaketCrtica;primer:Primer;crtez:{src:string;autor:string}}){
 const pismo=locale==='sr-cyrl'?'cyr':'lat',cyr=pismo==='cyr';
 const [pogled,setPogled]=useState<Pogled>(pocetni),[usko,setUsko]=useState(false);
 const birao=useRef(pocetni!=='izbor'),koren=useRef<HTMLDivElement>(null);
 useEffect(()=>{const m=matchMedia('(max-width:919px)'),f=()=>setUsko(m.matches);f();m.addEventListener('change',f);return()=>m.removeEventListener('change',f)},[]);
 const otvori=(p:Pogled)=>{birao.current=true;setPogled(p);requestAnimationFrame(()=>koren.current?.querySelector<HTMLElement>(`[data-pogled=${p}]`)?.focus({preventScroll:true}))};
 // Ko je danas već započeo reč, nastavlja gde je stao (samo dok sam nešto ne izabere).
 const naStanje=useCallback((pokusaja:number,kraj:boolean)=>{if(pokusaja>0&&!kraj&&!birao.current)setPogled('rec')},[]);
 // Kad se zatvori prozor sa rezultatom, kartica sama prelazi na crtice (na telefonu su ionako odmah ispod).
 const naKraj=useCallback(()=>{birao.current=true;setPogled('crtice')},[]);
 const red=(w:string)=>score(w,primer.resenje).map((m:string,i:number)=><u key={i} className={m}>{display(w[i],pismo)}</u>);
 return <div ref={koren} className={`cr-duo je-${pogled}`}>
  <div className="cr-sloj cr-s-rec" data-pogled="rec" tabIndex={-1}><GameCard sub={ui.novaRec}><TajnaRec locale={locale} autoHelp={false} onState={naStanje} onFinished={naKraj}
   headerExtra={<button type="button" className="cr-dugme cr-preko" onClick={()=>otvori('crtice')}>{ui.kaCrticama} →</button>}/></GameCard></div>
  <div className="cr-sloj cr-s-crtice" data-pogled="crtice" tabIndex={-1}><article className="s-game cr-kartica">
   <header className="cr-glava"><div><h3 className="sf-head">{ui.ime.toLocaleUpperCase('sr')} <em>{ui.ime2}</em></h3><p>{ui.novaCrtica}</p></div><button type="button" className="cr-dugme cr-preko" onClick={()=>otvori('rec')}>{ui.kaReci} →</button></header>
   <Crtice paket={paket} locale={locale} ui={ui} aktivno={usko||pogled==='crtice'}/></article></div>
  <div className="cr-sloj cr-s-izbor" role="group" aria-label={ui.izbor}><div className="s-game cr-izbor">
   <button type="button" onClick={()=>otvori('rec')}><span className="sf-head cr-ime">{cyr?'ТАЈНА':'TAJNA'} <em>{cyr?'реч':'reč'}</em></span><span className="cr-sub">{ui.novaRec}</span><span className="cr-strela" aria-hidden="true">→</span>
    <span className="cr-umet cr-tabla" aria-hidden="true">{primer.pokusaji.map((w,i)=><span key={i} className="cr-red">{red(w)}</span>)}<span className="cr-red">{[0,1,2,3,4].map(i=><u key={i}>{primer.zapoceto[i]?display(primer.zapoceto[i],pismo):''}</u>)}</span></span></button>
   <button type="button" onClick={()=>otvori('crtice')}><span className="sf-head cr-ime">{ui.ime.toLocaleUpperCase('sr')} <em>{ui.ime2}</em></span><span className="cr-sub">{ui.novaCrtica}</span><span className="cr-strela" aria-hidden="true">→</span>
    <span className="cr-umet"><img src={crtez.src} alt="" title={`${ui.crtez}: ${crtez.autor}, CC BY-SA`}/></span></button>
  </div></div>
 </div>;
}
