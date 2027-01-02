// Crteži za Osvajanje galaksije. Sve je nacrtano u kodu, pa izgleda isto na svakom uređaju (emodžiji se razlikuju).
export const BOJE={roze:'#e564c5',plava:'#5c8af0',zuta:'#eab83f',tirkizna:'#36c5a5',narandzasta:'#ec744c',limeta:'#9ad43f',ljubicasta:'#8350ee'};
export type Vrsta=0|1|2|3|4|5;
type Ctx=CanvasRenderingContext2D;
const T='#1b0f24',P=6.2832;
const krug=(c:Ctx,x:number,y:number,r:number,b:string)=>{c.fillStyle=b;c.beginPath();c.arc(x,y,r,0,P);c.fill()};
const pravo=(c:Ctx,x:number,y:number,w:number,h:number,r:number,b:string)=>{c.fillStyle=b;c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fill()};
const crta=(c:Ctx,t:number[],d:number,b:string)=>{c.strokeStyle=b;c.lineWidth=d;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(t[0],t[1]);for(let i=2;i<t.length;i+=2)c.lineTo(t[i],t[i+1]);c.stroke()};
const oko=(c:Ctx,x:number,y:number,r:number)=>{krug(c,x,y,r,'#fff');krug(c,x,y+r*.25,r*.52,T)};
/** Protivnik staje u oko 30 × 28. t je vreme, za njihanje. */
export function protivnik(c:Ctx,v:Vrsta,b:string,x:number,y:number,t:number){
 const n=Math.sin(t*4);c.save();c.translate(x,y+n*1.1);
 if(v===0){ // okrugli sa antenama
  crta(c,[-5,-8,-9-n,-14],2,b);crta(c,[5,-8,9+n,-14],2,b);krug(c,-9-n,-14,2.3,b);krug(c,9+n,-14,2.3,b);krug(c,0,1,11.5,b);
  oko(c,-4.3,-1,3.5);oko(c,4.3,-1,3.5);c.strokeStyle=T;c.lineWidth=1.8;c.beginPath();c.arc(0,4,4,.3,2.84);c.stroke();
 }else if(v===1){ // meduza sa jednim okom
  for(const i of [-8,-2.7,2.7,8])crta(c,[i,5,i+n*1.6,9,i-n*1.6,13],2.8,b);
  c.fillStyle=b;c.beginPath();c.arc(0,-1,12.5,Math.PI,0);c.lineTo(12.5,6);c.lineTo(-12.5,6);c.closePath();c.fill();oko(c,0,-2,5.6);
 }else if(v===2){ // zvučnik na nožicama
  crta(c,[0,-10,0,-14],2,b);krug(c,0,-14.500,2.2,b);crta(c,[-6,10,-7-n,14],3,b);crta(c,[6,10,7+n,14],3,b);crta(c,[-12,0,-15,3+n*2],3,b);crta(c,[12,0,15,3-n*2],3,b);
  pravo(c,-12,-11,24,22,5,b);krug(c,-5,-5.500,2.1,T);krug(c,5,-5.500,2.1,T);krug(c,0,3.500,5.600,T);krug(c,0,3.500,3+n*.5,b);krug(c,0,3.500,1.3,T);
 }else if(v===3){ // rogati
  c.fillStyle=b;for(const m of [-1,1]){c.beginPath();c.moveTo(m*3,-8);c.lineTo(m*11,-15);c.lineTo(m*11,-3);c.closePath();c.fill()}
  krug(c,0,1,12,b);krug(c,-4.5,0,2.7,'#fff');krug(c,4.5,0,2.7,'#fff');krug(c,-4,.6,1.4,T);krug(c,4,.6,1.4,T);crta(c,[-8,-4.5,-2,-2],2,T);crta(c,[8,-4.5,2,-2],2,T);
  pravo(c,-5,5,10,4,1.5,T);c.fillStyle='#fff';for(const i of [-3,0,3]){c.beginPath();c.moveTo(i-1.3,5);c.lineTo(i+1.3,5);c.lineTo(i,7.300);c.closePath();c.fill()}
 }else if(v===4){ // talasasti, sa slušalicama
  c.fillStyle=b;c.beginPath();c.arc(0,-2,10.5,Math.PI,0);c.lineTo(10.5,12);for(let i=0;i<6;i++)c.lineTo(10.5-(i+1)*3.5,i%2?12+n:8+n);c.closePath();c.fill();
  c.strokeStyle='#c3c8de';c.lineWidth=2.4;c.beginPath();c.arc(0,-2,12.2,Math.PI*1.05,-Math.PI*.05);c.stroke();pravo(c,-14.5,-5,5,9,2.4,'#c3c8de');pravo(c,9.500,-5,5,9,2.4,'#c3c8de');
  krug(c,-3.800,-2,2.1,'#fff');krug(c,3.800,-2,2.1,'#fff');c.fillStyle='#fff';c.beginPath();c.ellipse(0,4,2,2.600,0,0,P);c.fill();
 }else{ // bodljasti
  c.save();c.rotate(t*.6);for(let i=0;i<9;i++){const a=i*P/9;crta(c,[Math.cos(a)*9,Math.sin(a)*9,Math.cos(a)*13.5,Math.sin(a)*13.5],3,b);krug(c,Math.cos(a)*13.5,Math.sin(a)*13.5,2,b)}c.restore();
  krug(c,0,0,10.5,b);oko(c,-3.6,-1.5,3.6);oko(c,4.2,-.5,2.6);crta(c,[-3.5,5,0,6.5,3.5,5],1.8,T);
 }
 c.restore();
}
/** Tanjir koji daje bonus poene. */
export function tanjir(c:Ctx,x:number,y:number,t:number){
 c.save();c.translate(x,y);c.fillStyle='#8fb4ff';c.beginPath();c.arc(0,-2,8.5,Math.PI,0);c.closePath();c.fill();krug(c,-2.5,-6,1.8,'#ffffffb0');
 c.fillStyle='#c3c8de';c.beginPath();c.ellipse(0,1,18,6,0,0,P);c.fill();c.fillStyle='#9aa1bd';c.beginPath();c.ellipse(0,3.5,12,3.2,0,0,P);c.fill();
 for(let i=-1;i<2;i++)krug(c,i*9,1,2,Math.floor(t*6+i+3)%3?'#22dcb0':'#ffc62e');c.restore();
}
export function zvezda(c:Ctx,x:number,y:number,r:number,t:number){
 const sj=c.createRadialGradient(x,y,0,x,y,r*2);sj.addColorStop(0,'#ffc62e77');sj.addColorStop(1,'#ffc62e00');c.fillStyle=sj;c.beginPath();c.arc(x,y,r*2,0,P);c.fill();
 c.save();c.translate(x,y);c.rotate(Math.sin(t*3)*.25);c.fillStyle='#ffc62e';c.strokeStyle='#ffc62e';c.lineWidth=2.5;c.lineJoin='round';c.beginPath();for(let i=0;i<10;i++){const a=-P/4+i*P/10,k=i%2?r*.48:r*.9;c.lineTo(Math.cos(a)*k,Math.sin(a)*k)}c.closePath();c.fill();c.stroke();c.restore();
}
/** Srce koje ispusti pobeđeni meteor: vraća jedan život. */
export function srce(c:Ctx,x:number,y:number,r:number,t:number){
 const sj=c.createRadialGradient(x,y,0,x,y,r*2);sj.addColorStop(0,'#ff55cf88');sj.addColorStop(1,'#ff55cf00');c.fillStyle=sj;c.beginPath();c.arc(x,y,r*2,0,P);c.fill();
 const k=r/12*(1+Math.sin(t*7)*.07);c.save();c.translate(x,y);c.scale(k,k);c.fillStyle='#ff55cf';c.beginPath();c.moveTo(0,10);c.bezierCurveTo(-7,4.500,-11,1,-11,-4);c.bezierCurveTo(-11,-10.500,-3,-12,0,-6);c.bezierCurveTo(3,-12,11,-10.500,11,-4);c.bezierCurveTo(11,1,7,4.500,0,10);c.closePath();c.fill();krug(c,-5.500,-5,1.800,'#ffffffb0');c.restore();
}
/** Meteor na svakom petom nivou, oko 70 px. */
export function meteor(c:Ctx,x:number,y:number,t:number){
 const sj=c.createRadialGradient(x,y,18,x,y,56);sj.addColorStop(0,'#ff7440cc');sj.addColorStop(1,'#ff744000');c.fillStyle=sj;c.beginPath();c.arc(x,y,56,0,P);c.fill();
 c.save();c.translate(x,y);c.save();c.rotate(t*.35);c.fillStyle='#8a4a52';c.strokeStyle='#ec744c';c.lineWidth=3;c.lineJoin='round';c.beginPath();[32,29,34,30,33,28,34,31,29].forEach((r,i)=>{const a=i*P/9;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)});c.closePath();c.fill();c.stroke();
 for(const [a,b,r] of [[-17,-12,5.5],[15,-17,4],[19,9,6],[-9,20,4.5],[-21,7,3]])krug(c,a,b,r,'#5c2c3c');c.restore();
 for(const m of [-1,1]){krug(c,m*9,-1,5,'#ffc62e');krug(c,m*8,0,2.300,T);crta(c,[m*15,-9,m*4,-5],3,T)}crta(c,[-9,13,-4,10,0,13,4,10,9,13],2.600,T);c.restore();
}
/** Igračeva raketa. */
export function raketa(c:Ctx,x:number,y:number,t:number){
 c.save();c.translate(x,y);const fl=7+Math.sin(t*40)*3;
 for(const sx of [-8,8]){const g=c.createLinearGradient(0,14,0,22+fl);g.addColorStop(0,'#fff3b0');g.addColorStop(.5,'#ffc62e');g.addColorStop(1,'rgba(255,116,64,0)');c.fillStyle=g;c.beginPath();c.moveTo(sx-4,14);c.lineTo(sx+4,14);c.lineTo(sx,22+fl);c.closePath();c.fill()}
 c.fillStyle='#b44fa0';for(const m of [-1,1]){c.beginPath();c.moveTo(m*8,-4);c.lineTo(m*28,16);c.lineTo(m*28,21);c.lineTo(m*18,17);c.lineTo(m*8,16);c.closePath();c.fill()}
 c.fillStyle='#e879c9';for(const m of [-1,1]){c.beginPath();c.moveTo(m*8,2);c.lineTo(m*22,17);c.lineTo(m*8,14);c.closePath();c.fill()}
 const g=c.createLinearGradient(-9,0,9,0);g.addColorStop(0,'#aeb4d6');g.addColorStop(.5,'#ffffff');g.addColorStop(1,'#aeb4d6');c.fillStyle=g;c.beginPath();c.moveTo(0,-24);c.bezierCurveTo(10,-12,10,6,8,16);c.lineTo(-8,16);c.bezierCurveTo(-10,6,-10,-12,0,-24);c.closePath();c.fill();
 c.fillStyle='#e879c9';c.beginPath();c.moveTo(0,-24);c.bezierCurveTo(5,-19,6,-15,6,-13);c.lineTo(-6,-13);c.bezierCurveTo(-6,-15,-5,-19,0,-24);c.closePath();c.fill();
 c.fillStyle='#5c8af0';c.beginPath();c.ellipse(0,-4,4,6,0,0,P);c.fill();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-1.200,-6,1.400,2.400,0,0,P);c.fill();c.restore();
}
