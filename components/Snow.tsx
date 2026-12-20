'use client';
import {useEffect,useRef} from 'react';
import {usePathname} from 'next/navigation';
/** Sneg preko sajta (Podešavanja → Sneg). Pahulje padaju uvek; na plejeru se nakupljaju samo dok radio svira,
 *  a kad ne svira, istope se pri dodiru. Smet se pamti u pregledaču i zamrzne dok radio ćuti.
 *  Smet raste do pola ekrana (oko 3 sata slušanja); dugme „Očisti sneg“ ga briše. Na telefonu je manje pahulja. Sloj ne prima klikove, pa ne smeta igrama. */
const KEY='r10k-snow-v1',BUCKETS=160;
export default function Snow(){
 const ref=useRef<HTMLCanvasElement>(null),btn=useRef<HTMLButtonElement>(null),clear=useRef<()=>void>(()=>{}),path=usePathname()??'';
 useEffect(()=>{
  if(path.startsWith('/admin'))return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const cv=ref.current;if(!cv)return;const ctx=cv.getContext('2d');if(!ctx)return;
  const mobile=window.matchMedia('(max-width: 760px)').matches;
  const N=mobile?18:45,dpr=Math.min(window.devicePixelRatio||1,mobile?1.5:2);let MAXH=300; // smet do pola visine ekrana
  let W=0,H=0,raf=0,last=performance.now();
  // smet: visina po stubcima (0..1 od MAXH), sačuvan nezavisno od širine ekrana
  let pile:number[]=new Array(BUCKETS).fill(0);
  try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(Array.isArray(s)&&s.length===BUCKETS)pile=s.map(v=>Math.max(0,Math.min(1,Number(v)||0)))}catch{}
  if(new URLSearchParams(location.search).has('sneg'))pile=pile.map((_,i)=>.62+.06*Math.sin(i/17)+.04*Math.sin(i/7+1)+.025*Math.sin(i/3.3+2)); // proba: ?sneg napravi visok, blago neravan smet
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(pile.map(v=>Math.round(v*1000)/1000)))}catch{}};
  type F={x:number;y:number;r:number;vy:number;sway:number;ph:number;a:number;cr:boolean;rot:number};
  const mk=(top:boolean):F=>{const z=Math.random(); // dubina: 0 daleko (sitna, providna, spora) … 1 blizu (veća, brža)
   return {x:Math.random()*W,y:top?-12:Math.random()*H,r:(mobile?1.1:1.3)+z*(mobile?2.4:3.4),vy:14+z*32+Math.random()*6,sway:5+z*16,ph:Math.random()*6.28,a:.35+z*.55,cr:Math.random()<.14,rot:Math.random()*6.28}};
  // mekana pahulja (sjaj) iscrtana jednom, pa se samo kopira
  const dot=document.createElement('canvas');dot.width=dot.height=32;{const c=dot.getContext('2d')!;const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(240,244,255,.85)');g.addColorStop(1,'rgba(220,228,255,0)');c.fillStyle=g;c.fillRect(0,0,32,32)}
  const crystal=(x:number,y:number,r:number,rot:number)=>{ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();for(let k=0;k<6;k++){ctx.rotate(Math.PI/3);ctx.moveTo(0,0);ctx.lineTo(0,-r);ctx.moveTo(0,-r*.55);ctx.lineTo(r*.25,-r*.75);ctx.moveTo(0,-r*.55);ctx.lineTo(-r*.25,-r*.75)}ctx.stroke();ctx.restore()};
  let flakes:F[]=[];const melts:{x:number;y:number;t:number}[]=[];
  const resize=()=>{W=window.innerWidth;H=window.innerHeight;MAXH=H/2;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);if(!flakes.length)flakes=Array.from({length:N},()=>mk(false))};
  resize();window.addEventListener('resize',resize);
  const saver=setInterval(save,10000);window.addEventListener('pagehide',save);
  const puff:{x:number;y:number;vx:number;vy:number;r:number;t:number}[]=[];let wipe=0,wipeT=0,from:number[]=[],rest:number[]=[]; // raspršivanje pri čišćenju
  const BASE=1/12; // posle čišćenja ostaje tanak sloj, oko 15 minuta slušanja (puno = 3 sata)
  clear.current=()=>{const pl=document.querySelector('.pl') as HTMLElement|null;const top=pl?pl.getBoundingClientRect().top:H;
   rest=pile.map((v,i)=>Math.min(v,BASE*(1+.12*Math.sin(i/11)+.06*Math.sin(i/4+1))));from=pile.slice();
   const n=mobile?180:450;for(let k=0;k<n;k++){const i=Math.floor(Math.random()*BUCKETS),h=(rest[i]+(pile[i]-rest[i])*Math.random())*MAXH;
    puff.push({x:i/BUCKETS*W+Math.random()*W/BUCKETS,y:top-h,vx:(Math.random()-.5)*220,vy:-(120+Math.random()*380),r:1+Math.random()*3.2,t:-Math.random()*.6})} // talasi zrnaca, neka kreću sa zadrškom
   wipe=.9;wipeT=0}; // dugme „Očisti sneg“
  const frame=(now:number)=>{
   const dt=Math.min(.05,(now-last)/1000);last=now;
   const pl=document.querySelector('.pl') as HTMLElement|null,au=document.querySelector('.pl audio') as HTMLAudioElement|null;
   const top=pl?pl.getBoundingClientRect().top:H+50,playing=!!au&&!au.paused;
   ctx.clearRect(0,0,W,H);
   ctx.strokeStyle='rgba(240,244,255,.9)';ctx.lineWidth=1;ctx.lineCap='round';
   for(const f of flakes){
    f.y+=f.vy*dt;f.ph+=dt*1.2;f.rot+=dt*.4;const x=f.x+Math.sin(f.ph)*f.sway;
    const b=Math.max(0,Math.min(BUCKETS-1,Math.floor(x/W*BUCKETS))),surface=top-pile[b]*MAXH;
    if(pl&&f.y+f.r>=surface){
     if(playing){ // nakupljanje: pahulja se rasporedi na svoj stubac i susede
      const add=BUCKETS*H/(N*33*10800); // smet se puni do vrha za oko 3 sata slušanja, na svakom ekranu
      for(let k=-5;k<=5;k++){const j=b+k;if(j>=0&&j<BUCKETS)pile[j]=Math.min(1,pile[j]+add*Math.exp(-k*k/8)/4.9)} // razlije se na susede (meka grba)
     }else melts.push({x,y:surface,t:0});
     Object.assign(f,mk(true));continue}
    if(f.y>H+10){Object.assign(f,mk(true));continue}
    ctx.globalAlpha=f.a;if(f.cr)crystal(x,f.y,f.r*2.2,f.rot);else{const d=f.r*3.2;ctx.drawImage(dot,x-d/2,f.y-d/2,d,d)}ctx.globalAlpha=1;
   }
   if(wipe>0){wipeT=Math.min(1,wipeT+dt/wipe);const e=1-Math.pow(1-wipeT,3);for(let i=0;i<BUCKETS;i++)pile[i]=from[i]+(rest[i]-from[i])*e;if(wipeT>=1){wipe=0;save()}} // smet se brzo spusti do tankog sloja
   for(let i=puff.length-1;i>=0;i--){const q=puff[i];q.t+=dt;if(q.t<0)continue;q.vy+=260*dt;q.vx*=1-dt*.6;q.x+=q.vx*dt+Math.sin(q.t*3+i)*12*dt;q.y+=q.vy*dt;const life=3.2;if(q.t>life){puff.splice(i,1);continue} // duže lebde, sporije padaju
    ctx.globalAlpha=.9*(1-q.t/life);const d=q.r*3;ctx.drawImage(dot,q.x-d/2,q.y-d/2,d,d)}ctx.globalAlpha=1;
   // ravnanje smeta da ne bude zupčast; vrhovi se polako slegnu
   for(let i=1;i<BUCKETS-1;i++){const avg=(pile[i-1]+pile[i+1])/2;pile[i]+=(avg-pile[i])*.004} // smet se stalno blago ravna, bez šiljaka
   if(pl&&pile.some(v=>v>0)){
    ctx.beginPath();ctx.moveTo(0,top+1);
    for(let i=0;i<=BUCKETS;i++){const v=pile[Math.min(BUCKETS-1,i)],x=i/BUCKETS*W;ctx.lineTo(x,top-v*MAXH)}
    ctx.lineTo(W,top+1);ctx.closePath();
    const g=ctx.createLinearGradient(0,top-MAXH,0,top);g.addColorStop(0,'#f4f7ff');g.addColorStop(1,'#cfd6f2');ctx.fillStyle=g;ctx.fill();
   }
   const b2=btn.current;if(b2){const mx=Math.max(...pile);b2.style.display=pl&&mx>.25?'':'none';if(pl)b2.style.bottom=`${window.innerHeight-top+8}px`} // dugme se vidi kad smet poraste
   for(let i=melts.length-1;i>=0;i--){const m=melts[i];m.t+=dt;if(m.t>.35){melts.splice(i,1);continue}
    ctx.fillStyle=`rgba(200,215,255,${.6*(1-m.t/.35)})`;ctx.beginPath();ctx.arc(m.x,m.y-1,1+m.t*6,0,6.283);ctx.fill()}
   raf=requestAnimationFrame(frame);
  };
  raf=requestAnimationFrame(frame);
  return()=>{cancelAnimationFrame(raf);clearInterval(saver);save();window.removeEventListener('resize',resize);window.removeEventListener('pagehide',save)};
 },[path]);
 if(path.startsWith('/admin'))return null;
 return <><canvas ref={ref} className="snow" aria-hidden="true"/><button ref={btn} type="button" className="snow-clear" style={{display:'none'}} onClick={()=>clear.current()}>{path.startsWith('/sr-cyrl')?'Очисти снег':'Očisti sneg'} <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" style={{verticalAlign:"-2px"}}><path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9 4l3 2 3-2M9 20l3-2 3 2M4 10.5l3.5-.5-1-3.3M20 13.5l-3.5.5 1 3.3M4 13.5l3.5.5-1 3.3M20 10.5l-3.5-.5 1-3.3"/></svg></button></>;
}
