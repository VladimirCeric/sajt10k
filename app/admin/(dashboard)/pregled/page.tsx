import Link from 'next/link';
import {db} from '@/lib/db';
import {belgradeParts} from '@/lib/schedule';
import {stripMarkers,latToCyr} from '@/lib/translit';
import {parseBody,type BodyImage} from '@/lib/text-body';
import CopyText from '@/components/admin/CopyText';
export const dynamic='force-dynamic';
/** Pregled najava za Instagram: sve upisano od danas nadalje (emisije, specijal, zvuk noći, tekstovi), samo naslov i tekst. Nacrti su jasno označeni. */
type St='DRAFT'|'SCHEDULED'|'PUBLISHED';
const DAYS=['nedelja','ponedeljak','utorak','sreda','četvrtak','petak','subota'],MONTHS=['januar','februar','mart','april','maj','jun','jul','avgust','septembar','oktobar','novembar','decembar'];
function Badge({s}:{s:St}){
 if(s==='DRAFT')return <span style={{background:'#f2c14e',color:'#1a1405',fontWeight:800,fontSize:12,letterSpacing:1,padding:'3px 10px',borderRadius:6}}>NACRT · NIJE ODOBRENO</span>;
 return <span className="muted" style={{fontSize:12}}>{s==='SCHEDULED'?'Zakazano':'Objavljeno'}</span>;
}
function Item({kind,s,head,title,text,children}:{kind:string;s:St;head?:string;title:string;text:string;children?:React.ReactNode}){
 const draft=s==='DRAFT';
 return <article className="panel" style={{marginBottom:12,...(draft?{border:'2px dashed #f2c14e',background:'rgba(242,193,78,.06)'}:{})}}>
  <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap',marginBottom:6}}><span className="muted" style={{fontSize:12,fontWeight:700,letterSpacing:1,textTransform:'uppercase'}}>{kind}{head?` · ${head}`:''}</span><Badge s={s}/><span style={{marginLeft:'auto'}}><CopyText text={[title,text].filter(Boolean).join('\n\n')}/></span></div>
  <h3 className="text-xl font-bold" style={{margin:'0 0 6px'}}>{title||<span className="muted">(bez naslova)</span>}</h3>
  {text&&<p style={{whiteSpace:'pre-line',margin:0,lineHeight:1.6}}>{text}</p>}
  {children}
 </article>;
}
export default async function Pregled({searchParams}:{searchParams:Promise<{pismo?:string}>}){
 const {pismo}=await searchParams;const cyr=pismo==='cyr',loc=cyr?'sr-cyrl':'sr-latn';
 const sc=(t:string)=>cyr?latToCyr(t):stripMarkers(t); // obeležene latinične reči ({{lat:…}}) ostaju latinicom i u ćirilici
 const tr=<T extends {locale:string}>(a:T[])=>a.find(x=>x.locale===loc)??a.find(x=>x.locale==='sr-latn')??a[0];
 const today=belgradeParts(new Date()).date;
 const [eps,feats,posts,slots]=await Promise.all([
  db.episode.findMany({where:{airDate:{gte:today}},include:{translations:true,show:{include:{translations:true}}}}),
  db.dayFeature.findMany({where:{date:{gte:today}},include:{translations:true}}),
  db.post.findMany({where:{date:{gte:today}},include:{translations:true}}),
  db.scheduleSlot.findMany({where:{enabled:true},select:{showId:true,dayOfWeek:true,startMinute:true}})]);
 const dates=[...new Set([...eps.map(e=>e.airDate!),...feats.map(f=>f.date),...posts.map(p=>p.date!)])].sort();
 const minuteOf=(e:typeof eps[number],dow:number)=>e.slotMinute??slots.find(s=>s.showId===e.showId&&s.dayOfWeek===dow)?.startMinute??999;
 return <>
  <h1 className="text-4xl font-bold my-8">Pregled najava</h1>
  <p className="muted mb-4">Sve što je upisano od danas nadalje: emisije, muzički specijal, zvuk noći i tekstovi. Nacrti su označeni žuto i isprekidano, jer još nisu odobreni i mogu da se promene.</p><p className="mb-6">{cyr?<Link href="/admin/pregled" className="pill">Latinica</Link>:<Link href="/admin/pregled?pismo=cyr" className="pill">Ћирилица</Link>}</p>
  {dates.length===0&&<p className="panel">Od danas nadalje još ništa nije upisano.</p>}
  {dates.map(date=>{
   const dow=new Date(`${date}T12:00:00Z`).getUTCDay(),[y,m,d]=date.split('-').map(Number);
   const dayEps=eps.filter(e=>e.airDate===date).sort((a,b)=>minuteOf(a,dow)-minuteOf(b,dow));
   const sp=feats.find(f=>f.date===date&&f.kind==='special'),nt=feats.find(f=>f.date===date&&f.kind==='night');
   const dayPosts=posts.filter(p=>p.date===date);
   return <section key={date} style={{marginBottom:32}}>
    <h2 className="text-2xl font-bold" style={{margin:'0 0 12px',borderBottom:'1px solid #2c3254',paddingBottom:8}}>{sc(`${DAYS[dow][0].toUpperCase()}${DAYS[dow].slice(1)}, ${d}. ${MONTHS[m-1]} ${y}.`)}{date===today&&<span className="muted" style={{fontSize:14,marginLeft:10}}>{sc('danas')}</span>}</h2>
    {dayEps.map(e=>{const t=tr(e.translations),sh=tr(e.show.translations),min=minuteOf(e,dow);
     return <Item key={e.id} kind={sc(sh?.title??'Emisija')} head={[min<999?`.${String(min%60).padStart(2,'0')}`:'',e.episodeNo?sc(`epizoda ${e.episodeNo}`):'',e.host?sc(`vodi: ${e.host}`):'',e.skip?sc('nije na programu'):''].filter(Boolean).join(' · ')} s={e.state as St} title={sc(t?.title??'')} text={sc(t?.description??'')}/>})}
    {sp&&(()=>{const t=tr(sp.translations);return <Item kind={sc('Muzički specijal')} s={sp.state as St} title={sc(t?.title??'')} text={sc(t?.text??'')}/>})()}
    {nt&&(()=>{const t=tr(nt.translations);return <Item kind={sc('Zvuk noći')} s={nt.state as St} title={sc(t?.title??'')} text={sc(t?.text??'')}/>})()}
    {dayPosts.map(p=>{const t=tr(p.translations);let imgs:BodyImage[]=[];try{imgs=JSON.parse(p.bodyImages) as BodyImage[]}catch{}
     const blocks=parseBody(t?.body??'',imgs);const plain=[t?.lead??'',...blocks.map(b=>b.t==='p'?b.parts.map(x=>x.text).join(''):b.t==='h'?b.text:'')].filter(Boolean).map(sc).join('\n\n');
     return <Item key={p.id} kind={sc('Tekst')} head={p.author?sc(`autor: ${p.author}`):''} s={p.state as St} title={sc(t?.title??'')} text={plain}>
      {(()=>{const pics=[...(p.imageUrl?[{url:p.imageUrl,alt:p.imageAlt||'naslovna slika'}]:[]),...blocks.filter((b):b is {t:'img';url:string;alt:string}=>b.t==='img')];
       return pics.length>0&&<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:12,marginTop:14}}>{pics.map((b,i)=><figure key={i} style={{margin:0}}><a href={b.url} target="_blank" rel="noreferrer" title="Otvori u punoj veličini"><img src={b.url} alt={b.alt} style={{width:'100%',borderRadius:8,display:'block'}}/></a>
        <figcaption style={{display:'flex',gap:8,alignItems:'center',marginTop:6}}><a href={b.url} download className="pill" style={{fontSize:13,padding:'4px 12px'}}>Preuzmi</a>{b.alt&&<span className="muted" style={{fontSize:12}}>{sc(b.alt)}</span>}</figcaption></figure>)}</div>})()}
     </Item>})}
   </section>})}
 </>;
}
