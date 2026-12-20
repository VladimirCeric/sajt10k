import {db} from './db';
import {latToCyr,stripMarkers} from './translit';
import {fromBelgrade} from './visibility';
/** Prekidači sajta iz Podešavanja: link u meniju za Podkast i O nama, i privremena strana umesto sajta. */
export const SW={pod:'nav_podcast',about:'nav_about',temp:'temp_on',tempTexts:'temp_texts',notice:'site_notice',snow:'snow'};
export const TEMP_DEFAULT={h:'Radio ponovo radi!',s:'Novi sajt i radio 10K stižu uskoro. Još malo strpljenja.'};
export type TempSaved={lat?:{h?:string;s?:string};cyr?:{h?:string;s?:string};date?:string;player?:boolean};
export function parseTemp(raw?:string|null):TempSaved{try{const o=JSON.parse(raw||'{}');return o&&typeof o==='object'?o:{}}catch{return {}}}
export async function getSwitches(){
 const rows=await db.setting.findMany({where:{key:{in:Object.values(SW)}}}),m=Object.fromEntries(rows.map(r=>[r.key,r.value]));
 return {pod:m[SW.pod]==='1',about:m[SW.about]!=='0',temp:m[SW.temp]==='1',saved:parseTemp(m[SW.tempTexts]),notice:parseNotice(m[SW.notice]),snow:parseNotice(m[SW.snow])};
}
/** Tekst privremene strane za dato pismo i trenutak kraja odbrojavanja (null = bez odbrojavanja ili je prošao). */
export function tempView(saved:TempSaved,locale:string){
 const cyr=locale==='sr-cyrl',h=saved.lat?.h||TEMP_DEFAULT.h,s=saved.lat?.s||TEMP_DEFAULT.s;
 const pick=(l:string|undefined,c:string|undefined,def:string)=>cyr?(c||latToCyr(l||def)):stripMarkers(l||def);
 const d=saved.date?fromBelgrade(saved.date):null,end=d&&d.getTime()>Date.now()?d.getTime():null;
 return {h:pick(saved.lat?.h,saved.cyr?.h,TEMP_DEFAULT.h),s:pick(saved.lat?.s,saved.cyr?.s,TEMP_DEFAULT.s),endMs:end,dateLocal:saved.date||''};
}

/** Obaveštenje na vrhu sajta (npr. dan žalosti): uključuje se u Podešavanjima, prikazuje se samo u zadatom periodu (beogradsko vreme). */
export type NoticeSaved={on?:boolean;lat?:string;cyr?:string;from?:string;to?:string};
export function parseNotice(raw?:string|null):NoticeSaved{try{const o=JSON.parse(raw||'{}');return o&&typeof o==='object'?o:{}}catch{return {}}}
export function noticeActive(n:NoticeSaved,now=Date.now()){
 if(!n.on||!n.lat)return false;
 const f=n.from?fromBelgrade(n.from):null,t=n.to?fromBelgrade(n.to):null;
 return (!f||f.getTime()<=now)&&(!t||now<t.getTime());
}

/** Sneg: uključen i (ako su zadati) u periodu od–do. */
export function snowActive(n:NoticeSaved,now=Date.now()){
 if(!n.on)return false;
 const f=n.from?fromBelgrade(n.from):null,t=n.to?fromBelgrade(n.to):null;
 return (!f||f.getTime()<=now)&&(!t||now<t.getTime());
}
