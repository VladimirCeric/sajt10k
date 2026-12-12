'use client';
import {usePathname} from 'next/navigation';
/** Traka sa obaveštenjem na vrhu sajta (Podešavanja → Obaveštenje). U administraciji se ne prikazuje. */
export default function NoticeBar({lat,cyr}:{lat:string;cyr:string}){
 const path=usePathname()??'';
 if(path.startsWith('/admin'))return null;
 return <div className="notice-bar" role="status">{path.startsWith('/sr-cyrl')?cyr:lat}</div>;
}
