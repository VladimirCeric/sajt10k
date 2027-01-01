import IgraIliCrtica from '@/components/IgraIliCrtica';
import {paketCrtica,crticeUi,crtez,primerReci} from '@/lib/crtice';
import {dailyAnswer} from '@/lib/tajna-rec/engine.mjs';
import tajnaRaspored from '@/public/tajna-rec/schedule.json';
import {gameById} from '@/lib/games';
import {weeklyGame} from '@/lib/weekly-game';
import {liveWhere} from '@/lib/visibility';
import {toScript} from '@/lib/translit';
import Albukerki,{type AlbText} from '@/components/Albukerki';
import {albUi} from '@/lib/albukerki-ui';
import {parseBody,countWords,readTimeLabel,type BodyImage} from '@/lib/text-body';
import {stripMarkers} from '@/lib/translit';
import {findPerson,parsePotpis,potpisIme,potpisKey,slikaPotpisa,splitNames,type Osoba,type PotpisOsoba} from '@/lib/potpis';
import ProgramTable from '@/components/ProgramTable';
import GameCard from '@/components/GameCard';
import TodayProgram,{type TodayItem} from '@/components/TodayProgram';
import HomeWeather from '@/components/HomeWeather';
import CardFx,{type FxKind} from '@/components/CardFx';
import {musicVibe,nightScene} from '@/lib/fx-vibe';
import {parseOverrides,WEATHER_KEY} from '@/lib/weather';
import {getUser} from '@/lib/auth';
import {db} from '@/lib/db';import {localeOf,localized,ui} from '@/lib/i18n';import {belgradeParts,expandDay,localDateOffset} from '@/lib/schedule';
import type {Metadata} from 'next';
import PodelaDialog from '@/components/PodelaDialog';
import {izasla,naslovCrtice,procitajIzbor,IZBOR_KEY} from '@/lib/crtice';
import {adresaSajta} from '@/lib/adresa';
export const dynamic='force-dynamic';

type Upit={tekst?:string;pregled?:string;crtica?:string;igra?:string};
/** Slika, naslov i opis koje društvene mreže i aplikacije za poruke prikazuju uz podeljeni link. */
export async function generateMetadata({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<Upit>}):Promise<Metadata>{
 const {tekst,crtica,igra}=await searchParams,locale=localeOf((await params).locale),cyr=locale==='sr-cyrl',osnova=await adresaSajta(),danas=belgradeParts(new Date()).date;
 const kartica=(title:string,description:string,slika:string,alt=title):Metadata=>({title,description,openGraph:{title,description,siteName:'Radio 10k',type:'website',locale:cyr?'sr_Cyrl_RS':'sr_Latn_RS',images:[{url:slika.startsWith('http')?slika:osnova+slika,width:1200,height:630,alt}]},twitter:{card:'summary_large_image'}});
 const opis=cyr?'Студентски интернет радио ВИШЕР-а':'Studentski internet radio VIŠER-a',slika=(ime:string)=>`/podela/${ime}-${cyr?'cir':'lat'}.jpg`;
 if(tekst){const p=await db.post.findFirst({where:{slug:tekst,state:'PUBLISHED',date:{not:null,lte:danas}},include:{translations:true}});
  if(p){const tr=localized(p.translations,locale),m=kartica(stripMarkers(tr?.title??p.slug),stripMarkers(tr?.lead??'')||albUi(locale).title,p.imageUrl?`/_next/image?url=${encodeURIComponent(p.imageUrl)}&w=1200&q=75`:slika('radio-10k'));
   if(p.imageUrl&&m.openGraph)m.openGraph.images=[{url:`${osnova}/_next/image?url=${encodeURIComponent(p.imageUrl)}&w=1200&q=75`}];return m}}
 const c=crticeUi(locale);
 if(crtica&&izasla(crtica,danas,procitajIzbor((await db.setting.findUnique({where:{key:IZBOR_KEY}}))?.value)))return kartica(naslovCrtice(crtica,locale),`${c.ime} ${c.ime2} · Radio 10k`,slika(`crtica-${crtica}`));
 const g=gameById(igra);
 if(g||igra==='tajna-rec')return kartica(g?(cyr?g.name.cyr:g.name.lat):c.kaReci,cyr?'Играј док слушаш Радио 10k':'Igraj dok slušaš Radio 10k',slika(`igra-${g?g.id:'tajna-rec'}`));
 return kartica('Radio 10K | VIŠER',opis,slika('radio-10k'));
}

const stroke={fill:'none',stroke:'#c3c8de',strokeWidth:1.3,strokeLinecap:'round' as const,strokeLinejoin:'round' as const};
function Info({icon,k,v,d,x,src,fx}:{icon:React.ReactNode;k:string;v:string;d:string;x?:string;src?:React.ReactNode;fx?:{kind:FxKind;order:number}}){
 return <article className="sc4 s-info">{fx&&<CardFx kind={fx.kind} order={fx.order}/>}{icon}<div><div className="kr"><span className="k">{k}</span>{src&&<span className="src">{src}</span>}</div><p className="v">{v}</p><p className="d">{d}</p>{x&&<p className="x">{x}</p>}</div></article>;
}

export default async function Home({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<Upit>}){
 const {tekst,pregled,crtica,igra}=await searchParams;
 const locale=localeOf((await params).locale),t=ui[locale],real=belgradeParts(new Date());
 // Pregled za izabrani dan: samo prijavljen administrator (?pregled=GGGG-MM-DD); vide se i nacrti.
 const pv=pregled&&/^\d{4}-\d{2}-\d{2}$/.test(pregled)&&await getUser()?pregled:null;
 const bp=pv?{...real,date:pv,day:new Date(`${pv}T12:00:00Z`).getUTCDay(),minute:0}:real;
 const vis=pv?{}:liveWhere(new Date());
 const slots=await db.scheduleSlot.findMany({where:{enabled:true,dayOfWeek:bp.day,show:{active:true}},include:{show:{include:{translations:true}}},orderBy:{startMinute:'asc'}});
 const ex=await db.scheduleException.findMany({where:{date:bp.date}});
 const occ=expandDay(slots,bp.date,bp.day,locale,ex);
 const cur=occ.find(x=>x.start<=bp.minute&&x.end>bp.minute)??occ.find(x=>x.start>bp.minute);
 const found=cur?slots.findIndex(s=>cur.key.startsWith(`${s.id}:`)):-1;
 const now=new Date();
 const episodes=await db.episode.findMany({where:{airDate:bp.date,...vis},include:{translations:true}});
 const slotShows=new Set(slots.map(s=>s.showId));
 const extraEps=episodes.filter(e=>!slotShows.has(e.showId)&&!e.skip);
 const extraShows=extraEps.length?await db.show.findMany({where:{id:{in:extraEps.map(e=>e.showId)}},include:{translations:true}}):[];
 const featWhere={...vis};
 const [special,night,choice,wxRow]=await Promise.all([
  db.dayFeature.findFirst({where:{kind:'special',date:bp.date,...featWhere},include:{translations:true}}),
  db.dayFeature.findFirst({where:{kind:'night',date:{lte:bp.date},...featWhere},orderBy:{date:'desc'},include:{translations:true}}),
  db.weeklyGameChoice.findUnique({where:{weekStart:localDateOffset(bp.date,-((bp.day+6)%7))}}),
  db.setting.findUnique({where:{key:WEATHER_KEY}})]); // komentari za vreme iz admina (Vreme)
 // Poslednja tri objavljena teksta (datum je stigao); „Mesto na sajtu“ iz admina može da ih rasporedi ručno.
 const liveP={...(pv?{}:{state:'PUBLISHED' as const}),date:{not:null,lte:bp.date}};
 const [recent,pinned]=await Promise.all([
  db.post.findMany({where:liveP,include:{translations:true},orderBy:[{date:'desc'},{createdAt:'desc'}],take:3}),
  db.post.findMany({where:{...liveP,position:{in:[1,2,3]}},include:{translations:true},orderBy:[{date:'desc'},{createdAt:'desc'}]})]);
 const pool=[...pinned,...recent.filter(r=>!pinned.some(p=>p.id===r.id))];
 const placed:(typeof pool[number]|null)[]=[null,null,null];
 for(const p of pinned)if(p.position&&!placed[p.position-1])placed[p.position-1]=p;
 const restP=pool.filter(p=>!placed.includes(p)).sort((a,b)=>(b.date??'').localeCompare(a.date??''));
 const postRows=placed.map(p=>p??restP.shift()??null).filter((p):p is typeof pool[number]=>!!p);
 // Podeljen link ka starijem tekstu koji više nije među poslednja tri: učitaj i njega.
 if(tekst&&!postRows.some(p=>p.slug===tekst)){const stariji=await db.post.findFirst({where:{...liveP,slug:tekst},include:{translations:true}});if(stariji)postRows.push(stariji)}
 const texts:AlbText[]=postRows.map(pr=>{const tr=pr.translations.find(x=>x.locale===locale)??pr.translations.find(x=>x.locale==='sr-latn')??pr.translations[0];
  let imgs:BodyImage[]=[];try{imgs=(JSON.parse(pr.bodyImages) as BodyImage[]).map(im=>({...im,alt:toScript(im.alt??'',locale)}))}catch{}
  const [py,pm,pd]=(pr.date??bp.date).split('-').map(Number),body=stripMarkers(tr?.body??'');
  return {slug:pr.slug,dateLabel:`${pd}. ${pm}. ${py}.`,read:readTimeLabel(countWords(body),locale),title:stripMarkers(tr?.title??pr.slug),lead:stripMarkers(tr?.lead??''),
   img:pr.imageUrl,imgAlt:pr.imageAlt,author:pr.author,blocks:parseBody(body,imgs).map(b=>b.t==='h'?{...b,text:stripMarkers(b.text)}:b)}});
 const up=(x:string)=>x.toLocaleUpperCase(locale==='sr-cyrl'?'sr-Cyrl':'sr-Latn');
 type Row={item:TodayItem;at:number;slotId?:string};
 // Potpis: ime se povezuje sa osobom na „O nama“; ako je nema (gost, samo ime), ostaje običan tekst.
 const [people,potRows]=await Promise.all([db.person.findMany({where:{active:true,kind:{in:['STUDENT','EDITOR','CHIEF']}},include:{translations:true}}),
  db.setting.findMany({where:{key:{in:episodes.map(e=>potpisKey(e.showId,e.airDate!))}}})]);
 const ekipa:Osoba[]=people.map(p=>({id:p.id,name:localized(p.translations,'sr-latn')?.name??'',imageUrl:p.imageUrl,link:p.kind==='STUDENT'})),potpisi=new Map(potRows.map(x=>[x.key,x.value]));
 const osoba=(n:string):PotpisOsoba=>{const p=findPerson(n,ekipa),img=p?.imageUrl??slikaPotpisa(n);return {name:toScript(potpisIme(n),locale),imageUrl:img,href:p?.link?`/${locale}/about#osoba-${p.id}`:null,known:!!p||!!img}};
 const mk=(id:string,show:{icon:string;imageUrl:string|null;slug:string;translations:{locale:string;title:string;description:string}[]},ep:typeof episodes[number]|undefined,startMinute:number):Row=>{
  const sh=localized(show.translations,locale),et=ep?localized(ep.translations,locale):undefined,at=ep?.slotMinute??startMinute;
  const minute=`.${String(at).padStart(2,'0')}`,title=sh?.title??show.slug,pot=parsePotpis(ep?potpisi.get(potpisKey(ep.showId,ep.airDate!)):null),hosts=splitNames(ep?.host??'').map(osoba);
  return {at,slotId:id,item:{id,minute,title,icon:show.icon,thumb:show.imageUrl,img:ep?.imageUrl??show.imageUrl,
   label:`${minute} · ${up(title)}`,epTitle:et?.title??title,text:(et?.description||sh?.description)??'',
   epNo:ep?.episodeNo?`${t.epNo} ${ep.episodeNo}`:'',hosts,sounds:pot.sound.map(osoba),
   hostLabel:hosts.length>1?(locale==='sr-cyrl'?'Воде':'Vode'):t.host,soundLabel:locale==='sr-cyrl'?'Звук':'Zvuk',quote:pot.quote?toScript(pot.quote,locale):''}};
 };
 const rows:Row[]=[...slots.map(sl=>({sl,ep:episodes.find(e=>e.showId===sl.showId)})).filter(x=>!x.ep?.skip).map(x=>mk(x.sl.id,x.sl.show,x.ep,x.sl.startMinute)),
  ...extraEps.flatMap(e=>{const sh=extraShows.find(x=>x.id===e.showId);return sh?[mk(e.id,sh,e,0)]:[]})].sort((a,b)=>a.at-b.at);
 const items=rows.map(r=>r.item);
 const initial=Math.max(0,rows.findIndex(r=>r.slotId===(found>=0?slots[found].id:'')));
 const [y,m,d]=bp.date.split('-').map(Number),dateText=`${t.days[bp.day]}, ${d}. ${t.months[m-1]} ${y}.`;
 const crtIzbor=procitajIzbor((await db.setting.findUnique({where:{key:IZBOR_KEY}}))?.value); // ručni izbor crtica iz admina
 const wk1=weeklyGame(bp.date),wk0=choice&&gameById(choice.game)?{game:choice.game,until:localDateOffset(localDateOffset(bp.date,-((bp.day+6)%7)),6)}:wk1,wk=wk0,cui=crticeUi(locale);
 return <>
  {pv&&<div role="status" style={{background:'#dc5cf7',color:'#120b1b',padding:'10px 16px',textAlign:'center',fontWeight:700}}>Pregled sajta za {dateText} · vide se i nacrti, ovo ne vide posetioci · <a href={`/admin/najave?date=${pv}`} style={{textDecoration:'underline'}}>nazad u administraciju</a> · <a href={`/${locale}`} style={{textDecoration:'underline'}}>izađi iz pregleda</a></div>}
  <section id="danas" aria-labelledby="danas-h" className="s-today">
   <div className="sg s-today-grid">
    <TodayProgram items={items} initial={initial} t={{title:t.today,hint:t.todayHint,group:t.todayGroup,next:t.nextShow,empty:t.noToday}}/>
    <HomeWeather locale={locale} label={t.nowIn} dateText={dateText} overrides={parseOverrides(wxRow?.value)}/>
    {special&&<Info fx={{kind:musicVibe(localized(special.translations,'sr-latn')?.title??''),order:1}} k={t.special} v={localized(special.translations,locale)?.title??''} d={localized(special.translations,locale)?.text??''} icon={<svg width="44" height="44" viewBox="0 0 24 24" {...stroke} aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>}/>}
    {night&&<Info fx={{kind:nightScene(localized(night.translations,'sr-latn')?.title??'',localized(night.translations,'sr-latn')?.text??''),order:2}} k={t.night} v={localized(night.translations,locale)?.title??''} d={localized(night.translations,locale)?.text??''} icon={<svg width="44" height="44" viewBox="0 0 24 24" {...stroke} aria-hidden="true"><path d="M9 3.5a8.5 8.5 0 1 0 11.5 11.5A9.5 9.5 0 0 1 9 3.5z"/></svg>}/>}
   </div>
  </section>
  <section id="igre" aria-labelledby="igre-h" className="s-games">
  <h2 id="igre-h" className="sf-head">{t.games}</h2>
  <div className="s-games-grid">
   <IgraIliCrtica locale={locale} ui={cui} paket={paketCrtica(bp.date,locale,crtIzbor,crtica,!pv)} pocetni={izasla(crtica,bp.date,crtIzbor)?'crtice':igra==='tajna-rec'?'rec':'izbor'} primer={primerReci(dailyAnswer(tajnaRaspored,bp.date))} crtez={crtez()}/>
   <GameCard sub={cui.novaIgra}>{(()=>{const G=(gameById(wk.game)??gameById(wk1.game))!.Component;return <G locale={locale} autoHelp={false}/>})()}</GameCard>
  </div>
 </section>
 {texts.length>0&&<Albukerki texts={texts} initial={tekst??''} locale={locale} ui={albUi(locale)}/>}
 <ProgramTable locale={locale} days={t.days}/>
 <PodelaDialog locale={locale}/>
 </>}
