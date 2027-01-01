// Crtice iz života: strip u kartici sa Tajnom reči.
// Svakog petka stižu nove crtice: jednu nedelju duža (više kadrova), drugu dve kratke (po jedna slika), po spisku „redosled“
// u crtice-podaci.json ili ručno iz administracije. Posle nedelju dana prelaze u arhivu.
// Iz arhive svaki posetilac svakog dana dobija dve; šta je već video pamti samo njegov pregledač (components/Crtice.tsx).
import podaci from './crtice-podaci.json';
import {latToCyr} from './translit';
export const PRVI_PETAK='2026-12-25'; // nedelja prve crtice sa spiska; sledeća stiže 1. 1. 2027, pa svakog petka
export type CrticaTekst={x:number;y:number;v:number;h:string};
export type Crtica={id:string;nova:boolean;naslov:string;autor:string;izvor:string;licenca:string;licencaUrl:string;kadrovi:{src:string;w:number;h:number;tekst:CrticaTekst[]}[]};
type Zapis={n:string;a:string;i:string;l:string;u:string;k:{s:string;w:number;h:number;t:{x:number;y:number;v:number;l:string;c:string}[]}[]};
const S=podaci.stripovi as unknown as Record<string,Zapis>,RED=podaci.redosled as string[],ARHIVA=podaci.arhiva as string[];
const danBroj=(d:string)=>Math.round(Date.parse(`${d}T12:00:00Z`)/86400000);
/** Stabilan „slučajan“ broj od 0 do 1: isti za sve posetioce iste nedelje. */
const kocka=(s:string)=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return (h>>>0)/4294967296};
export const nedeljaCrtice=(datum:string)=>Math.max(0,Math.floor((danBroj(datum)-danBroj(PRVI_PETAK))/7));
/** Petak kojim počinje data nedelja (GGGG-MM-DD). */
export const petakNedelje=(n:number)=>new Date(Date.parse(`${PRVI_PETAK}T12:00:00Z`)+n*7*86400000).toISOString().slice(0,10);

/* ---------- Ručni izbor iz administracije (/admin/crtice) ---------- */
/** Čuva se u podešavanjima (tabela Setting), pa baza ne mora da se menja. Ključ je petak, vrednost su jedna ili dve crtice.
 *  „proslo“ pamti šta je već izašlo, da izbor za buduće nedelje ne promeni ono što su ljudi već videli. */
export const IZBOR_KEY='crtice_izbor';
export type Izbor={izbor:Record<string,string[]>;proslo:Record<string,string[]>};
export function procitajIzbor(v?:string|null):Izbor{
 const cisto=(o:unknown)=>Object.fromEntries(Object.entries((o??{}) as Record<string,string|string[]>).map(([d,x])=>[d,[...new Set([x].flat())].filter(id=>id in S).slice(0,2)] as const).filter(([d,x])=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&x.length));
 try{const o=JSON.parse(v||'{}');return {izbor:cisto(o.izbor),proslo:cisto(o.proslo)}}catch{return {izbor:{},proslo:{}}}
}
export const SERIJE=[{id:'mimi',naziv:'Mimi i Junis'},{id:'rv',naziv:'Random Vignettes'},{id:'corta',naziv:'Corta la bocha'},{id:'grise',naziv:'Grise Bouille'}];
const serija=(id:string)=>id.split('-')[0],duza=(id:string)=>S[id].k.length>1;
/** Nove crtice po nedeljama, od prve do tražene. Ručni izbor ima prednost; ostalo ide redom sa spiska, mešano po autorima i bez ponavljanja. */
export function raspored(doNedelje:number,iz:Izbor):string[][]{
 const r:string[][]=[];
 for(let n=0;n<=doNedelje;n++){
  const d=petakNedelje(n),dato=iz.izbor[d]??iz.proslo[d];if(dato){r.push(dato);continue}
  const zauzete=new Set([...r.flat(),...Object.entries(iz.izbor).filter(([p])=>p>d).flatMap(([,x])=>x)]);
  let red=RED.filter(id=>!zauzete.has(id));
  if(!red.length){const bilo=r.flat();red=[...RED].sort((a,b)=>bilo.lastIndexOf(a)-bilo.lastIndexOf(b))} // sve su izašle: kreću one koje najduže nisu bile
  const pre=r[n-1]??[],duge=red.filter(duza),kratke=red.filter(id=>!duza(id)),ide=pre.some(duza)?(kratke.length?kratke:duge):(duge.length?duge:kratke);
  const sused=[...pre,...(iz.izbor[petakNedelje(n+1)]??[])].map(serija),prva=ide.slice(0,8).find(id=>!sused.includes(serija(id)))??ide[0];
  const jos=duza(prva)?[]:kratke.filter(id=>id!==prva),druga=jos.slice(0,12).find(id=>serija(id)!==serija(prva))??jos[0];
  r.push(druga?[prva,druga]:[prva]);
 }
 return r;
}
/** Novo stanje kad urednik za neki petak izabere crtice (ili null = automatski). Već izašle nedelje ostaju kakve su bile. */
export function promeniIzbor(iz:Izbor,petak:string,ids:string[]|null,danas:string):Izbor{
 const sada=nedeljaCrtice(danas),bilo=raspored(sada,iz),izbor={...iz.izbor},proslo:Record<string,string[]>={},petakSada=petakNedelje(sada);
 for(const [d,x] of Object.entries(izbor))if(ids&&d>=petakSada&&d!==petak){const o=x.filter(id=>!ids.includes(id));if(o.length)izbor[d]=o;else delete izbor[d]} // ista crtica se premešta, ne duplira
 if(ids?.length)izbor[petak]=ids;else delete izbor[petak];
 bilo.forEach((x,n)=>{const d=petakNedelje(n);if(!izbor[d]&&d!==petak)proslo[d]=x});
 return {izbor,proslo};
}
/** Koliko je puta koja crtica izašla kao nova, do date nedelje (i ona se računa). */
export function brojObjava(nedelja:number,iz:Izbor){const b:Record<string,number>={};for(const id of raspored(nedelja,iz).flat())b[id]=(b[id]??0)+1;return b}
const zaPrikaz=(id:string,locale:string,nova=false):Crtica=>{const z=S[id],cyr=locale==='sr-cyrl';
 return {id,nova,naslov:cyr?latToCyr(z.n):z.n,autor:z.a,izvor:z.i,licenca:z.l,licencaUrl:z.u,kadrovi:z.k.map(k=>({src:`/crtice/${k.s}`,w:k.w,h:k.h,tekst:k.t.map(t=>({x:t.x,y:t.y,v:t.v,h:cyr?t.c:t.l}))}))}};
/** Da li je crtica već izašla (ili je od početka u arhivi): samo takve se otvaraju preko podeljenog linka. */
export const izasla=(id:string|undefined,datum:string,iz:Izbor):id is string=>!!id&&(ARHIVA.includes(id)||raspored(nedeljaCrtice(datum),iz).flat().includes(id));
/** Sve što kartici treba: nove ove nedelje, spisak arhive (redosled se svakog dana pomera za dve) i dve spremne za slučaj da pregledač ništa ne pamti.
 *  Ko dođe preko podeljenog linka (?crtica=…), prvo vidi baš tu. */
export type PaketCrtica={nove:Crtica[];arhiva:string[];spremne:Crtica[];trazena:Crtica|null;danas:string;petak:string;pamti:boolean};
export function paketCrtica(datum:string,locale:string,iz:Izbor,trazena?:string,pamti=true):PaketCrtica{
 const sve=raspored(nedeljaCrtice(datum),iz),nove=sve[sve.length-1];
 const red=[...new Set([...ARHIVA,...sve.slice(0,-1).flat()])].filter(id=>!nove.includes(id)).sort((a,b)=>kocka(a)-kocka(b)),p=danBroj(datum)*2%red.length,arhiva=[...red.slice(p),...red.slice(0,p)];
 return {nove:nove.map(id=>zaPrikaz(id,locale,true)),arhiva,spremne:arhiva.slice(0,2).map(id=>zaPrikaz(id,locale)),trazena:izasla(trazena,datum,iz)?zaPrikaz(trazena,locale,nove.includes(trazena)):null,danas:datum,petak:petakNedelje(sve.length-1),pamti};
}
/** Podaci za tražene crtice iz arhive (app/api/crtice). Ono što još nije izašlo se ne šalje. */
export const crticeIzArhive=(ids:string[],datum:string,locale:string,iz:Izbor)=>{const sme=new Set([...ARHIVA,...raspored(nedeljaCrtice(datum),iz).flat()]);return ids.filter(id=>sme.has(id)).map(id=>zaPrikaz(id,locale))};
export const postoji=(id:string)=>id in S;
/** Sve crtice za administraciju, redom kojim ih automatika pušta (početna arhiva je na kraju). */
export const sveCrtice=()=>[...RED,...ARHIVA].map(id=>({...zaPrikaz(id,'sr-latn'),serija:serija(id),arhiva:ARHIVA.includes(id)}));
export type CrticaAdmin=ReturnType<typeof sveCrtice>[number];
export const naslovCrtice=(id:string,locale:string)=>zaPrikaz(id,locale).naslov;

/** Primeri na početnoj kartici Tajne reči: dva pokušaja i treći tek započet (ćirilicom, kao i rečnik igre). */
const PRIMERI=[{pokusaji:['ВРАТА','РОМАН'],zapoceto:'РАД',resenje:'РАДИО'},{pokusaji:['МЕТАР','ЗЕМЉА'],zapoceto:'ПЕС',resenje:'ПЕСМА'},{pokusaji:['СЛИКА','ДИНАР'],zapoceto:'РИТ',resenje:'РИТАМ'}];
export type Primer=typeof PRIMERI[number];
/** Nasumičan primer, ali nikad onaj u kome je današnja tajna reč. */
export function primerReci(danas:string):Primer{const p=PRIMERI.filter(x=>![...x.pokusaji,x.resenje].includes(danas));return p[Math.floor(Math.random()*p.length)]}
export const CRTEZI=[{src:'/crtice/pocetak-a.webp',autor:'Simon „Gee“ Giraudot'},{src:'/crtice/pocetak-b.webp',autor:'Nina Paley'},{src:'/crtice/pocetak-c.webp',autor:'Cristhian Orta'}];
export const crtez=()=>CRTEZI[Math.floor(Math.random()*CRTEZI.length)];
const LAT={ime:'Crtice',ime2:'iz života',novaCrtica:'Nova crtica svakog petka i još poneka iz arhive',novaRec:'Nova reč u ponoć',novaIgra:'Nova igra svakog ponedeljka',
 kaCrticama:'Crtice iz života',kaReci:'Tajna reč',novaDugme:'Nova crtica ove nedelje',podeli:'Podeli crticu',josNova:'I još jedna nova',opetNova:'Pogledaj opet novu',nova:'Nova',jos:['Još jedna iz arhive','I još jedna iz arhive'],kraj:'To je sve za danas.',crtez:'Crtež',kadar:'Kadar',izbor:'Izaberi: Tajna reč ili Crtice iz života'};
export type CrticeUi=typeof LAT;
export const crticeUi=(locale:string):CrticeUi=>locale==='sr-cyrl'?Object.fromEntries(Object.entries(LAT).map(([k,v])=>[k,Array.isArray(v)?v.map(latToCyr):latToCyr(v)])) as CrticeUi:LAT;
