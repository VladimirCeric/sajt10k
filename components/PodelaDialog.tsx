'use client';
// Prozor za deljenje: pokaže gotovu sliku, pa je pošalje (telefon), kopira ili sačuva (računar).
import {useEffect,useRef,useState} from 'react';
import {DOGADJAJ,linkPodele,napraviSliku,type Podela} from '@/lib/podela';
/** Međuspremnik prima samo PNG, a slika teksta je JPG. */
async function uPng(f:File):Promise<Blob>{if(f.type==='image/png')return f;const b=await createImageBitmap(f),c=document.createElement('canvas');c.width=b.width;c.height=b.height;c.getContext('2d')!.drawImage(b,0,0);return new Promise((da,ne)=>c.toBlob(x=>x?da(x):ne(new Error('png')),'image/png'))}
export default function PodelaDialog({locale}:{locale:string}){
 const cyr=locale==='sr-cyrl',t=(l:string,c:string)=>cyr?c:l;
 const ref=useRef<HTMLDialogElement>(null),[p,setP]=useState<Podela|null>(null),[slika,setSlika]=useState<{f:File;url:string}|null>(null),[poruka,setPoruka]=useState('');
 useEffect(()=>{const f=(e:Event)=>{e.preventDefault();setPoruka('');setP((e as CustomEvent<Podela>).detail)};addEventListener(DOGADJAJ,f);return()=>removeEventListener(DOGADJAJ,f)},[]);
 useEffect(()=>{if(!p)return;let ziv=true,url='';ref.current?.showModal();setSlika(null);
  napraviSliku(p,cyr).then(f=>{if(ziv){url=URL.createObjectURL(f);setSlika({f,url})}}).catch(()=>{if(ziv)setPoruka(cyr?'Слика није успела, али линк ради.':'Slika nije uspela, ali link radi.')});
  return()=>{ziv=false;if(url)URL.revokeObjectURL(url)}},[p,cyr]);
 const zatvori=()=>{ref.current?.close();setP(null);setSlika(null)};
 const pun=p?`${p.tekst}\n\n${linkPodele(p)}`:'';
 const moze=!!slika&&typeof navigator.canShare==='function'&&navigator.canShare({files:[slika.f]});
 const mozeKopija=!moze&&!!slika&&typeof ClipboardItem!=='undefined';
 async function posalji(){try{await navigator.share({files:[slika!.f],text:pun})}catch(e){if((e as Error).name!=='AbortError')setPoruka(t('Slanje nije uspelo. Sačuvaj sliku, pa je pošalji.','Слање није успело. Сачувај слику, па је пошаљи.'))}}
 async function kopirajSliku(){try{await navigator.clipboard.write([new ClipboardItem({'image/png':uPng(slika!.f)})]);setPoruka(t('Slika je kopirana.','Слика је копирана.'))}catch{setPoruka(t('Kopiranje nije uspelo. Sačuvaj sliku.','Копирање није успело. Сачувај слику.'))}}
 async function kopirajLink(){try{await navigator.clipboard.writeText(pun);setPoruka(t('Tekst i link su kopirani.','Текст и линк су копирани.'))}catch{setPoruka(linkPodele(p!))}}
 return <dialog ref={ref} className="pd" aria-labelledby="pd-h" onCancel={e=>{e.preventDefault();zatvori()}} onClick={e=>{if(e.target===ref.current)zatvori()}}>
  {p&&<><div className="pd-vrh"><h2 id="pd-h" className="sf-head">{t('Podeli','Подели')}</h2><button type="button" className="pd-x" aria-label={t('Zatvori','Затвори')} onClick={zatvori}>×</button></div>
  <div className="pd-slika">{slika&&<img src={slika.url} alt={p.tekst}/>}</div>
  <div className="pd-dugmad">
   {moze&&<button type="button" className="pd-glavno" onClick={()=>void posalji()}>{t('Pošalji sliku i link','Пошаљи слику и линк')}</button>}
   {mozeKopija&&<button type="button" onClick={()=>void kopirajSliku()}>{t('Kopiraj sliku','Копирај слику')}</button>}
   {slika&&<a href={slika.url} download={slika.f.name}>{t('Sačuvaj sliku','Сачувај слику')}</a>}
   <button type="button" onClick={()=>void kopirajLink()}>{t('Kopiraj link','Копирај линк')}</button>
  </div><p role="status">{poruka}</p></>}
 </dialog>;
}
