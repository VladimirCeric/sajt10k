'use client';
// Plan crtica po petkovima: šta izlazi, i prozor u kome urednik bira drugu crticu (po autoru, nazivu ili tekstu).
import {useEffect,useMemo,useRef,useState,useTransition} from 'react';
import {Slika} from '@/components/Crtice';
import {postaviCrtice} from '@/app/admin/crtice-actions';
import type {CrticaAdmin} from '@/lib/crtice';
type Nedelja={petak:string;ids:string[];rucno:boolean};
const MES=['januar','februar','mart','april','maj','jun','jul','avgust','septembar','oktobar','novembar','decembar'];
const dan=(d:string)=>{const [,m,x]=d.split('-').map(Number);return `${x}. ${MES[m-1]}`};
const kratko=(d:string)=>{const [g,m,x]=d.split('-').map(Number);return `${x}. ${m}. ${g}.`};
const bezKvacica=(s:string)=>s.toLowerCase().replace(/đ/g,'dj').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const naslovNedelje=(i:number)=>i===0?'Ove nedelje':i===1?'Sledeće nedelje':`Za ${i} ${i%10>=2&&i%10<=4&&(i<10||i>20)?'nedelje':i%10===1&&i>20?'nedelju':'nedelja'}`;
/** Kadar smešten u okvir zadate visine i širine. */
const Kadar=({c,i=0,sir,vis,lenjo}:{c:CrticaAdmin;i?:number;sir:number;vis:number;lenjo?:boolean})=>{const k=c.kadrovi[i];return <span style={{display:'block',width:`min(100%,${Math.min(sir,vis*k.w/k.h)}px)`}}><Slika k={k} lenjo={lenjo}/></span>};
export default function CrticePlan({nedelje,crtice,serije,izasle,zakazane,objave}:{objave:Record<string,number>;nedelje:Nedelja[];crtice:CrticaAdmin[];serije:{id:string;naziv:string}[];izasle:Record<string,string>;zakazane:Record<string,string>}){
 const po=useMemo(()=>new Map(crtice.map(c=>[c.id,c])),[crtice]);
 const [petak,setPetak]=useState<string|null>(null),[mesto,setMesto]=useState(0),[otvorena,setOtvorena]=useState<string|null>(null),[ser,setSer]=useState('sve'),[trazi,setTrazi]=useState(''),[nove,setNove]=useState(true);
 const [ceka,kreni]=useTransition(),[poruka,setPoruka]=useState<{petak:string;tekst:string}|null>(null);
 const dlg=useRef<HTMLDialogElement>(null),telo=useRef<HTMLDivElement>(null),skrol=useRef(0);
 useEffect(()=>{const d=dlg.current;if(!d)return;if(petak&&!d.open)d.showModal();else if(!petak&&d.open)d.close()},[petak]);
 useEffect(()=>{if(telo.current)telo.current.scrollTop=otvorena?0:skrol.current},[otvorena]);
 const automat=new Map(nedelje.filter(n=>!n.rucno).flatMap(n=>n.ids.map(id=>[id,n.petak] as const))),ove=nedelje.find(n=>n.petak===petak)?.ids??[];
 const nova=(c:CrticaAdmin)=>!c.arhiva&&!izasle[c.id];
 const stanje=(c:CrticaAdmin)=>zakazane[c.id]?`Zakazana za ${kratko(zakazane[c.id])}`:izasle[c.id]?`Izašla ${kratko(izasle[c.id])}`:c.arhiva?'U arhivi od početka':automat.has(c.id)?`Automatski ${kratko(automat.get(c.id)!)}`:'Još nije izašla';
 const puta=(c:CrticaAdmin)=>{return objave[c.id]??0};
 const detalj=(c:CrticaAdmin)=>{return objave[c.id]?`Objavljena ${objave[c.id]}×`:''};
 const q=bezKvacica(trazi.trim());
 const osnovne=crtice.filter(c=>(!nove||nova(c))&&(!q||bezKvacica([c.naslov,c.autor,...c.kadrovi.flatMap(k=>k.tekst.map(t=>t.h.replace(/<[^>]+>/g,' ')))].join(' ')).includes(q)));
 const vidljive=osnovne.filter(c=>ser==='sve'||c.serija===ser);
 const otvori=(p:string,m:number,id:string|null)=>{setMesto(m);skrol.current=0;setSer('sve');setTrazi('');setNove(true);setPoruka(null);setOtvorena(id);setPetak(p)};
 const postavi=(p:string,ids:string[]|null)=>kreni(async()=>{const r=await postaviCrtice(p,ids);setPoruka({petak:p,tekst:r.ok?'Sačuvano.':r.poruka??'Nije sačuvano.'});setPetak(null)});
 const o=otvorena?po.get(otvorena):null;
 return <>
  <div className="space-y-3">{nedelje.map((n,i)=><section key={n.petak} className={'panel ac-red'+(i===0?' ac-sada':'')} aria-label={dan(n.petak)}>
   <div><strong className="text-lg">{dan(n.petak)}</strong><div className="muted text-sm">{i===0?'Sada na sajtu':naslovNedelje(i)}</div><span className={'ac-znak'+(n.rucno?' rucno':'')}>{n.rucno?'Tvoj izbor':'Automatski'}</span></div>
   <div className="ac-mesta">{n.ids.map((id,m)=>{const c=po.get(id)!;return <div key={id} className="ac-mesto">
     <button type="button" className="ac-strip" onClick={()=>otvori(n.petak,m,id)} title="Pogledaj izbliza"><span className="ac-kadrovi">{c.kadrovi.slice(0,n.ids.length>1?1:3).map((k,x)=><span key={x} style={{width:88*k.w/k.h}}><Slika k={k} lenjo/></span>)}</span>
      <span><span className="ac-ime">{c.naslov}</span><span className="muted text-sm">{c.autor}</span></span></button>
     <div className="ac-mdug"><button type="button" className="ac-l" disabled={ceka} onClick={()=>otvori(n.petak,m,null)}>Zameni</button>{n.ids.length>1&&<button type="button" className="ac-l" disabled={ceka} onClick={()=>postavi(n.petak,n.ids.filter(x=>x!==id))}>Izbaci</button>}</div></div>})}
    {n.ids.length<2&&<button type="button" className="ac-dodaj" disabled={ceka} onClick={()=>otvori(n.petak,1,null)}>+ Dodaj drugu</button>}</div>
   <div className="ac-dug">{poruka?.petak===n.petak&&<span role="status" className="text-sm" style={{color:poruka.tekst==='Sačuvano.'?'#6fd3b2':'#ff9a9a'}}>{poruka.tekst}</span>}
    {n.rucno&&<button type="button" className="ac-d" disabled={ceka} onClick={()=>postavi(n.petak,null)}>Vrati na automatski</button>}
    <a className="ac-d" href={`/sr-latn?pregled=${n.petak}&crtica=${n.ids[0]}#igre`} target="_blank" rel="noopener">Na sajtu ↗</a></div></section>)}</div>
  <dialog ref={dlg} className="ac-dlg" aria-labelledby="ac-h" onCancel={e=>{e.preventDefault();setPetak(null)}} onClick={e=>{if(e.target===dlg.current)setPetak(null)}}>{petak&&<>
   <div className="ac-vrh"><div className="flex justify-between gap-4 items-center"><h2 id="ac-h">{o?o.naslov:`${mesto===0?(ove.length>1?'Prva crtica':'Crtica'):'Druga crtica'} za petak, ${dan(petak)}`}</h2><button type="button" className="ac-d" onClick={()=>setPetak(null)}>Zatvori ×</button></div>
    {o?<div className="muted text-sm">{serije.find(s=>s.id===o.serija)?.naziv} · {o.autor} · {stanje(o)}{detalj(o)&&` · ${detalj(o)}`}</div>
    :<div className="ac-tab">{[{id:'sve',naziv:'Sve'},...serije].map(s=><button key={s.id} type="button" className={'ac-d'+(ser===s.id?' on':'')} aria-pressed={ser===s.id} onClick={()=>setSer(s.id)}>{s.naziv} ({osnovne.filter(c=>s.id==='sve'||c.serija===s.id).length})</button>)}
     <label><input type="checkbox" checked={nove} onChange={e=>setNove(e.target.checked)} data-noautosave/> Samo one koje nisu izašle</label>
     <input type="search" placeholder="Traži po tekstu" aria-label="Traži po nazivu ili tekstu" value={trazi} onChange={e=>setTrazi(e.target.value)}/></div>}</div>
   <div ref={telo} className="ac-telo">{o?<div className="ac-veliki">{o.kadrovi.map((_,i)=><Kadar key={i} c={o} i={i} sir={o.kadrovi.length>1?330:620} vis={o.kadrovi.length>1?330:620}/>)}</div>
    :vidljive.length?<div className="ac-mreza">{vidljive.map(c=><button key={c.id} type="button" className={'ac-k'+(ove.includes(c.id)?' on':'')} onClick={()=>{skrol.current=telo.current?.scrollTop??0;setOtvorena(c.id)}}>
     <span className="ac-okvir">{!nove&&puta(c)>0&&<span className="ac-puta" title={detalj(c)}>{puta(c)}×</span>}<Kadar c={c} sir={200} vis={190} lenjo/>{c.kadrovi.length>1&&<span className="ac-vise">{c.kadrovi.length} {c.kadrovi.length<5?'kadra':'kadrova'}</span>}</span><strong>{c.naslov}</strong><small>{c.autor}<br/>{stanje(c)}</small></button>)}</div>
    :<p className="muted">Nema crtica za ovaj izbor.{nove&&' Probaj bez „Samo one koje nisu izašle“.'}</p>}</div>
   {o&&<div className="ac-dno"><button type="button" className="ac-d" onClick={()=>setOtvorena(null)}>← Sve crtice</button>
    <span className="muted text-sm">{zakazane[o.id]&&zakazane[o.id]!==petak?'Biće premeštena sa datuma za koji je zakazana.':!nova(o)&&!ove.includes(o.id)?'Ova je već bila na sajtu, izaći će ponovo.':''}</span>
    {ove.includes(o.id)?<span className="ac-znak rucno">Već je za {dan(petak)}</span>:<button type="button" className="btn" disabled={ceka} onClick={()=>{const x=[...ove];x[mesto]=o.id;postavi(petak,x)}}>{ceka?'Čuvam…':`Stavi za ${dan(petak)}`}</button>}</div>}
  </>}</dialog>
 </>;
}
