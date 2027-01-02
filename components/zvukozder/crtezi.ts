// Crteži za Zvukoždera: lavirint, vulkan, likovi i predmeti. Likovi su oko (0,0), a k je širina jednog polja.
import {H,MAZE,W,type Dir} from '@/lib/zvukozder/engine.mjs';
type Ctx=CanvasRenderingContext2D;
const P=Math.PI*2,T='#1b0f24',IV='#dfe3f5';
/** Ivica zidova se menja iz nivoa u nivo. */
const IVICE=['#5c8af0','#36c5a5','#9a6bff','#ec744c','#e564c5','#eab83f'];
export const ivica=(nivo:number)=>IVICE[(nivo-1)%IVICE.length];
const krug=(c:Ctx,x:number,y:number,r:number,b:string)=>{c.fillStyle=b;c.beginPath();c.arc(x,y,r,0,P);c.fill()};
const crta=(c:Ctx,t:number[],d:number,b:string)=>{c.strokeStyle=b;c.lineWidth=d;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(t[0],t[1]);for(let i=2;i<t.length;i+=2)c.lineTo(t[i],t[i+1]);c.stroke()};
const put=(c:Ctx,x:number,y:number,w:number,h:number,r:number)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};

const TUNEL=7,VULKAN=(x:number,y:number)=>(x===6||x===8)&&(y===4||y===5);
/** Zid, i izvan lavirinta: okolo je sve zid osim tunela. */
const zid=(x:number,y:number)=>{if(y<0||y>=H)return true;if(x<0||x>=W)return y!==TUNEL;return (MAZE[y][x]==='#'||(MAZE[y][x]==='G'&&y>=6))&&!VULKAN(x,y)};
/** Zidovi spojeni u zaobljene celine. cx i cy daju sredinu polja na ekranu. */
export function zidovi(c:Ctx,k:number,sirina:number,visina:number,cx:(x:number)=>number,cy:(y:number)=>number,boja:string){
 c.fillStyle='#0a0d1a';c.fillRect(0,0,sirina,visina);
 const sloj=(d:number,b:string)=>{c.strokeStyle=c.fillStyle=b;c.lineWidth=d;c.lineCap='round';
  for(let y=-3;y<H+3;y++)for(let x=-4;x<W+4;x++){if(!zid(x,y))continue;const X=cx(x),Y=cy(y),r=zid(x+1,y),dole=zid(x,y+1);
   c.beginPath();c.moveTo(X,Y);c.lineTo(X+.01,Y);if(r){c.moveTo(X,Y);c.lineTo(X+k,Y)}if(dole){c.moveTo(X,Y);c.lineTo(X,Y+k)}c.stroke();
   if(r&&dole&&zid(x+1,y+1))c.fillRect(X-.5,Y-.5,k+1,k+1)}};
 sloj(k*.6+3,boja);sloj(k*.6,'#1b2040');
}
/** Vulkan u sredini lavirinta. nemir ide od 0 do 1 pre nego što neko izađe. */
export function vulkan(c:Ctx,x:number,vrh:number,dno:number,k:number,t:number,nemir:number){
 c.save();c.translate(x+Math.sin(t*55)*nemir*k*.05,0);const h=dno-vrh,l=h*.62;
 const sj=c.createRadialGradient(0,vrh,0,0,vrh,k*(1.3+nemir*.6));sj.addColorStop(0,nemir?'#ff7440aa':'#ff744055');sj.addColorStop(1,'#ff744000');c.fillStyle=sj;c.fillRect(-k*2,vrh-k*2,k*4,k*4);
 c.lineJoin='round';c.fillStyle='#5d3a55';c.strokeStyle='#8f5b7c';c.lineWidth=1.500;c.beginPath();c.moveTo(-k*.42,vrh);c.quadraticCurveTo(-k*.55,vrh+h*.5,-k*1.7,dno);c.lineTo(k*1.7,dno);c.quadraticCurveTo(k*.55,vrh+h*.5,k*.42,vrh);c.closePath();c.fill();c.stroke();
 c.fillStyle='#ff7440';c.beginPath();c.moveTo(-k*.4,vrh);c.lineTo(k*.4,vrh);c.quadraticCurveTo(k*.42,vrh+l*.26,k*.28,vrh+l*.34);c.quadraticCurveTo(k*.16,vrh+l*.4,k*.14,vrh+l*.2);c.quadraticCurveTo(k*.05,vrh+l*.14,0,vrh+l*.3);c.quadraticCurveTo(-k*.03,vrh+l*.62,-k*.14,vrh+l*.6);c.quadraticCurveTo(-k*.24,vrh+l*.56,-k*.22,vrh+l*.28);c.quadraticCurveTo(-k*.4,vrh+l*.3,-k*.4,vrh);c.fill();
 c.fillStyle='#ffc62e';c.beginPath();c.ellipse(0,vrh,k*.4,k*.12,0,0,P);c.fill();
 for(let i=0;i<4;i++){const f=(t*(.5+nemir)+i*.25)%1;c.globalAlpha=(1-f)*(.5+nemir*.5);krug(c,Math.sin(i*2.4+t)*k*.22*(1+f),vrh-f*k*(.5+nemir*.5),k*.07*(1.2-f),i%2?'#ffc62e':'#ff7440')}
 c.restore();
}
const oci=(c:Ctx,y:number,r:number,sx:number,sy:number,raz=1.1)=>{for(const m of [-1,1]){krug(c,m*r*raz,y,r,'#fff');krug(c,m*r*raz+sx*r*.4,y+sy*r*.4,r*.52,T)}};
const SMER:Record<Dir,[number,number]>={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
export type Stanje='ljut'|'plav'|'beli'|'nem'|'oci';
/** Vatra ili munja. Plavu možeš da pojedeš, a utišana stoji. */
export function protivnik(c:Ctx,munja:boolean,k:number,t:number,st:Stanje,dir:Dir|null){
 const [sx,sy]=SMER[dir??'down'],e=k*.13;c.save();
 if(st==='oci'){oci(c,0,e*1.1,sx,sy);c.restore();return}
 const b1=st==='plav'?'#4f86ff':st==='beli'?'#dfe8ff':st==='nem'?'#6c7294':munja?'#ffc62e':'#ff7440',b2=st==='plav'?'#8fb4ff':st==='beli'?'#fff':st==='nem'?'#8d93b3':munja?'#fff0a8':'#ffc62e',mir=st==='nem';
 if(munja){if(!mir)c.rotate(Math.sin(t*14)*.07);c.lineJoin='round';c.strokeStyle=c.fillStyle=b1;c.lineWidth=k*.13;c.beginPath();
  [[.1,-.52],[-.36,.1],[-.06,.1],[-.16,.52],[.36,-.14],[.07,-.14],[.24,-.52]].forEach(([a,b],i)=>i?c.lineTo(a*k,b*k):c.moveTo(a*k,b*k));c.closePath();c.stroke();c.fill();
  c.fillStyle=b2;c.beginPath();c.moveTo(.1*k,-.5*k);c.lineTo(-.2*k,-.02*k);c.lineTo(-.02*k,-.08*k);c.lineTo(.18*k,-.5*k);c.closePath();c.fill()}
 else{const q=mir?0:Math.sin(t*11)*.05,z=mir?0:Math.cos(t*9)*.05;c.fillStyle=b1;c.beginPath();c.moveTo((q)*k,-.58*k);c.bezierCurveTo(.1*k,-.34*k,.24*k,-.34*k,(.28+z)*k,-.42*k);c.bezierCurveTo(.5*k,-.05*k,.5*k,.46*k,0,.46*k);c.bezierCurveTo(-.5*k,.46*k,-.48*k,.02*k,(-.34-z)*k,-.3*k);c.bezierCurveTo(-.22*k,-.16*k,-.12*k,-.3*k,q*k,-.58*k);c.fill();
  c.fillStyle=b2;c.beginPath();c.moveTo(-q*k,-.16*k);c.bezierCurveTo(.3*k,.02*k,.28*k,.4*k,0,.4*k);c.bezierCurveTo(-.28*k,.4*k,-.3*k,.08*k,-q*k,-.16*k);c.fill()}
 const y=munja?-.06*k:.06*k;
 if(mir){for(const m of [-1,1])crta(c,[m*e*1.1-e*.7,y,m*e*1.1+e*.7,y],k*.055,T);crta(c,[-e*.5,y+e*1.7,e*.5,y+e*1.7],k*.05,T)}
 else if(st==='ljut'){oci(c,y,e,sx,sy);crta(c,[-e*2,y-e*1.3,-e*.4,y-e*.7],k*.06,T);crta(c,[e*2,y-e*1.3,e*.4,y-e*.7],k*.06,T)}
 else{for(const m of [-1,1])krug(c,m*e*1.1,y,e*.55,T);crta(c,[-e*1.3,y+e*1.9,-e*.6,y+e*1.4,0,y+e*1.9,e*.6,y+e*1.4,e*1.3,y+e*1.9],k*.05,T)}
 c.restore();
}
/** Zvukožder: zvučnik sa kutijom i levkom. Otvor levka su usta, usta ide od 0 do 1. */
export function zvukozder(c:Ctx,k:number,dir:Dir,usta:number,t:number){
 c.save();if(dir==='left')c.scale(-1,1);else if(dir==='up')c.rotate(-Math.PI/2);else if(dir==='down')c.rotate(Math.PI/2);
 c.translate(-.06*k,0);c.lineJoin='round';const x=.2*k,rx=(.1+usta*.07)*k,ry=(.42+usta*.03)*k;
 // kutija
 c.fillStyle='#c22f98';put(c,-.46*k,-.19*k,.26*k,.38*k,.07*k);c.fill();
 // levak
 c.fillStyle='#ff55cf';c.beginPath();c.moveTo(-.27*k,-.19*k);c.quadraticCurveTo(-.06*k,-.22*k,x,-ry);c.lineTo(x,ry);c.quadraticCurveTo(-.06*k,.22*k,-.27*k,.19*k);c.closePath();c.fill();
 c.fillStyle='#e03fb3';c.beginPath();c.moveTo(-.27*k,.07*k);c.lineTo(x,.16*k);c.lineTo(x,ry);c.quadraticCurveTo(-.06*k,.22*k,-.27*k,.19*k);c.closePath();c.fill();
 // otvor sa membranom
 c.fillStyle='#ffc4ee';c.beginPath();c.ellipse(x,0,rx+.045*k,ry+.035*k,0,0,P);c.fill();
 c.fillStyle='#3d1038';c.beginPath();c.ellipse(x+.01*k,0,rx,ry-.03*k,0,0,P);c.fill();
 c.fillStyle='#ff8fd8';c.beginPath();c.ellipse(x-.01*k,0,rx*.5,.13*k,0,0,P);c.fill();
 // oko
 krug(c,-.07*k,-.085*k,.108*k,'#fff');krug(c,-.037*k,-.085*k,.058*k,T);
 // zvuk
 c.strokeStyle='#ffc4ee';c.lineCap='round';c.lineWidth=k*.055;
 for(const n of [0,1]){c.globalAlpha=Math.max(.15,.9-n*.3-.35*Math.abs(Math.sin(t*8-n)));c.beginPath();c.arc(x,0,k*(.3+n*.13),-.55,.55);c.stroke()}
 c.restore();
}
const zvucnik=(c:Ctx,k:number,b:string)=>{c.lineJoin='round';c.fillStyle=c.strokeStyle=b;c.lineWidth=k*.07;c.beginPath();c.moveTo(-.32*k,-.11*k);c.lineTo(-.18*k,-.11*k);c.lineTo(.03*k,-.28*k);c.lineTo(.03*k,.28*k);c.lineTo(-.18*k,.11*k);c.lineTo(-.32*k,.11*k);c.closePath();c.fill();c.stroke()};
export function pojacanje(c:Ctx,k:number,t:number){
 const s=c.createRadialGradient(0,0,0,0,0,k*.62);s.addColorStop(0,'#4f86ff66');s.addColorStop(1,'#4f86ff00');c.fillStyle=s;c.fillRect(-k*.62,-k*.62,k*1.24,k*1.24);zvucnik(c,k,'#6f9dff');c.strokeStyle='#a9c5ff';c.lineCap='round';c.lineWidth=k*.07;
 for(const i of [0,1]){c.globalAlpha=.55+.45*Math.sin(t*6-i*1.2);c.beginPath();c.arc(.04*k,0,k*(.19+i*.15),-.75,.75);c.stroke()}c.globalAlpha=1}
export function utisaj(c:Ctx,k:number){zvucnik(c,k,IV);crta(c,[.16*k,-.13*k,.4*k,.13*k],k*.08,'#ff7440');crta(c,[.4*k,-.13*k,.16*k,.13*k],k*.08,'#ff7440')}
export function nota(c:Ctx,k:number,t:number){
 const s=c.createRadialGradient(0,0,0,0,0,k*.65);s.addColorStop(0,'#22dcb066');s.addColorStop(1,'#22dcb000');c.fillStyle=s;c.fillRect(-k*.65,-k*.65,k*1.3,k*1.3);c.save();c.rotate(Math.sin(t*5)*.14);const b='#22dcb0';
 for(const m of [-1,1]){c.fillStyle=b;c.beginPath();c.ellipse(m*.2*k-.07*k,.26*k,.13*k,.1*k,-.35,0,P);c.fill();crta(c,[m*.2*k+.04*k,.24*k,m*.2*k+.04*k,-.26*k],k*.07,b)}crta(c,[-.16*k,-.27*k,.24*k,-.27*k],k*.13,b);c.restore()}
export function srce(c:Ctx,k:number,t:number){
 const s=c.createRadialGradient(0,0,0,0,0,k*.8);s.addColorStop(0,'#ff55cf88');s.addColorStop(1,'#ff55cf00');c.fillStyle=s;c.fillRect(-k*.8,-k*.8,k*1.6,k*1.6);
 const q=k/26*(1+Math.sin(t*7)*.08);c.scale(q,q);c.fillStyle='#ff55cf';c.beginPath();c.moveTo(0,10);c.bezierCurveTo(-7,4.500,-11,1,-11,-4);c.bezierCurveTo(-11,-10.500,-3,-12,0,-6);c.bezierCurveTo(3,-12,11,-10.500,11,-4);c.bezierCurveTo(11,1,7,4.500,0,10);c.closePath();c.fill();krug(c,-5.500,-5,1.800,'#ffffffb0')}
