// Pravila Super-praseta: staza, skok i raspored hrane, platformi i prepreka. Crtanje je u SuperPrase.tsx i crtezi.ts.
import {HRANE} from './crtezi';
export const W=400,H=500,GY=452,PX=84,LIVES=3,MAXL=5,GRAV=2000,JUMP=640,MINHOP=470,ODSKOK=900;
/** Razmak između redova platformi. Prvi red je staza, pa iznad nje mogu da budu još tri. */
export const RED=74;
/** food hrana, obs instrument na putu, fly mikrofon koji lebdi, ledge platforma, spike bodlje, vuk, pad odskočna daska, life srce.
 *  Platforma: v 0 cigla (tvrda i odozdo), 1 daska (kroz nju se skače odozdo), 2 daska koja ide gore-dole; gornja ivica je ay+76. */
export type Ent={kind:'food'|'obs'|'fly'|'ledge'|'spike'|'vuk'|'pad'|'life';wx:number;ay:number;e:number;w?:number;v?:number;
 /** pokretna platforma: srednja visina i faza */ y0?:number;faz?:number;
 /** hrana koja stoji na platformi */ na?:Ent;od?:number;
 /** bubanj koji se kotrlja: odakle i od kada */ x1?:number;t1?:number};
export type Fl={x:number;y:number;t:number;txt:string;c:string};
export type Iskra={x:number;y:number;vx:number;vy:number;z:number;b:string};
/** Deo staze na kom se visina menja od a do b. */
type Uspon={x:number;d:number;a:number;b:number};
export const mk=()=>({lvl:1,score:0,eaten:0,lives:LIVES,h:0,vy:0,inv:0,ents:[] as Ent[],spawn:260,t:0,dist:0,banner:1.3,floats:[] as Fl[],iskre:[] as Iskra[],trese:0,nextHeart:5,buf:0,coy:0,held:false,
 /** staza i trenutna visina tla na njenom kraju */ staza:[] as Uspon[],tlo:0,talas:Math.random()*900,
 /** dokle je staza popunjena i dokle prase još skače zbog prethodnog rasporeda */ dalje:0,mir:0,pret:['',''],
 /** najmanji skok kad se prst pusti, odskok u toku, trenutak odskoka, pomeraj kamere */ min:MINHOP,odskok:false,padT:-9,kam:0,
 clouds:[{x:60,y:110,z:.5,s:90},{x:210,y:210,z:.35,s:110},{x:340,y:150,z:.6,s:80},{x:130,y:280,z:.4,s:96},{x:470,y:230,z:.45,s:86}]});
export type Stanje=ReturnType<typeof mk>;
const pick=<T,>(a:T[])=>a[Math.floor(Math.random()*a.length)],R=(a:number,b:number)=>a+Math.random()*(b-a);
export const brzina=(lvl:number)=>Math.min(330,185+(lvl-1)*11);

/** Visina staze na mestu wx. */
export function terr(o:Stanje,wx:number){
 const q=wx+o.talas;let y=6*(1+Math.sin(q/170))+3*(1+Math.sin(q/63+1.3)),nivo=o.staza.length?o.staza[0].a:o.tlo;
 for(const u of o.staza){if(wx<=u.x)break;const k=Math.min(1,(wx-u.x)/u.d);nivo=u.a+(u.b-u.a)*k*k*(3-2*k)}
 return y+nivo;
}

/** Dodaje sledeći raspored na kraj staze. `vidno` je širina vidljivog dela staze. */
export function postavi(o:Stanje,vidno:number){
 const lv=o.lvl,speed=brzina(lv),tez=Math.min(1,(lv-1)/14); // 0 na početku, 1 od 15. nivoa
 o.staza=o.staza.filter((u,i)=>u.x+u.d>o.dist-200||i===o.staza.length-1);
 let x=Math.max(o.dalje,o.dist+vidno+60);
 const E=(e:Ent)=>{o.ents.push(e);return e},jelo=()=>Math.floor(Math.random()*HRANE),ob=()=>Math.floor(Math.random()*Math.min(5,lv+1));
 const F=(wx:number,rel:number)=>E({kind:'food',wx,ay:terr(o,wx)+rel,e:jelo()}),P=(wx:number)=>E({kind:'obs',wx,ay:terr(o,wx)+17,e:ob()});
 const svi=['red','luk','gore','platforma','odskok'];
 if(lv>=2)svi.push('mikrofon','spratovi','spratovi');if(lv>=3)svi.push('bodlje','jama','vuk');if(lv>=4)svi.push('bubanj','bodlje');if(lv>=5)svi.push('dupli','vuk');if(lv>=6)svi.push('zbun','bodlje');
 const moze=svi.filter(k=>!o.pret.includes(k)),vrsta=pick(lv===1&&o.dist<300?['red']:moze);o.pret=[o.pret[1],vrsta];

 // Predeo: uspon, pad ili litica pre skoro svakog rasporeda.
 if(o.dist>200&&Math.random()<.72){
  const b=pick([0,28,58,88,118].filter(v=>Math.abs(v-o.tlo)>20)),raz=b-o.tlo,litica=raz<-50&&Math.random()<.45,d=litica?30:Math.abs(raz)*2.1+50;
  o.staza.push({x,d,a:o.tlo,b});o.tlo=b;
  if(litica){F(x+speed*.2,-raz*.35+40);x+=speed*.34}else{const n=Math.round(d/85);for(let i=0;i<n;i++)F(x+d*(i+.5)/n,18);x+=d}
  x+=16;
 }
 // Pre svake opasnosti prase mora da stigne da sleti i da igrač vidi šta sledi; na višim nivoima ima manje vremena.
 const lako=vrsta==='red'||vrsta==='gore',zalet=speed*(1.1-.28*tez);
 if(!lako)x=Math.max(x,o.mir+zalet-20);
 let L=0;

 /** Platforma u redu r (1 je prvi iznad staze), sa hranom na sebi. */
 const ploca=(a:number,w:number,r:number,v:number,n:number,srce=false)=>{
  const ay=terr(o,a+w/2)+(r-1)*RED,p=E({kind:'ledge',wx:a+w/2,ay,e:0,w,v});if(v===2){p.y0=ay;p.faz=R(0,6)}
  for(let i=0;i<n;i++){const s=srce&&i===n>>1;E({kind:s?'life':'food',wx:a+(w/n)*(i+.5),ay:ay+92,e:s?0:jelo(),na:p,od:92})}return p};
 const srceSad=()=>{if(lv<o.nextHeart)return false;o.nextHeart=lv+5+Math.floor(Math.random()*4);return true};
 /** Niz platformi u više redova. Pod može da bude sa bodljama, sa vukom ili prazan. */
 const spratovi=(pod:'bodlje'|'vuk'|'nista',saOdskokom:boolean)=>{
  const br=(lv<4?3:3+Math.floor(Math.random()*(lv<8?3:5)))-(saOdskokom?1:0),max=lv<3?2:3,pl:{a:number;w:number;r:number}[]=[];
  let a=x+20,r=1;if(saOdskokom){E({kind:'pad',wx:x+14,ay:0,e:0});a=x+14+speed*.3;r=max>2&&Math.random()<.4?2:2}
  for(let i=0;i<br;i++){
   let w=speed*(R(.56,.86)-.24*tez),v=r===1?0:1;if(i===0)w=Math.max(w,speed*(saOdskokom?.85:.62-.1*tez));
   if(i){const pr=pl[i-1],mogu=[pr.r,pr.r+1,pr.r+1,pr.r-1,pr.r-2].filter(k=>k>=1&&k<=max);r=pick(mogu);v=r===1?0:1;
    const g=r>pr.r?.15+.07*tez:r===pr.r?R(.32,.38+.1*tez):R(.36,.46+.06*tez);if(r===pr.r&&lv>=6&&Math.random()<.45)v=2;a=pr.a+pr.w+speed*g;
    if(r===pr.r&&Math.random()<.6)E({kind:'food',wx:a-speed*g/2,ay:terr(o,a)+(r-1)*RED+76+72,e:jelo()})}
   // Od 7. nivoa na široj platformi ume da stoji instrument.
   const tesna=i>0&&i<br-1&&v<2&&lv>=7&&Math.random()<.3;if(tesna)w=speed*1.2;
   w=Math.round(w);if(tesna){const ay=terr(o,a+w/2)+(r-1)*RED;E({kind:'ledge',wx:a+w/2,ay,e:0,w,v});E({kind:'obs',wx:a+w*.55,ay:ay+93,e:ob()});for(const k of [.15,.3,.85])E({kind:'food',wx:a+w*k,ay:ay+92,e:jelo()});E({kind:'food',wx:a+w*.55,ay:ay+166,e:jelo()});pl.push({a,w,r});continue}
   const vrh=r===max&&srceSad();ploca(a,w,r,v,Math.max(2,Math.round(w/48)),vrh);
   // Povremeno još jedna daska iznad, za one koji hoće više.
   if(v<2&&r<max&&w>100&&Math.random()<.45-.2*tez)ploca(a+w*.25,Math.round(w*.75),r+1,1,Math.max(2,Math.round(w/50)),r+1===max&&srceSad());
   pl.push({a,w,r});
  }
  const z=pl[pl.length-1],kraj=z.a+z.w;
  if(pod==='bodlje'){const a1=(saOdskokom?x+50:x+50),b1=z.a+z.w*.45;E({kind:'spike',wx:(a1+b1)/2,ay:0,e:0,w:b1-a1})}
  else if(pod==='vuk'){const p=pl[pl.length>>1];E({kind:'vuk',wx:p.a+p.w/2,ay:0,e:0})}
  else for(const p of pl)if(Math.random()<.6)F(p.a+p.w/2,18);
  L=kraj-x+20;o.mir=kraj+speed*Math.sqrt(2*(z.r*RED+20)/GRAV);
 };

 if(vrsta==='red'){const n=3+Math.floor(Math.random()*3);let dx=0;for(let i=0;i<n;i++){const r=pick([18,18,46,76]);F(x+dx,r);if(r>18)o.mir=x+dx;dx+=R(50,80)}L=dx}
 else if(vrsta==='gore'){let dx=0;const f=R(0,3);for(let i=0;i<5;i++){F(x+dx,68+26*Math.sin(f+i*1.1));o.mir=x+dx;dx+=R(46,66)}L=dx}
 else if(vrsta==='luk'){P(x+50);F(x+10,60);F(x+50,88);F(x+90,60);L=110;o.mir=x+50}
 else if(vrsta==='dupli'){P(x+44);P(x+78);F(x+18,74);F(x+61,104);F(x+104,74);L=130;o.mir=x+78}
 else if(vrsta==='mikrofon'){const n=lv>=7&&Math.random()<.5?2:1;for(let i=0;i<n;i++)E({kind:'fly',wx:x+50+i*90,ay:terr(o,x+50+i*90)+84,e:5});for(let i=0;i<3+n;i++)F(x+i*56,18);L=(3+n)*56;o.mir=x+50+(n-1)*90}
 else if(vrsta==='platforma'){const w=Math.round(speed*R(.6,.95)),dva=lv>=2||Math.random()<.5;ploca(x+20,w,1,0,Math.round(w/40));if(dva)ploca(x+20+w*.3,w,2,1,Math.round(w/44),srceSad());F(x+20+w/2,18);L=w*1.3+20;o.mir=x+L+speed*.3}
 else if(vrsta==='jama'){const w=speed*R(.16,.24+.1*tez);E({kind:'spike',wx:x+30+w/2,ay:0,e:0,w});F(x+30+w/2,92);L=w+50;o.mir=x+30+w}
 else if(vrsta==='bubanj'){x+=130;E({kind:'obs',wx:x+30,ay:0,e:3,x1:x+30,t1:o.t});L=70;o.mir=x+30}
 else if(vrsta==='zbun'){E({kind:'vuk',wx:x+40,ay:0,e:1});F(x+40,96);L=90;o.mir=x+50}
 else if(vrsta==='vuk'){ // vuk čeka ispod platforme, a prase ga prelazi gore
  const w=Math.round(Math.max(170,speed*R(.85,1.1)));ploca(x+20,w,1,0,Math.round(w/44));E({kind:'vuk',wx:x+20+w*.55,ay:0,e:0});
  const jos=Math.random()<.6;if(jos)ploca(x+20+w+speed*.12,Math.round(speed*.6),2,1,3,srceSad());L=w+(jos?speed*.72:0)+30;o.mir=x+L+speed*(jos?.38:.28)}
 else if(vrsta==='odskok')spratovi(lv>=4&&Math.random()<.6?'bodlje':lv>=3&&Math.random()<.4?'vuk':'nista',true);
 else if(vrsta==='bodlje')spratovi('bodlje',false);
 else spratovi(lv>=4&&Math.random()<.5?'vuk':'nista',false);
 o.dalje=x+L+speed*(lako?R(.15,.4):R(.3,.65)-.1*tez);
}
/** Pomera ono što se samo kreće: platforme, hranu na njima i bubanj. Zavisi samo od vremena o.t. */
export function pomeri(o:Stanje){
 for(const e of o.ents){
  if(e.y0!==undefined)e.ay=e.y0+20*Math.sin(o.t*1.9+(e.faz??0));
  else if(e.na)e.ay=e.na.ay+(e.od??92);
  else if(e.x1!==undefined){e.wx=e.x1-55*(o.t-(e.t1??0));e.ay=terr(o,e.wx)+17}
 }
}
/** Visina na koju prase može da stane: staza ili platforma. */
export function oslonac(o:Stanje,hRef:number){
 const pw=o.dist+PX;let sup=terr(o,pw);
 for(const e of o.ents){if(e.kind!=='ledge')continue;const top=e.ay+76;if(Math.abs(pw-e.wx)<(e.w??96)/2+8&&hRef>=top-5&&top>sup)sup=top}
 return sup;
}
/** Uz brdo se dodaje brzina uspona, da skok bude jednako visok kao na ravnom. */
function odraz(o:Stanje){
 const x=o.dist+PX,t=terr(o,x),rast=o.h<t+20?Math.max(0,(terr(o,x+8)-terr(o,x-8))/16)*brzina(o.lvl):0;
 o.min=MINHOP+rast;o.vy=(o.held?JUMP:MINHOP)+rast;o.buf=0;o.coy=0;o.odskok=false;
}
/** Pomera prase za dt. Vraća 'glava' kad udari u ciglu, a 'odskok' kad stane na odskočnu dasku. */
export function kreni(o:Stanje,dt:number,speed:number):'glava'|'odskok'|null{
 let sta:'glava'|'odskok'|null=null;o.t+=dt;o.dist+=speed*dt;pomeri(o);const prevH=o.h,pw=o.dist+PX;
 const grounded=o.vy<=0&&prevH<=oslonac(o,prevH)+Math.max(8,speed*dt*0.9+4);
 if(!grounded){o.vy-=GRAV*dt;o.h+=o.vy*dt}
 for(const e of o.ents){
  if(e.kind!=='ledge'||e.v)continue;const under=e.ay+62,top=e.ay+76;
  if(Math.abs(pw-e.wx)<(e.w??96)/2+8&&o.vy>0&&o.h+36>under&&prevH+36<=under+6&&o.h<top){o.h=under-36;if(o.vy>200)sta='glava';o.vy=-40}
 }
 const sup=oslonac(o,prevH);
 if(o.vy<=0&&(grounded||o.h<=sup)){o.h=sup;o.vy=0;o.odskok=false}
 const on=o.vy<=0&&o.h<=sup+14;if(on)o.coy=0.1;else o.coy-=dt;
 if(o.buf>0){o.buf-=dt;if(on||(o.coy>0&&o.vy<=0))odraz(o)}
 if(o.vy<=0)for(const e of o.ents)if(e.kind==='pad'&&Math.abs(pw-e.wx)<20&&o.h<terr(o,pw)+12){o.vy=ODSKOK;o.odskok=true;o.buf=0;o.coy=0;o.padT=o.t;sta='odskok'}
 return sta;
}
export function skoci(o:Stanje){o.held=true;if(o.vy<=0&&(o.h<=terr(o,o.dist+PX)+14||o.coy>0))odraz(o);else o.buf=0.14}
export function pusti(o:Stanje){o.held=false;if(!o.odskok&&o.vy>o.min)o.vy=o.min}
/** Da li prase dodiruje predmet. */
export function dodir(o:Stanje,e:Ent){
 const pw=o.dist+PX,dx=Math.abs(e.wx-pw);
 if(e.kind==='spike')return dx<(e.w??0)/2-4&&o.h<terr(o,pw)+9;
 if(e.kind==='vuk')return dx<27&&o.h<terr(o,pw)+24;
 const dy=Math.abs(e.ay-o.h-18);
 return e.kind==='life'?dx<24&&dy<28:e.kind==='food'?dx<22&&dy<26:(e.kind==='obs'||e.kind==='fly')&&dx<20&&dy<28;
}
