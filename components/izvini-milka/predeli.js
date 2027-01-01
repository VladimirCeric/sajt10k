// „Izvini, Milka!“ — predeli po nivoima i modeli koji postoje samo u njima. Neparni nivoi su kukuruzište (svaki put u drugo
// doba dana), parni su nešto novo, a na 20. nivou je Albukerki. Posle toga krug kreće ispočetka, brže.
//
// Boje: a nebo gore, b nebo dole i magla, put, nj njiva, tr trava, brd brda, sun svetlo; si/hi jačina svetla.
// Osobine: noc, zv zvezde, sneg, kisa, magla [od, do] u metrima, g gravitacija, kliz (manje = klizavije), vetar, dine,
// gol (put bez trave), bara (šta leži na putu), majmun, baloni, puno (pun put lubenica), zam (koji model menja koji), drv (šta stoji uz put), rec (replika na početku).
const KUK=[
 {a:'#2f9fe8',b:'#cdeefb',put:'#c79a63',nj:'#8a6a3c',tr:'#86b84a',brd:'#7fb0c4',sun:'#fff2d0',si:2.3,hi:1.7},
 {a:'#5b8fd0',b:'#ffd9c4',put:'#c99a72',nj:'#8a6a46',tr:'#8fb35a',brd:'#b79ab8',sun:'#ffd0a0',si:2.2,hi:1.5},
 {a:'#b0476a',b:'#ffb35e',put:'#c48455',nj:'#7f5636',tr:'#a39a48',brd:'#8d4f6c',sun:'#ff9a50',si:2.4,hi:1.3},
 {a:'#3e4a5e',b:'#98a6b0',put:'#9a8468',nj:'#6a5a42',tr:'#6c8a4c',brd:'#5d6b78',sun:'#dfe8f0',si:1.3,hi:1.4}];
const IMENA=['Kukuruzište','Opet kukuruzište','I dalje kukuruzište','Isto to kukuruzište','Kukuruzište, naravno','Ima li kraja kukuruzu?','Kukuruzište, strana 2','Neko drugo kukuruzište','Poslednje kukuruzište','Nije bilo poslednje'];
const NOVO=[
 {n:'Suncokreti',u:'sun',a:'#3a8fe0',b:'#ffe9ad',put:'#d3a05a',nj:'#93703a',tr:'#b8b84a',brd:'#b7b48e',sun:'#ffdf9a',si:2.6,hi:1.6},
 {n:'Magla',u:'kuk',a:'#b9c4cb',b:'#c6d0d5',put:'#a8977e',nj:'#7d705a',tr:'#8a9c7c',brd:'#bcc7cd',sun:'#f0f4f6',si:1,hi:1.8,magla:[10,54],rec:'magla',zlo:1},
 {n:'Džungla',u:'pal',a:'#1f8f86',b:'#b6e6a8',put:'#a8643c',nj:'#3f5a2a',tr:'#3f8a3a',brd:'#2f7a5c',sun:'#e8ffb0',si:2,hi:1.5,magla:[45,150],bara:'kora',majmun:1,zam:{jela:'palma'},drv:['palma','palma','drvo','palma'],rec:'dzungla'},
 {n:'Mesec',u:'kam',a:'#04050d',b:'#14172c',put:'#a3a5b4',nj:'#7d8092',tr:'#8b8ea0',brd:'#5a5d72',sun:'#ffffff',si:2.6,hi:.9,zv:1,zemlja:1,g:8.5,rec:'mesec',gol:1,zam:{stras:'raketa'},drv:['krater','stena','krater','zastava']},
 {n:'Peščane dine',u:'trs',a:'#4aa3dd',b:'#ffe3ad',put:'#e0b470',nj:'#e6bd7a',tr:'#edc684',brd:'#d9a765',sun:'#fff0c0',si:2.7,hi:1.5,vetar:1,dine:1,zam:{krava:'kamila'},drv:['dina','dina','palma','dina'],rec:'dine',gol:1},
 {n:'Sneg u julu',u:'jel',a:'#7fb6e0',b:'#eef6fc',put:'#dcd3cc',nj:'#e6edf5',tr:'#f3f8fd',brd:'#b9d0e2',sun:'#ffffff',si:2,hi:1.8,sneg:1,kliz:.36,zam:{stras:'snesko'},drv:['jela','jela','jela','kuca'],rec:'sneg',gol:1},
 {n:'Poplava',u:'trk',a:'#4d6577',b:'#a9bcc4',put:'#8b8272',nj:'#5f8296',tr:'#54788c',brd:'#6f8894',sun:'#dce8ee',si:1.4,hi:1.5,kisa:1,voda:1,zam:{koka:'patka'},drv:['camac','drvo','krov','drvo'],rec:'poplava',gol:1},
 {n:'Lubenište',u:'bos',a:'#6a3f9e',b:'#ff9d6b',put:'#b87a5a',nj:'#6f4a3c',tr:'#8a8a45',brd:'#9a5a7c',sun:'#ffb27a',si:2.2,hi:1.35,puno:1,rec:'puno'},
 {n:'Noćna smena',u:'kuk',a:'#070a22',b:'#2b3a78',put:'#7d7694',nj:'#4a4668',tr:'#3f5a6a',brd:'#1a2350',sun:'#9db4ff',si:.9,hi:1,noc:1,zv:1,rec:'nlo'},
 {n:'Albukerki',u:'kak',a:'#2f86d8',b:'#ffd2a0',put:'#c9744a',nj:'#c07048',tr:'#cc7e52',brd:'#b4553c',sun:'#ffe2b0',si:2.6,hi:1.5,baloni:1,zam:{bala:'kotrljan'},drv:['stub','adobe','stub','kaktus','adobe'],rec:'albukerki',gol:1}];
export const CILJ=20,KM=9700;
export const TEME=Array.from({length:CILJ},(_,i)=>i%2?NOVO[i>>1]:{n:IMENA[i>>1],u:'kuk',...KUK[(i>>1)%KUK.length]});
/** Predeo za nivo (posle 20. krug kreće ispočetka). */
export const te=n=>TEME[(n-1)%CILJ];

/* ───────── Težina po nivoima ───────── */
/** Brzina u m/s: pomalo na svakom nivou, a jači skok na svaka tri; 90 km/h je vrh do Albukerkija, posle još po malo. */
export const brzina=n=>(Math.min(90,48.6+(n-1)*2.2+Math.floor((n-1)/3)*5)+Math.min(18,Math.max(0,n-CILJ)*1.2))/3.6;
/** Koliko lubenica čeka na putu posle pijace, na početku nivoa n. */
export const tura=n=>n>CILJ?Math.max(4,6-Math.floor((n-CILJ)/5)):te(n).puno?10:Math.max(7,10-Math.floor(Math.max(0,n-6)/3));
/** Koliki deo usputnih lubenica ostaje. */
export const usput=n=>te(n).puno?1:1-.2*Math.min(1,Math.max(0,n-6)/12);
/** Koliko sekundi kasni sledeći kanister. */
export const kasni=n=>n*.2+.5*Math.min(9,Math.max(0,n-6))+.3*Math.min(6,Math.max(0,n-CILJ));
/** Koliko nafte daje pijaca. */
export const pumpa=n=>n<7?35:25;

/** Modeli; alat su funkcije iz igra.js kojima se sklapaju ostali. */
export function modeli({P,J,box,cyl,sph,kon,krug,oko,THREE}){
 const H=Math.PI/2,pes=['#d9a75a','#e6b768'];
 return {
 kamila:J([P(box(1.05,1,2.2),'#d9a75a',[0,1.7,0]),P(kon(.55,.9,7),'#c8934a',[0,2.5,-.45]),P(kon(.5,.8,7),'#c8934a',[0,2.45,.45]),...[[-.36,.8],[.36,.8],[-.36,-.8],[.36,-.8]].flatMap(([x,z])=>[P(box(.22,1.3,.22),pes[0],[x,.65,z]),P(box(.3,.16,.34),'#8a5f2c',[x,.08,z])]),
  P(cyl(.2,.28,1.3,7),pes[1],[0,2.4,1.35],[.5,0,0]),P(box(.5,.5,.85),pes[1],[0,3.05,1.85]),P(box(.46,.24,.3),'#f0cf94',[0,2.92,2.32]),oko(-.2,3.3,2.1,.15),oko(.2,3.3,2.1,.15),P(kon(.1,.24,5),'#8a5f2c',[-.24,3.4,1.55]),P(kon(.1,.24,5),'#8a5f2c',[.24,3.4,1.55]),P(box(1.12,.1,.9),'#e8293b',[0,2.22,0]),P(cyl(.04,.04,.8,5),pes[0],[0,1.6,-1.2],[.3,0,0])]),
 patka:J([P(sph(.46,1),'#ffd23f',[0,.5,0],[0,0,0],[.85,.75,1.15]),P(sph(.28,1),'#ffd23f',[0,1,.34]),P(box(.24,.08,.26),'#ff8a1e',[0,.96,.66]),oko(-.13,1.1,.52,.08),oko(.13,1.1,.52,.08),P(kon(.16,.4,5),'#f0b92a',[0,.7,-.56],[-.8,0,0]),P(sph(.24),'#f0b92a',[-.38,.52,0],[0,0,0],[.35,.7,1]),P(sph(.24),'#f0b92a',[.38,.52,0],[0,0,0],[.35,.7,1])]),
 majmun:J([P(sph(.5,1),'#7a4a28',[0,.95,0],[0,0,0],[.85,1.1,.75]),P(sph(.34,1),'#e0b080',[0,.95,.2],[0,0,0],[.8,1,.7]),P(sph(.42,1),'#7a4a28',[0,1.75,.05]),P(sph(.3,1),'#e0b080',[0,1.68,.24],[0,0,0],[1,.9,.6]),P(sph(.16),'#e0b080',[-.44,1.78,0]),P(sph(.16),'#e0b080',[.44,1.78,0]),oko(-.14,1.84,.36,.1),oko(.14,1.84,.36,.1),
  P(cyl(.1,.1,1,6),'#7a4a28',[-.6,1.4,0],[0,0,.7]),P(cyl(.1,.1,1,6),'#7a4a28',[.6,1.4,0],[0,0,-.7]),P(cyl(.12,.12,.6,6),'#7a4a28',[-.24,.3,0]),P(cyl(.12,.12,.6,6),'#7a4a28',[.24,.3,0]),P(cyl(.05,.05,1,5),'#7a4a28',[0,.9,-.6],[-.9,0,0])]),
 kora:J([P(sph(.24,1),'#f6d52f',[0,.32,0],[0,0,0],[1,1.3,1]),P(cyl(.06,.08,.3,5),'#8a6a1a',[0,.72,0]),...krug(4,t=>P(box(.34,.1,1.1),'#ffe14a',[Math.sin(t)*.6,.16,Math.cos(t)*.6],[.28,t,0]))]),
 raketa:J([P(cyl(.5,.6,2.2,9),'#f4f6fb',[0,1.7,0]),P(kon(.52,1,9),'#e8293b',[0,3.3,0]),P(sph(.24,1),'#8fd6ff',[0,2.1,.48],[0,0,0],[1,1,.4]),...krug(3,t=>P(box(.12,.9,.7),'#e8293b',[Math.sin(t)*.72,.6,Math.cos(t)*.72],[0,t,0])),P(kon(.35,.5,8),'#4a4a55',[0,.35,0])]),
 snesko:J([P(sph(.72,1),'#fff',[0,.65,0]),P(sph(.52,1),'#f4faff',[0,1.6,0]),P(sph(.38,1),'#fff',[0,2.35,0]),P(kon(.08,.5,6),'#ff8a1e',[0,2.35,.55],[H,0,0]),oko(-.14,2.48,.3,.07),oko(.14,2.48,.3,.07),P(cyl(.4,.4,.05,10),'#2b2633',[0,2.66,0]),P(cyl(.26,.26,.4,10),'#2b2633',[0,2.88,0]),P(box(.06,.06,1),'#6e4a2c',[-.8,1.75,0],[0,H,.4]),P(box(.06,.06,1),'#6e4a2c',[.8,1.75,0],[0,H,-.4]),P(box(.95,.16,.95),'#e8293b',[0,2.03,0])]),
 kotrljan:J(Array.from({length:16},(_,i)=>{const a=i*2.4,b=i*1.1;return P(new THREE.TorusGeometry(.95,.05,4,9),i%3?'#a8793f':'#c79a58',[0,1,0],[a,b,a*.7])})),
 palma:J([P(cyl(.2,.34,5,6),'#9a7044',[0,2.5,0],[0,0,.08]),...krug(7,(t,i)=>P(box(.7,.1,2.9),i%2?'#3fa04a':'#2f8a3e',[Math.sin(t)*1.3-.2,4.8-.25,Math.cos(t)*1.3],[.42,t,0])),...krug(3,t=>P(sph(.24),'#7a4a28',[Math.sin(t)*.32-.2,4.7,Math.cos(t)*.32]))]),
 krater:J([P(cyl(2.2,3,.7,11),'#8b8ea0',[0,.3,0]),P(cyl(1.7,1.7,.1,11),'#4d5064',[0,.64,0])]),
 stena:J([P(sph(1.5,1),'#9a9db0',[0,.9,0],[0,0,0],[1.3,1,1]),P(sph(.9,1),'#7d8092',[1.5,.5,.6])]),
 zastava:J([P(cyl(.06,.06,4,5),'#e8e8f0',[0,2,0]),P(box(1.7,1,.06),'#e879c9',[.88,3.4,0]),P(box(.7,.14,.08),'#fff',[.88,3.4,0]),P(box(.14,.5,.08),'#fff',[.88,3.4,0])]),
 dina:J([P(sph(5,1),(x,y)=>y>1.2?'#f0cd8c':'#e0b56e',[0,-.6,0],[0,0,0],[1.6,.55,1])]),
 camac:J([P(box(1.4,.5,3.2),'#b5482f',[0,.3,0]),P(box(1.1,.1,2.9),'#e0b57e',[0,.52,0]),P(kon(.7,1,4),'#b5482f',[0,.3,2],[H,Math.PI/4,0],[1,1,.5]),P(cyl(.04,.04,2.4,4),'#8a5a2c',[.9,.8,0],[.2,0,1]),P(box(1.2,.1,.3),'#8a5a2c',[0,.7,-.5])]),
 krov:J([P(box(5,1.2,5),'#fff3dc',[0,.3,0]),P(kon(4.5,2.4,4),'#d2492f',[0,2.1,0],[0,Math.PI/4,0]),P(box(.6,1.5,.6),'#a8472f',[1.3,2.6,.4]),P(sph(.4,1),'#fff',[-.6,3.4,.3]),P(sph(.22,1),'#fff',[-.6,3.9,.55]),P(kon(.07,.2,5),'#ff9d1e',[-.6,3.88,.82],[H,0,0])]),
 stub:J([P(cyl(2.4,3.4,5.4,8),'#b4553c',[0,2.7,0]),P(cyl(2.9,2.4,1,8),'#d87a52',[0,5.9,0]),P(cyl(2.7,2.9,1.6,8),'#a8482f',[0,7.2,0]),P(cyl(2.1,2.6,.6,8),'#e0946a',[0,8.3,0])]),
 adobe:J([P(box(5.4,3,4.6),'#d99866',[0,1.5,0]),P(box(3,2,3.4),'#cf8b58',[-.9,4,-.3]),P(box(1,1.9,.1),'#2f8f9a',[-1.2,.95,2.32]),P(box(1,.9,.1),'#2f8f9a',[1.2,1.7,2.32]),P(box(.8,.7,.1),'#2f8f9a',[-.9,4.1,1.42]),...[-2,-1,0,1,2].map(x=>P(cyl(.11,.11,.7,6),'#7a4a28',[x,2.6,2.5],[H,0,0])),...[-.3,0,.3].map(x=>P(kon(.1,.7,5),'#e8293b',[2.1+x*.6,2,2.45],[Math.PI,0,0]))]),
 kaktus:J([P(cyl(.5,.55,4.6,8),'#3f9a55',[0,2.3,0]),P(sph(.5,1),'#3f9a55',[0,4.6,0]),P(cyl(.3,.3,1.1,7),'#3f9a55',[.9,2.2,0],[0,0,H]),P(cyl(.3,.3,1.5,7),'#48a860',[1.4,2.9,0]),P(sph(.3),'#48a860',[1.4,3.65,0]),P(cyl(.3,.3,1,7),'#3f9a55',[-.85,2.8,0],[0,0,H]),P(cyl(.3,.3,1.1,7),'#48a860',[-1.3,3.3,0]),P(sph(.3),'#48a860',[-1.3,3.85,0]),P(sph(.2),'#ff7aa6',[0,5.1,0])]),
 balon:J([P(sph(2.6,2),(x,y,z)=>Math.floor((Math.atan2(z,x)/Math.PI+1)*5)%2?'#ff4d5e':'#ffd23f',[0,0,0],[0,0,0],[1,1.12,1]),P(cyl(1.1,.5,1.2,10),'#e8293b',[0,-2.9,0]),P(box(.95,.75,.95),'#8a5a2c',[0,-4.6,0]),...[-.4,.4].flatMap(x=>[-.4,.4].map(z=>P(cyl(.03,.03,1,3),'#fff',[x,-3.8,z])))]),
 /* usevi (sade se u redove pored puta) */
 pal:J(krug(6,(t,i)=>P(kon(.26,1.9,4),i%2?'#2f9a48':'#237a3a',[Math.cos(t)*.42,.8+i%3*.25,Math.sin(t)*.42],[Math.sin(t)*.75,0,-Math.cos(t)*.75],[1,1,.35])).concat(P(kon(.13,.6,5),'#ff5a7a',[0,1.6,0]))),
 kam:J([P(sph(.36),'#9a9db0',[0,.16,0],[0,0,0],[1.2,.7,1]),P(sph(.18),'#6f7286',[.5,.08,.3])]),
 trs:J(krug(5,(t,i)=>P(kon(.05,.9,3),i%2?'#c9a24e':'#a9853c',[Math.cos(t)*.14,.42,Math.sin(t)*.14],[Math.sin(t)*.5,0,-Math.cos(t)*.5]))),
 trk:J([...krug(4,(t,i)=>P(cyl(.03,.04,1.5+i*.2,4),'#6f9a4a',[Math.cos(t)*.2,.75+i*.1,Math.sin(t)*.2])),...krug(4,(t,i)=>P(cyl(.08,.08,.42,5),'#7a4a28',[Math.cos(t)*.2,1.6+i*.2,Math.sin(t)*.2]))]),
 kak:J([P(cyl(.16,.18,1.1,6),'#3f9a55',[0,.55,0]),P(sph(.16),'#3f9a55',[0,1.1,0]),P(cyl(.1,.1,.5,5),'#48a860',[.34,.75,0]),P(cyl(.08,.08,.3,5),'#48a860',[.2,.55,0],[0,0,H]),P(sph(.08),'#ff7aa6',[0,1.28,0])]),
 };
}
