'use client';
import {useEffect,useRef,useState,type CSSProperties} from 'react';
export default function GameCard({sub,children}:{sub:string;children:React.ReactNode}){
 const ref=useRef<HTMLElement>(null);const [active,setActive]=useState(false);
 useEffect(()=>{const on=(e:Event)=>setActive(!!ref.current&&ref.current.contains(e.target as Node));
  document.addEventListener('pointerdown',on);document.addEventListener('focusin',on);
  return()=>{document.removeEventListener('pointerdown',on);document.removeEventListener('focusin',on)}},[]);
 // „sub“ je sitan red ispod naslova igre (site.css ga dodaje kroz --sub, pa igre ne moraju da ga znaju).
 return <article ref={ref} className={'s-game s-game-sub'+(active?' is-active':'')} style={{'--sub':JSON.stringify(sub)} as CSSProperties}>{children}</article>
}
