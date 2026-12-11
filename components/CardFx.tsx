'use client';
import {useEffect,useRef,useState} from 'react';
/** Kratka animacija u pozadini kartice na naslovnoj (vreme, muzički specijal, zvuk noći).
 *  Pokreće se kad kartica uđe u vidno polje (na širokom ekranu redom: levo, sredina, desno), i ponovo kad se pređe mišem.
 *  Ivice blede u ništa (maska u site.css). Ko u sistemu ima isključene animacije, ne vidi je. */
import type {MusicVibe,NightScene} from '@/lib/fx-vibe';
export type FxKind='sun'|'clouds'|'fog'|'rain'|'snow'|'storm'|'wind'|MusicVibe|NightScene;
export const FX_KINDS:FxKind[]=['sun','clouds','fog','rain','snow','storm','wind','night','music','vinyl','world','rock','disco','electro','hiphop','chill','n-rain','n-whale','n-forest','n-river','n-jungle','n-volcano','n-mars','n-brown'];
const LAND:FxKind[]=['n-rain','n-whale','n-forest','n-river','n-jungle','n-volcano','n-mars','n-brown']; // pejzaži uz zvuk noći: zakucani za dno kartice, ostaju iscrtani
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
const HHW:Array<[string,number,number,number]>=[['HIP HOP',172,100,-7],['RAP',212,108,5],['R&B',238,96,-3]]; // reč, x, osnovna linija, nagib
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
  case 'n-rain':return <g className="ld ld-rain">{L('M0 74Q50 56 100 68T200 62T300 72T400 70',0)}{L('M14 100V80L32 64L50 80V100',.4)}{L('M38 70V60h6v15',.6)}{L('M26 86h12v8h-12z',.7,'ac')}{L('M58 100V84L72 72L86 84V100',.8)}{L('M128 100V78L150 60L172 78V100',1)}{L('M143 84h14v10h-14z',1.3,'ac')}<path className="bolt" d="M252 24l-6 12h5l-5 12"/>{R(18,i=><line key={i} className="dr" style={d(.8+rnd(i,30)*1.8)} x1={q(rnd(i,31)*280)} y1="0" x2={q(rnd(i,31)*280-3)} y2="8"/>)}</g>; // Bergen: brda, krovovi, kiša, munja iza brda
  case 'n-whale':return <g className="ld ld-whale">{L(WAVE(0,26,20,3),0,'ac')}{L('M40 72Q66 54 112 62Q140 66 160 60L176 48L172 62L186 70L168 68Q140 80 104 78Q66 80 40 72Z',.5)}{L('M92 76q6 10 18 9',1.1)}{L('M210 52Q226 42 252 48L262 40L260 49L268 54L258 53Q240 60 224 58Q212 58 210 52Z',1.2)}{R(3,i=><path key={i} className="sa" style={d(1.6+i*.4)} d={`M${32-i*7} ${62-i*4}q-${6+i*2} ${10+i*4} 0 ${20+i*8}`}/>)}{R(3,i=><path key={'s2'+i} className="sa" style={d(2.2+i*.4)} d={`M${204-i*5} ${45-i*3}q-${4+i*1.5} ${7+i*3} 0 ${14+i*6}`}/>)}{R(6,i=><circle key={'b'+i} className="bu" style={d(1.4+i*.35)} cx={q(60+rnd(i,32)*20)} cy="62" r={q(1.2+rnd(i,33)*1.5)}/>)}</g>; // Monterej: okean, kitovi, zvuk
  case 'n-forest':return <g className="ld ld-forest">{L('M0 97H400',0)}{[[18,70],[44,52],[72,80],[104,46],[140,62],[236,40]].map(([x,h],i)=><g key={i}>{L(PINE(x,h),.3+i*.25)}</g>)}{L('M170 52h48',0,'keep')}{L('M196 52q-8-2-8-12q0-8 8-10q8 2 8 10q0 10-8 12',0,'ac keep')}<circle className="eye keep" cx="193" cy="40" r="1.4"/><circle className="eye keep" cx="199" cy="40" r="1.4"/>{L('M330 18a10 10 0 1 0 8 16a8 8 0 1 1-8-16z',2,'ac')}{R(9,i=><circle key={i} className="ff" style={d(1+rnd(i,34)*2)} cx={q(10+rnd(i,35)*200)} cy={q(60+rnd(i,36)*30)} r="1.3"/>)}</g>; // Velington: šuma, sova, svici
  case 'n-river':return <g className="ld ld-river">{L('M0 56Q90 48 180 54T400 50',0)}{L('M0 56q8-10 16 0q8-12 18 0q6-8 14 0q10-14 20 0q8-9 16 0',.4)}{L('M0 94Q110 84 220 90T400 86',.6)}{L('M10 96q-2-20 2-34M18 96q2-18-2-28M26 96q-1-22 4-36M34 96q2-14-1-22M42 96q-2-16 1-26',.9,'ac')}{R(10,i=><path key={i} className="fl" style={d(1+i*.22)} d={`M${q(50+rnd(i,37)*260)} ${q(62+rnd(i,38)*20)}h16`}/>)}</g>; // Visla: obale, trska, voda teče
  case 'n-jungle':return <g className="ld ld-jungle">{L('M0 98H400',0)}{L('M36 98Q44 70 38 42',.3)}{L('M38 42q-18-4-30 8M38 42q-14-14-30-10M38 42q14-14 30-10M38 42q18-2 28 10M38 42q2-16-6-26',.6,'ac')}{L('M0 98q14-30 40-30q-10 22-40 30',.9,'ac')}{L('M108 98V86M142 98V86M102 86H148M104 86L125 70L146 86M120 86v-8h10v8',1.1)}{L('M180 98q10-24 34-26q-6 20-34 26',1.4,'ac')}<path className="bolt" d="M300 14l-6 12h5l-5 12"/>{[[70,94],[198,93]].map(([x,y],i)=><g key={i}><circle className="eye" style={d(1.8+i*.5)} cx={x} cy={y} r="1.6"/><circle className="eye" style={d(1.8+i*.5)} cx={x+6} cy={y} r="1.6"/></g>)}</g>; // Francuska Gvajana: kuća, palma, žabe, sevanje
  case 'n-volcano':return <g className="ld ld-volcano">{L('M40 98L112 62H134L206 98',0)}{L('M112 62Q123 68 134 62',.8,'ac')}{L(WAVE(206,96,6,3,16),1)}<ellipse className="glow" cx="123" cy="62" rx="12" ry="4"/>{R(3,i=><path key={i} className="smoke" style={d(1+i*.5)} d={`M${118+i*5} 56q-8-8 0-14t0-14`}/>)}{R(6,i=><circle key={'s'+i} className="spark2" style={d(1.2+rnd(i,39)*1.6)} cx={q(115+rnd(i,40)*16)} cy="58" r="1.3"/>)}{L('M50 99h40M140 99h50',1.4)}</g>; // Jasur: vulkan, žar, dim, more
  case 'n-mars':return <g className="ld ld-mars">{L('M0 88Q60 72 120 84T240 80T400 90',0,'ac')}{L('M64 86H148',.4)}{L('M70 86A36 36 0 0 1 142 86',.6)}{L('M106 50V86M84 60q10 10 0 26M128 60q-10 10 0 26',1)}{L('M160 86V58M160 58l-8-6M160 58l8-6',1.3)}<circle className="blink" cx="160" cy="56" r="1.8"/><circle className="earth" cx="300" cy="18" r="2.4"/>{R(6,i=><path key={i} className="dust" style={d(.8+i*.3)} d={`M${q(10+rnd(i,41)*200)} ${q(70+rnd(i,42)*18)}q6-4 12 0t12 0`}/>)}</g>; // Mars: kupola, antena, dine, prašina
  case 'n-brown':return <g className="ld ld-brown">{R(4,i=><g key={i} className="bw" style={d(i*.4)}>{L(WAVE(-40,62+i*10,22,3+i,20),i*.3,'ac')}</g>)}</g>; // braon šum: meki slojeviti talasi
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
 return <><svg ref={ref} className={`fx fx-${kind}${col?' fx-col':land?' fx-land':MUSIC.includes(kind)?' fx-side':''}${SWAP.includes(kind)?' fx-swap':''}`} viewBox={col?'-30 0 60 230':land?'0 0 400 100':'0 0 400 140'} preserveAspectRatio={col?'xMidYMin slice':land?'xMinYMax meet':'xMidYMid slice'} aria-hidden="true" focusable="false">
  <defs><filter id="fxBlur" filterUnits="userSpaceOnUse" x="-40" y="-40" width="480" height="220"><feGaussianBlur stdDeviation="9"/></filter></defs>
  <Shapes kind={kind}/></svg>{kind==='storm'&&<i className="fx-flash" aria-hidden="true"/>}</>;
}
