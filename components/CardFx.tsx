'use client';
import {useEffect,useRef,useState} from 'react';
/** Kratka animacija u pozadini kartice na naslovnoj (vreme, muzički specijal, zvuk noći).
 *  Pokreće se kad kartica uđe u vidno polje (na širokom ekranu redom: levo, sredina, desno), i ponovo kad se pređe mišem.
 *  Ivice blede u ništa (maska u site.css). Ko u sistemu ima isključene animacije, ne vidi je. */
import type {MusicVibe,NightScene} from '@/lib/fx-vibe';
export type FxKind='sun'|'clouds'|'fog'|'rain'|'snow'|'storm'|'wind'|MusicVibe|NightScene;
export const FX_KINDS:FxKind[]=['sun','clouds','fog','rain','snow','storm','wind','night','music','vinyl','world','rock','disco','electro','hiphop','chill','n-rain','n-whale','n-forest','n-river','n-jungle','n-volcano','n-mars','n-brown','n-stars'];
const LAND:FxKind[]=['n-rain','n-whale','n-forest','n-river','n-jungle','n-volcano','n-mars','n-brown','n-stars']; // motivi uz zvuk noći: gornji desni ugao kartice, ostaju iscrtani
const WEATHER:FxKind[]=['sun','clouds','fog','rain','snow','storm','wind','night']; // vremenske animacije stoje oko jedan red niže, bliže sredini kartice
const MUSIC:FxKind[]=['music','vinyl','world','rock','disco','electro','hiphop','chill']; // muzičke animacije izlaze iz ikonice i šire se udesno (fx-side)
const SWAP:FxKind[]=['vinyl','world','disco','electro','hiphop']; // dok traju, obična ikonica se sakrije
// Redosled: kartica sa većim brojem čeka da prethodne završe (vreme, pa specijal, pa noć).
const waits=new Map<number,{p:Promise<void>;res:()=>void}>();
export function fxReserve(order:number){let w=waits.get(order);if(!w){let res:()=>void=()=>{};const p=new Promise<void>(r=>{res=r});w={p,res};waits.set(order,w)}return w}

const R=(n:number,f:(i:number)=>React.ReactNode)=>Array.from({length:n},(_,i)=>f(i));
const rnd=(i:number,k:number)=>{const x=Math.sin(i*12.9898+k*78.233)*43758.5453;return Math.round((x-Math.floor(x))*1000)/1000}; // isti raspored svaki put
const q=(n:number)=>Math.round(n*10)/10; // zaokruženo, da server i pregledač dobiju iste brojeve
const d=(s:number)=>({animationDelay:`${q(s)}s`});
const star=(cx:number,cy:number,r1:number,r2:number,n=8)=>Array.from({length:n*2},(_,i)=>{const a=Math.PI*i/n-Math.PI/2,r=i%2?r2:r1;return `${q(cx+r*Math.cos(a))},${q(cy+r*Math.sin(a))}`}).join(' ');
const GL:Record<string,[number,string]>={ // slova za grafit (jedan potez, visina 24)
 H:[12,'M0 0V24M12 0V24M0 12H12'],I:[4,'M2 0V24'],P:[13,'M0 24V0H8Q13 0 13 6Q13 12 8 12H0'],O:[12,'M6 0Q0 0 0 12Q0 24 6 24Q12 24 12 12Q12 0 6 0Z'],
 R:[13,'M0 24V0H8Q13 0 13 6Q13 12 8 12H0M7 12L13 24'],A:[12,'M0 24L6 0L12 24M2.5 15H9.5'],B:[13,'M0 24V0H7Q12 0 12 6Q12 11 7 11H0M7 11Q13 11 13 17.5Q13 24 7 24H0'],
 '&':[12,'M11 24L3 9Q1 5 4 2Q7 0 9 3Q10 6 6 9L2 14Q0 18 2 21Q5 25 9 21L12 17']};
const HHW:Array<[string,number,number,number]>=[['HIP HOP',172,100,-7],['RAP',212,108,5],['R&B',150,90,-10]] // R&B ide levo, preko već ispisanih reči; // reč, x, osnovna linija, nagib
const ZIGV=(x:number,y:number)=>`M${x} ${y}`+'l-4 5l4 5'.repeat(21); // uspravna cik-cak bordura ćilima
const BOLT='M214 -4L200 30L214 33L192 70L208 73L188 128M200 30L182 46M192 70L172 86'; // munja sa dva ogranka
const WAVE=(x:number,y:number,n:number,a=4,w=10)=>`M${x} ${y}`+`q${w/2}-${a} ${w} 0t${w} 0`.repeat(n);
const PINE=(x:number,h:number)=>`M${x} ${97-h}L${x-8} ${q(97-h*.55)}H${x-4}L${x-12} 97H${x+12}L${x+4} ${q(97-h*.55)}H${x+8}Z`;
function Shapes({kind}:{kind:FxKind}){
 const L=(dd:string,t:number,c='')=><path className={'ln'+(c?' '+c:'')} pathLength={1} style={d(t)} d={dd}/>; // linija pejzaža koja se iscrtava // koordinate u okviru 400×140, sredina je 200,70
 switch(kind){
  case 'sun':return <g className="sun"><circle cx="200" cy="70" r="24"/>{R(12,i=><line key={i} x1="200" y1="36" x2="200" y2="22" transform={`rotate(${i*30} 200 70)`}/>)}</g>;
  case 'clouds':return <g className="cl">{R(3,i=><g key={i} transform={`translate(${115+i*65} ${54+(i%2)*30})`}><path style={d(i*.4)} d="M0 30h60a16 16 0 0 0-4-31A22 22 0 0 0 14 4 14 14 0 0 0 0 30z"/></g>)}</g>; // položaj na grupi, jer CSS pomeranje briše transform sa samog oblika
  case 'fog':return <g className="fg">{R(3,i=><ellipse key={i} style={d(i*.5)} cx={170+i*30} cy={42+i*28} rx={150-i*20} ry="16"/>)}</g>;
  case 'rain':return <g className="rn">{R(20,i=><line key={i} style={d(rnd(i,1)*1.8)} x1={60+i*14} y1="-6" x2={54+i*14} y2="12"/>)}{R(5,i=><ellipse key={'b'+i} className="pud" style={d(.9+i*.45)} cx={q(110+rnd(i,9)*180)} cy={q(104+rnd(i,10)*8)} rx="16" ry="3.5"/>)}</g>; // kapi i barice pri dnu
  case 'snow':return <g className="sn">{R(26,i=><circle key={i} style={{animationDelay:`${q(i*.17+rnd(i,2)*.3)}s`,animationDuration:`${q(4+rnd(i,12)*2.5)}s`}} cx={q(50+rnd(i,11)*300)} cy="-4" r={q(1.2+rnd(i,3)*2.4)}/>)}</g>; // pada stalno: pahulje kreću jedna za drugom, različitom brzinom
  case 'storm':return <><Shapes kind="rain"/><g className="bolt"><path className="glow" d={BOLT}/><path d={BOLT}/></g></>; // munja crtana kao razgranata linija; bljesak osvetli celu karticu (fx-flash)
  case 'wind':return <g className="wd">{R(3,i=><path key={i} style={d(i*.35)} d={`M40 ${q(42+i*28)}c60-16 120 16 180 0s90-12 140 4`}/>)}</g>;
  case 'n-rain':return <g className="ld ld-rain"><defs><clipPath id="fxWinClip"><rect x="30" y="1" width="40" height="56"/></clipPath></defs><g clipPath="url(#fxWinClip)">{R(9,i=><line key={i} className="dr" style={d(.2+rnd(i,30)*1.6)} x1={32+i*4.6} y1="-6" x2={30+i*4.6} y2="4"/>)}</g>{L('M30 1h40v56h-40z',0)}{L('M50 1v56M30 29h40',.1)}{L('M24 57h52',.2,'ac')}</g>; // prozor sa 4 okna, iza njega pada kiša
  case 'n-whale':return <g className="ld ld-whale">{L(WAVE(0,12,10,2.5),0,'ac')}{L('M10 40Q26 28 54 33Q70 36 80 32L90 24L88 33L96 38L86 37Q70 46 50 45Q26 46 10 40Z',.3)}{L('M36 43q4 7 12 6',.8)}{R(3,i=><path key={i} className="sa" style={d(1.2+i*.35)} d={`M${7-i*3} ${33-i*2}q-${3+i} ${5+i*2} 0 ${10+i*4}`}/>)}{R(4,i=><circle key={'b'+i} className="bu" style={d(1+i*.35)} cx={18+i*3} cy="32" r="1"/>)}</g>; // kit ispod talasa
  case 'n-forest':return <g className="ld ld-forest">{L('M0 58H100',0)}{L('M16 58C12 44 22 38 16 24C12 14 20 8 18 2M17 32c-6-2-10-6-12-12M18 22c5-2 8-6 9-11M16 44c6-2 9-5 11-10',.2,'ac')}{L('M50 58C46 46 56 38 50 26C46 16 54 10 52 4M51 34c-7-2-11-7-13-13M52 24c6-2 9-6 10-12M50 46c7-1 10-5 12-10',.5,'ac')}{L('M82 58C79 48 87 42 82 32C79 24 85 18 84 12M83 38c-6-1-9-5-11-10M84 28c5-1 7-5 8-9',.8,'ac')}{([[33,16],[35,38],[66,12],[67,40],[97,26],[4,50]] as const).map(([x,y],i)=><circle key={i} className="ff" style={d(.8+i*.3)} cx={x} cy={y} r=".9"/>)}</g>; // vijugavo drveće; svici lebde u prostoru između stabala
  case 'n-river':return <g className="ld ld-river">{L('M0 18Q50 12 100 16',0)}{L('M0 18q6-7 12 0q6-8 14 0q5-6 10 0',.3)}{L('M0 52Q50 46 100 50',.5)}{L('M8 52q-1-14 2-24M14 52q1-12-1-18M20 52q-1-15 3-26',.8,'ac')}{R(5,i=><path key={i} className="fl" style={d(.8+i*.25)} d={`M${30+(i%3)*20} ${28+(i%2)*10}h12`}/>)}</g>; // reka: obale, trska, voda
  case 'n-jungle':return <g className="ld ld-jungle">{L('M0 56H100',0)}{L('M30 56Q34 40 30 22',.2)}{L('M30 22q-14-3-22 6M30 22q-10-10-22-7M30 22q10-10 22-7M30 22q14-2 20 8',.5,'ac')}{L('M74 56Q77 44 74 32',.6)}{L('M74 32q-10-2-16 5M74 32q-7-8-16-5M74 32q7-8 16-5M74 32q10-1 15 6',.9,'ac')}<circle className="eye" style={d(1.2)} cx="50" cy="53" r="1.4"/><circle className="eye" style={d(1.2)} cx="55" cy="53" r="1.4"/></g>; // dve palme i žabe
  case 'n-volcano':return <g className="ld ld-volcano">{L('M14 56L44 24H56L86 56',0)}{L('M44 24Q50 28 56 24',.5,'ac')}<ellipse className="glow" cx="50" cy="24" rx="8" ry="3"/>{R(2,i=><path key={i} className="smoke" style={d(.8+i*.5)} d={`M${47+i*6} 20q-6-6 0-10t0-10`}/>)}{R(4,i=><circle key={'s'+i} className="spark2" style={d(1+i*.3)} cx={46+i*3} cy="22" r="1"/>)}</g>; // vulkan sa žarom i dimom
  case 'n-mars':return <g className="ld ld-mars">{L('M0 57Q30 49 60 55T100 53',0,'ac')}{L('M18 50H78',.2)}{L('M24 50A24 24 0 0 1 72 50',.4)}{L('M48 26V50M34 32q7 7 0 18M62 32q-7 7 0 18',.7)}{L('M86 50V30M86 30l-5-4M86 30l5-4',.9)}<circle className="blink" cx="86" cy="28" r="1.5"/><circle className="earth" cx="10" cy="8" r="2"/></g>; // kupola, antena, Zemlja
  case 'n-brown':return <g className="ld ld-brown">{R(3,i=><g key={i} className="bw" style={d(i*.4)}>{L(WAVE(-10,22+i*12,6,2+i,20),i*.3,'ac')}</g>)}</g>; // braon šum: meki talasi
  case 'n-stars':return <g className="ld ld-stars">{L('M60 8a14 14 0 1 0 10 24a11 11 0 1 1-10-24z',0,'ac')}{([[20,14],[34,34],[84,12],[90,40],[12,44],[46,50]] as const).map(([x,y],i)=><circle key={i} className="ff" style={d(.5+i*.25)} cx={x} cy={y} r=".9"/>)}</g>; // mesec i zvezdice (kad zvuk nije prepoznat)
  case 'night':return <g className="nt">{R(16,i=><circle key={i} style={d(rnd(i,4)*1.8)} cx={q(60+rnd(i,5)*280)} cy={q(20+rnd(i,6)*100)} r={q(1+rnd(i,7)*1.6)}/>)}<line className="shoot" x1="300" y1="26" x2="272" y2="40"/></g>;
  case 'vinyl':return <g className="vy"><g className="disc"><circle cx="200" cy="70" r="46"/>{R(4,i=><circle key={i} className="gr" cx="200" cy="70" r={40-i*6}/>)}<circle className="lbl" cx="200" cy="70" r="13"/><path className="hl" d="M168 46a40 40 0 0 1 22-10"/></g>{R(3,i=><text key={i} style={d(.6+i*.5)} x={236+i*40} y={[60,84,66][i]}>{i%2?'♫':'♪'}</text>)}</g>; // ploča
  case 'world':return <g className="km"><path className="bd" d={ZIGV(-19,6)}/><path className="bd" style={d(.15)} d={ZIGV(19,6)}/>{R(7,i=><g key={i} transform={`translate(0 ${22+i*30})`}><g className="mo" style={d(.15+i*.16)}><polygon className="m1" points="0,-13 10,0 0,13 -10,0"/><polygon className="m2" points="0,-7 5,0 0,7 -5,0"/><circle className="m3" r="2"/><path className="hk" d="M-10 0h-4M10 0h4"/></g></g>)}</g>; // traka ćilima se tka nadole, niz kolonu ispod ikonice
  case 'rock':return <g className="rk">{R(5,i=><path key={i} style={d(.15+i*.05)} d={`M196 ${46+i*12}Q290 ${q(46+i*12+(i%2?3:-3))} 390 ${46+i*12}`}/>)}<path className="spark" d="M196 30l10 14-8 2 12 16"/></g>; // žice gitare
  case 'disco':return <g className="dc" transform="translate(0 30)"><g className="rays">{R(16,i=><line key={i} transform={`rotate(${i*22.5} 200 40)`} x1="200" y1="12" x2="200" y2={i%2?2:-4}/>)}</g><defs><clipPath id="fxBallClip"><circle cx="200" cy="40" r="18"/></clipPath></defs><g className="ball"><g clipPath="url(#fxBallClip)">{R(36,i=><rect key={i} className="fc" style={d(rnd(i,25)*1.5)} x={182+(i%6)*6} y={22+Math.floor(i/6)*6} width="5.4" height="5.4"/>)}</g><circle className="rim" cx="200" cy="40" r="18"/></g>{R(5,i=><polygon key={'b'+i} className="bspk" style={d(.5+i*.35)} points={star([193,207,200,190,210][i],[32,36,46,44,50][i],3.2,.8,4)}/>)}{R(8,i=><polygon key={'s'+i} className="spk" style={d(.3+rnd(i,13)*2)} points={star(q(230+rnd(i,14)*120),q(10+rnd(i,15)*60),5,1.4,4)}/>)}</g>; // šarena disko kugla sa zracima
  case 'electro':return <g className="el" transform="translate(0 4)">{R(8,i=><g key={i} transform={`rotate(${(i<4?1:-1)*(55+(i%4)*28)} ${i<4?178:222} 66)`}><line className="laser" style={d(.6+(i%4)*.18)} x1={i<4?178:222} y1="66" x2={i<4?178:222} y2="290"/></g>)}<g className="shades"><path d="M160 58h80M164 58q0 18 14 18t16-18M206 58q0 18 16 18t14-18"/><path className="lens" d="M164 58q0 18 14 18t16-18zM206 58q0 18 16 18t14-18z"/></g></g>; // naočare za sunce i laseri
  case 'hiphop':return <g className="hh">{HHW.map(([w,x,y,r],wi)=>{let cx=0;return <g key={wi} className={'w'+wi} transform={`translate(${x} ${y-24}) rotate(${r})`}>{[...w].map((ch,li)=>{if(ch===' '){cx+=8;return null}const [wd,dd]=GL[ch];const el=<g key={li} transform={`translate(${cx} 0)`}><path className="o" pathLength={1} style={d(wi*.5+li*.07)} d={dd}/><path className="h" pathLength={1} style={d(wi*.5+li*.07+.05)} d={dd}/></g>;cx+=wd+3;return el})}</g>})}{R(4,i=><line key={'d'+i} className="drip" style={d(1+i*.25)} x1={[186,222,248,266][i]} y1={[96,104,94,100][i]} x2={[186,222,248,266][i]} y2={[108,118,104,112][i]}/>)}{R(12,i=><circle key={'p'+i} className="mist" style={d(.2+rnd(i,21)*1.4)} cx={q(170+rnd(i,22)*120)} cy={q(66+rnd(i,23)*44)} r={q(.7+rnd(i,24)*1.2)}/>)}</g>; // grafit: reči se dopisuju jedna preko druge
  case 'chill':return <g className="ch">{R(10,i=><circle key={i} style={{animationDelay:`${q(i*.35)}s`,animationDuration:`${q(4+rnd(i,18)*2)}s`}} cx={q(178+rnd(i,19)*44)} cy="104" r={q(6+rnd(i,20)*10)}/>)}</g>; // mehurići
  case 'music':return <g className="mu">{R(3,i=><circle key={'w'+i} className="wave" style={d(i*.5)} cx="200" cy="70" r="16"/>)}{R(5,i=><text key={i} style={d(i*.3)} x={222+i*30} y={q(90-rnd(i,8)*30)}>{i%2?'♫':'♪'}</text>)}</g>;
 }
}
export default function CardFx({kind:given,order=0}:{kind:FxKind;order?:number}){
 const ref=useRef<SVGSVGElement>(null);
 const [kind,setKind]=useState<FxKind>(given);useEffect(()=>setKind(given),[given]);
 useEffect(()=>{if(order!==2)return;const f=new URLSearchParams(location.search).get('fxn');if(f&&(FX_KINDS as string[]).includes(f))setKind(f as FxKind)},[order]); // proba za noć: ?fxn=n-rain|n-whale|n-forest|n-river|n-jungle|n-volcano|n-mars|n-brown
 useEffect(()=>{if(order!==1)return;const f=new URLSearchParams(location.search).get('fxm');if(f&&(FX_KINDS as string[]).includes(f))setKind(f as FxKind)},[order]); // proba za specijal: ?fxm=vinyl|balkan|rock|disco|electro|chill|music
 useEffect(()=>{
  const svg=ref.current,card=svg?.parentElement;if(!svg||!card)return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let t1:ReturnType<typeof setTimeout>|undefined,t2:ReturnType<typeof setTimeout>|undefined;
  const play=(delay=0)=>{clearTimeout(t1);clearTimeout(t2);
   t1=setTimeout(()=>{svg.classList.remove('play');void svg.getBoundingClientRect();svg.classList.add('play');
    const done=()=>{clearTimeout(t2);svg.classList.remove('play');if(svg.classList.contains('fx-land'))svg.classList.add('drawn');if(first){first=false;mine.res()}}; // pejzaž ostaje iscrtant2=setTimeout(done,12000); // posle poslednje animacije (ili najkasnije za 12 s)
    try{const an=card.getAnimations({subtree:true});Promise.all(an.map(a=>a.finished)).then(done,()=>{});
     const end=Math.max(0,...an.map(a=>Number(a.effect?.getComputedTiming().endTime)||0));if(first)setTimeout(mine.res,end?end/2:2500)}catch{setTimeout(mine.res,2500)}},delay)}; // sledeća kartica kreće na pola prethodne animacije (vreme → muzika → noć)
  const mine=fxReserve(order);let first=true;
  const io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();
   const before=[...waits].filter(([o])=>o<order).map(([,w])=>w.p); // čeka prethodne kartice, najviše 12 s
   void Promise.race([Promise.all(before),new Promise(r=>setTimeout(r,12000))]).then(()=>play(before.length?300:0))},{threshold:.6});
  io.observe(card);
  const enter=()=>{if(!svg.classList.contains('play'))play()};
  card.addEventListener('mouseenter',enter);
  return()=>{io.disconnect();clearTimeout(t1);clearTimeout(t2);card.removeEventListener('mouseenter',enter)};
 },[order,kind]);
 const col=kind==='world'; // ćilim ide nadole, u uskoj koloni ispod ikonice
 const land=LAND.includes(kind);
 return <><svg ref={ref} className={`fx fx-${kind}${col?' fx-col':land?' fx-land':MUSIC.includes(kind)?' fx-side':''}${SWAP.includes(kind)?' fx-swap':''}`} viewBox={col?'-30 0 60 230':land?'0 0 100 60':'0 0 400 140'} preserveAspectRatio={col?'xMidYMin slice':land?'xMaxYMin meet':'xMidYMid slice'} aria-hidden="true" focusable="false">
  <defs><filter id="fxBlur" filterUnits="userSpaceOnUse" x="-40" y="-40" width="480" height="220"><feGaussianBlur stdDeviation="9"/></filter></defs>
  {WEATHER.includes(kind)?<g transform="translate(0 26)"><Shapes kind={kind}/></g>:<Shapes kind={kind}/>}</svg>{kind==='storm'&&<i className="fx-flash" aria-hidden="true"/>}</>;
}
