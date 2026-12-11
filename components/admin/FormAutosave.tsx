'use client';
import {Suspense,useEffect,useRef,useState} from 'react';
import {usePathname,useSearchParams} from 'next/navigation';
/** Samopamćenje unosa u administraciji: dok kucaš, polja se pamte u ovom pregledaču; ako se strana osveži ili slučajno zatvori,
 *  unos se vraća. Briše se kad sačuvaš (ili klikneš „Odbaci"), a posle 7 dana ističe. Ne pamte se lozinke ni fajlovi. */
const PREFIX='r10k-draft:',PENDING='r10k-draft-pending:',MAX_AGE=7*86400*1000;
type Vals=Record<string,string|boolean>;
type Draft={t:number;base:Vals;vals:Vals};
const SKIP=new Set(['password','file','submit','button','hidden','reset','image']);
const norm=(v:string|boolean)=>typeof v==='string'?v.replace(/\r\n/g,'\n'):v;
type Field=HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement;
function fieldsOf(form:HTMLFormElement){
 const seen:Record<string,number>={},out:Array<[string,Field]>=[];
 for(const el of Array.from(form.elements) as Field[]){
  if(!('name' in el)||!el.name)continue;
  const type=(el as HTMLInputElement).type;
  if(SKIP.has(type)||el.hasAttribute('data-noautosave'))continue;
  const base=type==='radio'?`${el.name}=${el.value}`:el.name,n=seen[base]=(seen[base]??-1)+1;
  out.push([`${base}#${n}`,el])}
 return out}
const readValues=(form:HTMLFormElement):Vals=>{const o:Vals={};for(const [k,el] of fieldsOf(form)){const t=(el as HTMLInputElement).type;o[k]=t==='checkbox'||t==='radio'?(el as HTMLInputElement).checked:norm(el.value) as string}return o};
const same=(a:Vals,b:Vals)=>{const ka=Object.keys(a);return ka.length===Object.keys(b).length&&ka.every(k=>norm(a[k])===norm(b[k]))};
function setValue(el:Field,v:string|boolean){
 const t=(el as HTMLInputElement).type;
 if(t==='checkbox'||t==='radio'){if((el as HTMLInputElement).checked!==v)(el as HTMLInputElement).click();return}
 const proto=el instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:el instanceof HTMLSelectElement?HTMLSelectElement.prototype:HTMLInputElement.prototype;
 Object.getOwnPropertyDescriptor(proto,'value')?.set?.call(el,v as string);
 el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
const read=(k:string):Draft|null=>{try{const d=JSON.parse(localStorage.getItem(k)||'null') as Draft|null;return d&&Date.now()-d.t<MAX_AGE?d:null}catch{return null}};
const write=(k:string,d:Draft)=>{try{localStorage.setItem(k,JSON.stringify(d))}catch{}};
const drop=(k:string)=>{try{localStorage.removeItem(k)}catch{}};

function Inner(){
 const pathname=usePathname(),search=useSearchParams()?.toString()??'';
 const base=useRef(new Map<HTMLFormElement,Vals>()),keys=useRef(new Map<HTMLFormElement,string>()),submitting=useRef(false);
 const [note,setNote]=useState<{key:string;at:number;conflict:boolean}|null>(null);
 const pageKey=`${PREFIX}${pathname}`; // obrazac se prepoznaje po stranici, rednom broju i skrivenim poljima (datum, vrsta), ne po adresi: posle snimanja se adresa menja (?date=…&msg=ok)
 const sigOf=(form:HTMLFormElement)=>Array.from(form.querySelectorAll<HTMLInputElement>('input[type=hidden][name]')).filter(h=>h.value.length<=60&&!/^\$ACTION/.test(h.name)&&!/url|image|slika/i.test(h.name)).map(h=>`${h.name}=${h.value}`).join('&');
 useEffect(()=>{ // posle učitavanja strane (i posle snimanja drugog obrasca): zapamti polazne vrednosti i vrati sačuvan unos
  setNote(null);submitting.current=false;base.current=new Map();keys.current=new Map();
  const submitted=new Set<string>(),noted=new Set<string>();
  const pass=()=>{ // pokreće se više puta, jer React posle snimanja može da isprazni polja tek malo kasnije
   const forms=Array.from(document.querySelectorAll<HTMLFormElement>('main form, .shell form')).filter(f=>fieldsOf(f).length>0);
   forms.forEach((form,i)=>{
    const sg=sigOf(form),key=sg?`${pageKey}#${sg}`:`${pageKey}#${i}`,vals=readValues(form);keys.current.set(form,key);
    if(sessionStorage.getItem(PENDING+key)==='1'){submitted.add(key);sessionStorage.removeItem(PENDING+key)}
    const d=read(key);
    if(!d){if(!base.current.has(form))base.current.set(form,vals);return}
    base.current.set(form,d.base);                                   // polazna vrednost je ona sa servera, pa se zna da je unos nesačuvan
    if(same(d.vals,vals)){if(submitted.has(key))drop(key);return}   // polja već imaju taj tekst (ili je upravo sačuvano ako je ovo obrazac koji je poslat)
    if(same(d.base,vals)){                                          // polja su prazna/polazna: vrati sačuvan unos
     for(const [k,el] of fieldsOf(form))if(k in d.vals)setValue(el,d.vals[k]);
     if(!noted.has(key)){noted.add(key);setNote({key,at:d.t,conflict:false})}return}
    if(submitted.has(key)){drop(key);return}                         // server je prepravio tekst posle snimanja
    if(!noted.has(key)){noted.add(key);setNote({key,at:d.t,conflict:true})}});
  };
  const timers=[150,700,1600].map(ms=>setTimeout(pass,ms));
  return()=>timers.forEach(clearTimeout)},[pageKey,search]);
 useEffect(()=>{
  const tm=new Map<HTMLFormElement,ReturnType<typeof setTimeout>>();
  const onEdit=(e:Event)=>{const form=(e.target as HTMLElement)?.closest?.('form') as HTMLFormElement|null;if(!form||!base.current.has(form))return;
   clearTimeout(tm.get(form));tm.set(form,setTimeout(()=>{const key=keys.current.get(form),b=base.current.get(form);if(!key||!b)return;const vals=readValues(form);
    if(same(vals,b))drop(key);else write(key,{t:Date.now(),base:b,vals})},500))};
  const onSubmit=(e:Event)=>{submitting.current=true;
   if((e.target as HTMLElement).closest('header')){try{Object.keys(localStorage).filter(k=>k.startsWith(PREFIX)).forEach(k=>localStorage.removeItem(k))}catch{}return} // odjava briše sve pamćene unose
   const key=keys.current.get(e.target as HTMLFormElement);if(key)sessionStorage.setItem(PENDING+key,'1')};
  const onLeave=(e:BeforeUnloadEvent)=>{if(submitting.current)return;
   for(const [form,b] of base.current)if(form.isConnected&&!same(readValues(form),b)){e.preventDefault();e.returnValue='';return}};
  document.addEventListener('input',onEdit,true);document.addEventListener('change',onEdit,true);document.addEventListener('submit',onSubmit,true);window.addEventListener('beforeunload',onLeave);
  return()=>{tm.forEach(x=>clearTimeout(x));document.removeEventListener('input',onEdit,true);document.removeEventListener('change',onEdit,true);document.removeEventListener('submit',onSubmit,true);window.removeEventListener('beforeunload',onLeave)}},[]);
 if(!note)return null;
 const time=new Date(note.at).toLocaleTimeString('sr-Latn',{hour:'2-digit',minute:'2-digit'});
 const act=(restore:boolean)=>{
  if(restore){const d=read(note.key);const entry=[...keys.current.entries()].find(([,k])=>k===note.key);
   if(d&&entry){for(const [k,el] of fieldsOf(entry[0]))if(k in d.vals)setValue(el,d.vals[k]);base.current.set(entry[0],d.base)}setNote(null)}
  else{drop(note.key);location.reload()}};
 return <div role="status" className="panel mb-4" style={{borderColor:'#dc5cf7',display:'flex',gap:12,alignItems:'center',flexWrap:'wrap'}}>
  <span style={{flex:1,minWidth:240}}>{note.conflict?`Postoji nesačuvan unos iz ${time}, ali je strana u međuvremenu izmenjena.`:`Vraćen je nesačuvan unos iz ${time}. Nije još sačuvan: pritisni „Sačuvaj".`}</span>
  {note.conflict&&<button type="button" className="pill" onClick={()=>act(true)}>Vrati ipak</button>}
  <button type="button" className="pill" onClick={()=>act(false)}>Odbaci unos</button></div>}
export default function FormAutosave(){return <Suspense fallback={null}><Inner/></Suspense>}
