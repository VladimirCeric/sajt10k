// Deljenje sa slikom. Igra, crtica ili tekst pozove podeli(…), a PodelaDialog na naslovnoj napravi sliku i ponudi dugmad.
// Ako prozora nema (igra ubačena negde drugde), podeli() vraća false i igra kopira tekst kao i ranije.
import type {Crtica} from '@/lib/crtice';
type Osnovno={naslov:string;tekst:string;/** npr. „igra=pong“ */upit:string;/** npr. „igre“ */sidro:string};
/** Kartica igre „Izvini, Milka!“: odštampan račun, a kazna i zbir su dopisani rukom. */
type StavkaRacuna={ime:string;iznos:string;sitno?:string};
export type Racun={naslov:string;razlog:string;redovi:string[][];kazna:StavkaRacuna;ukupno:StavkaRacuna;potpis:string};
/** Jedno polje table, onako kako ga igrač vidi: mesto, boje, ugao, tekst ili ikona. */
export type Polje={x:number;y:number;w:number;h:number;r:number;b:string;iv:string;di:number;t:string;vel:number;bt:string;crta:boolean;svg:string};
/** Snima sva polja sa oznakom data-polje, pa slika za deljenje uvek izgleda kao tabla u igri. */
export const snimiTablu=(el:HTMLElement|null):Polje[]=>!el?[]:[...el.querySelectorAll<HTMLElement>('[data-polje]')].map(e=>{const k=e.getBoundingClientRect(),c=getComputedStyle(e),i=e.querySelector('svg');
 return {x:k.left,y:k.top,w:k.width,h:k.height,r:c.borderTopLeftRadius.includes('%')?k.width/2:parseFloat(c.borderTopLeftRadius)||0,b:c.backgroundColor,iv:c.borderTopColor,di:parseFloat(c.borderTopWidth)||0,t:i?'':(e.textContent??''),vel:parseFloat(c.fontSize),bt:c.color,crta:c.textDecorationLine.includes('line-through'),svg:i?i.outerHTML.replace(/currentColor/g,c.color):''}});
/** Kartica igre „U istom ritmu“: šest likova umesto slike table. isecak je x, y, širina i visina na slici. */
export type Karta={slika:string;isecak:number[];ogledalo:boolean;boja:string};
export type Podela=Osnovno&({vrsta:'igra';id:string;rezultat:string;opis:string;redovi?:string[][];racun?:Racun;ekipa?:Karta[];/** 2048: tabla na kraju partije, 4 × 4, nula je prazno polje */polja2048?:number[][];/** Sudoku: rešena tabla i polja koja su bila zadata (0 je prazno) */sudoku?:{vals:number[];zadato:number[]};/** stvarna tabla igrača, iz snimiTablu() */tabla?:Polje[];/** slika same igre iz partije (data URL), umesto stalne slike table */snimak?:string}|{vrsta:'crtica';crtica:Crtica}|{vrsta:'tekst';slika:string|null});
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

async function nacrtajRacun(c:Ctx,r:Racun,pozadina:string){
 const X=60,Y=190,SI=960,VI=1040,N="Milka,'Inter Variable',sans-serif",RUKA="'Milka rukom',cursive",TAMNO='#1b1a26',CRVENO='#c3202f',PLAVO='#1d3fbf';
 try{const s=await ucitaj(pozadina),k=Math.max(SI/s.width,VI/s.height),w=s.width*k,h=s.height*k;c.save();zaobljen(c,X,Y,SI,VI,22);c.clip();c.drawImage(s,X+(SI-w)/2,Y+(VI-h)/2,w,h);c.fillStyle='#0a0d1a99';c.fillRect(X,Y,SI,VI);c.restore()}catch{}
 const sve=r.naslov+r.razlog+r.redovi.flat().join('')+r.potpis,ruka=r.kazna.ime+r.kazna.iznos+(r.kazna.sitno??'')+r.ukupno.ime+r.ukupno.iznos;
 await Promise.all([font(`700 50px ${N}`,sve),font(`700 32px ${TEKST}`,sve),font(`500 32px ${TEKST}`,sve),font(`700 60px ${RUKA}`,ruka)]);
 c.font=`700 48px ${N}`;const W=780,l=54,nas=prelom(c,r.naslov,W-2*l-20),H=862+(r.redovi.length-4)*68-(nas.length>1?0:30)-(r.kazna.sitno?0:40);c.save();c.translate(540,Y+VI/2);c.rotate(-.021);c.translate(-W/2,-H/2);
 c.shadowColor='#0009';c.shadowBlur=60;c.shadowOffsetY=24;c.fillStyle='#fff8e6';zaobljen(c,0,0,W,H,18);c.fill();c.shadowColor='transparent';
 const pisi=(x:string,f:string,boja:string,px:number,py:number,por:CanvasTextAlign,max=W-2*l)=>{c.font=f;c.fillStyle=boja;c.textAlign=por;c.fillText(x,px,py,max)};
 let y=nas.length>1?88:112;for(const n of nas){pisi(n,`700 48px ${N}`,TAMNO,W/2,y,'center');y+=54}
 pisi(r.razlog,`700 31px ${TEKST}`,TAMNO,W/2,y+2,'center');y+=36;
 for(const [a,b] of r.redovi){c.strokeStyle='#1b1a2650';c.lineWidth=2;c.setLineDash([8,7]);c.beginPath();c.moveTo(l,y);c.lineTo(W-l,y);c.stroke();c.setLineDash([]);pisi(a,`500 31px ${TEKST}`,TAMNO,l,y+46,'left');pisi(b,`700 32px ${N}`,TAMNO,W-l,y+46,'right');y+=68}
 y+=54;pisi(r.kazna.ime,`700 62px ${RUKA}`,CRVENO,l+4,y,'left',440);pisi(r.kazna.iznos,`700 62px ${RUKA}`,CRVENO,W-l,y,'right',260);if(r.kazna.sitno){y+=40;pisi(r.kazna.sitno,`700 40px ${RUKA}`,CRVENO,l+4,y,'left')}
 y+=26;c.strokeStyle=PLAVO;c.lineWidth=5;c.lineCap='round';for(const [p,q] of [[0,8],[14,-6]]){c.beginPath();c.moveTo(l+p,y+(p?13:4));c.bezierCurveTo(l+170,y+(p?6:-4),l+330,y+(p?18:10),W-l+(q-10),y+(p?8:-1));c.stroke()}
 y+=112;pisi(r.ukupno.ime,`700 60px ${RUKA}`,PLAVO,l+4,y-10,'left',330);pisi(r.ukupno.iznos,`700 118px ${RUKA}`,PLAVO,W-l,y,'right',350);
 pisi(r.potpis,`700 30px ${TEKST}`,TAMNO,W/2,Math.min(H-38,y+66),'center');c.restore();
}
async function nacrtajEkipu(c:Ctx,ekipa:Karta[]){
 const a=312,g=12;
 for(const [i,k] of ekipa.entries()){
  const x=60+i%3*(a+g),y=224+Math.floor(i/3)*(a+g),[ix,iy,w,h]=k.isecak,t=document.createElement('canvas');t.width=w;t.height=h;const q=t.getContext('2d')!;
  if(k.ogledalo){q.translate(w,0);q.scale(-1,1)}q.drawImage(await ucitaj(k.slika),ix,iy,w,h,0,0,w,h);
  // Jače boje, isto što i saturate(1.75) brightness(1.13); ručno, jer Safari nema filter na platnu.
  const s=q.getImageData(0,0,w,h),d=s.data;for(let j=0;j<d.length;j+=4){const l=(.213*d[j]+.715*d[j+1]+.072*d[j+2])*-.75;for(let n=0;n<3;n++)d[j+n]=(l+1.75*d[j+n])*1.13}q.putImageData(s,0,0);
  c.save();zaobljen(c,x,y,a,a,26);c.clip();c.fillStyle='#0f1328';c.fillRect(x,y,a,a);c.globalAlpha=.74;c.fillStyle=k.boja;c.fillRect(x,y,a,a);c.globalAlpha=1;c.imageSmoothingQuality='high';c.drawImage(t,x,y,a,a);c.restore();
 }
}
/** 2048: [pozadina, ivica, tekst]. Iste boje su u components/igra-2048/Igra2048.module.css (.v2 do .vbig), pa se menjaju na oba mesta. */
const T2=['#1b0f24','#fff'],BOJE_2048:Record<number,string[]>={2:['#39406b','#565e92',T2[1]],4:['#5c8af0','#8aacf6',T2[0]],8:['#e564c5','#f094d8',T2[0]],16:['#eab83f','#f5d57f',T2[0]],32:['#36c5a5','#74dcc5',T2[0]],64:['#ec744c','#f59d80',T2[0]],128:['#8350ee','#a883f5',T2[1]],256:['#9ad43f','#bbe578',T2[0]],512:['#c3c8de','#e6e9f7',T2[0]],1024:['#ffc62e','#fff',T2[0]],2048:['#ff55cf','#fff',T2[0]]};
async function nacrtaj2048(c:Ctx,polja:number[][],x:number,y:number,s:number){
 const o=15,g=14,a=(s-2*o-3*g)/4;await font(`600 60px ${NASLOV}`,'0123456789');c.save();
 zaobljen(c,x+1,y+1,s-2,s-2,22);c.fillStyle='#0a0d1a';c.fill();c.strokeStyle='#ffffff33';c.lineWidth=2;c.stroke();
 const polje=(i:number,j:number,b:string,iv:string,sjaj?:string)=>{const px=x+o+j*(a+g),py=y+o+i*(a+g);c.save();if(sjaj){c.shadowColor=sjaj;c.shadowBlur=36}zaobljen(c,px+1,py+1,a-2,a-2,18);c.fillStyle=b;c.fill();c.restore();c.strokeStyle=iv;c.lineWidth=2;c.stroke();return [px+a/2,py+a/2]};
 polja.forEach((r,i)=>r.forEach((_,j)=>polje(i,j,'#1b2040','#1b2040')));
 // manje pločice prvo, da sjaj najvećih ne prekriju susedne
 polja.flatMap((r,i)=>r.map((v,j)=>({v,i,j}))).filter(k=>k.v).sort((m,n)=>m.v-n.v).forEach(({v,i,j})=>{
  const [b,iv,t]=BOJE_2048[v]??['#fff','#fff',T2[0]],[mx,my]=polje(i,j,b,iv,v>=1024?b:undefined),n=String(v);
  c.font=`600 ${[64,64,64,54,43,35,31][n.length]??28}px ${NASLOV}`;c.fillStyle=t;c.textAlign='center';c.textBaseline='alphabetic';const m=c.measureText(n);c.fillText(n,mx,my+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)});
 c.restore();
}
/** Sudoku: zadati brojevi su beli, igračevi roze. */
async function nacrtajSudoku(c:Ctx,t:{vals:number[];zadato:number[]},x:number,y:number,s:number){
 const o=17,g=6,k=8,a=(s-2*o-8*g-2*k)/9;await font(`600 40px ${NASLOV}`,'0123456789');c.save();
 zaobljen(c,x+1,y+1,s-2,s-2,22);c.fillStyle='#0a0d1a';c.fill();c.strokeStyle='#ffffff33';c.lineWidth=2;c.stroke();
 c.font=`600 38px ${NASLOV}`;c.textAlign='center';c.textBaseline='alphabetic';
 t.vals.forEach((v,i)=>{const r=Math.floor(i/9),q=i%9,px=x+o+q*(a+g)+Math.floor(q/3)*k,py=y+o+r*(a+g)+Math.floor(r/3)*k;zaobljen(c,px,py,a,a,11);c.fillStyle='#1b2040';c.fill();
  if(v){const n=String(v),m=c.measureText(n);c.fillStyle=t.zadato[i]?'#fff':PINK;c.fillText(n,px+a/2,py+a/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)}});
 c.restore();
}
async function nacrtajTablu(c:Ctx,p:Polje[],W:number,y0:number,vis:number){
 const x1=Math.min(...p.map(q=>q.x)),y1=Math.min(...p.map(q=>q.y)),w=Math.max(...p.map(q=>q.x+q.w))-x1,h=Math.max(...p.map(q=>q.y+q.h))-y1,o=20,k=Math.min((W-120-2*o)/w,(vis-2*o)/h),sw=w*k+2*o,sh=h*k+2*o,X=(W-sw)/2,Y=y0+(vis-sh)/2;
 await font(`600 40px ${NASLOV}`,'0123456789');c.save();zaobljen(c,X+1,Y+1,sw-2,sh-2,22);c.fillStyle='#0a0d1a';c.fill();c.strokeStyle='#ffffff33';c.lineWidth=2;c.stroke();
 for(const q of p){const d=q.di*k,x=X+o+(q.x-x1)*k+d/2,y=Y+o+(q.y-y1)*k+d/2,a=q.w*k-d,b=q.h*k-d;zaobljen(c,x,y,a,b,Math.min(q.r*k,a/2,b/2));c.fillStyle=q.b;c.fill();if(d){c.strokeStyle=q.iv;c.lineWidth=d;c.stroke()}
  if(q.svg)try{const s=Math.min(a,b)*.6;c.drawImage(await ucitaj('data:image/svg+xml,'+encodeURIComponent(q.svg.replace(/ width="[^"]*"/,` width="${Math.round(s*2)}"`).replace(/ height="[^"]*"/,` height="${Math.round(s*2)}"`))),x+(a-s)/2,y+(b-s)/2,s,s)}catch{}
  else if(q.t){c.font=`600 ${q.vel*k}px ${NASLOV}`;c.fillStyle=q.bt;c.textAlign='center';c.textBaseline='alphabetic';const m=c.measureText(q.t),my=y+b/2;c.fillText(q.t,x+a/2,my+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
   if(q.crta){c.strokeStyle=q.bt;c.lineWidth=2*k;c.beginPath();c.moveTo(x+a/2-m.width*.7,my);c.lineTo(x+a/2+m.width*.7,my);c.stroke()}}}
 c.restore();
}
async function slikaIgre(p:Extract<Podela,{vrsta:'igra'}>,cyr:boolean){
 const W=1080,H=1350,{p:pl,c}=await platno(W,H);
 await dvobojno(c,p.naslov,60,140,84,690);await logo(c,W-60-190,58,190);
 if(p.racun){await nacrtajRacun(c,p.racun,`/podela/tabla-${p.id}.webp`);await podnozje(c,W,H,cyr?'Можеш ли боље?':'Možeš li bolje?');return pl}
 const y0=215,vis=690;
 if(p.ekipa)await nacrtajEkipu(c,p.ekipa);
 else if(p.polja2048)await nacrtaj2048(c,p.polja2048,(W-vis)/2,y0,vis);
 else if(p.sudoku)await nacrtajSudoku(c,p.sudoku,(W-vis)/2,y0,vis);
 else if(p.tabla?.length)await nacrtajTablu(c,p.tabla,W,y0,vis);
 else if(p.redovi){ // Tajna reč: samo boje, bez slova, da se rešenje ne otkrije
  const a=104,g=12,n=p.redovi.length,sir=5*a+4*g,x=(W-sir)/2,y=y0+(vis-(n*a+(n-1)*g))/2,B:Record<string,string>={correct:'#36c5a5',present:'#eab83f',absent:'#2c3254'};
  p.redovi.forEach((r,i)=>r.forEach((m,j)=>{c.fillStyle=B[m]??B.absent;zaobljen(c,x+j*(a+g),y+i*(a+g),a,a,14);c.fill()}));
 }else{try{const s=await ucitaj(p.snimak??`/podela/tabla-${p.id}.webp`),k=Math.min((W-120)/s.width,vis/s.height),w=s.width*k,h=s.height*k,x=(W-w)/2,y=y0+(vis-h)/2;
  c.save();zaobljen(c,x,y,w,h,18);c.clip();c.drawImage(s,x,y,w,h);c.restore();if(p.snimak){zaobljen(c,x+1,y+1,w-2,h-2,18);c.strokeStyle='#ffffff33';c.lineWidth=2;c.stroke()}}catch{}}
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
