'use client';
// Jedan strip: veliki kadar koji se sam smenjuje, ispod njega ceo strip u malom, pa potpis i dugme za sledeći.
// Redosled za danas: nove koje posetilac nije video, pa dve iz arhive koje nije video. Ko je nove već video, odmah dobija arhivu.
// Šta je video pamti samo njegov pregledač (localStorage); ništa se ne šalje na server.
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {podeli} from '@/lib/podela';
import type {Crtica,CrticeUi,PaketCrtica} from '@/lib/crtice';
export const IkonaPodeli=()=><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>;
type Kadar=Crtica['kadrovi'][number];
export function Slika({k,lenjo}:{k:Kadar;lenjo?:boolean}){
 return <span className="cr-kadar" style={{aspectRatio:`${k.w}/${k.h}`}}><img src={k.src} loading={lenjo?'lazy':undefined} alt="" width={k.w} height={k.h}/>
  {k.tekst.map((t,i)=><span key={i} className="cr-tekst" style={{left:`${t.x}%`,top:`${t.y}%`,fontSize:`${t.v}cqw`}} dangerouslySetInnerHTML={{__html:t.h}}/>)}</span>;
}

const KLJUC='crtice-v1';
/** v: kad je crtica prvi i poslednji put viđena; d: dve iz arhive za taj dan (da osvežavanje strane ne donosi nove). */
type Pamcenje={v:Record<string,[string,string]>;d?:{dan:string;ids:string[]}};
function procitaj():Pamcenje{try{const o=JSON.parse(localStorage.getItem(KLJUC)||'{}');return {v:o&&typeof o.v==='object'&&o.v?o.v:{},d:Array.isArray(o?.d?.ids)?o.d:undefined}}catch{return {v:{}}}}
const upisi=(p:Pamcenje)=>{try{localStorage.setItem(KLJUC,JSON.stringify(p))}catch{}};
function dveZaDanas(m:Pamcenje,{arhiva,danas}:PaketCrtica){
 if(m.d?.dan===danas&&m.d.ids.every(id=>arhiva.includes(id)))return m.d.ids;
 return [...arhiva.filter(id=>!m.v[id]),...arhiva.filter(id=>m.v[id]).sort((a,b)=>m.v[a][1].localeCompare(m.v[b][1]))].slice(0,2);
}
type Stavka=Crtica&{ranije?:boolean};
const bezDuplih=(x:Stavka[])=>x.filter((c,i)=>x.findIndex(y=>y.id===c.id)===i);

export default function Crtice({paket,locale,ui,aktivno}:{paket:PaketCrtica;locale:string;ui:CrticeUi;aktivno:boolean}){
 const [red,setRed]=useState<Stavka[]>(()=>bezDuplih([...(paket.trazena?[paket.trazena]:[]),...paket.nove,...paket.spremne]));
 const [spremno,setSpremno]=useState(false),[uVidu,setUVidu]=useState(false),[koja,setKoja]=useState(0),[f,setF]=useState(0),scena=useRef<HTMLDivElement>(null);
 useEffect(()=>{ // jednom, po otvaranju strane: sastavi redosled za ovog posetioca
  if(!paket.pamti){setSpremno(true);return}
  let ziv=true;const m=procitaj(),ids=dveZaDanas(m,paket);upisi({...m,d:{dan:paket.danas,ids}});
  const nove:Stavka[]=paket.nove.map(c=>({...c,ranije:!!m.v[c.id]&&m.v[c.id][0]<paket.danas})),imam=new Map(paket.spremne.map(c=>[c.id,c])),fale=ids.filter(id=>!imam.has(id));
  const slozi=(arh:Crtica[])=>{if(!ziv)return;setRed(bezDuplih([...(paket.trazena?[paket.trazena]:[]),...nove.filter(c=>!c.ranije),...arh,...nove.filter(c=>c.ranije)]));setSpremno(true)};
  if(!fale.length)slozi(ids.map(id=>imam.get(id)!));
  else fetch(`/api/crtice?ids=${fale.join(',')}&pismo=${locale}`,{signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():Promise.reject()).then((x:Crtica[])=>{for(const c of x)imam.set(c.id,c);slozi(ids.flatMap(id=>imam.get(id)??[]))}).catch(()=>slozi(paket.spremne));
  return()=>{ziv=false}},[paket,locale]);
 const c=red[Math.min(koja,red.length-1)],n=c.kadrovi.length,vise=n>1,prikazi=aktivno&&spremno,sledeca=red[koja+1];
 useEffect(()=>{if(!aktivno){setKoja(0);setF(0)}},[aktivno]);
 useEffect(()=>{const e=scena.current;if(!e)return;const o=new IntersectionObserver(([x])=>setUVidu(x.isIntersecting),{threshold:.5});o.observe(e);return()=>o.disconnect()},[]);
 useEffect(()=>{if(!prikazi||!uVidu||!paket.pamti)return;const m=procitaj();m.v[c.id]=[m.v[c.id]?.[0]??paket.danas,paket.danas];upisi(m)},[prikazi,uVidu,c.id,paket]);
 useEffect(()=>{if(!prikazi||!uVidu||!vise||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const t=setTimeout(()=>{if(!document.hidden)setF(x=>(x+1)%n)},f===n-1?8000:4200);return()=>clearTimeout(t)},[prikazi,uVidu,vise,f,n,koja]);
 const k=c.kadrovi[f]??c.kadrovi[0];
 const natpis=!sledeca?'':sledeca.ranije?ui.opetNova:sledeca.nova?(c.nova?ui.josNova:ui.novaDugme):ui.jos[!c.nova&&koja>0?1:0];
 return <>
  <div ref={scena} className={'cr-scena'+(vise?' cr-vise':'')}>
   <div className="cr-veliki" style={{'--o':k.w/k.h} as CSSProperties} onClick={vise?()=>setF((f+1)%n):undefined}>{prikazi&&<Slika key={`${c.id}-${f}`} k={k}/>}</div>
   {vise&&<div className="cr-niz" style={{gridTemplateColumns:`repeat(${Math.max(n,3)},1fr)`}}>{c.kadrovi.map((x,i)=><button key={i} type="button" className={i===f?'on':''} aria-label={`${ui.kadar} ${i+1}`} aria-current={i===f} onClick={()=>setF(i)}>{prikazi&&<Slika k={x}/>}</button>)}</div>}
  </div>
  <div className="cr-dno"><span>{c.nova&&<b className="cr-nova">{ui.nova} · {paket.petak.split('-').reverse().map(Number).join('. ')}.</b>}{ui.crtez}: <a href={c.izvor} target="_blank" rel="noopener noreferrer">{c.autor}</a>, <a href={c.licencaUrl} target="_blank" rel="noopener noreferrer">{c.licenca}</a></span>
   <div className="cr-dugmad"><button type="button" className="cr-dugme cr-podeli" aria-label={ui.podeli} title={ui.podeli} onClick={()=>podeli({vrsta:'crtica',crtica:c,naslov:c.naslov,tekst:`${ui.ime} ${ui.ime2}: ${c.naslov}`,upit:`crtica=${c.id}`,sidro:'igre'})}><IkonaPodeli/></button>
   {sledeca?<button type="button" className="cr-dugme" onClick={()=>{setKoja(koja+1);setF(0)}}>{natpis}</button>:<span className="cr-kraj" role="status">{ui.kraj}</span>}</div></div>
 </>;
}
