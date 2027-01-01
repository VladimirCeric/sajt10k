'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
/** Meni administracije: pet glavnih oblasti; podmeni oblasti se vidi tek kad si u njoj. Adrese strana su iste kao ranije. */
const SECTIONS:Array<{label:string;items:Array<[string,string]>}>=[
 {label:'Program',items:[['/admin/schedule','Program'],['/admin/shows','Emisije']]},
 {label:'Najave',items:[['/admin/najave','Najave'],['/admin/pregled','Pregled najava']]},
 {label:'Tekstovi',items:[['/admin/posts','Tekstovi']]},
 {label:'Podkast',items:[['/admin/podkast','Podkast']]},
 {label:'Podešavanja',items:[['/admin/settings','Opšte'],['/admin/o-nama','O nama'],['/admin/vreme','Vreme'],['/admin/igra-nedelje','Igra nedelje'],['/admin/crtice','Crtice']]},
];
const hit=(path:string,href:string)=>path===href||path.startsWith(href+'/');
export default function AdminNav({right}:{right?:React.ReactNode}){
 const path=usePathname()??'';
 const cur=SECTIONS.find(s=>s.items.some(([h])=>hit(path,h)));
 return <div className="adm-navw">
  <nav className="adm-nav" aria-label="Administracija">{SECTIONS.map(s=>{const on=s===cur;return <Link key={s.label} href={s.items[0][0]} className={'adm-a adm-top'+(on?' on':'')} aria-current={on?'true':undefined}>{s.label}</Link>})}</nav>
  <div className="adm-row2">{cur&&cur.items.length>1?<nav className="adm-sub" aria-label={cur.label}>{cur.items.map(([href,label])=>{const on=hit(path,href);return <Link key={href} href={href} className={'adm-s'+(on?' on':'')} aria-current={on?'page':undefined}>{label}</Link>})}</nav>:<span/>}{right}</div>
 </div>; // drugi red uvek postoji (podmeni levo, sajt i odjava desno), pa meni ne skače
}
