// Crtice iz života: strip u kartici sa Tajnom reči.
// Svakog petka stiže nova crtica (po spisku „redosled“ u crtice-podaci.json), prošlonedeljna prelazi u arhivu,
// a iz arhive se izvlače dve koje najduže nisu izašle. Sve se računa iz datuma, bez baze i bez kolačića.
import podaci from './crtice-podaci.json';
import {latToCyr} from './translit';
export const PRVI_PETAK='2027-01-08'; // do ovog dana stoji prva crtica sa spiska
export type CrticaTekst={x:number;y:number;v:number;h:string};
export type Crtica={id:string;nova:boolean;naslov:string;autor:string;izvor:string;licenca:string;licencaUrl:string;kadrovi:{src:string;w:number;h:number;tekst:CrticaTekst[]}[]};
type Zapis={n:string;a:string;i:string;l:string;u:string;k:{s:string;w:number;h:number;t:{x:number;y:number;v:number;l:string;c:string}[]}[]};
const S=podaci.stripovi as unknown as Record<string,Zapis>,RED=podaci.redosled as string[],ARHIVA=podaci.arhiva as string[];
const danBroj=(d:string)=>Math.round(Date.parse(`${d}T12:00:00Z`)/86400000);
/** Stabilan „slučajan“ broj od 0 do 1: isti za sve posetioce iste nedelje. */
const kocka=(s:string)=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return (h>>>0)/4294967296};
export const nedeljaCrtice=(datum:string)=>Math.max(0,Math.floor((danBroj(datum)-danBroj(PRVI_PETAK))/7));
/** Tri crtice za nedelju: nova i dve iz arhive. */
export function izborCrtica(nedelja:number):[string,string,string]{
 const videna=new Map<string,number>(ARHIVA.map(id=>[id,-1]));let dve:string[]=[];
 for(let n=0;n<=nedelja;n++){
  const nova=RED[n%RED.length];
  dve=[...videna].filter(([id])=>id!==nova).sort((a,b)=>a[1]-b[1]||kocka(`${n}${a[0]}`)-kocka(`${n}${b[0]}`)).slice(0,2).map(([id])=>id);
  for(const id of [nova,...dve])videna.set(id,n);
 }
 return [RED[nedelja%RED.length],dve[0],dve[1]];
}
const zaPrikaz=(id:string,locale:string,nova=false):Crtica=>{const z=S[id],cyr=locale==='sr-cyrl';
 return {id,nova,naslov:cyr?latToCyr(z.n):z.n,autor:z.a,izvor:z.i,licenca:z.l,licencaUrl:z.u,kadrovi:z.k.map(k=>({src:`/crtice/${k.s}`,w:k.w,h:k.h,tekst:k.t.map(t=>({x:t.x,y:t.y,v:t.v,h:cyr?t.c:t.l}))}))}};
/** Da li je crtica već izašla (ili je od početka u arhivi): samo takve se otvaraju preko podeljenog linka. */
export const izasla=(id:string|undefined,datum:string):id is string=>!!id&&(ARHIVA.includes(id)||RED.slice(0,nedeljaCrtice(datum)+1).includes(id));
/** Crtice za karticu. Ko dođe preko podeljenog linka (?crtica=…), prvo vidi baš tu, pa novu i jednu iz arhive. */
export function crticeZa(datum:string,locale:string,trazena?:string){
 const tri:string[]=izborCrtica(nedeljaCrtice(datum)),nova=tri[0];
 const red=izasla(trazena,datum)?[trazena,...tri.filter(id=>id!==trazena)].slice(0,3):tri;
 return red.map(id=>zaPrikaz(id,locale,id===nova));
}
export const naslovCrtice=(id:string,locale:string)=>zaPrikaz(id,locale).naslov;

/** Primeri na početnoj kartici Tajne reči: dva pokušaja i treći tek započet (ćirilicom, kao i rečnik igre). */
const PRIMERI=[{pokusaji:['ВРАТА','РОМАН'],zapoceto:'РАД',resenje:'РАДИО'},{pokusaji:['МЕТАР','ЗЕМЉА'],zapoceto:'ПЕС',resenje:'ПЕСМА'},{pokusaji:['СЛИКА','ДИНАР'],zapoceto:'РИТ',resenje:'РИТАМ'}];
export type Primer=typeof PRIMERI[number];
/** Nasumičan primer, ali nikad onaj u kome je današnja tajna reč. */
export function primerReci(danas:string):Primer{const p=PRIMERI.filter(x=>![...x.pokusaji,x.resenje].includes(danas));return p[Math.floor(Math.random()*p.length)]}
export const CRTEZI=[{src:'/crtice/pocetak-a.webp',autor:'Simon „Gee“ Giraudot'},{src:'/crtice/pocetak-b.webp',autor:'Nina Paley'},{src:'/crtice/pocetak-c.webp',autor:'Cristhian Orta'}];
export const crtez=()=>CRTEZI[Math.floor(Math.random()*CRTEZI.length)];
const LAT={ime:'Crtice',ime2:'iz života',novaCrtica:'Nova crtica svakog petka',novaRec:'Nova reč u ponoć',novaIgra:'Nova igra svakog ponedeljka',
 kaCrticama:'Crtice iz života',kaReci:'Tajna reč',novaDugme:'Nova crtica ove nedelje',podeli:'Podeli crticu',jos:['Još jedna iz arhive','I još jedna iz arhive'],kraj:'To je sve do petka.',crtez:'Crtež',kadar:'Kadar',izbor:'Izaberi: Tajna reč ili Crtice iz života'};
export type CrticeUi=typeof LAT;
export const crticeUi=(locale:string):CrticeUi=>locale==='sr-cyrl'?Object.fromEntries(Object.entries(LAT).map(([k,v])=>[k,Array.isArray(v)?v.map(latToCyr):latToCyr(v)])) as CrticeUi:LAT;
