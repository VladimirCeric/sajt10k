'use client';
import {useState} from 'react';
/** Dugme koje kopira tekst u klipbord (Pregled najava). */
export default function CopyText({text}:{text:string}){
 const [ok,setOk]=useState(false);
 return <button type="button" className="pill" style={{fontSize:13,padding:'4px 12px'}} onClick={async()=>{try{await navigator.clipboard.writeText(text);setOk(true);setTimeout(()=>setOk(false),1500)}catch{}}}>{ok?'Kopirano ✓':'Kopiraj'}</button>;
}
