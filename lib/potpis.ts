import {cyrToLat,stripMarkers} from './translit';
/** Potpis uz najavu: dizajneri zvuka i rečenica voditelja.
 *  Čuva se u tabeli Setting (ključ po emisiji i danu), pa baza ne traži nova polja.
 *  Voditelji ostaju u Episode.host kao i do sada („Ime Prezime i Ime Prezime“). */
export type Potpis={sound:string[];quote:string};
export type Osoba={id:string;name:string;imageUrl:string|null;link:boolean};
export type PotpisOsoba={name:string;imageUrl:string|null;href:string|null;known:boolean};
export const POTPIS='potpis:';
export const QUOTE_MAX=80,OPIS_TRI_REDA=225;
export const potpisKey=(showId:string,date:string)=>`${POTPIS}${showId}:${date}`;
export function parsePotpis(v?:string|null):Potpis{
 try{const x=JSON.parse(v||'{}');return {sound:Array.isArray(x.sound)?x.sound.filter((s:unknown):s is string=>typeof s==='string'):[],quote:typeof x.quote==='string'?x.quote:''}}catch{return {sound:[],quote:''}}}
export const splitNames=(s:string)=>s.split(/ (?:i|и) |, /).map(x=>x.trim()).filter(Boolean);
const norm=(s:string)=>stripMarkers(cyrToLat(s)).trim().toLowerCase().replace(/^dr\.?\s+/,''); // titula ne smeta poređenju
/** U potpisu uz emisiju glavni urednik piše bez „dr“ (na „O nama“ titula ostaje). */
export const potpisIme=(n:string)=>n.replace(/^(dr|др)\.?\s+(?=(Vladimir Cerić|Владимир Церић))/i,'');
/** Ugrađene slike uredništva za potpis; na „O nama“ se ne vide. Slika otpremljena u adminu ima prednost. */
const SLIKE:Record<string,string>={'vladimir cerić':'/ekipa/vladimir-ceric.jpg','sanela petković':'/ekipa/sanela-petkovic.jpg','stefan šućurović':'/ekipa/stefan-sucurovic.jpg'};
export const slikaPotpisa=(n:string)=>SLIKE[norm(n)]??null;
export const findPerson=(name:string,people:Osoba[])=>people.find(p=>norm(p.name)===norm(name));
/** Samo za admin: „Ivan“ postaje „Ivan Bisić“ ako je u ekipi jedini Ivan. */
export function fullName(name:string,people:Osoba[]){
 const p=findPerson(name,people);if(p)return p.name;
 const same=people.filter(x=>norm(x.name).split(' ')[0]===norm(name));return same.length===1?same[0].name:name}
