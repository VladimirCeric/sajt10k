// Deljenje sa slikom. Igra, crtica ili tekst pozove podeli(…), a PodelaDialog na naslovnoj napravi sliku i ponudi dugmad.
// Ako prozora nema (igra ubačena negde drugde), podeli() vraća false i igra kopira tekst kao i ranije.
import type {Crtica} from '@/lib/crtice';
type Osnovno={naslov:string;tekst:string;/** npr. „igra=pong“ */upit:string;/** npr. „igre“ */sidro:string};
export type Podela=Osnovno&({vrsta:'igra';id:string;rezultat:string;opis:string;redovi?:string[][]}|{vrsta:'crtica';crtica:Crtica}|{vrsta:'tekst';slika:string|null});
export const DOGADJAJ='radio10k:podeli';
export const podeli=(p:Podela)=>!window.dispatchEvent(new CustomEvent(DOGADJAJ,{detail:p,cancelable:true}));

const SAJT='10k.viser.edu.rs',NASLOV="'Montserrat Alternates'",TEKST="'Inter Variable'",STRIP="'Shantell 10k'",PINK='#e879c9',SIVA='#9aa1bd',TAMNA='#141831';
const ucitaj=(src:string)=>new Promise<HTMLImageElement>((da,ne)=>{const i=new Image();i.onload=()=>da(i);i.onerror=()=>ne(new Error(src));i.src=src});
const font=async(f:string,t:string)=>{try{await document.fonts.load(f,t)}catch{}};
type Ctx=CanvasRenderingContext2D;
const zaobljen=(c:Ctx,x:number,y:number,w:number,h:number,r:number)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
/** Naslov u dve boje: delovi razdvojeni sa | idu naizmenično belo pa pink. Sužava se ako ne staje. */
async function dvobojno(c:Ctx,t:string,x:number,y:number,vel:number,max:number){
 const d=t.split('|');await font(`600 ${vel}px ${NASLOV}`,t);c.textAlign='left';
 const f=(v:number)=>{c.font=`600 ${v}px ${NASLOV}`;return c.measureText(d.join('')).width};let v=vel;while(f(v)>max&&v>30)v-=2;
 for(const [i,s] of d.entries()){c.fillStyle=i%2?PINK:'#fff';c.fillText(s,x,y);x+=c.measureText(s).width}
}
function prelom(c:Ctx,t:string,max:number){const r:string[]=[];let s='';for(const w of t.split(/\s+/)){const n=s?s+' '+w:w;if(s&&c.measureText(n).width>max){r.push(s);s=w}else s=n}if(s)r.push(s);return r}
async function platno(w:number,h:number){const p=document.createElement('canvas');p.width=w;p.height=h;const c=p.getContext('2d')!;c.fillStyle=TAMNA;c.fillRect(0,0,w,h);c.textBaseline='alphabetic';return {p,c}}
async function logo(c:Ctx,x:number,y:number,w:number){try{const l=await ucitaj('/logo-radio-10k.svg');c.drawImage(l,x,y,w,w*172/332)}catch{}}
async function podnozje(c:Ctx,w:number,h:number,levo:string){
 await font(`600 30px ${TEKST}`,levo+SAJT);c.font=`600 30px ${TEKST}`;c.fillStyle='#fff';c.textAlign='right';c.fillText(SAJT,w-60,h-56);
 c.textAlign='left';c.fillStyle=SIVA;c.fillText(levo,60,h-56);
}

async function slikaIgre(p:Extract<Podela,{vrsta:'igra'}>,cyr:boolean){
 const W=1080,H=1350,{p:pl,c}=await platno(W,H);
 await dvobojno(c,p.naslov,60,140,84,690);await logo(c,W-60-190,58,190);
 const y0=215,vis=690;
 if(p.redovi){ // Tajna reč: samo boje, bez slova, da se rešenje ne otkrije
  const a=104,g=12,n=p.redovi.length,sir=5*a+4*g,x=(W-sir)/2,y=y0+(vis-(n*a+(n-1)*g))/2,B:Record<string,string>={correct:'#287a64',present:'#c5a456',absent:'#2c3254'};
  p.redovi.forEach((r,i)=>r.forEach((m,j)=>{c.fillStyle=B[m]??B.absent;zaobljen(c,x+j*(a+g),y+i*(a+g),a,a,14);c.fill()}));
 }else{try{const s=await ucitaj(`/podela/tabla-${p.id}.webp`),k=Math.min((W-120)/s.width,vis/s.height),w=s.width*k,h=s.height*k,x=(W-w)/2,y=y0+(vis-h)/2;
  c.save();zaobljen(c,x,y,w,h,18);c.clip();c.drawImage(s,x,y,w,h);c.restore()}catch{}}
 await font(`600 160px ${NASLOV}`,p.rezultat);c.textAlign='center';c.fillStyle='#fff';c.font=`600 160px ${NASLOV}`;c.fillText(p.rezultat,W/2,1085);
 await font(`500 40px ${TEKST}`,p.opis);c.font=`500 40px ${TEKST}`;c.fillStyle='#c3c8de';c.fillText(p.opis,W/2,1160);
 await podnozje(c,W,H,cyr?'Можеш ли боље?':'Možeš li bolje?');return pl;
}

async function nacrtajKadar(c:Ctx,k:Crtica['kadrovi'][number],x:number,y:number,w:number){
 const h=w*k.h/k.w;c.drawImage(await ucitaj(k.src),x,y,w,h);
 const d=document.createElement('div');
 for(const t of k.tekst){
  d.innerHTML=t.h.replace(/<br\s*\/?>/g,'\n');const i=d.querySelector('i'),redovi=(d.textContent??'').split('\n').map(s=>s.trim()),v=t.v*w/100,lh=v*(i?(i.style.lineHeight?1.1:1.4):1.22);
  await font(`700 ${v}px ${STRIP}`,redovi.join(''));c.save();c.translate(x+t.x*w/100,y+t.y*h/100);
  if(i){const m=new DOMMatrix(i.style.transform||'rotate(4deg) skewX(-9deg)');c.transform(m.a,m.b,m.c,m.d,m.e,m.f)}
  c.font=`700 ${v}px ${STRIP}`;c.fillStyle='#eceaf8';c.textAlign='center';c.textBaseline='middle';redovi.forEach((r,n)=>c.fillText(r,0,(n-(redovi.length-1)/2)*lh+v*.04));c.restore();
 }
}
async function slikaCrtice(p:Extract<Podela,{vrsta:'crtica'}>,cyr:boolean){
 const W=1080,K=p.crtica.kadrovi,kol=K.length>1?2:1,g=20,ivica=60,vrh=185,dno=175,puno=W-2*ivica;
 const sir=kol>1?(puno-g)/2:Math.min(puno,1250*K[0].w/K[0].h),redovi:typeof K[]=[];for(let i=0;i<K.length;i+=kol)redovi.push(K.slice(i,i+kol));
 const vis=redovi.map(r=>Math.max(...r.map(k=>sir*k.h/k.w))),H=Math.round(vrh+vis.reduce((a,b)=>a+b,0)+(redovi.length-1)*g+dno);
 const {p:pl,c}=await platno(W,H);await dvobojno(c,cyr?'ЦРТИЦЕ |из живота':'CRTICE |iz života',ivica,118,58,740);await logo(c,W-ivica-170,48,170);
 let y=vrh;for(const [i,r] of redovi.entries()){let x=(W-(r.length*sir+(r.length-1)*g))/2;for(const k of r){await nacrtajKadar(c,k,x,y,sir);x+=sir+g}y+=vis[i]+g}
 c.textBaseline='alphabetic';const potpis=`${cyr?'Цртеж':'Crtež'}: ${p.crtica.autor}, ${p.crtica.licenca} · ${cyr?'превод и обрада':'prevod i obrada'}: Radio 10k`;
 await font(`500 24px ${TEKST}`,potpis);c.font=`500 24px ${TEKST}`;c.fillStyle=SIVA;c.textAlign='left';c.fillText(potpis,ivica,H-104);
 await podnozje(c,W,H,cyr?'Нова сваког петка':'Nova svakog petka');return pl;
}

async function slikaTeksta(p:Extract<Podela,{vrsta:'tekst'}>,cyr:boolean){
 const W=1080,H=1350,{p:pl,c}=await platno(W,H);let dno=250;
 if(p.slika)try{const s=await ucitaj(p.slika),h=760,k=Math.max(W/s.width,h/s.height);c.save();c.beginPath();c.rect(0,0,W,h);c.clip();c.drawImage(s,(W-s.width*k)/2,(h-s.height*k)/2,s.width*k,s.height*k);c.restore();
  const g=c.createLinearGradient(0,h-240,0,h);g.addColorStop(0,'#14183100');g.addColorStop(1,TAMNA);c.fillStyle=g;c.fillRect(0,h-240,W,241);dno=h}catch{}
 const rub=cyr?'ЛЕВО ОД АЛБУКЕРКИЈА':'LEVO OD ALBUKERKIJA';await font(`700 28px ${TEKST}`,rub);c.font=`700 28px ${TEKST}`;c.fillStyle=PINK;c.textAlign='left';c.fillText(rub,60,dno+50);
 await font(`600 80px ${NASLOV}`,p.naslov);let v=84,r:string[]=[];do{v-=4;c.font=`600 ${v}px ${NASLOV}`;r=prelom(c,p.naslov,W-120)}while((r.length*v*1.14>H-dno-250||r.some(x=>c.measureText(x).width>W-120))&&v>34);
 c.fillStyle='#fff';r.forEach((x,i)=>c.fillText(x,60,dno+70+v+i*v*1.14));
 await podnozje(c,W,H,'');await logo(c,60,H-56-84,162);return pl;
}
/** PNG slika za deljenje. */
export async function napraviSliku(p:Podela,cyr:boolean):Promise<File>{
 const pl=p.vrsta==='igra'?await slikaIgre(p,cyr):p.vrsta==='crtica'?await slikaCrtice(p,cyr):await slikaTeksta(p,cyr);
 const jpg=p.vrsta==='tekst',b=await new Promise<Blob|null>(r=>pl.toBlob(r,jpg?'image/jpeg':'image/png',.9));if(!b)throw new Error('slika');
 return new File([b],`radio-10k-${p.upit.split('=')[1].replace(/[^a-z0-9-]/gi,'')}.${jpg?'jpg':'png'}`,{type:b.type});
}
export const linkPodele=(p:Podela)=>`${location.origin}${location.pathname}?${p.upit}#${p.sidro}`;
