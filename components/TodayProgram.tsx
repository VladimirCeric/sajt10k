'use client';
import {useEffect,useRef,useState} from 'react';
import type {PotpisOsoba} from '@/lib/potpis';

export type TodayItem={id:string;minute:string;title:string;icon:string;thumb:string|null;img:string|null;label:string;epTitle:string;text:string;epNo:string;hosts:PotpisOsoba[];sounds:PotpisOsoba[];hostLabel:string;soundLabel:string;quote:string};
export type TodayLabels={title:string;hint:string;group:string;next:string;empty:string};

const initials=(n:string)=>{const w=n.split(/\s+/).filter(Boolean);return ((w[0]?.[0]??'')+(w.length>1?w[w.length-1][0]:'')).toLocaleUpperCase()};
const Names=({label,list}:{label:string;list:PotpisOsoba[]})=><span>{label}: {list.map((p,i)=><span key={i}>{i>0&&', '}{p.href?<a href={p.href}>{p.name}</a>:p.name}</span>)}</span>;
/** „(slika) Epizoda 4 · Vodi: … · Zvuk: …“. Ko nema sliku, dobija inicijale; gost samo ime. */
function Credits({it}:{it:TodayItem}){
 const parts=[it.epNo&&<span key="e">{it.epNo}</span>,it.hosts.length>0&&<Names key="h" label={it.hostLabel} list={it.hosts}/>,it.sounds.length>0&&<Names key="s" label={it.soundLabel} list={it.sounds}/>].filter(Boolean);
 if(!parts.length)return null;const faces=it.hosts.filter(p=>p.known);
 return <div className="s-ep-meta">{faces.length>0&&<span className="s-faces" aria-hidden="true">{faces.map((p,i)=>p.imageUrl?<img key={i} src={p.imageUrl} alt=""/>:<span key={i}>{initials(p.name)}</span>)}</span>}
  <p>{parts.map((x,i)=><span key={i}>{i>0&&' · '}{x}</span>)}</p></div>}
/** Rečenica voditelja stoji u praznom prostoru ispod potpisa i ne menja visinu; vidi se samo kad opis ima do tri reda i kad cela staje u jedan red. */
function Quote({text}:{text:string}){
 const ref=useRef<HTMLParagraphElement>(null),[ok,setOk]=useState(false);
 useEffect(()=>{const q=ref.current,b=q?.parentElement;if(!q||!b)return;
  const check=()=>{const d=b.querySelector<HTMLElement>('.s-ep-text'),m=b.querySelector<HTMLElement>('.s-ep-meta');
   const rows=d?Math.round(d.offsetHeight/parseFloat(getComputedStyle(d).lineHeight)):0;
   setOk(rows<=3&&(m?.offsetHeight??0)<40&&q.scrollWidth<=q.clientWidth)};
  check();const o=new ResizeObserver(check);o.observe(b);document.fonts?.ready.then(check);return()=>o.disconnect()},[text]);
 return <p ref={ref} className="s-ep-quote" style={ok?undefined:{visibility:'hidden'}} aria-hidden={!ok}>„{text}“</p>}

export default function TodayProgram({items,initial,t}:{items:TodayItem[];initial:number;t:TodayLabels}){
 const [sel,setSel]=useState(Math.min(Math.max(initial,0),Math.max(items.length-1,0)));
 const cur=items[sel],box=useRef<HTMLDivElement>(null);
 // Samo se pomera na 7 s; staje dok je miš/prst na kartici, a zauvek kad posetilac sam klikne.
 const [auto,setAuto]=useState(false),[hold,setHold]=useState(false);
 useEffect(()=>{if(items.length>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches)setAuto(true)},[items.length]);
 const pick=(i:number)=>{setAuto(false);setSel(i)};
 const touch={onTouchStart:()=>setHold(true),onTouchEnd:()=>setHold(false),onTouchCancel:()=>setHold(false)};
 const hov={...touch,onMouseEnter:()=>setHold(true),onMouseLeave:()=>setHold(false)};
 // Ako ima više od tri emisije, red se pomera u stranu da izabrana uvek bude vidljiva.
 useEffect(()=>{const c=box.current,b=c?.querySelector<HTMLElement>('[aria-pressed=true]');if(!c||!b)return;const x=b.offsetLeft-c.offsetLeft;if(x<c.scrollLeft||x+b.offsetWidth>c.scrollLeft+c.clientWidth)c.scrollTo({left:x});},[sel]);
 return <>
  <div className="sc12 sg s-line" {...hov}>
   <div className="sc4 s-line-title">
    <h1 id="danas-h" className="sf-head">{t.title}</h1>
    <p>{t.hint}</p>
   </div>
   <div ref={box} className="s-tabs" role="group" aria-label={t.group}>
    {items.map((it,i)=><button key={it.id} className="s-tab" aria-pressed={i===sel} onClick={()=>pick(i)}>
     <span className="s-dot" aria-hidden="true"/>
     {auto&&i===sel&&<span key={sel} className="s-tl-fill" aria-hidden="true" style={{animationPlayState:hold?'paused':'running'}} onAnimationEnd={()=>setSel((sel+1)%items.length)}/>}
     {it.thumb?<img className="s-thumb" src={it.thumb} alt=""/>:<span className="s-thumb" aria-hidden="true">{it.icon}</span>}
     <span className="s-tab-text"><span className="s-tab-min sf-head">{it.minute}</span><span className="s-tab-name">{it.title}</span></span>
    </button>)}
   </div>
   {items.length>1&&<button className="s-next" aria-label={t.next} onClick={()=>pick((sel+1)%items.length)}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>}
  </div>
  {cur?<div className="sc12 s-stages" {...touch}>{items.map((it,i)=><div key={it.id} className={'s-stage'+(i===sel?' is-on':'')} aria-hidden={i!==sel}>
   {it.img?<img className="s-ep-img" src={it.img} alt=""/>:<div className="s-ep-img" aria-hidden="true">{it.icon}</div>}
   <div className="s-ep-body">
    <span className="s-ep-label">{it.label}</span>
    <h3 className="s-ep-title sf-head">{it.epTitle}</h3>
    {it.text&&<p className="s-ep-text">{it.text}</p>}
    <Credits it={it}/>
    {it.quote&&<Quote text={it.quote}/>}
   </div></div>)}
  </div>:<p className="sc12" style={{color:'#9aa1bd'}}>{t.empty}</p>}
 </>;
}
