// Crteži za Super-prase. Hrana je u toplim bojama, a instrumenti u hladnim i sa svetlom ivicom, da se odmah razlikuju.
type Ctx=CanvasRenderingContext2D;
const P=6.2832,T='#1b0f24',IV='#dfe3f5';
const krug=(c:Ctx,x:number,y:number,r:number,b:string)=>{c.fillStyle=b;c.beginPath();c.arc(x,y,r,0,P);c.fill()};
const put=(c:Ctx,x:number,y:number,w:number,h:number,r:number)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const pravo=(c:Ctx,x:number,y:number,w:number,h:number,r:number,b:string)=>{c.fillStyle=b;put(c,x,y,w,h,r);c.fill()};
const crta=(c:Ctx,t:number[],d:number,b:string)=>{c.strokeStyle=b;c.lineWidth=d;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(t[0],t[1]);for(let i=2;i<t.length;i+=2)c.lineTo(t[i],t[i+1]);c.stroke()};
export const HRANE=8;
/** Boja varnica kad prase pojede: jabuka, pica, burger, krofna, šargarepa, kroasan, keks, lubenica. */
export const BOJE_HRANE=['#ff5d5d','#ffc62e','#eab83f','#ff8fd8','#ff8a3c','#f2b25e','#d99a5b','#ff5d7a'];
export function hrana(c:Ctx,v:number,x:number,y:number,rot:number){
 c.save();c.translate(x,y);c.rotate(rot);
 if(v===0){krug(c,-4.5,2,8.5,'#ff5d5d');krug(c,4.5,2,8.5,'#ff5d5d');c.fillStyle='#ff5d5d';c.fillRect(-5,0,10,10);crta(c,[0,-5,1.5,-11],2.2,'#8a5a3c');c.fillStyle='#9ad43f';c.beginPath();c.ellipse(6,-9.5,5,2.600,-.5,0,P);c.fill();krug(c,-7,-1,2,'#ffffffa0')}
 else if(v===1){c.fillStyle='#ffc62e';c.beginPath();c.moveTo(-12,-8);c.lineTo(12,-8);c.lineTo(0,14);c.closePath();c.fill();crta(c,[-12,-9,12,-9],5,'#d98a4b');for(const [a,b,r] of [[-4,-2,2.900],[5,-2.500,2.600],[0,5,2.500]])krug(c,a,b,r,'#ff5d5d')}
 else if(v===2){c.fillStyle='#eaa24a';c.beginPath();c.arc(0,-2,12.5,Math.PI,0);c.closePath();c.fill();for(const a of [-6,0,6])krug(c,a,-8+Math.abs(a)*.3,1.1,'#fff3d0');pravo(c,-13,-2,26,3.500,1.700,'#9ad43f');pravo(c,-12.500,1,25,5,2.500,'#8a4a3c');c.fillStyle='#ffc62e';c.beginPath();c.moveTo(-9,1);c.lineTo(1,1);c.lineTo(-4,5.500);c.closePath();c.fill();pravo(c,-12.500,6,25,6,3,'#eaa24a')}
 else if(v===3){krug(c,0,0,13,'#d99a5b');krug(c,0,-.5,11.5,'#ff8fd8');krug(c,0,0,4.500,'#1f1a45');for(const [a,b,k] of [[-7,-4,'#ffc62e'],[6,-6,'#fff'],[7.500,4,'#9ad43f'],[-4,7.500,'#fff'],[0,-8.500,'#9ad43f'],[3,8,'#ffc62e']] as [number,number,string][])crta(c,[a-1.2,b-.8,a+1.2,b+.8],2,k)}
 else if(v===4){c.rotate(.6);c.fillStyle='#ff8a3c';c.beginPath();c.moveTo(-6,-7);c.quadraticCurveTo(0,-11,6,-7);c.quadraticCurveTo(5,6,0,15);c.quadraticCurveTo(-5,6,-6,-7);c.fill();for(const a of [-4,0,4])crta(c,[a*.5,-9,a*1.5,-15],3,'#9ad43f');crta(c,[-3.500,-2,0,-2],1.3,'#d9662a');crta(c,[3,3,.5,3],1.3,'#d9662a')}
 else if(v===5){c.lineJoin='round';c.fillStyle='#d9853b';c.beginPath();c.moveTo(-16,8);c.quadraticCurveTo(-15,-6,-6,-10);c.quadraticCurveTo(0,-13,6,-10);c.quadraticCurveTo(15,-6,16,8);c.quadraticCurveTo(11,8,8,3);c.quadraticCurveTo(0,-1,-8,3);c.quadraticCurveTo(-11,8,-16,8);c.fill();
  c.fillStyle='#f2b25e';for(const [a,b,r,u] of [[0,-5.500,4.600,0],[-7.500,-3.800,3.600,-.6],[7.500,-3.800,3.600,.6],[-12.500,2,2.500,-.9],[12.500,2,2.500,.9]]){c.save();c.translate(a,b);c.rotate(u);c.beginPath();c.ellipse(0,0,r*.72,r*1.250,0,0,P);c.fill();c.restore()}
  crta(c,[-4,-11,-4.500,0],1.300,'#a85f26');crta(c,[4,-11,4.500,0],1.300,'#a85f26');crta(c,[-11.500,-6,-8.500,2.500],1.300,'#a85f26');crta(c,[11.500,-6,8.500,2.500],1.300,'#a85f26')}
 else if(v===6){krug(c,0,0,12.5,'#d99a5b');for(const [a,b,r] of [[-5,-5,2.4],[4,-6,1.900],[6,3,2.4],[-2,4,2.2],[-7.500,2.500,1.500],[1,-1,1.400],[2.500,8.500,1.600]])krug(c,a,b,r,'#5c3226')}
 else{c.rotate(-.15);c.fillStyle='#5cc04a';c.beginPath();c.arc(0,-6,15,0,Math.PI);c.closePath();c.fill();c.fillStyle='#eaffd8';c.beginPath();c.arc(0,-6,12.3,0,Math.PI);c.closePath();c.fill();c.fillStyle='#ff5d7a';c.beginPath();c.arc(0,-6,10.8,0,Math.PI);c.closePath();c.fill();for(const [a,b] of [[-5,-3],[0,-1.5],[5,-3],[-2.500,1.500],[2.700,1.500]]){c.fillStyle=T;c.beginPath();c.ellipse(a,b,.9,1.5,0,0,P);c.fill()}}
 c.restore();
}
/** Prepreke: radio, gitara, truba, bubanj, klavijatura i mikrofon koji lebdi. Oko 34 px. */
export function instrument(c:Ctx,v:number,x:number,y:number,t:number){
 c.save();c.translate(x,y);const L='#5c8af0',V='#8f63f5';
 const ivica=(d=2)=>{c.strokeStyle=IV;c.lineWidth=d;c.lineJoin='round';c.stroke()};
 if(v===0){crta(c,[6,-10,14,-19],2,IV);c.fillStyle=L;put(c,-17,-10,34,25,5);c.fill();ivica();krug(c,-7,3,7,T);krug(c,-7,3,4+Math.sin(t*9)*.6,'#8fb4ff');krug(c,-7,3,1.500,T);pravo(c,3,-5,10,5,1.500,'#ffc62e');krug(c,5.500,7,2.200,IV);krug(c,11.500,7,2.200,IV)}
 else if(v===1){c.rotate(.62);c.fillStyle=V;c.beginPath();c.ellipse(0,8,10.5,9,0,0,P);c.ellipse(0,-2,7.5,7,0,0,P);c.fill();c.strokeStyle=IV;c.lineWidth=2;c.beginPath();c.arc(0,8.5,10.3,-.55,Math.PI+.55);c.stroke();c.beginPath();c.arc(0,-2,7.600,2.7,.45);c.stroke();pravo(c,-2,-20,4,20,1,IV);pravo(c,-3.500,-24,7,6,2,L);krug(c,0,4,3.600,T);crta(c,[-4,11,4,11],2.2,IV);crta(c,[0,-18,0,11],1,T)}
 else if(v===2){c.rotate(-.18);crta(c,[-16,-3,8,-3],5,IV);crta(c,[-16,-3,8,-3],2.600,L);c.fillStyle=L;c.beginPath();c.moveTo(6,-5);c.quadraticCurveTo(13,-6,17,-13);c.lineTo(17,7);c.quadraticCurveTo(13,0,6,-1);c.closePath();c.fill();ivica();put(c,-8,-3,13,12,5);ivica(5);c.strokeStyle=L;c.lineWidth=2.600;c.stroke();for(const a of [-5.500,-1.500,2.500]){crta(c,[a,-4,a,-9],2.200,IV);krug(c,a,-10,2,'#ffc62e')}crta(c,[-17,-6,-17,0],3,IV)}
 else if(v===3){crta(c,[-15,-16,-3,-6],2.400,IV);crta(c,[15,-16,3,-6],2.400,IV);krug(c,-15,-16,2.300,'#ffc62e');krug(c,15,-16,2.300,'#ffc62e');c.fillStyle=V;c.beginPath();c.moveTo(-16,-4);c.lineTo(-14,12);c.quadraticCurveTo(0,19,14,12);c.lineTo(16,-4);c.closePath();c.fill();ivica();for(const a of [-11,-4,4,11])crta(c,[a,1,a+(a<0?3.500:-3.500),13],1.600,IV);c.fillStyle='#c3c8de';c.beginPath();c.ellipse(0,-4,16,5.200,0,0,P);c.fill();ivica()}
 else if(v===4){c.fillStyle=L;put(c,-18,-9,36,23,4);c.fill();ivica();pravo(c,-15,-6,8,4,1,'#ffc62e');krug(c,8,-4,1.500,IV);krug(c,13,-4,1.500,IV);pravo(c,-15,0,30,11,1.500,'#fff');for(let i=1;i<7;i++)crta(c,[-15+i*4.300,1,-15+i*4.300,10],.8,'#5a5f86');for(const i of [1,2,4,5,6])pravo(c,-16.300+i*4.300,0,2.700,6.500,.6,T)}
 else{const r=Math.sin(t*6);c.strokeStyle='#8fb4ff';c.lineWidth=2;c.lineCap='round';for(const m of [-1,1])for(const k of [0,1]){c.globalAlpha=.75-k*.35+r*.15;c.beginPath();c.arc(0,-6,15+k*5,m>0?-.6:Math.PI-.6,m>0?.6:Math.PI+.6);c.stroke()}c.globalAlpha=1;
  c.fillStyle='#5a5f86';c.beginPath();c.moveTo(-5.500,-1);c.lineTo(5.500,-1);c.lineTo(3,17);c.lineTo(-3,17);c.closePath();c.fill();ivica();c.fillStyle=V;c.beginPath();c.arc(0,-7,9.5,0,P);c.fill();ivica();crta(c,[-6,-10,6,-10],1,IV);crta(c,[-7.500,-6,7.500,-6],1,IV);crta(c,[-3,-14,-3,0],1,IV);crta(c,[3,-14,3,0],1,IV);pravo(c,-7,0,14,4,2,'#ffc62e')}
 c.restore();
}
export function srce(c:Ctx,x:number,y:number,r:number,t:number){
 const sj=c.createRadialGradient(x,y,0,x,y,r*2);sj.addColorStop(0,'#ff55cf88');sj.addColorStop(1,'#ff55cf00');c.fillStyle=sj;c.beginPath();c.arc(x,y,r*2,0,P);c.fill();
 const k=r/12*(1+Math.sin(t*7)*.07);c.save();c.translate(x,y);c.scale(k,k);c.fillStyle='#ff55cf';c.beginPath();c.moveTo(0,10);c.bezierCurveTo(-7,4.500,-11,1,-11,-4);c.bezierCurveTo(-11,-10.500,-3,-12,0,-6);c.bezierCurveTo(3,-12,11,-10.500,11,-4);c.bezierCurveTo(11,1,7,4.500,0,10);c.closePath();c.fill();krug(c,-5.500,-5,1.800,'#ffffffb0');c.restore();
}
export function oblak(c:Ctx,x:number,y:number,s:number){
 const k=s/90;c.save();c.translate(x,y);c.scale(k,k);c.fillStyle='#3c4370';c.globalAlpha=.55;c.beginPath();c.arc(-24,8,15,0,P);c.arc(-4,-6,21,0,P);c.arc(21,6,17,0,P);c.rect(-24,4,45,19);c.fill();c.restore();
}
export function cigle(c:Ctx,cx:number,y:number,w:number){
 pravo(c,cx-w/2,y,w,14,4,'#3c4370');c.save();put(c,cx-w/2,y,w,14,4);c.clip();c.fillStyle='#5a5f86';
 for(let i=-1;i<w/24+1;i++){c.fillRect(cx-w/2+i*24+1,y+1.500,22,5);c.fillRect(cx-w/2+i*24+13,y+7.800,22,5)}c.restore();
 crta(c,[cx-w/2+3,y+1,cx+w/2-3,y+1],2,'#9aa1bd');
}
/** Bodlje na podu od x1 do x2; `pod` daje visinu staze na ekranu. */
export function bodlje(c:Ctx,x1:number,x2:number,w:number,pod:(x:number)=>number){
 const K=14,n=Math.floor((x2-x1)/K),od=Math.max(0,Math.floor(-x1/K)-1);c.lineJoin='round';
 for(let i=od;i<n;i++){const a=x1+i*K;if(a>w+K)break;const v=i%2?15:19,y1=pod(a),y2=pod(a+K),vr=pod(a+K/2)-v;
  c.fillStyle='#5c8af0';c.beginPath();c.moveTo(a,y1);c.lineTo(a+K/2,vr);c.lineTo(a+K,y2);c.closePath();c.fill();
  c.fillStyle='#8fb4ff';c.beginPath();c.moveTo(a,y1);c.lineTo(a+K/2,vr);c.lineTo(a+K/2,(y1+y2)/2);c.closePath();c.fill();
  c.strokeStyle=IV;c.lineWidth=1.500;c.beginPath();c.moveTo(a,y1);c.lineTo(a+K/2,vr);c.lineTo(a+K,y2);c.stroke()}
}
/** Daska kroz koju se skače odozdo; pokretna je ljubičasta i ima strelice. */
export function daska(c:Ctx,cx:number,y:number,w:number,pokretna:boolean){
 const a=cx-w/2,b=pokretna?'#8f63f5':'#36c5a5';
 pravo(c,a,y,w,8,4,b);pravo(c,a+3,y,w-6,2.500,1.200,pokretna?'#c9b4ff':'#a5f0dd');
 if(pokretna)for(const m of [-1,1]){crta(c,[cx+m*16-4,y+(m<0?17:13),cx+m*16,y+(m<0?13:17),cx+m*16+4,y+(m<0?17:13)],2,'#c9b4ff')}
 else for(let x=a+14;x<a+w-6;x+=34){crta(c,[x,y+8,x+6,y+14],2,'#22806d');crta(c,[x+12,y+8,x+6,y+14],2,'#22806d')}
}
/** Odskočna daska; s ide od 0 (mirna) do 1 (upravo odskočila). */
export function odskocna(c:Ctx,x:number,y:number,s:number){
 const v=11+s*12;crta(c,[x-11,y,x+9,y-v*.33,x-9,y-v*.66,x+11,y-v],2.600,IV);
 pravo(c,x-19,y-v-5,38,7,3.500,'#ff55cf');pravo(c,x-15,y-v-4,30,2,1,'#ffc4ee');
}
/** Vuk gleda ulevo, ka prasetu. blizu ide od 0 (vreba) do 1 (zubi napolju). */
export function vuk(c:Ctx,x:number,y:number,t:number,blizu:number,zbun:boolean){
 const d=Math.sin(t*3)*.8,S='#7d86b2',Ta='#565e88',Sv='#c3c8de';c.save();c.translate(x-blizu*5,y);c.scale(1.12,1.12);c.lineJoin='round';
 // rep
 c.save();c.translate(21,-17);c.rotate(.15+Math.sin(t*(4+blizu*8))*.18);c.fillStyle=Ta;c.beginPath();c.moveTo(-3,-4);c.quadraticCurveTo(12,-15,22,-9);c.quadraticCurveTo(13,2,-2,5);c.closePath();c.fill();c.fillStyle=Sv;c.beginPath();c.moveTo(15,-10.500);c.lineTo(22,-9);c.quadraticCurveTo(18,-4,14,-2.500);c.closePath();c.fill();c.restore();
 // noge
 for(const [a,b] of [[16,Ta],[-5,Ta],[20,S],[-10,S]] as [number,string][]){pravo(c,a-3,-13,6.500,13,2.500,b);pravo(c,a-5,-3.500,8.500,3.500,1.700,b)}
 // telo
 c.fillStyle=S;c.beginPath();c.moveTo(-15,-22);c.quadraticCurveTo(-2,-31+d,12,-26);c.quadraticCurveTo(26,-23,25,-12);c.quadraticCurveTo(14,-6,-2,-8);c.quadraticCurveTo(-15,-8,-15,-22);c.fill();
 c.fillStyle=Ta;c.beginPath();c.moveTo(-10,-26);for(let i=0;i<6;i++){c.lineTo(-8+i*5,-31.500+i*.5+d);c.lineTo(-5+i*5,-26.500+i*.3)}c.lineTo(20,-22);c.closePath();c.fill();
 c.fillStyle=Sv;c.beginPath();c.moveTo(-17,-17);c.lineTo(-12,-13);c.lineTo(-12,-8);c.lineTo(-7,-10);c.lineTo(-4,-7);c.lineTo(-3,-15);c.closePath();c.fill();
 // glava
 c.save();c.translate(-15,-22+d);c.rotate(-blizu*.12);const u=blizu*7;
 c.fillStyle=Ta;c.beginPath();c.moveTo(1,-8);c.lineTo(5,-20);c.lineTo(10,-6);c.closePath();c.fill();
 c.fillStyle=Ta;c.beginPath();c.moveTo(-6,3);c.lineTo(-20,3+u);c.lineTo(-8,8+u*.5);c.lineTo(2,7);c.closePath();c.fill();
 if(blizu>.15){c.fillStyle='#ff5d7a';c.beginPath();c.moveTo(-5,2);c.lineTo(-18,3+u*.7);c.lineTo(-6,5+u*.3);c.closePath();c.fill()}
 c.fillStyle=S;c.beginPath();c.moveTo(10,-5);c.quadraticCurveTo(4,-12,-5,-9);c.lineTo(-12,-3);c.lineTo(-23,-1);c.lineTo(-22,3);c.lineTo(-6,4);c.lineTo(8,8);c.closePath();c.fill();
 c.fillStyle=S;c.beginPath();c.moveTo(-5,-7);c.lineTo(-3,-19);c.lineTo(4,-8);c.closePath();c.fill();c.fillStyle='#ff9ad5';c.beginPath();c.moveTo(-3,-9);c.lineTo(-2.200,-15);c.lineTo(1.500,-9);c.closePath();c.fill();
 c.fillStyle='#fff';for(const a of [-19,-15,-11]){c.beginPath();c.moveTo(a-1.500,2.800);c.lineTo(a+1.500,3);c.lineTo(a,6.500);c.closePath();c.fill()}
 krug(c,-22.500,-.5,2.400,T);krug(c,-7,-3.500,2.600,'#ffc62e');krug(c,-7.800,-3.300,1.200,T);crta(c,[-11,-6,-4,-7.500],1.800,T);c.restore();
 if(zbun){for(const [a,b,r,k] of [[-14,-6,10,'#1f7a5c'],[4,-9,13,'#2a9a72'],[20,-6,11,'#1f7a5c'],[-4,-3,8,'#36c5a5'],[12,-3,8,'#2a9a72']] as [number,number,number,string][])krug(c,a+4,b+3,r*.8,k)}
 c.restore();
}
/** Predeli koji se smenjuju dok prase trči: grad, šuma, planine, pustinja. */
const PREDELI=[
 {nebo:['#0a0d1a','#15133a','#33245f'],iza:'#211b4c',ispred:'#2e2562',tlo:'#141831',ivica:'#e879c9'},
 {nebo:['#07131c','#0c2a35','#175048'],iza:'#0f3a3c',ispred:'#14504a',tlo:'#0d2226',ivica:'#36c5a5'},
 {nebo:['#0a1026','#1a2a5c','#4668a8'],iza:'#2b3f78',ispred:'#22315f',tlo:'#18203f',ivica:'#b9d2ff'},
 {nebo:['#1a0f2b','#5a2350','#c25a4c'],iza:'#7d3350',ispred:'#5c2647',tlo:'#2b1630',ivica:'#eab83f'}];
export const DUZINA=2800;
const hes=(n:number,k:number)=>{const x=Math.sin(n*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
const mes=(a:string,b:string,k:number)=>{const p=(s:string,i:number)=>parseInt(s.slice(i,i+2),16);return'rgb('+[1,3,5].map(i=>Math.round(p(a,i)+(p(b,i)-p(a,i))*k)).join(',')+')'};
/** Koliko je svaki predeo vidljiv na datom mestu, i njegove boje. */
export function predeo(mesto:number){
 const dist=Math.max(0,mesto);
 const z=Math.floor(dist/DUZINA),k=Math.max(0,Math.min(1,((dist/DUZINA-z)-.82)/.18)),i=z%4,j=(z+1)%4,A=PREDELI[i],B=PREDELI[j];
 return{nebo:A.nebo.map((b,n)=>mes(b,B.nebo[n],k)),tlo:mes(A.tlo,B.tlo,k),ivica:mes(A.ivica,B.ivica,k),iza:mes(A.iza,B.iza,k),ispred:mes(A.ispred,B.ispred,k),jak:(n:number)=>(n===i?1-k:0)+(n===j?k:0)};
}
export function pozadina(c:Ctx,w:number,dno:number,dist:number,t:number){
 const p=predeo(dist);
 const mesec=p.jak(2);if(mesec>0){c.globalAlpha=mesec;krug(c,w*.72,105,34,'#dfe8ff');c.globalAlpha=mesec*.5;krug(c,w*.72-10,97,6,'#b4c4ee');krug(c,w*.72+12,112,9,'#b4c4ee');krug(c,w*.72+4,88,4,'#b4c4ee');c.globalAlpha=1}
 const sunce=p.jak(3);if(sunce>0){c.globalAlpha=sunce;const y=dno-130+(1-sunce)*80,g=c.createRadialGradient(w*.66,y,30,w*.66,y,150);g.addColorStop(0,'#ffb45c77');g.addColorStop(1,'#ffb45c00');c.fillStyle=g;c.fillRect(0,y-160,w,320);krug(c,w*.66,y,52,'#ffc46b');c.globalAlpha=1}
 for(const sloj of [0,1]){const par=sloj?.4:.18,korak=sloj?22:30,pom=dist*par,n0=Math.floor(pom/korak);
  for(let i=-9;i<w/korak+10;i++){const n=n0+i,x=i*korak-(pom-n0*korak),zona=Math.floor(Math.max(0,n*korak/par-w/2)/DUZINA)%4,r=hes(n,sloj?11:3),b=sloj?p.ispred:p.iza;c.fillStyle=b;
   if(zona===0){const h=(sloj?105:190)*(.3+.7*r)*(1+Math.sin(t*2.2+n*1.7)*.07);put(c,x,dno-h,korak*.66,h+60,korak*.2);c.fill()}
   else if(zona===1){const h=(sloj?80:150)+r*(sloj?60:80),q=korak*(sloj?1.100:1.300);for(let k=0;k<3;k++){const y=dno-h+k*h*.24,sir=q*(.5+k*.32);c.beginPath();c.moveTo(x,y);c.lineTo(x+sir,y+h*.42);c.lineTo(x-sir,y+h*.42);c.closePath();c.fill()}c.fillRect(x-3,dno-h*.2,6,h*.2+60);c.fillRect(x-q,dno-8,q*2,70)}
   else if(zona===2){if(n%(sloj?5:4)===0){const h=(sloj?95:210)+r*(sloj?50:80),q=h*.85;c.beginPath();c.moveTo(x-q,dno+60);c.lineTo(x-q,dno+4);c.lineTo(x,dno-h);c.lineTo(x+q,dno+4);c.lineTo(x+q,dno+60);c.closePath();c.fill();
     if(!sloj){const s=h*.27,m=q/(h+4);c.fillStyle='#dfe8ff';c.globalAlpha=.8*mesec;c.beginPath();c.moveTo(x,dno-h);c.lineTo(x+s*m,dno-h+s);c.lineTo(x+s*m*.4,dno-h+s*.75);c.lineTo(x,dno-h+s*1.150);c.lineTo(x-s*m*.45,dno-h+s*.78);c.lineTo(x-s*m,dno-h+s);c.closePath();c.fill();c.globalAlpha=1}}}
   else{if(!sloj&&n%6===0){const h=70+r*75,q=55+r*35;c.beginPath();c.moveTo(x-q-16,dno+60);c.lineTo(x-q,dno-h);c.lineTo(x+q*.7,dno-h);c.lineTo(x+q*.8,dno-h*.7);c.lineTo(x+q,dno-h*.7);c.lineTo(x+q+20,dno+60);c.closePath();c.fill()}
     if(sloj&&n%3===0){c.beginPath();c.ellipse(x,dno+20,95,42+r*26,0,0,P);c.fill()}
     if(sloj&&n%8===0){const h=78+r*34,y=dno-10;crta(c,[x,y,x,y-h],11,b);crta(c,[x,y-h*.4,x-17,y-h*.45,x-17,y-h*.75],8,b);crta(c,[x,y-h*.3,x+16,y-h*.34,x+16,y-h*.58],8,b)}}
  }}
 const sneg=p.jak(2);if(sneg>0){c.fillStyle='#fff';for(let i=0;i<34;i++){c.globalAlpha=sneg*(.35+.4*hes(i,5));const x=((hes(i,1)*w*1.300-dist*.5-t*12+Math.sin(t+i)*8)%w+w)%w,y=(hes(i,2)*500+t*(22+20*hes(i,3)))%dno;c.beginPath();c.arc(x,y,1+hes(i,4)*1.200,0,P);c.fill()}c.globalAlpha=1}
 const svici=p.jak(1);if(svici>0){for(let i=0;i<14;i++){c.globalAlpha=svici*(.25+.6*Math.abs(Math.sin(t*1.300+i*2.1)));krug(c,((hes(i,7)*w-dist*.45)%w+w)%w,dno-30-hes(i,8)*150+Math.sin(t+i)*9,1.900,'#d9ff7a')}c.globalAlpha=1}
}
/** Početni ekran: naziv igre, slova se blago talasaju. */
export function pocetak(c:Ctx,w:number,t:number,pismo:string,a:string,b:string){
 const s=w/2,sve=a+b;c.textBaseline='middle';c.textAlign='left';c.font=`600 ${w<480?49:58}px ${pismo}`;const uk=c.measureText(sve).width;
 [...sve].forEach((z,i)=>{const x=s-uk/2+c.measureText(sve.slice(0,i)).width;c.fillStyle=i<a.length?'#fff':'#ff8fd8';c.fillText(z,x,168+Math.sin(t*3-i*.55)*6)});
 c.textBaseline='alphabetic';
}
