// „Izvini, Milka!“ — 3D igra (three.js). Ovde je sve što se dešava u tabli; naslov, uputstvo, kartica sa rezultatom
// i deljenje su u IzviniMilka.tsx. Tabla živi u svom „shadow“ delu strane, pa njen stil ne dodiruje sajt.
// Svi tekstovi se pišu latinicom, ćirilica nastaje sama.
import {CILJ,KM,TEME,brzina,kasni,modeli,pumpa,te,tura,usput} from './predeli';
const AZB='abvgdđežzijklmnoprstćufhcčš',CIR='абвгдђежзијклмнопрстћуфхцчш',DVA={lj:'љ',nj:'њ','dž':'џ'};
export const uCirilicu=s=>String(s).split(/(10k|Wi-Fi|WC)/).map((p,i)=>i%2?p:p.replace(/lj|nj|dž|[a-zčćžšđ]/gi,m=>{const l=m.toLowerCase(),r=DVA[l]||CIR[AZB.indexOf(l)]||m;return m[0]===l[0]?r:r.toUpperCase()})).join('');
const LAT={љ:'lj',њ:'nj',џ:'dž'};
export const uLatinicu=s=>String(s).replace(/[а-яђјљњћџ]/gi,m=>{const l=m.toLowerCase(),r=LAT[l]||AZB[CIR.indexOf(l)]||m;return m===l?r:r[0].toUpperCase()+r.slice(1)});

const STIL=`:host,.okvir{display:block}
*{box-sizing:border-box;min-width:0}
.okvir{--lub:#ff4d5e;--zuta:#ffd23f;color:#fff;font:500 16px/1.5 'Inter Variable',Inter,system-ui,sans-serif;text-align:left;color-scheme:dark}
button{font-family:Milka,'Inter Variable',sans-serif;font-size:16px;font-weight:700;color:#fff;border:0;cursor:pointer;min-height:44px;min-width:44px;margin:0;-webkit-tap-highlight-color:transparent}
button:focus-visible{outline:3px solid var(--zuta);outline-offset:3px}
[hidden]{display:none!important}
#igra{position:relative;container-type:size;width:100%;height:500px;border:2px solid #5a5f86;border-radius:8px;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:pan-y;background:#8fd0f0}
#igra.vozi{touch-action:none}
#gl{position:absolute;inset:0;width:100%;height:100%;display:block}
#staklo{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.mrlja{position:absolute;transform:translate(-50%,-50%);animation:curi 2.1s ease-in forwards}
.mrlja svg{display:block;width:100%;height:auto}
@keyframes curi{0%{transform:translate(-50%,-50%) scale(.3)}5%{transform:translate(-50%,-50%) scale(1.12)}10%,45%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,40%) scale(1,1.35);opacity:0}}
#hud{position:absolute;inset:0;pointer-events:none;padding:14px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.levo{display:grid;gap:8px;justify-items:start}
#poeni{font:800 clamp(34px,6cqw,54px)/1 Milka,sans-serif;text-shadow:0 3px 0 #0b0d1999;font-variant-numeric:tabular-nums}
.pil{display:flex;align-items:center;gap:8px;background:#0b0d19c9;border-radius:99px;padding:3px 14px 3px 5px;font-weight:700;font-size:15px}
.pil img{width:32px;height:32px}
.bar{width:clamp(80px,14cqw,150px);height:12px;border-radius:9px;background:#ffffff2e;overflow:hidden}
.bar i{display:block;height:100%;width:100%;background:linear-gradient(#ff8a3c,#d8341c);border-radius:9px}
.malo .bar{animation:treperi .4s infinite alternate}
@keyframes treperi{to{background:#fff}}
.upoz{background:#b3202f;animation:bije .5s infinite alternate}
@keyframes bije{to{background:#ff4d5e}}
.gub{position:absolute;left:50%;top:58%;font:800 clamp(28px,5cqw,46px)/1 Milka,sans-serif;color:#fff;-webkit-text-stroke:8px #b3202f;paint-order:stroke fill;white-space:nowrap;pointer-events:none;animation:gore 1.5s ease-out forwards}
@keyframes gore{0%{transform:translate(-50%,0) scale(.4)}15%{transform:translate(-50%,-10px) scale(1.15)}25%,65%{transform:translate(-50%,-24px) scale(1);opacity:1}100%{transform:translate(-50%,-90px);opacity:0}}
.desno{position:absolute;right:14px;top:14px;display:flex;gap:8px;z-index:3}
.desno button{width:44px;height:44px;padding:0;display:grid;place-items:center;background:#0b0d19c9;border-radius:50%;font-size:19px}
.desno svg{width:22px;height:22px}
#nav{position:absolute;left:50%;top:14px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;background:#0d7a3f;border-radius:16px;padding:10px 18px 10px 14px;width:440px;min-height:74px;white-space:pre-line;font:700 21px/1.25 Milka,sans-serif;pointer-events:none;max-width:calc(100% - 20px);box-shadow:0 4px 0 #085229}
#nav svg{flex:none;width:44px;height:44px}#nav.dalj{font-size:30px}
#natpis{position:absolute;left:50%;top:21%;transform:translateX(-50%);width:92%;text-align:center;font:800 clamp(26px,5.4cqw,52px)/1.08 Milka,sans-serif;text-shadow:0 4px 0 #0b0d19b0;pointer-events:none;opacity:0;transition:opacity .25s;text-wrap:balance}
#natpis>div{padding:0 8px 10px;transform:translateZ(0);will-change:transform}
#natpis.nisko{top:66%}
#natpis small{display:block;font:700 clamp(15px,2.2cqw,20px)/1.35 'Inter Variable',Inter,sans-serif;text-shadow:0 2px 6px #0b0d19}
.obl{position:absolute;left:0;top:0;max-width:min(270px,62cqw);width:max-content;background:#fff;color:#15172a;font:700 18px/1.28 Milka,sans-serif;padding:11px 17px;border-radius:18px;pointer-events:none;opacity:0;transition:opacity .15s}
.obl::after{content:"";position:absolute;left:24px;bottom:-11px;border:12px solid transparent;border-top-color:#fff;border-bottom:0;border-left:0}
.obl.lev::after{left:auto;right:14px;transform:scaleX(-1)}.obl.on{opacity:1}#o2{background:var(--zuta)}#o2::after{border-top-color:var(--zuta)}
#sirena{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);width:84px;height:84px;border-radius:50%;background:var(--lub);box-shadow:0 6px 0 #a8202f;font-size:17px}
#sirena:active{transform:translate(-50%,5px);box-shadow:0 1px 0 #a8202f}
#sirena.prazna{opacity:.45}
.strelica{position:absolute;bottom:34px;font:800 40px/1 Milka,sans-serif;opacity:.55;pointer-events:none}
@media(hover:hover) and (pointer:fine){#sirena,.strelica{display:none}}
  .ekran{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;text-align:center;padding:16px 12px 22px;overflow:auto;touch-action:auto}
  .dole{display:grid;gap:14px;justify-items:center;width:100%}
  .ime{display:flex;align-items:center;gap:12px;background:#0b0d19d9;border-radius:99px;padding:6px 6px 6px 20px;font-weight:700;font-size:15px;max-width:100%}
  .ime span{flex:none}.ime input{width:190px;min-height:44px;border:0;border-radius:99px;padding:0 18px;background:#fff;color:#15172a;font:700 17px Milka,'Inter Variable',sans-serif;user-select:text;-webkit-user-select:text}.ime input:focus{outline:3px solid var(--zuta)}.ime input::placeholder{color:#6a6c80}
  .glavno{background:var(--lub);border-radius:99px;padding:14px 34px;font-size:22px;box-shadow:0 6px 0 #a8202f}
  .glavno:hover{filter:brightness(1.08)}.glavno:active{transform:translateY(5px);box-shadow:0 1px 0 #a8202f}
/* mera table: na sajtu je široka oko 550 px, na telefonu oko 340 */
@container (max-width:860px){#nav{top:8px;width:calc(100% - 16px);min-height:58px;padding:7px 14px;font-size:19px}#nav svg{width:36px;height:36px}#nav.dalj{font-size:26px}#hud{top:64px;padding:10px 12px}.desno{top:10px;right:10px}.vozi .desno{top:74px}#natpis:not(.nisko){top:29%}
 #poeni{font-size:34px}.levo{gap:5px}.pil{padding:2px 12px 2px 4px}.pil img{width:26px;height:26px}.bar{width:90px;height:10px}.desno button{width:40px;height:40px;min-width:40px;min-height:40px}.obl{font-size:13px;line-height:1.18;padding:4px 8px 5px;border-radius:10px;max-width:158px;text-wrap:balance}.obl::after{left:11px;bottom:-7px;border-width:8px}.obl.lev::after{right:11px}#sirena{width:74px;height:74px;bottom:14px}.strelica{bottom:26px}}
@container (max-width:400px){#nav{font-size:16.5px;gap:8px;padding-inline:10px}#nav svg{width:28px;height:28px}}
@container (max-width:330px){#nav{font-size:14.5px;gap:7px;padding-inline:8px}#nav svg{width:22px;height:22px}}
@container (max-width:860px){.gub{font-size:28px;-webkit-text-stroke-width:6px}}
@media(hover:hover) and (pointer:fine){#sirena,.strelica{display:none}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`;
const TABLA=`<div class="okvir"><main id="igra">
  <canvas id="gl"></canvas>
  <div id="staklo"></div>
  <div id="hud" hidden>
    <div class="levo">
      <div id="poeni">0</div>
      <div class="pil" id="pg"><img alt="" id="i-nafta"><div class="bar"><i id="gorivo"></i></div></div>
      <div class="pil" id="pl"><img alt="" id="i-lub"><span id="lub">10</span></div>
      <div class="pil"><img alt="" id="i-kok"><span id="kok">×1</span></div>
    </div>
  </div>
  <div id="nav" hidden><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3l10 12h-6v14h-8V15H6z" fill="#fff"/></svg><span id="nav-t"></span></div>
  <div id="natpis" aria-live="polite"></div>
  <div class="obl" id="o1"></div><div class="obl" id="o2"></div>
  <span class="strelica" style="left:26px" hidden>‹</span><span class="strelica" style="right:26px" hidden>›</span>
  <button id="sirena" data-t="Tuut!" hidden></button>

  <section class="ekran" id="start">
    <div class="dole">
      <label class="ime"><span data-t="Ime na tablici"></span><input id="ime" maxlength="12" autocomplete="off" spellcheck="false" enterkeyhint="go"></label>
      <button class="glavno" id="kreni" data-t="Upali traktor"></button>
    </div>
  </section>
  <div class="desno" id="alati"><button id="zvuk"></button><button id="pauza" hidden></button></div>
</main></div>`;

/**
 * @param {any} THREE biblioteka three.js
 * @param {HTMLElement} domacin prazan element u koji ide tabla
 * @param {{cir:boolean,kljuc:string,celina:HTMLElement,prozor:()=>boolean,naKraj:(r:any)=>void}} o
 */
export function pokreni(THREE,domacin,{cir,kljuc,celina,prozor,naKraj}){
const kutija=document.createElement('div');domacin.replaceChildren(kutija);const koren=kutija.attachShadow({mode:'open'});koren.innerHTML=`<style>${STIL}</style>${TABLA}`;
const gasi=new AbortController(),sig={signal:gasi.signal};let ziva=true,aktivna=false;const kasnije=(f,t)=>setTimeout(()=>{if(ziva)f()},t);
const $=i=>koren.getElementById(i);
const mem={get(k){try{return localStorage.getItem(kljuc+k)}catch{return null}},set(k,v){try{localStorage.setItem(kljuc+k,v)}catch{}}};
let zvukOn=mem.get('-zvuk')==='1';
const T=s=>cir?uCirilicu(s):String(s);
const fmt=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,'.');
const R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),iz=a=>a[Math.random()*a.length|0],kl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const mirno=matchMedia('(prefers-reduced-motion:reduce)').matches,dodir=matchMedia('(pointer:coarse)').matches;

/* ───────── Replike ───────── */
const L={
start:['Drž’te se, lubenice!','Pijaca se zatvara, a mi tek krenuli!','Ko sme, taj i stigne!'],
koc:['Kočnica? Ma to ničemu služi.','Kočnice prodate, kupljena sirena.','Stiskam, stiskam… ništa.','Kočnice su za kukavice.'],
krava:['Izvini, Milka!','Milka, nazad u štalu!','Kontrola leta, stiže Milka!'],
bala:['Seno! Bar je mekano.','Makar nije moje seno.','Otkud to ovde?'],
stras:['Nazad u njivu!','Jesi li se ti to pomerio?','Strašilo, a beži!'],
wc:['Poljski WC u 21. veku?','Izvin’te što prekidam.'],
wc2:['Zauzeto!','Pa ima li čovek neke privatnosti?!','Kud ćeš?'],
baba:['Reći ću ja tvojoj majci!','Pazi kako vodiš.','Videćeš ti kad te stignem!','Ko sve danas vozi traktor!'],
rade:['Uhvatiću te ja!','Baš ovde moraš da voziš?','Platićeš mi sve!'],
radeK:['Moj kukuruz!','Uhvatiću te ja!','Baš ovde moraš da voziš?','Platićeš mi sve!'],
polje:['Malo da preprečim.','Navigacija kaže ovuda.'],
kokice:['Kokice? Pravo u bioskop!'],
papr:['Ljuta! Boga mi!','Baš ljuta!'],
radio:['Pojačaj Radio 10k!','Radio 10k!','Je l’ to Radio 10k?'],
let:['Idemo!','Poštovani putnici, vežite se!'],
koka:['Gde si, koko?','Ima mesta i za tebe.'],
jedna:['Ostala samo jedna. Zvaću je Nada.'],
nlo:['Ništa ne vidim.','Zeleni? Vrati kravu.'],
bara:['A taman je bio opran.','Neki idu pa se mažu blatom!'],
krajL:['Kum mi neće verovati.','Trošim naftu da vozim vazduh.'],
sneg:['Klimatske promene. Sneg u julu.','Ko je ostavio otvoren zamrzivač?'],
magla:['Ništa se ne vidi. Trubi, pa ko se skloni!','Magla. Vozim po sećanju.'],
dzungla:['Ovo sigurno nije put za Zemun.','Navigacija kaže: prečica.'],
mesec:['Mali korak za traktor…','Ovde bar nema kukuruza.'],
dine:['Ko je prosuo ovoliki pesak?','A more nigde.'],
poplava:['Kum je tražio kišu. Eto mu je.','Traktor ima sve osim jedara.'],
puno:['Lubenice! Pun put lubenica!','Umro sam i otišao na pijacu.'],
albukerki:['Albukerki! Pa kako smo…?','Ovde je trebalo levo.'],
stigao:['Stigli smo! A pijaca je bila u Somboru.'],
majmun:['Lopov! Vrati lubenicu!','Ej, to nije banana!'],
kora:['Ko baca kore po putu?!','Klizi, klizi, klizi!'],
voda:['Ovo je bila njiva.','Jel’ ovo put ili reka?'],
kamila:['Pardon, kamilo!','Dve grbe, nijedan žmigavac!'],
raketa:['Hjustone, izvini!','Poletanje pre vremena.'],
snesko:['Izvini, Sneško!','Bio je hladan prema meni.'],
kotrljan:['Ovo sam video u nekom vesternu.','Kotrlja se, a ja stojim?']};
const TABLE=['NE VOZI PO KUKURUZU!','NIŠ u suprotnom pravcu','NOVI SAD u suprotnom pravcu','BEOGRAD u suprotnom pravcu','ASFALT 2037.','SLUŠAJ Radio 10k','BENZINSKA PUMPA 10 km','ASFALT 2047.','VETERINAR 10 km','ASFALT 2057.','SIGNAL IMA SAMO NA BALI'];

/* ───────── Zvuk (sve se svira iz koda) ───────── */
let ac,gm,mot,motG;
const zv={
 init(){if(!zvukOn)return;if(ac){ac.resume();return}try{ac=new (window.AudioContext||webkitAudioContext)()}catch{return}
  gm=ac.createGain();gm.gain.value=.34;const mek=ac.createBiquadFilter();mek.frequency.value=1900;mek.Q.value=.3;gm.connect(mek);mek.connect(ac.destination);
  mot=ac.createOscillator();mot.type='triangle';mot.frequency.value=34;const lp=ac.createBiquadFilter();lp.frequency.value=170;const trem=ac.createGain();trem.gain.value=.5;
  const lfo=ac.createOscillator();lfo.type='sine';lfo.frequency.value=11;const lg=ac.createGain();lg.gain.value=.3;lfo.connect(lg);lg.connect(trem.gain);
  motG=ac.createGain();motG.gain.value=0;mot.connect(lp);lp.connect(trem);trem.connect(motG);motG.connect(gm);mot.start();lfo.start();this.lfo=lfo},
 ton(f,t,d,type='sine',v=.12,f2){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+d);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+.03);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(gm);o.start(n);o.stop(n+d+.05)},
 sum(d,v,fr=900,t=0){if(!ac)return;const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**2;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.frequency.value=fr;g.gain.value=v;s.connect(f);f.connect(g);g.connect(gm);s.start(ac.currentTime+t)},
 mu(){if(!ac)return;const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),n=ac.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(130,n);o.frequency.linearRampToValueAtTime(185,n+.25);o.frequency.linearRampToValueAtTime(105,n+1.1);f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(260,n);f.frequency.linearRampToValueAtTime(760,n+.4);f.frequency.linearRampToValueAtTime(320,n+1.1);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(.3,n+.2);g.gain.linearRampToValueAtTime(.0001,n+1.15);o.connect(f);f.connect(g);g.connect(gm);o.start();o.stop(n+1.2)},
 koko(){[0,.09,.2].forEach((t,i)=>this.ton(i==2?900:620,t,i==2?.22:.06,'triangle',.22,i==2?520:760))},
 tras(){this.sum(.3,.35,420);this.ton(110,0,.25,'sine',.3,55)},pljus(){this.sum(.22,.28,800);this.ton(260,0,.16,'sine',.18,90)},
 uzmi(){this.ton(660,0,.09,'triangle',.25);this.ton(990,.07,.14,'triangle',.25)},
 truba(){for(const t of[0,.26]){this.ton(294,t,t?.4:.2,'triangle',.2);this.ton(370,t,t?.4:.2,'triangle',.14)}},
 kasa(){[784,988,1175,1568].forEach((f,i)=>this.ton(f,i*.07,.2,'triangle',.22))},
 kraj(){[330,262].forEach((f,i)=>this.ton(f,i*.32,.5,'sine',.22))}};

/* ───────── Scena ───────── */
const V3=THREE.Vector3,cv=$('gl'),ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(58,1,.5,520);sc.fog=new THREE.Fog(0xffffff,60,185);
const U={uB:{value:new THREE.Vector2(0,-.001)},uT:{value:0},uD:{value:0}};
/* Svet se savija u šejderu: krivine, brda i „ples“ njive */
const savij=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='uniform vec2 uB;uniform float uT,uD;\n'+s.vertexShader.replace('#include <project_vertex>',`
 vec4 wq=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 wq=instanceMatrix*wq;
 #endif
 wq=modelMatrix*wq;float dq=max(0.,-wq.z);
 wq.x+=uB.x*dq*dq;wq.y+=uB.y*dq*dq+sin(uT*9.-dq*.22)*uD*1.1*smoothstep(4.,26.,dq);
 vec4 mvPosition=viewMatrix*wq;gl_Position=projectionMatrix*mvPosition;`)};return m};
const M=savij(new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}));
const Mravno=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
const hemi=new THREE.HemisphereLight(0xffffff,0x9a8460,1.7),sun=new THREE.DirectionalLight(0xffffff,2.3);
sun.position.set(-14,26,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-22,right:22,top:34,bottom:-16,near:1,far:80});sun.shadow.bias=-.002;sun.shadow.normalBias=.05;
sc.add(hemi,sun,sun.target);
const far=new THREE.SpotLight(0xffe9b0,0,75,.5,.6,.6);far.position.set(0,3,-2);far.target.position.set(0,0,-30);sc.add(far,far.target);

/* Pravljenje modela od obojenih delova */
const _c=new THREE.Color(),_m=new THREE.Matrix4(),_e=new THREE.Euler(),_q=new THREE.Quaternion();
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,h,n=10)=>new THREE.CylinderGeometry(a,b,h,n),sph=(r,d=1)=>new THREE.IcosahedronGeometry(r,d),kon=(r,h,n=8)=>new THREE.ConeGeometry(r,h,n);
const P=(g,c,p=[0,0,0],r=[0,0,0],s=[1,1,1])=>{g=g.index?g.toNonIndexed():g.clone();const o=g.attributes.position,k=new Float32Array(o.count*3);
 for(let i=0;i<o.count;i+=3){let h=c;if(typeof c==='function')h=c((o.getX(i)+o.getX(i+1)+o.getX(i+2))/3,(o.getY(i)+o.getY(i+1)+o.getY(i+2))/3,(o.getZ(i)+o.getZ(i+1)+o.getZ(i+2))/3);_c.set(h);for(let j=0;j<3;j++)_c.toArray(k,(i+j)*3)}
 g.setAttribute('color',new THREE.BufferAttribute(k,3));g.applyMatrix4(_m.compose(new V3(...p),_q.setFromEuler(_e.set(...r)),new V3(...s)));return g};
const J=ps=>{ps=ps.flat(9);const g=new THREE.BufferGeometry();for(const a of['position','normal','color']){const n=ps.reduce((s,p)=>s+p.attributes[a].array.length,0),f=new Float32Array(n);let i=0;for(const p of ps){f.set(p.attributes[a].array,i);i+=p.attributes[a].array.length}g.setAttribute(a,new THREE.BufferAttribute(f,3))}return g};
const H=Math.PI/2,oko=(x,y,z,r=.13)=>[P(sph(r),'#fff',[x,y,z]),P(sph(r*.5),'#15121f',[x,y,z+r*.75])];
const pruge=(x,y,z)=>{const a=Math.atan2(z,x)/Math.PI*5;return Math.abs(a-Math.round(a))<.23?'#14502c':'#3fa352'};
const covek=(kos,pan,glava)=>[P(cyl(.32,.42,.95,8),kos,[0,1.25,0]),P(box(.24,.8,.26),pan,[-.18,.4,0]),P(box(.24,.8,.26),pan,[.18,.4,0]),P(sph(.33,1),'#f0b98d',[0,2.02,0]),P(sph(.1),'#e08f6b',[0,1.98,.33]),oko(-.13,2.1,.27,.09),oko(.13,2.1,.27,.09),...glava];
const tocak=(r,w,n)=>{const a=[P(cyl(r,r,w,16),'#23222c',[0,0,0],[0,0,H]),P(cyl(r*.58,r*.58,w+.06,12),'#ffc933',[0,0,0],[0,0,H]),P(cyl(r*.18,r*.18,w+.16,6),'#8a5a10',[0,0,0],[0,0,H])];for(let i=0;i<n;i++){const t=i/n*Math.PI*2;a.push(P(box(w*.98,r*.13,r*.17),'#34323f',[0,Math.cos(t)*r,Math.sin(t)*r],[t,0,0]))}return J(a)};
const krug=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*Math.PI*2,i));
const G={
 krava:J([P(box(1.15,1.1,2),(x,y,z)=>Math.sin(x*4+z*3.1)+Math.cos(z*4.4-y*3)>.55?'#2b2633':'#fff',[0,1.35,0]),P(new THREE.BoxGeometry(1.17,1.12,2.02,3,3,6),(x,y,z)=>Math.sin(x*5+z*2.6+1)+Math.cos(z*3.7-y*3.4)>.35?'#2b2633':'#fbf7ef',[0,1.35,0]),
  ...[[-.4,.75],[.4,.75],[-.4,-.75],[.4,-.75]].flatMap(([x,z])=>[P(box(.26,.8,.26),'#fbf7ef',[x,.48,z]),P(box(.3,.2,.3),'#2b2633',[x,.1,z])]),
  P(box(.78,.8,.7),'#fbf7ef',[0,2.05,1.25]),P(box(.84,.4,.42),'#ff9fb0',[0,1.85,1.62]),P(sph(.06),'#a33a52',[-.18,1.9,1.84]),P(sph(.06),'#a33a52',[.18,1.9,1.84]),oko(-.24,2.32,1.6,.17),oko(.24,2.32,1.6,.17),
  P(box(.4,.2,.12),'#2b2633',[-.6,2.25,1.1],[0,0,.4]),P(box(.4,.2,.12),'#2b2633',[.6,2.25,1.1],[0,0,-.4]),P(kon(.09,.36,6),'#e8d9a8',[-.28,2.6,1.15],[0,0,.35]),P(kon(.09,.36,6),'#e8d9a8',[.28,2.6,1.15],[0,0,-.35]),
  P(sph(.3),'#ff9fb0',[0,.78,-.45]),P(cyl(.04,.04,.9,5),'#fbf7ef',[0,1.4,-1.1],[.25,0,0]),P(sph(.13),'#2b2633',[0,.95,-1.22]),P(cyl(.13,.17,.24,7),'#ffc933',[0,1.55,1.45])]),
 koka:J([P(sph(.42,1),'#fff',[0,.62,0],[0,0,0],[.85,.9,1.1]),P(sph(.24,1),'#fff',[0,1.1,.3]),P(kon(.09,.24,5),'#ff9d1e',[0,1.08,.6],[H,0,0]),P(box(.07,.2,.3),'#e8293b',[0,1.36,.28]),P(sph(.08),'#e8293b',[0,.93,.52]),oko(-.11,1.18,.46,.08),oko(.11,1.18,.46,.08),P(kon(.24,.6,6),'#f2ece0',[0,.86,-.5],[-.9,0,0]),P(sph(.26),'#efe7d8',[-.36,.64,0],[0,0,0],[.35,.7,1]),P(sph(.26),'#efe7d8',[.36,.64,0],[0,0,0],[.35,.7,1]),P(cyl(.035,.035,.3,4),'#ff9d1e',[-.13,.14,0]),P(cyl(.035,.035,.3,4),'#ff9d1e',[.13,.14,0])]),
 bala:J([P(cyl(1.05,1.05,1.7,14),(x,y,z)=>Math.abs(y)>.8?'#c98f2b':(Math.round(Math.atan2(z,x)*7)%2?'#f0c04a':'#e2ab38'),[0,1.05,0],[0,0,H]),P(cyl(1.06,1.06,.04,14),'#a9781f',[-.45,1.05,0],[0,0,H]),P(cyl(1.06,1.06,.04,14),'#a9781f',[0,1.05,0],[0,0,H]),P(cyl(1.06,1.06,.04,14),'#a9781f',[.45,1.05,0],[0,0,H])]),
 stras:J([P(cyl(.08,.08,2.6,6),'#7a4d25',[0,1.3,0]),P(cyl(.07,.07,2.3,6),'#7a4d25',[0,1.75,0],[0,0,H]),P(cyl(.34,.46,1,8),'#2f6fc4',[0,1.6,0]),P(cyl(.16,.2,.8,7),'#2f6fc4',[-.65,1.75,0],[0,0,H]),P(cyl(.16,.2,.8,7),'#2f6fc4',[.65,1.75,0],[0,0,-H]),P(box(.24,.24,.06),'#ffd23f',[.1,1.5,.42]),P(sph(.36,1),'#f0d9a0',[0,2.4,0]),oko(-.14,2.48,.28,.1),oko(.14,2.42,.28,.13),P(box(.34,.05,.05),'#a33',[0,2.24,.33],[0,0,.15]),P(cyl(.62,.62,.06,10),'#a86a2a',[0,2.66,0]),P(cyl(.24,.34,.42,8),'#a86a2a',[0,2.88,0]),
  ...[-1.12,1.12].flatMap(x=>[.3,0,-.3].map(a=>P(kon(.05,.42,4),'#f0c04a',[x*1.1,1.72+a*.4,0],[0,0,x>0?-H+a:H+a])))]),
 wc:J([P(box(1.7,2.5,1.5),(x,y)=>'#8d5c34',[0,1.3,0]),...[-.6,-.2,.2,.6].map(x=>P(box(.34,2.4,.06),x*10%4?'#a87042':'#9b6539',[x,1.3,.76])),P(box(2.1,.16,2),'#c23b34',[0,2.72,0],[.16,0,0]),P(sph(.2,1),'#241a14',[0,2,.76],[0,0,0],[1,1,.3]),P(box(.1,.3,.12),'#ffd23f',[.55,1.3,.82]),P(box(1.9,.14,1.7),'#5d3b20',[0,.07,0])]),
 baba:J([P(kon(.72,1.5,9),'#7b3fa0',[0,.78,0]),P(box(.62,.8,.1),'#fff',[0,.75,.42],[-.4,0,0]),P(cyl(.3,.4,.7,8),'#e04f7f',[0,1.45,0]),P(sph(.34,1),'#f0b98d',[0,2,.04]),P(sph(.41,1),'#e8293b',[0,2.08,-.08]),P(kon(.16,.3,5),'#e8293b',[0,1.66,.2],[Math.PI,0,0]),P(sph(.11),'#e08f6b',[0,1.98,.4]),oko(-.14,2.1,.33,.09),oko(.14,2.1,.33,.09),P(box(.18,.05,.05),'#6b4a3a',[-.14,2.24,.4],[0,0,-.4]),P(box(.18,.05,.05),'#6b4a3a',[.14,2.24,.4],[0,0,.4]),P(cyl(.1,.1,.8,6),'#e04f7f',[.5,1.85,0],[0,0,-.7]),P(cyl(.1,.1,.7,6),'#e04f7f',[-.45,1.45,.1],[0,0,.8]),P(box(.24,.1,.5),'#3fb8c9',[.78,2.25,0],[.5,0,0])]),
 papuca:J([P(sph(.5,1),'#4a2c1a',[0,0,0],[0,0,0],[.75,.16,1.5]),P(sph(.46,1),'#e9cfa0',[0,.06,.06],[0,0,0],[.72,.12,1.45]),P(sph(.46,1),(x,y,z)=>(Math.floor(x*9)+Math.floor(z*9))%2?'#c9303a':'#8d1d29',[0,.1,-.36],[0,0,0],[.8,.6,.85]),P(sph(.13),'#fff6e4',[0,.42,-.3])]),
 rade:J([covek('#e9a23b','#3c4d7a',[P(cyl(.36,.36,.16,10),'#4a4a55',[0,2.3,0]),P(box(.44,.05,.3),'#4a4a55',[0,2.24,.36]),P(box(.36,.12,.1),'#3a2a20',[0,1.88,.34])]),P(cyl(.1,.1,.9,6),'#e9a23b',[.6,2,0],[0,0,-.5]),P(cyl(.1,.1,.9,6),'#e9a23b',[-.6,2,0],[0,0,.5]),P(sph(.15),'#f0b98d',[.84,2.45,0]),P(sph(.15),'#f0b98d',[-.84,2.45,0])]),
 cika:J([covek('#fff','#fff',[]),...[[-.2,1.4],[.15,1.6],[.1,1.1],[-.15,1]].map(([x,y])=>P(sph(.08),'#e8293b',[x,y,.36])),P(box(.95,.65,.05),(x)=>Math.abs(x)<.06?'#888':'#eee9da',[0,1.45,.55]),P(box(.36,.06,.06),'#444',[-.22,1.62,.58]),P(box(.36,.06,.06),'#444',[.22,1.62,.58]),P(cyl(.1,.1,.55,6),'#fff',[.42,1.5,.28],[1.1,0,0]),P(cyl(.1,.1,.55,6),'#fff',[-.42,1.5,.28],[1.1,0,0])]),
 lub:J([P(new THREE.SphereGeometry(.52,20,9),pruge,[0,.55,0],[0,0,0],[1,.92,1]),P(cyl(.04,.05,.16,5),'#8a6a2a',[0,1.08,0],[0,0,.4])]),
 nafta:J([P(box(.95,1.05,.5),'#e23a2a',[0,.62,0]),P(box(.6,.1,.54),'#b5271b',[0,.62,0],[0,0,.75]),P(box(.6,.1,.54),'#b5271b',[0,.62,0],[0,0,-.75]),P(box(.1,.24,.16),'#b5271b',[-.34,1.24,0]),P(box(.1,.24,.16),'#b5271b',[.1,1.24,0]),P(box(.54,.1,.16),'#b5271b',[-.12,1.36,0]),P(cyl(.12,.12,.3,8),'#ffd23f',[.36,1.26,0],[0,0,-.5])]),
 papr:J([P(kon(.36,1.5,8),'#ff2a1f',[0,.8,0],[Math.PI,0,0]),P(sph(.37,1),'#ff2a1f',[0,1.52,0],[0,0,0],[1,.55,1]),P(cyl(.06,.1,.4,6),'#2f9a3f',[0,1.84,0],[0,0,.3])]),
 radio:J([P(box(1.5,.95,.42),'#7a3fd0',[0,.7,0]),P(cyl(.32,.32,.08,14),'#15121f',[-.38,.66,.22],[H,0,0]),P(cyl(.2,.2,.1,14),'#ffd23f',[-.38,.66,.23],[H,0,0]),P(box(.6,.2,.06),'#9ff0ff',[.36,.88,.22]),P(cyl(.09,.09,.08,8),'#fff',[.2,.5,.23],[H,0,0]),P(cyl(.09,.09,.08,8),'#fff',[.52,.5,.23],[H,0,0]),P(cyl(.025,.025,1.1,4),'#ddd',[.6,1.6,0],[0,0,-.35]),P(sph(.07),'#e8293b',[.79,2.1,0]),P(box(1.1,.08,.1),'#4a2190',[0,1.32,0])]),
 rampa:J([...[-1.05,-.35,.35,1.05].map((x,i)=>P(box(.66,.12,4),i%2?'#c98a4b':'#b87838',[x,.72,0],[.36,0,0])),P(cyl(.42,.42,2.8,10),'#6e4524',[0,.45,-1.2],[0,0,H]),P(box(2.8,.03,.3),'#fff',[0,.52,.75],[.36,0,0]),P(box(2.8,.03,.3),'#e8293b',[0,.96,-.42],[.36,0,0])]),
 bara:J([P(cyl(1.6,1.6,.05,14),'#6b4527',[0,.03,0],[0,0,0],[1,1,1.3]),P(cyl(1.1,1.1,.05,12),'#8a5e39',[.2,.05,.1],[0,0,0],[1,1,1.2])]),
 drvo:J([P(cyl(.28,.4,2.6,6),'#6e4a2c',[0,1.3,0]),P(sph(1.7,1),'#4c9a3a',[0,3.7,0]),P(sph(1.2,1),'#5cb045',[1,4.5,.3]),P(sph(1.1,1),'#418a33',[-1.1,4.1,-.2]),...krug(7,(t,i)=>P(sph(.17),'#7b3fd0',[Math.cos(t)*1.6,3.3+i%3*.7,Math.sin(t)*1.6]))]),
 jela:J([P(cyl(.2,.3,1,6),'#6e4a2c',[0,.5,0]),P(kon(1.7,2.4,7),'#2f6b4a',[0,2,0]),P(kon(1.35,2,7),'#e9f3fb',[0,3,0]),P(kon(.95,1.7,7),'#2f6b4a',[0,4.1,0]),P(kon(.6,1,7),'#fff',[0,4.8,0])]),
 kuca:J([P(box(5,3.2,5),'#fff3dc',[0,1.6,0]),P(kon(4.5,2.4,4),'#d2492f',[0,4.4,0],[0,Math.PI/4,0]),P(box(1,1.9,.1),'#3f7ac0',[-1.1,.95,2.52]),P(box(1.3,1.1,.1),'#8fd6ff',[1.1,1.8,2.52]),P(box(.15,1.1,.14),'#fff',[1.1,1.8,2.54]),P(box(.6,1.5,.6),'#a8472f',[1.3,4.9,.4]),P(cyl(.5,.35,.3,8),'#6e4a2c',[1.3,5.8,.4]),P(sph(.4,1),'#fff',[1.3,6.4,.4]),P(kon(.08,.6,5),'#ff5a1e',[1.3,6.75,.95],[H,0,0]),P(sph(.17),'#fff',[1.3,6.75,.65])]),
 stog:J([P(kon(1.8,3.6,9),'#e2b23f',[0,1.8,0]),P(cyl(.07,.07,4.4,5),'#6e4a2c',[0,2.2,0])]),
 tezga:J([...[-1.6,1.6].flatMap(x=>[-1,1].map(z=>P(box(.14,2.6,.14),'#8a5a2c',[x,1.3,z]))),P(box(3.4,.9,1.6),'#b87838',[0,.6,.2]),...[0,1,2,3,4].map(i=>P(box(.76,.12,2.8),i%2?'#fff':'#e8293b',[-1.52+i*.76,2.75,0],[.18,0,0])),...[-1.1,-.4,.3,1].map((x,i)=>P(sph(.36,1),['#3fa352','#ff8a1e','#e8293b','#ffd23f'][i],[x,1.32,.3]))]),
 otkup:J([P(box(2.2,1.05,6.2),'#b87838',[0,.55,0]),P(box(2.4,.12,6.4),'#d59a5c',[0,1.1,0]),...[-2,0,2].map(z=>P(box(.06,.7,1.7),'#e0b57e',[-1.12,.55,z])),...[-1.15,1.15].flatMap(x=>[-3.05,3.05].map(z=>P(box(.16,4.2,.16),'#fff',[x,2.1,z]))),...Array.from({length:8},(_,i)=>P(box(3,.12,.82),i%2?'#fff':'#e8293b',[0,4.15,-2.87+i*.82],[0,0,-.14]))]),
 kisobran:J([P(new THREE.SphereGeometry(1.5,10,5,0,Math.PI*2,0,H),(x,y,z)=>Math.floor(Math.atan2(z,x)/Math.PI*5+10)%2?'#fff':'#ff4d5e',[0,4.2,0]),...[[-1.4,0],[1.4,0]].map(([x])=>P(cyl(.02,.02,2.4,3),'#fff',[x*.75,3.2,0],[0,0,x>0?-.45:.45]))]),
 prase:J([P(sph(.8,1),'#ff9fc0',[0,0,0],[0,0,0],[1.5,1,1]),P(sph(.5,1),'#ff9fc0',[1.3,.3,0]),P(cyl(.22,.22,.24,8),'#ff7aa6',[1.8,.25,0],[0,0,H]),P(sph(.09),'#111',[1.6,.5,.3]),P(kon(.14,.3,4),'#ff7aa6',[1.15,.85,.2]),P(kon(.14,.3,4),'#ff7aa6',[1.15,.85,-.2]),P(box(1.9,.07,1.3),'#e8293b',[-1,.7,0],[0,0,-.25]),P(box(.6,.2,.2),'#ff9fc0',[1.2,-.4,.4]),P(box(.6,.2,.2),'#ff9fc0',[1.2,-.4,-.4])]),
 nlo:J([P(sph(2.6,1),'#aeb4c9',[0,0,0],[0,0,0],[1,.28,1]),P(sph(1.2,1),'#8dffc4',[0,.6,0],[0,0,0],[1,.9,1]),...krug(8,(t,i)=>P(sph(.22),i%2?'#ffd23f':'#ff4d5e',[Math.cos(t)*2.3,-.15,Math.sin(t)*2.3])),P(sph(.4,1),'#3fbf5a',[0,1,.2])]),
 oblak:J([P(sph(2.2,1),'#fff',[0,0,0]),P(sph(1.7,1),'#fff',[2.2,-.3,0]),P(sph(1.6,1),'#fff',[-2.2,-.4,.2]),P(sph(1.4,1),'#fff',[.8,1,.3])]),
 ovca:J([P(sph(2.2,1),'#fff',[0,0,0]),P(sph(1.7,1),'#fff',[2,-.2,0]),P(sph(1.7,1),'#fff',[-1.8,-.2,.2]),P(sph(.95,1),'#38333f',[3.9,.5,.4]),P(sph(.2),'#fff',[4.1,.8,1.2]),P(sph(.2),'#fff',[4.6,.8,1]),...[-1.6,-.5,1,2.1].map(x=>P(box(.35,1.5,.35),'#38333f',[x,-2.3,.4]))]),
 /* usevi */
 kuk:J([P(cyl(.05,.08,2.3,5),'#5f9a2e',[0,1.15,0]),...krug(5,(t,i)=>P(kon(.13,1.15,3),i%2?'#6fb033':'#549027',[Math.cos(t)*.36,.75+i*.24,Math.sin(t)*.36],[Math.sin(t)*.9,0,-Math.cos(t)*.9],[1,1,.4])),P(cyl(.1,.13,.42,6),'#ffd23f',[.14,1.35,.1],[0,0,-.3]),P(kon(.12,.45,5),'#d9b45a',[0,2.45,0])]),
 sun:J([P(cyl(.05,.07,1.9,5),'#5f9a2e',[0,.95,0]),P(kon(.2,.6,4),'#6fb033',[.25,.8,0],[0,0,-1.1]),P(kon(.2,.6,4),'#6fb033',[-.25,1.1,0],[0,0,1.1]),P(cyl(.55,.55,.07,9),'#ffc61a',[0,2.05,.1],[H-.35,0,0]),P(cyl(.29,.29,.12,8),'#5b3415',[0,2.06,.13],[H-.35,0,0])]),
 bos:J([P(sph(.42,1),pruge,[0,.34,0]),P(kon(.3,.5,4),'#4c9a3a',[.4,.15,.2],[.6,0,-1]),P(kon(.3,.5,4),'#3f8a30',[-.4,.15,-.2],[-.6,0,1]),P(kon(.25,.5,4),'#5cb045',[0,.15,-.5],[-1,0,0])]),
 jel:J([P(cyl(.08,.1,.4,5),'#6e4a2c',[0,.2,0]),P(kon(.6,1.1,6),'#2f7350',[0,.85,0]),P(kon(.45,.9,6),'#f4faff',[0,1.5,0])]),
};
Object.assign(G,modeli({P,J,box,cyl,sph,kon,krug,oko,THREE}));
/* traktor */
const tr=new THREE.Group(),telo=new THREE.Group(),vozac=new THREE.Group(),sesir=new THREE.Mesh(J([P(cyl(.62,.62,.07,12),'#f3cf6b',[0,0,0]),P(cyl(.27,.37,.36,10),'#f3cf6b',[0,.2,0]),P(cyl(.385,.385,.1,10),'#e8293b',[0,.08,0])]),M);
const mesh=(g,m=M)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;return o};
telo.add(mesh(J([P(box(1.15,.95,2.3),'#e3262f',[0,1.5,-1.45]),P(box(1.02,.14,2.2),'#ff5a55',[0,2.03,-1.45]),P(box(1.0,.75,.1),'#2a2833',[0,1.45,-2.64]),P(sph(.17),'#fff3b0',[-.36,1.75,-2.68]),P(sph(.17),'#fff3b0',[.36,1.75,-2.68]),P(box(.9,.6,1.8),'#34323f',[0,.95,.1]),P(box(1.6,.12,1.2),'#b81c26',[0,1.25,.35]),
 P(box(.62,.14,1.7),'#e3262f',[-1.12,2.2,.5],[0,0,.08]),P(box(.62,.14,1.7),'#e3262f',[1.12,2.2,.5],[0,0,-.08]),P(box(.62,.6,.14),'#b81c26',[-1.12,1.95,1.35]),P(box(.62,.6,.14),'#b81c26',[1.12,1.95,1.35]),P(box(.24,.16,.06),'#ffb300',[-1.12,2.05,1.44]),P(box(.24,.16,.06),'#ffb300',[1.12,2.05,1.44]),
 P(cyl(.09,.09,1.3,7),'#4a4a55',[.36,2.6,-1.7]),P(cyl(.14,.1,.22,7),'#23222c',[.36,3.3,-1.7]),P(box(.75,.14,.65),'#23222c',[0,1.65,.55]),P(box(.75,.7,.12),'#23222c',[0,2,.9]),P(cyl(.34,.34,.05,12),'#23222c',[0,2.35,-.35],[1,0,0]),P(box(.2,.16,1.6),'#34323f',[0,.8,1.7])])));
vozac.add(mesh(J([P(cyl(.36,.44,.85,9),'#2f6fc4',[0,.42,0]),P(cyl(.37,.38,.2,9),'#ffd23f',[0,.8,0]),P(box(.1,.7,.05),'#1f4f94',[-.17,.6,.39]),P(box(.1,.7,.05),'#1f4f94',[.17,.6,.39]),P(sph(.36,1),'#f0b98d',[0,1.2,0]),P(sph(.36,1),'#7a4a28',[0,1.2,.09]),P(cyl(.3,.34,.16,9),'#e8293b',[0,.93,0]),P(kon(.17,.3,4),'#e8293b',[0,.84,.33],[Math.PI-.5,0,0]),P(box(.6,.13,.1),'#1b1626',[0,1.24,-.33]),P(cyl(.1,.12,.75,6),'#ffd23f',[-.42,.68,-.32],[1.15,0,-.15]),P(cyl(.1,.12,.75,6),'#ffd23f',[.42,.68,-.32],[1.15,0,.15])])),sesir);
sesir.castShadow=true;vozac.position.set(0,1.7,.45);telo.add(vozac);
const gz=tocak(1.08,.56,14),gp=tocak(.62,.36,12),gr=tocak(.55,.3,10),toc=[];
const dod=(p,g,x,y,z)=>{const t=mesh(g);t.position.set(x,y,z);p.add(t);toc.push([t,y]);return t};
dod(tr,gz,-1.14,1.08,.55);dod(tr,gz,1.14,1.08,.55);const pt=[dod(tr,gp,-.82,.62,-1.95),dod(tr,gp,.82,.62,-1.95)];tr.add(telo);sc.add(tr);
/* prikolica */
const pr=new THREE.Group(),sanduk=new THREE.Group();pr.add(sanduk);sc.add(pr);
const DR=['#c98a4b','#b87838','#d59a5c'];
sanduk.add(mesh(J([P(box(2.7,.14,3.1),'#8a5a2c',[0,.95,0]),...[0,1,2].map(i=>P(box(2.8,.27,.1),DR[i],[0,1.17+i*.3,1.55])),...[0,1,2].map(i=>P(box(2.8,.27,.1),DR[i],[0,1.17+i*.3,-1.55])),...[-1.36,1.36].flatMap(x=>[0,1,2].map(i=>P(box(.1,.27,3.1),DR[(i+1)%3],[x,1.17+i*.3,0]))),...[-1.3,1.3].flatMap(x=>[-1.5,1.6].map(z=>P(box(.16,1.05,.16),'#6e4524',[x,1.45,z]))),P(box(.3,.18,.06),'#ff2a2a',[-1.05,.98,1.62]),P(box(.3,.18,.06),'#ff2a2a',[1.05,.98,1.62]),P(box(.16,.12,2),'#34323f',[0,.85,-2.3])])));
dod(pr,gr,-1.5,.55,.2);dod(pr,gr,1.5,.55,.2);
const tekst=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const FNT='Milka,sans-serif';
const upisi=(x,s,w,h,boja,max=60)=>{const r=T(s).split(' ');let v=max,l;for(;v>14;v-=3){x.font=`800 ${v}px ${FNT}`;l=[''];for(const q of r){const p=l[l.length-1];if(p&&x.measureText(p+' '+q).width>w*.88)l.push(q);else l[l.length-1]=p?p+' '+q:q}if(l.length*v*1.1<h*.88&&l.every(q=>x.measureText(q).width<w*.9))break}x.fillStyle=boja;x.textAlign='center';x.textBaseline='middle';l.forEach((q,i)=>x.fillText(q,w/2,h/2+(i-(l.length-1)/2)*v*1.1))};
let ime=(mem.get('-ime')||'').slice(0,12);const imeP=()=>cir?uCirilicu(ime.trim()):uLatinicu(ime.trim());
const tabl=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.44),savij(new THREE.MeshLambertMaterial()));tabl.position.set(0,1.4,1.63);sanduk.add(tabl);
const tablica=()=>{tabl.material.map?.dispose();tabl.material.map=tekst(432,100,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='#111';x.lineWidth=8;x.strokeRect(4,4,w-8,h-8);x.font='800 56px '+FNT;x.fillStyle='#111';x.textAlign='center';x.textBaseline='middle';x.fillText(ime.trim()?'10k · '+imeP().toUpperCase():'RADIO 10k',w/2,h/2+4,w-34)});tabl.material.needsUpdate=true};
const mesta=[];for(const[y,xs,zs]of[[1.05,[-.8,0,.8],[-.95,0,.95]],[1.72,[0,-.76,.76],[0,-.9,.9]],[2.38,[0,-.7,.7],[0,-.82,.82]],[3.02,[0],[0]]])for(const z of zs)for(const x of xs)mesta.push([x,y,z]);
const lubM=mesta.map(([x,y,z])=>{const m=mesh(G.lub);m.position.set(x,y,z);m.rotation.set(0,R(6),0);m.scale.setScalar(.92);sanduk.add(m);return{m,y,o:0,v:0}});
const kokM=[[-1.3,1.95,1.5],[1.3,1.95,1.5],[-1.12,2.28,.6,1],[1.12,2.28,.6,1],[0,2.1,-1.7,1]].map(([x,y,z,t])=>{const m=mesh(G.koka);m.position.set(x,y,z);m.scale.setScalar(.72);m.visible=false;m.userData.y=y;(t?telo:sanduk).add(m);return m});

/* tlo */
const traka=(x0,x1,tex,L)=>{const N=130,g=new THREE.PlaneGeometry(x1-x0,250,1,N);g.rotateX(-H);g.translate((x0+x1)/2,0,-105);if(tex){tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(1,250/L)}const m=new THREE.Mesh(g,savij(new THREE.MeshLambertMaterial({map:tex||null})));m.receiveShadow=true;m.frustumCulled=false;m.userData.L=L;sc.add(m);return m};
const putT=gol=>tekst(512,512,(x,w,h)=>{x.fillStyle='#e9dfd0';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=iz(['#d8cbb6','#f7efe2','#cfc0a8']);x.fillRect(R(w),R(h),R(3,16),R(2,8))}
 for(const c of[.36,.64]){x.fillStyle='#a8957a';x.fillRect(w*c-26,0,52,h);x.fillStyle='#8f7c62';for(let i=0;i<16;i++)x.fillRect(w*c-22,i*32,44,14)}
 if(gol)return;
 x.fillStyle='#9fbf6a';for(let i=0;i<70;i++){x.beginPath();x.ellipse(w/2+R(-24,24),R(h),R(4,12),R(6,16),0,0,7);x.fill()}for(let i=0;i<90;i++){x.beginPath();x.ellipse(i%2?R(18):w-R(18),R(h),R(8,18),R(8,20),0,0,7);x.fill()}});
const put=traka(-5.4,5.4,putT(0),12),putSa=put.material.map,putBez=putT(1);putBez.wrapS=putBez.wrapT=THREE.RepeatWrapping;putBez.repeat.copy(putSa.repeat);
const brazde=()=>tekst(512,256,(x,w,h)=>{for(let i=0;i<9;i++){const a=i*w/9;x.fillStyle='#f4ead9';x.fillRect(a,0,w/18,h);x.fillStyle='#b9a78c';x.fillRect(a+w/18,0,w/18,h)}for(let i=0;i<300;i++){x.fillStyle=iz(['#ffffff55','#6b563a33']);x.fillRect(R(w),R(h),R(4,14),R(3,8))}});
const njL=traka(-18.5,-5.4,brazde(),10),njD=traka(5.4,18.5,brazde(),10);
const tr1=()=>tekst(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#d9d9d9';x.fillRect(0,0,w,h/2)});
const trL=traka(-260,-18.5,tr1(),26),trD=traka(18.5,260,tr1(),26);

/* nebo */
const neb=new THREE.Mesh(new THREE.SphereGeometry(480,16,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()}},vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b;varying float h;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.38,h)),1.);\n#include <colorspace_fragment>\n}'}));neb.renderOrder=-9;sc.add(neb);
const lice=noc=>tekst(256,256,(x)=>{x.fillStyle=noc?'#f6f0d0':'#ffdf4d';if(!noc)for(let i=0;i<12;i++){x.save();x.translate(128,128);x.rotate(i*Math.PI/6);x.beginPath();x.moveTo(-15,-88);x.lineTo(0,-124);x.lineTo(15,-88);x.fill();x.restore()}x.beginPath();x.arc(128,128,84,0,7);x.fill();
 x.strokeStyle='#2a2030';x.lineWidth=7;x.lineCap='round';if(noc){x.beginPath();x.arc(98,118,14,.3,2.84);x.stroke();x.beginPath();x.arc(158,118,14,.3,2.84);x.stroke();x.beginPath();x.arc(128,160,11,0,7);x.stroke()}else{x.fillStyle='#1b1626';x.fillRect(58,96,140,10);x.beginPath();x.roundRect(66,98,56,36,[4,4,18,18]);x.roundRect(134,98,56,36,[4,4,18,18]);x.fill();x.fillStyle='#ffffff88';x.fillRect(74,104,14,8);x.fillRect(142,104,14,8);x.beginPath();x.arc(128,142,34,.35,2.8);x.stroke()}});
const licD=lice(0),licN=lice(1),licZ=tekst(256,256,x=>{x.fillStyle='#3f9be0';x.beginPath();x.arc(128,128,84,0,7);x.fill();x.save();x.clip();x.fillStyle='#5cb85a';for(const[a,b,c,d]of[[90,80,44,30],[104,128,26,40],[170,110,34,46],[160,182,40,18],[60,160,18,26]]){x.beginPath();x.ellipse(a,b,c,d,.4,0,7);x.fill()}x.fillStyle='#ffffffb0';x.fillRect(40,60,90,9);x.fillRect(120,148,100,10);x.restore();x.fillStyle='#1b1626';x.fillRect(58,100,140,9);x.beginPath();x.roundRect(66,102,56,34,[4,4,18,18]);x.roundRect(134,102,56,34,[4,4,18,18]);x.fill();x.strokeStyle='#1b1626';x.lineWidth=7;x.lineCap='round';x.beginPath();x.arc(128,142,32,.35,2.8);x.stroke()}),sunce=new THREE.Mesh(new THREE.PlaneGeometry(58,58),new THREE.MeshBasicMaterial({map:licD,transparent:true,fog:false,depthWrite:false}));sunce.renderOrder=-8;sunce.position.set(-70,92,-330);sc.add(sunce);
const zvez=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:260},()=>{const a=R(-1.3,1.3),e=R(.12,1);return[Math.sin(a)*400*Math.cos(e),Math.sin(e)*400,-Math.cos(a)*400*Math.cos(e)]}).flat(),3)),new THREE.PointsMaterial({color:0xffffff,size:2.4,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));zvez.renderOrder=-7;sc.add(zvez);
const brdaM=new THREE.MeshBasicMaterial({color:0x88aabb,fog:false}),brda=new THREE.Mesh(J(Array.from({length:26},(_,i)=>P(kon(R(26,46),R(34,72),5),'#fff',[-330+i*27,-14,R(-20,20)],[0,R(3),0]))),brdaM);brda.position.z=-290;brda.renderOrder=-6;sc.add(brda);
const oblaci=Array.from({length:7},(_,i)=>{const m=new THREE.Mesh(i%3==1?G.ovca:G.oblak,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,fog:false}));m.position.set(R(-150,150),R(52,92),R(-250,-190));m.scale.setScalar(R(2.4,4.2));m.userData.v=R(1.5,4);sc.add(m);return m});
const baloni=Array.from({length:7},(_,i)=>{const m=new THREE.Mesh(G.balon,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,fog:false}));m.position.set(-95+i*31+R(-8,8),R(22,52),R(-210,-130));m.scale.setScalar(R(1.3,2.3));m.userData.f=R(6);m.userData.y=m.position.y;m.visible=false;sc.add(m);return m});
const prase=new THREE.Mesh(G.prase,Mravno);prase.visible=false;prase.scale.setScalar(2);sc.add(prase);
const nlo=new THREE.Group(),zrak=new THREE.Mesh(new THREE.ConeGeometry(3.4,13,14,1,true),new THREE.MeshBasicMaterial({color:0x9dffcf,transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false,fog:false})),otmica=new THREE.Mesh(G.krava,Mravno);zrak.position.y=-6.6;nlo.add(new THREE.Mesh(G.nlo,Mravno),zrak,otmica);nlo.visible=false;sc.add(nlo);

/* usevi: prsten instanci, svaka stabljika može da se pokosi */
const RED=[];for(let i=0;i<8;i++)RED.push(-6.5-i*1.5,6.5+i*1.5);
const BOJA_USEVA={jel:['#fff','#2f7350'],pal:['#2f9a48','#237a3a','#ff5a7a'],kam:['#9a9db0','#6f7286'],trs:['#c9a24e','#e6bd7a'],trk:['#6f9a4a','#7a4a28','#9fc4e0'],kak:['#3f9a55','#48a860','#ff7aa6']};
const KOR=2.2,NK=72,USEV=['kuk','sun','bos','jel','pal','kam','trs','trk','kak'],us={},koliko={},stab=new Array(NK*RED.length);
for(const u of USEV){const m=new THREE.InstancedMesh(G[u],M,NK*RED.length);m.frustumCulled=false;m.count=NK*RED.length;m.visible=false;koliko[u]=0;us[u]=m;sc.add(m)}
for(const u of USEV)us[u].instanceMatrix.array.fill(0);
const nula=new THREE.Matrix4().makeScale(0,0,0),_p=new V3(),_s=new V3();
const posadi=(k,r,u)=>{const i=((k%NK)+NK)%NK*RED.length+r,s=stab[i];if(s?.u!==u){koliko[u]++;us[u].visible=true;if(s)us[s.u].visible=--koliko[s.u]>0}if(s&&s.u!==u){us[s.u].setMatrixAt(i,nula);us[s.u].instanceMatrix.needsUpdate=true}
 const o=stab[i]={u,k,x:RED[r]+R(-.3,.3),dz:R(-.5,.5),s:R(.82,1.18),ry:u=='sun'?R(-.4,.4):R(6),cut:uPij(k*KOR)?2:0};stavi(i,o)};
const stavi=(i,o)=>{_m.compose(_p.set(o.x,0,-o.k*KOR+o.dz),_q.setFromEuler(_e.set(0,o.ry,0)),_s.set(o.s,o.cut?.1:o.s,o.s));us[o.u].setMatrixAt(i,o.cut==2?nula:_m);us[o.u].instanceMatrix.needsUpdate=true};
let kGl=0;

/* čestice */
const NC=420,ces=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),savij(new THREE.MeshLambertMaterial({flatShading:true})),NC),cs=[];ces.frustumCulled=false;for(let i=0;i<NC;i++){ces.setMatrixAt(i,nula);ces.setColorAt(i,_c.set('#fff'));cs.push({z:0})}sc.add(ces);let ci=0;
const prsni=(n,b,x,y,z,o={})=>{for(let i=0;i<n;i++){const c=cs[ci],s=o.s||.22;Object.assign(c,{t:0,T:o.T||R(.6,1.2),x:x+(o.u?0:R(-.5,.5)),y:y+(o.u?0:R(-.3,.3)),z:z+(o.u?0:R(-.5,.5)),vx:R(-1,1)*(o.v||6)+(o.vx||0),vy:R(.4,1)*(o.vy??8),vz:R(-1,1)*(o.v||6)+(o.vz||0),g:o.g??18,s:s*R(.6,1.4),r:R(6),dim:o.dim});ces.setColorAt(ci,_c.set(iz(b)));ci=(ci+1)%NC}ces.instanceColor.needsUpdate=true};

/* ───────── Teme ───────── (spisak predela i težina su u predeli.js) */
const boje=['a','b','put','nj','tr','brd','sun'],tek={si:2.3,hi:1.7,noc:0,zv:0,m0:60,m1:185};boje.forEach(k=>tek[k]=new THREE.Color(TEME[0][k]));
const tema=t=>{const c=te(S.niv),rast=S.rast>0;boje.forEach(k=>tek[k].lerp(_c.set(c[k]),t));tek.si=lerp(tek.si,c.si,t);tek.hi=lerp(tek.hi,c.hi,t);tek.noc=lerp(tek.noc,c.noc||0,t);tek.zv=lerp(tek.zv,c.zv||0,t);{const[a,b]=rast?[70,190]:c.magla||[60,185],q=rast||t==1?Math.max(t,.12):t;tek.m0=lerp(tek.m0,a,q);tek.m1=lerp(tek.m1,b,q);sc.fog.near=tek.m0;sc.fog.far=tek.m1}
 neb.material.uniforms.a.value.copy(tek.a);neb.material.uniforms.b.value.copy(tek.b);sc.fog.color.copy(tek.b);put.material.color.copy(tek.put);put.material.map=c.gol?putBez:putSa;njL.material.color.copy(tek.nj);njD.material.color.copy(tek.nj);trL.material.color.copy(tek.tr);trD.material.color.copy(tek.tr);brdaM.color.copy(tek.brd);sun.color.copy(tek.sun);sun.intensity=tek.si;hemi.intensity=tek.hi;far.intensity=tek.noc*90;zvez.material.opacity=tek.zv;sunce.material.map=c.zemlja?licZ:tek.noc>.5?licN:licD;sunce.visible=!c.kisa&&!c.zlo;nlo.visible=tek.noc>.6||!!c.zemlja;oblaci.forEach(o=>o.visible=tek.zv<.5&&!c.baloni);baloni.forEach(o=>o.visible=!!c.baloni)};

/* ───────── Stanje ───────── */
let O=[],S;const DUZ=850;
const novo=()=>({mod:'demo',dist:0,x:0,vx:0,y:0,vy:0,v:8,pts:0,lub:10,kok:0,gor:100,niv:1,turbo:0,radio:0,neran:0,sir:0,tres:0,kriv:0,krivC:0,brdo:-.0012,brdoC:-.0012,krD:60,sled:55,ajv:9,ukr:20,pij:DUZ,tab:70,st:{krava:0,wc:0,klas:0,baba:0,let:0,prod:0},px:0,rad:0,poljeT:0,koc:0,t:0,cilj:0,malo:0,nada:0,prase:14,rast:0,kliz:0,vet:0,vetT:4,stigao:0,tabN:0});
S=novo();
const dodaj=(t,x,d,o={})=>{const m=o.m||mesh(G[te(1+Math.floor(Math.max(0,d)/DUZ)).zam?.[t]||t]);m.position.set(x,0,-(d-S.dist));m.scale.setScalar(o.s||1);m.rotation.y=o.ry||0;sc.add(m);const e={t,x,d,m,y:0,f:R(6),...o};O.push(e);return e};
const makni=e=>{sc.remove(e.m);e.m.traverse(q=>{if(q.userData.sv){q.material.map.dispose();q.material.dispose();q.geometry.dispose()}});e.mrt=1};
const ploca=(s,w,h,boja,ink,px=512)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),savij(new THREE.MeshLambertMaterial({map:tekst(px,px*h/w|0,(x,a,b)=>{x.fillStyle=boja;x.fillRect(0,0,a,b);x.strokeStyle=ink;x.lineWidth=10;x.strokeRect(10,10,a-20,b-20);upisi(x,s,a,b,ink,b*.6|0)})})));m.userData.sv=1;return m};
const doCilja=()=>Math.max(0,Math.ceil((CILJ*(S.stigao+1)*DUZ-S.dist)/(CILJ*DUZ)*KM/50)*50);
const znak=(d)=>{const g=new THREE.Group(),l=Math.random()<.5?-1:1,p=ploca(S.mod=='igra'&&S.tabN++%2==0?(S.stigao&&R()<.5?'ALBUKERKI u suprotnom pravcu':`ALBUKERKI ${fmt(doCilja())} km`):iz(TABLE),4.6,2.3,iz(['#fff3d6','#ffd23f','#f7f7f7']),'#1b1a26');p.position.set(0,3.9,.1);g.add(p,mesh(J([P(box(.16,3.4,.16),'#6e4524',[-1.6,1.7,0]),P(box(.16,3.4,.16),'#6e4524',[1.6,1.7,0]),P(box(4.7,2.4,.08),'#6e4524',[0,3.9,0])])));dodaj('znak',l*8.2,d,{m:g,ry:-l*.12,ukras:1,rt:.08})};
const pijaca=d=>{const g=new THREE.Group(),p=ploca(S.niv%CILJ==0?'ALBUKERKI':'PIJACA',12.6,2.3,'#e8293b','#ffffff',1024);p.position.set(0,10.6,.2);g.add(p,mesh(J([P(box(.4,11.8,.4),'#fff',[-6.3,5.9,0]),P(box(.4,11.8,.4),'#fff',[6.3,5.9,0]),P(box(12.8,2.5,.1),'#8f1822',[0,10.6,0])])));dodaj('pijaca',0,d,{m:g,ukras:1});
 const k=new THREE.Group(),t=ploca('OTKUP LUBENICA',5.6,1.2,'#ffd23f','#1b1a26');t.position.set(-1.35,4.75,0);t.rotation.y=-H;k.add(t,mesh(G.otkup));dodaj('otkup',8.2,d-2,{m:k,ukras:1});
 for(const[l,q]of[[-1,1],[-1,8],[-1,15],[1,7],[1,14]]){dodaj('tezga',l*8.6,d+q,{ukras:1,ry:-l*.7});if(q%2)dodaj(iz(['baba','cika']),l*6.4,d+q+3,{ukras:1,ry:-l*.5,igra:1})}
 dodaj('baba',10.6,d-2.6,{ukras:1,ry:-H,igra:1})};
/* Stajanje na pijaci: traktor stane, lubenice prelete na tezgu, dalje ide prazna prikolica */
const uPij=d=>{const n=Math.round(d/DUZ);return n>0&&Math.abs(d-n*DUZ)<22};
const pijStop=dt=>{const z=S.pz;z.t+=dt;S.vx=-S.x*2.5;S.x=lerp(S.x,0,1-Math.exp(-dt*3.5));
 if(z.f==0){const o=S.pij-S.dist;S.v=Math.max(1.4,z.v0*Math.sqrt(kl(o/z.r0,0,1)));if(o<.12){S.v=0;z.f=1;z.t=-.45;natpis('Pijaca!',S.lub?'':'Prodato 0 lubenica',9e3)}return}
 S.v=0;
 if(z.f==1){if(z.t>Math.min(.17,1.6/(z.n+S.lub))&&S.lub>0){z.t=0;S.lub--;const i=z.n++,m=mesh(G.lub),c=100*(1+S.kok);sc.add(m);lete.push({m,t:0,u:1,x:S.px,x1:7.75+(i/5|0)%2*.95,y1:1.12+(i/10|0)%3*.85,z1:-.2+i%5*1.12});z.z+=c;S.pts+=c;S.st.prod++;zv.ton(620+i*45,0,.09,'triangle',.22);natpis('Pijaca!',`${mn(z.n,'Prodata','Prodate','Prodato')} ${z.n} ${mn(z.n,'lubenica','lubenice','lubenica')}, +${fmt(z.z)}`,9e3)}
  else if(z.t>1.3&&S.niv==CILJ*(S.stigao+1)){/* Albukerki: cilj vožnje, i u svakom sledećem krugu */S.stigao++;if(!proba)mem.set('-dolasci',(+mem.get('-dolasci')||0)+1);z.t=-3.6;S.pts+=100000;zv.kasa();kasnije(()=>zv.kasa(),450);kasnije(()=>zv.truba(),900);natpis('Albukerki!','Stigao si! Bonus +'+fmt(100000),9e3);nav(S.stigao>1?'Opet ste u Albukerkiju.\nOpet je trebalo levo.':'Stigli ste u Albukerki.\nTrebalo je da skrenete levo.',6);for(let i=0;i<4;i++)kasnije(()=>prsni(60,['#ff4d5e','#ffd23f','#3fb8c9','#e879c9','#fff'],S.x+R(-5,5),9,-6,{v:9,vy:7,g:7,T:2.6,s:.26}),i*600);reci('o1','stigao',null,4)}
  else if(z.t>1.3){zv.kasa();S.pz=null;S.niv++;S.pij+=DUZ;S.pijP=0;S.pr150=0;S.vet=0;S.vetT=5;S.gor=Math.min(100,S.gor+pumpa(S.niv));$('natpis').classList.remove('nisko');natpis(te(S.niv).n,(S.niv-1)%CILJ==0?(S.stigao+1)+'. krug, još brže':'Nivo '+S.niv,2200);nav('Prikolica je prazna.\nPokupite lubenice s puta.',6);kasnije(()=>{if(S.mod=='igra')reci('o1',te(S.niv).rec||'start')},2300)}}};
const TR=[-3.3,0,3.3];
/* rampa: koliko se dugo leti zavisi od gravitacije (na Mesecu duplo dalje) */
const let_=g=>g<20?{L:42,n:6,a:7,k:5.4}:{L:22.2,n:3,a:3,k:4};
const odskok=(v,g)=>{const q=let_(g).L/(v*.95),q1=11.4/v;return Math.max(2.1/q+g/2*q,2.1/q1+g/2*q1)};
const obrazac=d=>{const n=S.niv,c=te(n),t=[...TR].sort(()=>R()-.5);let k=R();if(k>=.52&&k<.64&&d<S.pij+22&&S.pij-d<(c.g?100:75))k=.45;
 const lub=(x,q,o)=>{if(R()<usput(n))dodaj('lub',x,q,o)};
 const prep=x=>{const q=R();if(q<.42)return dodaj('krava',x,d+R(-2,2),{vx:R()<.3?iz([-1.6,1.6]):0,ry:R(-1,1)});if(q<.7)return dodaj('bala',x,d,c.baloni?{kot:iz([-1,1])}:{});if(q<.86)return dodaj('stras',x,d);return dodaj('wc',x,d)};
 if(c.puno&&R()<.6)for(let i=0;i<3;i++)dodaj('lub',t[2],d+6+i*3.4);
 if(k<.2){prep(t[0]);dodaj('koka',t[1],d+R(-3,3),{ry:R(-1,1)})}
 else if(k<.38){prep(t[0]);prep(t[1]);if(R()<.6)lub(t[2],d)}
 else if(k<.52){for(let i=0;i<3;i++)lub(t[0],d+i*4);if(n>1)prep(t[1])}
 else if(k<.64){const g=c.g||20,f=let_(g),v=Math.max(17,brzina(n)),vy=odskok(v,g);dodaj('rampa',t[0]*.6,d);for(const x of[-3.6,-1.8,0,1.8,3.6])dodaj('bala',x,d+11,{s:.8});for(let i=0;i<f.n;i++){const q=(f.a+i*f.k+4)/v;dodaj('lub',t[0]*.6,d+f.a+i*f.k,{vis:g<20?vy*q-g/2*q*q:[4.4,5.2,4.8][i]})}S.sled+=f.L}
 else if(k<.74){if(c.majmun&&R()<.75)dodaj('majmun',iz([-7,7]),d);else dodaj('baba',iz([-5,5]),d,{vx:0})}
 else if(k<.82||c.voda&&k<.86){dodaj(c.bara||'bara',t[0],d);if(c.voda)dodaj('bara',t[2],d+9);else prep(t[1])}
 else if(k<.88)dodaj('papr',t[0],d);
 else if(k<.925){dodaj('radio',t[0],d);prep(t[1])}
 else{for(let i=0;i<3;i++)dodaj('koka',t[0]+R(-1,1),d+i*3,{ry:R(6)})}
 if(R()<.12)lub(iz([-1,1])*R(8,12),d+5)};

/* ───────── Tekst na ekranu ───────── */
const ob={o1:{},o2:{}};const nv={t:0,s:''},nav=(t,d=3.8)=>{nv.t=d;nv.s=t};
const reci=(id,k,p,T0=3)=>{const o=ob[id];if(o.t>1.4&&!(id=='o2'&&o.e===p))return;o.t=T0;o.e=p&&p.m?p:null;const e=$(id);e.style.width='';e.textContent=T(iz(L[k]||[k]));/* skupi oblačić tačno oko prelomljenog teksta */const g=document.createRange();g.selectNodeContents(e);const c=getComputedStyle(e);e.style.width=Math.ceil(g.getBoundingClientRect().width+parseFloat(c.paddingLeft)+parseFloat(c.paddingRight)+1)+'px';e.classList.add('on')};
let natT;const natpis=(a,b='',t=1700)=>{const n=$('natpis'),u=document.createElement('div');u.textContent=T(a);if(b){const s=document.createElement('small');s.textContent=T(b);u.append(s)}n.replaceChildren(u);/* nov element svaki put: Safari inače iscrta samo deo naslova, tamo gde je stajao prethodni */n.style.opacity=1;clearTimeout(natT);natT=kasnije(()=>n.style.opacity=0,t)};
const mrlja=(vr,x=iz([R(12,32),R(68,88)]),y=R(28,66))=>{const e=document.createElement('div');e.className='mrlja';e.style.cssText=`left:${x}%;top:${y}%;width:clamp(130px,${R(17,24)|0}cqw,300px)`;const kap=(b,n,r)=>Array.from({length:n},(_,i)=>{const a=i/n*6.28+R(.4),d=R(46,86);return`<circle cx="${100+Math.cos(a)*d}" cy="${100+Math.sin(a)*d}" r="${R(r)+3}" fill="${b}"/><path d="M100 100L${100+Math.cos(a)*d} ${100+Math.sin(a)*d}" stroke="${b}" stroke-width="${R(6,18)}" stroke-linecap="round"/>`}).join('');
 e.innerHTML='<svg viewBox="0 0 200 200">'+(vr=='lub'?kap('#f23a4c',13,13)+'<circle cx="100" cy="100" r="52" fill="#ff5566"/>'+Array.from({length:14},()=>{const a=R(6.28),d=R(8,62);return`<ellipse cx="${100+Math.cos(a)*d}" cy="${100+Math.sin(a)*d}" rx="3.5" ry="6" fill="#2a1418" transform="rotate(${R(180)} ${100+Math.cos(a)*d} ${100+Math.sin(a)*d})"/>`}).join('')+'<path d="M58 128a52 52 0 0 0 40 24l-3 12a64 64 0 0 1-48-30z" fill="#2f8a47"/>':vr=='blato'?kap('#6b4527',15,15)+'<circle cx="100" cy="100" r="46" fill="#7d5533"/>':`<defs><pattern id="karo" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#c9303a"/><path d="M0 7h26M7 0v26" stroke="#6d1420" stroke-width="7" opacity=".75"/><path d="M0 19h26M19 0v26" stroke="#ffd27a" stroke-width="2.5"/></pattern></defs><g transform="rotate(${R(-38,38)|0} 100 100)"><path id="djon" d="M100 6C142 6 154 44 147 86C143 110 140 124 143 148C146 180 126 195 100 195C74 195 54 180 57 148C60 124 57 110 53 86C46 44 58 6 100 6Z" fill="#4a2c1a"/><path d="M100 14C134 14 146 48 139 86C135 110 132 124 135 148C137 174 121 187 100 187C79 187 63 174 65 148C68 124 65 110 61 86C54 48 66 14 100 14Z" fill="#e9cfa0"/><path d="M78 150C78 132 122 132 122 150C122 176 78 176 78 150Z" fill="#d2b07a"/><path d="M100 6C142 6 154 44 147 86L145 104Q100 74 55 104L53 86C46 44 58 6 100 6Z" fill="url(#karo)" stroke="#4a2c1a" stroke-width="4"/><path d="M57 106Q100 76 143 106" fill="none" stroke="#fff6e4" stroke-width="17" stroke-linecap="round" stroke-dasharray="1 11"/><path d="M57 104Q100 75 143 104" fill="none" stroke="#fff6e4" stroke-width="11" stroke-linecap="round"/><circle cx="100" cy="70" r="15" fill="#fff6e4"/><circle cx="95" cy="65" r="5" fill="#fff"/></g>`)+'</svg>';
 $('staklo').append(e);kasnije(()=>e.remove(),2100);zv.pljus()};

/* ───────── Događaji ───────── */
const lete=[];
const pusti=(e,jako=1)=>{e.let=1;e.vy=R(13,17)*jako;e.vx=(e.x-S.x)*2+R(-3,3);e.vd=S.v*.95+4;e.rot=[R(-5,5),R(-4,4),R(-5,5)];e.tl=0};
const bacilub=(n)=>{for(let i=0;i<n;i++){const m=mesh(G.lub);sc.add(m);lete.push({m,t:0,cilj:i==0,x:S.px,vx:R(-9,9),vy:R(9,14),vz:R(2,9),y:2.5,z:4})}};
const izgubi=n=>{n=Math.min(n,S.lub);S.lub-=n;bacilub(n);if(n){const e=document.createElement('div');e.className='gub';e.textContent=T(`−${n} ${mn(n,'lubenica','lubenice','lubenica')}`);$('igra').append(e);kasnije(()=>e.remove(),1500)}if(S.lub==1&&!S.nada){S.nada=1;kasnije(()=>{if(S.mod=='igra')reci('o1','jedna',null,2.8)},900)}return n};
const udar=e=>{const jak=S.turbo>0||S.radio>0;S.st[e.t]!==undefined&&S.st[e.t]++;pusti(e,jak?1.25:1);
 if(e.t=='krava')zv.mu();
 if(e.t=='bala'){prsni(34,['#f0c04a','#e2ab38','#fff0b8'],e.x,1.2,-2.5,{v:7,vy:11});makni(e)}
 if(e.t=='wc'){const c=dodaj('cika',e.x,e.d,{ukras:1,prati:4.2});c.d=S.dist+8;c.x=kl(e.x+(e.x>=S.x?3:-3),-6,6);ob.o2.t=0;reci('o2','wc2',c,4);prsni(14,['#a87042','#8d5c34'],e.x,1.5,-2.5)}
 if(e.t=='stras')prsni(18,['#f0c04a','#2f6fc4'],e.x,2,-2.5);
 zv.tras();S.tres=.5;
 const odg=()=>e.t=='wc'?kasnije(()=>{if(S.mod=='igra')reci('o1','wc')},2300):reci('o1',te(S.niv).zam?.[e.t]||e.t);if(jak){S.pts+=100;odg();return}
 if(S.neran>0)return;S.neran=1.4;S.v*=.45;const imao=S.lub,izg=izgubi(e.t=='krava'?4:3);nav(`Izgubili ste ${izg} ${mn(izg,'lubenicu','lubenice','lubenica')}.`,2.6);
 if(S.kok>0){S.kok=S.kok>>1;prsni(16,['#fff','#eee'],S.x,2.5,3,{g:5,vy:7,s:.16});zv.koko()}
 odg();if(imao<=0||S.lub<=0)kraj('lub')};
const skupi=e=>{makni(e);prsni(9,['#fff','#ffd23f'],e.x,1.4,-2,{s:.13,v:4});
 if(e.t=='lub'){S.lub++;S.pts+=10*(1+S.kok);const o=lubM[S.lub-1];if(o)o.v=4;zv.uzmi()}
 else if(e.t=='nafta'){S.gor=Math.min(100,S.gor+34);S.malo=0;zv.uzmi()}
 else if(e.t=='papr'){S.turbo=4.2;reci('o1','papr');natpis('Turbo paprika!');zv.sum(.9,.5,500)}
 else if(e.t=='radio'){S.radio=8;natpis('Radio 10k!','Svi igraju, poeni duplo');reci('o1','radio');zv.uzmi()}
 else if(e.t=='koka'){S.kok=Math.min(5,S.kok+1);zv.koko();if(R()<.45)reci('o1','koka')}};
const sirena=()=>{if(S.mod!='igra'||S.sir>0)return;S.sir=2.4;if(te(S.niv).zlo){S.rast=1.7;S.sir=4.2}zv.truba();prsni(8,['#fff'],S.x,2.2,-3,{s:.14,v:5,vy:4});for(const e of O){const r=e.d-S.dist;if(r<4||r>60||e.let||e.ukras)continue;if(e.t=='krava'||e.t=='koka'||e.t=='majmun'&&!e.uzeo){e.bezi=e.t=='majmun'?2.5:.8;e.vx=(e.x>=S.x?1:-1)*(e.x*(e.x>=S.x?1:-1)>3?6:8);e.ry=e.vx>0?H:-H}else if(e.t=='baba'&&!e.lju){e.lju=1;reci('o2','baba',e,4)}}};
const koci=()=>{if(S.mod=='igra'&&S.koc<=0){S.koc=2.6;ob.o1.t=0;reci('o1','koc',null,2.4)}};

/* ───────── Kontrole ───────── */
const tast={};let dod2=0;
window.addEventListener('keydown',e=>{if(!aktivna||(S.mod!='igra'&&S.mod!='pauza')||prozor())return;const k=e.code;if(/^(Arrow|Space)/.test(k)&&S.mod=='igra')e.preventDefault();if(e.repeat)return;tast[k]=1;
 if(S.mod=='igra'){if(k=='Space')sirena();if(k=='ArrowDown'||k=='KeyS')koci()}
 if(k=='KeyP'||k=='Escape')pauza()},sig);
window.addEventListener('keyup',e=>{tast[e.code]=0},sig);window.addEventListener('blur',()=>{for(const k in tast)tast[k]=0;if(S.mod=='igra')pauza(1)},sig);
/* klik negde drugde na strani: igra stane i ne sluša više tastere */
document.addEventListener('pointerdown',e=>{aktivna=celina.contains(e.target);if(!aktivna&&S.mod=='igra')pauza(1)},sig);document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.mod=='igra')pauza(1)},sig);
const prsti=new Map();cv.addEventListener('pointerdown',e=>{prsti.set(e.pointerId,e.offsetX<W/2?-1:1);try{cv.setPointerCapture(e.pointerId)}catch{}});
for(const d of['pointerup','pointercancel'])cv.addEventListener(d,e=>prsti.delete(e.pointerId));
cv.addEventListener('pointermove',e=>{if(prsti.has(e.pointerId))prsti.set(e.pointerId,e.offsetX<W/2?-1:1)});
$('sirena').addEventListener('pointerdown',e=>{e.preventDefault();sirena()});
const pauza=sil=>{if(S.mod=='igra'){S.mod='pauza';natpis('Pauza','Lubenice odmaraju.',1e8);if(motG)motG.gain.value=0;if(ac)ac.suspend()}else if(S.mod=='pauza'&&!sil){S.mod='igra';$('natpis').style.opacity=0;if(ac)ac.resume()}alatke()};
$('pauza').onclick=e=>{pauza();e.currentTarget.blur()};
const IK={ton:'<path d="M4 9h4l6-5v16l-6-5H4z" fill="currentColor"/><path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>',mut:'<path d="M4 9h4l6-5v16l-6-5H4z" fill="currentColor"/><path d="M17.5 9.5l5 5M22.5 9.5l-5 5"/>',pau:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',dal:'<path d="M7 4l13 8-13 8z" fill="currentColor"/>'};
const dugme=(id,ik,op)=>{$(id).innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${IK[ik]}</svg>`;$(id).setAttribute('aria-label',T(op));$(id).title=T(op)};
const alatke=()=>{dugme('zvuk',zvukOn?'ton':'mut',zvukOn?'Isključi zvuk':'Uključi zvuk');S.mod=='pauza'?dugme('pauza','dal','Nastavi'):dugme('pauza','pau','Pauza')};
const pisi=()=>{tablica();$('ime').placeholder=T('Upiši ime');koren.querySelectorAll('[data-t]').forEach(e=>e.textContent=T(e.dataset.t));alatke()};
$('zvuk').onclick=e=>{zvukOn=!zvukOn;mem.set('-zvuk',zvukOn?'1':'0');zv.init();if(gm)gm.gain.value=zvukOn?.34:0;alatke();e.currentTarget.blur()};
/* Proba na svom računaru: http://localhost:3000/?nivo=8 kreće od tog nivoa (rekord se tada ne pamti). Na pravom sajtu ne radi. */
const proba=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?kl(Math.floor(+new URLSearchParams(location.search).get('nivo')||0),0,60):0;
const kreni=()=>{zv.init();O.forEach(makni);O=[];lete.splice(0).forEach(l=>sc.remove(l.m));S=Object.assign(novo(),{mod:'igra'});if(proba>1){const d=(proba-1)*DUZ+30;Object.assign(S,{niv:proba,dist:d,sled:d+55,ukr:d+20,pij:proba*DUZ,tab:d+70,krD:d+60,stigao:Math.floor((proba-1)/CILJ)})}{const k0=Math.floor(S.dist/KOR)-6;for(let i=0;i<NK;i++)for(let r=0;r<RED.length;r++)posadi(k0+i,r,te(1+Math.floor(Math.max(0,(k0+i)*KOR)/DUZ)).u);kGl=k0+NK}tema(1);napuni();$('start').hidden=true;$('natpis').classList.remove('nisko');aktivna=true;$('hud').hidden=$('pauza').hidden=false;$('igra').classList.add('vozi');alatke();$('sirena').hidden=false;koren.querySelectorAll('.strelica').forEach(e=>e.hidden=false);reci('o1','start');natpis(te(S.niv).n,'Nivo '+S.niv);nv.t=0;nav(proba>1?'Proba od nivoa '+proba+'.':'Pijaca je na '+DUZ+' metara.\nAlbukerki na '+fmt(KM)+' km.',5.5);$('nav').hidden=false;koren.activeElement?.blur()};
$('ime').value=ime;$('ime').oninput=e=>{ime=e.target.value;mem.set('-ime',ime);tablica()};$('ime').onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')kreni()};
$('kreni').onclick=kreni;
const mn=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
const kraj=zasto=>{if(S.mod!='igra')return;S.mod='kraj';zv.kraj();ob.o1.t=0;$('o1').classList.remove('on');if(zasto!='gor')reci('o1','krajL',null,3);natpis(zasto=='gor'?'Nestalo ti nafte!':'Nestalo ti lubenica!','Kraj vožnje',2700);nav(zasto=='gor'?'Do odredišta još 17 minuta.\nPeške.':'Niste stigli na odredište.',9);if(motG)motG.gain.value=0;const bruto=Math.round(S.pts),kazna=Math.min(bruto,S.st.klas*20),p=bruto-kazna,naj=Math.max(+mem.get('-najbolje2')||0,p),rek=p>=naj&&p>0,bf=n=>(n<0?'−':'')+fmt(Math.abs(n));if(!proba)mem.set('-najbolje2',naj);
 kasnije(()=>{$('hud').hidden=$('nav').hidden=$('pauza').hidden=true;$('igra').classList.remove('vozi');$('sirena').hidden=true;koren.querySelectorAll('.strelica').forEach(e=>e.hidden=true);$('natpis').style.opacity=0;
 const s=S.st,n=s.klas,dol=+mem.get('-dolasci')||0;naKraj({stigao:S.stigao?Math.max(1,dol):0,naslov:T(S.stigao>1?'„Opet Albukerki. Opet je trebalo levo.“':S.stigao?'„Stigli ste u Albukerki. Trebalo je levo.“':zasto=='gor'?'„Do odredišta još 17 minuta. Peške.“':'„Niste stigli na odredište.“'),razlog:T('Kraj: nestalo ti '+(zasto=='gor'?'nafte.':'lubenica.')),
  redovi:[['Prodate lubenice',String(s.prod)],['Pređeni put',fmt(S.dist)+' m'],['Do Albukerkija',S.stigao>1?S.stigao+'× u jednoj vožnji!':S.stigao?(dol>1?`stigao, ${dol}. put!`:'stigao!'):'još '+fmt(doCilja())+' km'],['Milka u vazduhu',s.krava+'×'],['Poeni',fmt(bruto)]].map(x=>x.map(T)),
  kazna:{ime:T('Nasilnička vožnja'),iznos:kazna?bf(-kazna):'0',sitno:n?T(`${fmt(n)} ${mn(n,'pregažena stabljika','pregažene stabljike','pregaženih stabljika')}`):''},
  ukupno:{ime:T('Ukupno poena'),iznos:bf(p)},vozac:imeP(),nivo:S.niv,rekord:rek,najbolje:naj?fmt(naj):''})},2800)};

/* Milka pada padobranom na početnom ekranu */
const milka=new THREE.Group();milka.add(mesh(G.krava),mesh(G.kisobran));sc.add(milka);
/* ───────── Petlja ───────── */
const napuni=()=>{while(kGl*KOR<S.dist+148){const u=te(1+(kGl*KOR/DUZ|0)).u;for(let r=0;r<RED.length;r++)posadi(kGl,r,u);kGl++}
 while(S.ukr<S.dist+165){const l=iz([-1,1]),t=iz(te(1+(S.ukr/DUZ|0)).drv||['drvo','drvo','stog','kuca','drvo']);dodaj(t,l*R(22,['kuca','krov','adobe'].includes(t)?34:46),S.ukr,{ukras:1,ry:['kuca','krov','adobe'].includes(t)?-l*.6:R(6),s:R(.9,1.35)});S.ukr+=R(4,10)}};
const _v=new V3();let W=0,Hh=0;
const velicina=()=>{const r=$('igra').getBoundingClientRect();if(r.width==W&&r.height==Hh)return;W=r.width;Hh=r.height;ren.setPixelRatio(Math.min(devicePixelRatio||1,dodir?1.6:1.75));ren.setSize(W,Hh,false);cam.aspect=W/Hh;cam.updateProjectionMatrix()};
const naEkran=(x,y,z,el,lev)=>{const d=Math.max(0,-z);_v.set(x+U.uB.value.x*d*d,y+U.uB.value.y*d*d,z).project(cam);const e=$(el),h=e.offsetHeight,ew=e.offsetWidth;e.classList.toggle('lev',!!lev);const px=kl((_v.x+1)/2*W-(lev?ew-16:16),8,W-ew-8);let py=kl((1-_v.y)/2*Hh-h-16,8,Hh-h-90);if(el=='o1')o1p={x:px,y:py,w:ew,h};else if(ob.o1.t>0&&o1p&&px<o1p.x+o1p.w+8&&px+ew+8>o1p.x&&py<o1p.y+o1p.h+16&&py+h+16>o1p.y)py=Math.max(8,o1p.y-h-18);e.style.transform=`translate(${px}px,${py}px)`};let o1p;

const korak=dt=>{const ig=S.mod=='igra',kr=S.mod=='kraj',zivo=ig||S.mod=='demo';S.t+=dt;U.uT.value+=dt;
 for(const k of['turbo','radio','neran','sir','tres','koc','rast','kliz'])S[k]=Math.max(0,S[k]-dt);
 /* upravljanje */
 let sm=0;if(ig){sm=(tast.ArrowRight||tast.KeyD?1:0)-(tast.ArrowLeft||tast.KeyA?1:0);let q=0;prsti.forEach(v=>q+=v);sm=kl(sm+Math.sign(q),-1,1)}else if(S.mod=='demo')sm=kl(Math.sin(S.t*.5)*2.6-S.x,-1,1);
 const vaz=S.y>.02,uPolju=Math.abs(S.x)>5.2&&!vaz;
 const pre=te(S.niv),vMax=brzina(S.niv)*(S.turbo>0?1.55:1)*(uPolju&&S.turbo<=0?.68:1);
 S.v=kr?Math.max(0,S.v-14*dt):vaz?S.v:lerp(S.v,S.mod=='demo'?13:vMax,1-Math.exp(-dt*(S.turbo>0?3:1.3)));
 S.vx=lerp(S.vx,sm*(vaz?6:10.5)*Math.min(1,S.v/8),1-Math.exp(-dt*(vaz?2:8*(S.kliz>0?.16:pre.kliz||1))));S.x=kl(S.x+(S.vx-S.kriv*S.v*S.v*3.2+S.vet)*dt,-15.5,15.5);if(S.pz)pijStop(dt);
 const dv=S.v*dt;S.dist+=dv;
 if(ig&&pre.vetar&&!S.pz){S.vetT-=dt;if(S.vetT<0){S.vetT=R(5.5,8.5);S.vetS=iz([-1,1]);S.vetD=2.4;nav(`Jak vetar ${S.vetS>0?'sleva':'zdesna'}.`,2.2);zv.sum(1.6,.16,1300)}S.vetD=Math.max(0,(S.vetD||0)-dt);S.vet=S.vetD>0?S.vetS*5.2*Math.sin(Math.min(1,S.vetD/2.4)*Math.PI):0;if(S.vet)prsni(3,['#f0cd8c','#e0b56e','#fff0c8'],S.x-S.vetS*R(2,18),R(.5,7),R(-24,4),{v:1,vy:1,g:1,T:1,s:.2,vx:S.vetS*R(14,22)})}else S.vet=0;
 if(vaz||S.vy>0){S.vy-=(pre.g||20)*dt;S.y+=S.vy*dt;if(S.y<=0){S.y=0;S.vy=0;S.tres=.3;prsni(16,['#d8c3a0','#c7a97a'],S.x,.3,1,{v:6,vy:4});zv.sum(.2,.5,300);lubM.forEach(o=>o.v+=R(2,5))}}
 /* krivine i brda */
 if(S.dist>S.krD){S.krD=S.dist+R(70,150);S.krivC=S.mod=='demo'?R(-.0014,.0014):R(-1,1)*Math.min(.0042,.0016+S.niv*.0006);S.brdoC=pre.dine?iz([-.0036,.0011]):R(-.0026,.0007)}
 S.kriv=lerp(S.kriv,S.krivC,1-Math.exp(-dt*.8));S.brdo=lerp(S.brdo,S.brdoC,1-Math.exp(-dt*.7));U.uB.value.set(S.kriv,S.brdo);U.uD.value=lerp(U.uD.value,S.radio>0&&!mirno?1:0,1-Math.exp(-dt*4));
 for(const p of[put,njL,njD,trL,trD])p.material.map.offset.y=S.dist/p.userData.L%1;for(const u of USEV)us[u].position.z=S.dist;
 napuni();
 /* poeni, gorivo, nivo */
 if(ig){S.pts+=dv*(1+S.kok)*(S.radio>0?2:1);if(!S.pz)S.gor-=dt*(uPolju?2.8:2.1);
  if(S.gor<22&&!S.malo){S.malo=1;nav('Nafta pri kraju.\nPumpa je 10 km iza vas.',4.5)}if(S.gor<=0){S.gor=0;kraj('gor')}
  S.ajv-=dt;if(S.ajv<=0){S.ajv=R(9,11.5)+kasni(S.niv);{let q=Math.max(S.dist+70,S.sled-8);if(uPij(q))q=S.pij+26;dodaj('nafta',iz(TR),q)}}
  while(S.sled<S.dist+150){if(S.sled>S.pij-24&&S.sled<S.pij+20){/* nova tura čeka na putu, bez prepreka */const f=R(6);for(let i=0,m=tura(S.niv+1);i<m;i++)dodaj('lub',Math.sin(f+i*.55)*2.4,S.pij+27+i*4.5);S.sled=S.pij+88;continue}obrazac(S.sled);S.sled+=Math.max(1.15,1.4-S.niv*.04)*Math.max(14,S.v)*R(.9,1.25)}
  if(S.dist+160>S.pij&&!S.pijP){S.pijP=1;pijaca(S.pij)}
  if(!S.pr150&&S.pij-S.dist<150){S.pr150=1;nav('Pijaca za 150 metara.\nUsporite, ako možete.',4)}
  if(!S.pz&&S.dist>S.pij-22&&S.y<.1){S.pz={f:0,t:0,n:0,z:0,v0:S.v,r0:Math.max(1,S.pij-S.dist)};S.turbo=S.neran=0;ob.o1.t=ob.o2.t=.01;$('natpis').classList.add('nisko');nav('Stigli ste na pijacu.',5)}}
 if(S.dist>S.tab&&!uPij(S.dist+150)){S.tab=S.dist+R(90,150);znak(S.dist+150)}
 /* košenje */
 if(S.y<1&&Math.abs(S.x)>4.6){const k0=Math.floor((S.dist-.5)/KOR),k1=Math.ceil((S.dist+3)/KOR);let n=0;for(let k=k0;k<=k1;k++)for(let r=0;r<RED.length;r++){const i=((k%NK)+NK)%NK*RED.length+r,o=stab[i];if(o&&!o.cut&&o.k==k&&Math.abs(o.x-S.x)<1.65){o.cut=1;stavi(i,o);n++;const kok=S.turbo>0&&o.u=='kuk';prsni(kok?7:3,kok?['#fff','#fffbe0','#ffe89a']:o.u=='bos'?['#ff4d5e','#3fa352']:(BOJA_USEVA[o.u]||['#6fb033','#ffd23f','#549027']),o.x,1.3,-(o.k*KOR-S.dist),{v:5,vy:kok?14:9,s:kok?.3:.24})}}
  if(n&&ig&&!S.nf){S.nf=1;nav('Skrenuli ste s puta.\nNafta brže curi.')}if(n&&ig){S.st.klas+=n;S.pts+=n*2;S.poljeT+=n;zv.sum(.07,.16,2600);if(S.poljeT>26){S.poljeT=-40;if(S.turbo>0)reci('o1','kokice');else{const e=dodaj('rade',S.x>0?4:-4,S.dist+9,{ukras:1,prati:4.4,trk:1});reci('o2',te(S.niv).u=='kuk'?'radeK':'rade',e,4);kasnije(()=>reci('o1','polje'),2400)}}}}
 /* objekti */
 for(const e of O){if(e.mrt)continue;
  if(e.prati>0){e.prati-=dt;e.d+=S.v*dt*.97}
  if(e.let){e.tl+=dt;e.vy-=(e.kis?0:te(S.niv).g||20)*dt;if(e.t=='krava'&&e.vy<-1&&!e.kis&&e.y>3){e.kis=1;const k=mesh(G.kisobran);e.m.add(k);e.vy=-2.1;e.m.rotation.set(0,R(-.6,.6),0)}
   e.y+=e.vy*dt;e.x+=e.vx*dt*(e.kis?.25:1);e.d+=e.vd*dt*(e.kis?.9:1);if(e.kis){e.m.rotation.z=Math.sin(S.t*3)*.25}else{e.m.rotation.x+=e.rot[0]*dt;e.m.rotation.y+=e.rot[1]*dt;e.m.rotation.z+=e.rot[2]*dt}if(e.y<-1.5||e.tl>7){makni(e);continue}}
  const r=e.d-S.dist;if(r<-15){makni(e);continue}
  if(!e.let){let y=e.std||0,rz=0;
   if(e.t=='krava'||e.t=='koka'){if(e.bezi>0){e.bezi-=dt;y=Math.abs(Math.sin(S.t*16))*.7;if(e.bezi<=0)e.vx=0}e.x+=(e.vx||0)*dt;if(!e.bezi&&e.t=='krava'&&e.vx&&Math.abs(e.x)>4)e.vx=-Math.sign(e.x)*Math.abs(e.vx);if(e.vx)e.m.rotation.y=lerp(e.m.rotation.y,e.vx>0?H:-H,.12);if(e.vx&&!e.bezi)y=Math.abs(Math.sin(S.t*6))*.12;if(e.t=='koka'&&!e.bezi)y=Math.max(0,Math.sin(S.t*7+e.f))*.35}
   if(e.t=='baba'&&!e.ukras){if(r<60&&r>16&&!e.sk)e.x+=(e.x>0?-1:1)*1.5*dt*(Math.abs(e.x)<.4?0:1);if(ig&&!e.lju&&r<Math.max(38,S.v*3)){e.lju=1;reci('o2','baba',e,4)}if(r<Math.max(17,S.v*1.15)&&!e.sk&&ig){e.sk=1;e.st=0;e.sm=e.x>S.x?1:-1;kasnije(()=>{if(S.mod=='igra'){const m=mesh(G.papuca);m.scale.setScalar(1.5);sc.add(m);lete.push({m,t:0,cilj:1,pap:e.sm,x:e.x,y0:e.y+2.4,z0:S.dist-e.d});zv.ton(520,0,.4,'sine',.12,260)}},160)}if(e.sk){e.st+=dt;const q=Math.min(1,e.st/.7);y=Math.sin(q*Math.PI)*3;if(q<1){e.x+=e.sm*9*dt;e.m.rotation.y+=dt*12}else e.m.rotation.y=0}}
   if(e.t=='majmun'){if(e.bezi>0){e.bezi-=dt;e.x+=e.vx*dt}else if(e.uzeo)e.x+=e.vx*dt;else if(r<46)e.x+=kl(S.x-e.x,-1,1)*6.2*dt;e.m.rotation.y=e.uzeo||e.bezi>0?(e.vx>0?H:-H):0;y=Math.abs(Math.sin(S.t*11+e.f))*.9}
   if(e.kot){e.x+=e.kot*2.6*dt;if(Math.abs(e.x)>4.4)e.kot=-Math.sign(e.x);e.m.rotation.z-=e.kot*dt*3;y=Math.abs(Math.sin(S.t*6+e.f))*.5}
   if(te(S.niv).g&&(e.t=='krava'||e.t=='koka')&&!e.ukras)y=.7+Math.sin(S.t*1.6+e.f)*.5;
   if(e.trk||e.igra)y=Math.abs(Math.sin(S.t*(e.trk?14:7)+e.f))*.45;
   if(['lub','nafta','papr','radio'].includes(e.t)){y=(e.vis||.25)+Math.sin(S.t*4+e.f)*.15;e.m.rotation.y+=dt*2.4}
   if(e.t=='wc')rz=Math.sin(S.t*9+e.f)*.03;
   if(S.radio>0&&!e.ukras&&!mirno){y+=Math.abs(Math.sin(S.t*12.5+e.f*.3))*.9;rz=Math.sin(S.t*12.5)*.25;if(e.t=='krava'||e.t=='koka')e.m.rotation.y+=dt*5}
   e.y=y;if(!e.kot)e.m.rotation.z=rz}
  if(ig&&!S.pz&&['baba','rade','cika'].includes(e.t)&&r<Math.max(13,S.v)&&r>-7&&Math.abs(e.x-S.x)<3.6){e.x+=(e.x>=S.x?1:-1)*15*dt;e.y=Math.max(e.y,Math.abs(Math.sin(S.t*13))*.9)}
  e.m.position.set(e.x,e.y,-r);
  /* sudari */
  if(ig&&!e.let&&!e.ukras&&r<4.4&&r>-1.2&&(r<3||e.t=='rampa')){const dx=Math.abs(e.x-S.x);
   if(e.t=='rampa'){if(dx<2.2&&!vaz&&!e.isk){e.isk=1;S.v=Math.max(S.v,17);{S.vy=odskok(S.v,te(S.niv).g||20)}S.y=.05;S.st.let++;reci('o1','let');zv.ton(200,0,.5,'sine',.3,700);lubM.forEach(o=>o.v+=R(3,6))}}
   else if(e.t=='kora'){if(dx<1.7&&!vaz&&!e.isk){e.isk=1;S.kliz=1.1;S.vx=(S.x>0?-1:1)*R(9,13);S.tres=.25;reci('o1','kora');zv.ton(900,0,.4,'sine',.2,240);pusti(e)}}
   else if(e.t=='majmun'){if(dx<2&&S.y<1.7&&!e.uzeo&&!(e.bezi>0)&&S.neran<=0){e.uzeo=1;e.prati=1.5;e.vx=(e.x>=S.x?1:-1)*9;const u=Math.min(2,Math.max(0,S.lub-1));S.lub-=u;if(u){const l=mesh(G.lub);l.position.set(0,2,0);e.m.add(l);nav(`Majmun je odneo ${u==1?'lubenicu':'dve lubenice'}.`,2.6)}reci('o1','majmun');zv.ton(700,0,.12,'square',.08,1100);zv.ton(900,.14,.12,'square',.08,1300)}}
   else if(e.t=='bara'){if(dx<2.2&&!vaz&&!e.isk){e.isk=1;prsni(24,te(S.niv).voda?['#9fc4e0','#6f97b4','#fff']:['#6b4527','#8a5e39'],S.x,.4,-1,{v:8,vy:9});mrlja('blato');S.vx+=R(-1,1)*9;reci('o1',te(S.niv).voda?'voda':'bara');if(te(S.niv).voda)S.v*=.68}}
   else if(['lub','nafta','papr','radio','koka'].includes(e.t)){if(dx<2.15&&Math.abs((e.vis||0)-S.y)<2.4)skupi(e)}
   else if(e.t!='baba'){const w={krava:1.7,bala:1.75,stras:1.35,wc:1.75}[e.t];if(dx<w&&S.y<1.7&&(S.neran<=0||S.turbo>0||S.radio>0))udar(e)}}}
 O=O.filter(e=>!e.mrt);
 /* leteće lubenice */
 for(const l of lete){l.t+=dt;if(l.u){const q=Math.min(1,l.t/.5);l.m.position.set(lerp(l.x,l.x1,q),lerp(2.3,l.y1,q)+Math.sin(q*Math.PI)*2.4,lerp(4,l.z1,q));l.m.rotation.x=q*6.28;if(q>=1){l.k=1;const m=mesh(G.lub);dodaj('prod',l.x1,S.dist-l.z1,{m,ukras:1,std:l.y1,ry:R(6)})}}else if(l.cilj){const q=Math.min(1,l.t/.55);l.m.position.set(lerp(l.x,cam.position.x+(l.pap||0)*.45,q),lerp(l.y0||2.5,cam.position.y-.2,q)+Math.sin(q*Math.PI)*1.6,lerp(l.pap?l.z0:4,cam.position.z-1.4,q));if(l.pap){l.m.scale.setScalar(lerp(1.5,.45,q));l.m.rotation.set(1.1,l.t*13,0)}else l.m.rotation.x+=dt*12;if(q>=1){if(l.pap){mrlja('papuca',50+l.pap*R(18,28),R(36,52));S.tres=.25}else mrlja('lub');l.k=1}}else{l.vy-=22*dt;l.x+=l.vx*dt;l.y+=l.vy*dt;l.z+=l.vz*dt;l.m.position.set(l.x,l.y,l.z);l.m.rotation.x+=dt*8;if(l.y<.2){prsni(14,['#ff4d5e','#ff7a85','#3fa352'],l.x,.4,l.z,{v:5,vy:7});l.k=1}}if(l.k)sc.remove(l.m)}
 for(let i=lete.length;i--;)if(lete[i].k)lete.splice(i,1);
 /* traktor se trucka */
 const br=S.v/20,pod=vaz?0:1,tr0=Math.sin(S.t*31)*.035*pod*br,po=uPolju?Math.sin(S.t*19)*.09:0;
 tr.position.set(S.x,S.y+tr0*.5+Math.abs(po),0);tr.rotation.set(vaz?kl(S.vy*.035,-.3,.35):Math.sin(S.t*8)*.012,-S.vx*.035-S.kriv*18,-S.vx*.012+po*.5);telo.rotation.z=Math.sin(S.t*23)*.014*pod+S.vx*.008;telo.position.y=tr0;
 S.px=lerp(S.px,S.x-S.vx*.12,1-Math.exp(-dt*7));pr.position.set(S.px,Math.max(0,S.y*.92-(S.vy>0?.2:-.1))*(vaz?1:0),3.95);pr.rotation.set(vaz?kl(S.vy*.03,-.3,.3):0,(S.px-S.x)*.2-S.kriv*10,Math.sin(S.t*17)*.02*pod+(S.px-S.x)*.05);
 toc.forEach(([t,r])=>t.rotation.x-=dv/r);pt.forEach(t=>t.rotation.y=-S.vx*.05);
 vozac.position.y=1.7+Math.abs(Math.sin(S.t*11))*.05*br;vozac.rotation.z=-S.vx*.03+(S.radio>0?Math.sin(S.t*12.5)*.3:0);S.ses=lerp(S.ses||0,vaz?.75:0,1-Math.exp(-dt*(vaz?5:9)));sesir.position.set(0,1.44+S.ses,0);sesir.rotation.y=S.ses*S.t*4;
 lubM.forEach((o,i)=>{o.m.visible=i<S.lub;o.v-=22*dt;o.o+=o.v*dt;if(vaz)o.v+=19*dt;if(o.o<0){o.o=0;o.v=Math.abs(o.v)>1.4?-o.v*.35:0;if(!vaz&&Math.random()<br*.05)o.v+=R(.6,1.7)}o.o=Math.min(o.o,1.3);o.m.position.y=o.y+o.o});
 kokM.forEach((m,i)=>{m.visible=i<S.kok;m.position.y=m.userData.y+Math.max(0,Math.sin(S.t*9+i*1.7))*(S.radio>0?.5:.12);m.rotation.y=Math.sin(S.t*1.3+i*2)*.9+(S.radio>0?S.t*6:0)});
 tr.visible=pr.visible=!(S.neran>0&&ig&&(S.neran*12|0)%2);
 /* dim */
 S.dimT=(S.dimT||0)-dt;if(S.dimT<0&&S.v>1){S.dimT=S.turbo>0?.02:.13;if(S.turbo>0){prsni(2,['#ff5a1e','#ffd23f','#ff2a1f'],S.x,1,5.8,{v:1.5,vy:3,vz:9,g:2,T:.4,s:.5})}else{prsni(1,te(S.niv).noc?['#5a6080']:['#b9b4c0','#d8d4dc'],S.x+.36,S.y+3.6,-1.7,{v:.35,vy:2.6,vz:-1,g:-1.5,T:.75,s:.15,dim:1,u:1})}if(!vaz&&!S.turbo&&S.v>9)prsni(1,['#'+tek.put.getHexString()],S.px+iz([-1.5,1.5]),.25,5,{v:1,vy:1.6,vz:2,g:2,T:.45,s:.19,dim:1})}
 if(pre.kisa)for(let i=0;i<3;i++)prsni(1,['#b9d4e4','#8fb4cc'],S.x+R(-16,16),R(9,13),R(-26,3),{v:.4,vy:-26,g:10,T:.6,s:.11});
 if(te(S.niv).sneg)for(let i=0;i<2;i++)prsni(1,['#fff'],S.x+R(-22,22),R(9,13),R(-38,2),{v:1,vy:-2,g:2,T:2.4,s:.16});
 for(let i=0;i<NC;i++){const c=cs[i];if(c.T===undefined||c.t>c.T+.1)continue;c.t+=dt;if(c.t>c.T){ces.setMatrixAt(i,nula);c.t=c.T+1;continue}c.vy-=c.g*dt;c.x+=c.vx*dt;c.y=Math.max(.08,c.y+c.vy*dt);c.z+=c.vz*dt+dv*(c.dim?.25:.5);const q=c.t/c.T,s=c.s*(c.dim?.6+q*2:1)*(q>.7?(1-q)/.3:1);ces.setMatrixAt(i,_m.compose(_p.set(c.x,c.y,c.z),_q.setFromEuler(_e.set(c.r+c.t*7,c.r,c.t*5)),_s.set(s,s,s)))}ces.instanceMatrix.needsUpdate=true;
 /* nebo se šeta */
 brda.position.x=kl(-S.kriv*9000,-40,40)*.6;S.neb=(S.neb||0)+S.kriv*S.v*dt*160;sunce.position.x=(S.mod=='demo'?-300:-70)-kl(S.kriv*6000,-30,30);sunce.rotation.z=Math.sin(S.t*.9)*.09;
 for(const o of baloni)if(o.visible){o.position.y=o.userData.y+Math.sin(S.t*.5+o.userData.f)*2.5;o.rotation.y+=dt*.15}
 for(const o of oblaci){o.position.x+=o.userData.v*dt;if(o.position.x>190)o.position.x=-190}
 S.prase-=dt;if(S.prase<0){prase.visible=true;const q=-S.prase/7;prase.position.set(-75+q*150,34+Math.sin(S.t*2.4)*3,-95);prase.rotation.z=Math.sin(S.t*3)*.12;if(q>1){prase.visible=false;S.prase=R(28,45)}}
 if(nlo.visible){nlo.position.set(17+Math.sin(S.t*.6)*6,21+Math.sin(S.t*1.7),-64);nlo.rotation.z=Math.sin(S.t*1.1)*.12;otmica.position.y=-13+((S.t*.16)%1)*12;otmica.scale.setScalar(1.3*(1-((S.t*.16)%1)*.6));otmica.rotation.set(S.t,S.t*1.4,0)}
 tema(1-Math.exp(-dt*1.6));
 /* kamera */
 const usp=cam.aspect<.9,sh=mirno?0:S.tres;const dem=S.mod=='demo';cam.fov=lerp(cam.fov,(usp?70:56)+(S.turbo>0&&!mirno?12:0),1-Math.exp(-dt*4));cam.updateProjectionMatrix();
 const cx=dem&&!usp?S.x*.4+4.6:S.x*.78,cy=dem?(usp?6:4.8):7.1+S.y*.45,cz=dem?(usp?14:11):(usp?14.6:12.8);const kk=S.camI?1-Math.exp(-dt*5):1;S.camI=1;if(S.kp)cam.position.copy(S.kp);
 cam.position.x=lerp(cam.position.x,cx,kk);cam.position.y=lerp(cam.position.y,cy,kk);cam.position.z=lerp(cam.position.z,cz,kk);
 S.kb=lerp(S.kb||0,S.pz&&S.pz.f>0?1:0,1-Math.exp(-dt*3.2));const kb=S.kb;if(kb>.002){_p.copy(cam.position);cam.position.lerp(_v.set(usp?-7:-8.5,usp?9.5:6.4,usp?17:12.5),kb)}
 _s.set(cam.position.x*(dem?.2:.86)+S.kriv*260+R(-1,1)*sh,(usp?(dem?-4.6:.4):1.9)+S.y*.35+R(-1,1)*sh+(dem?.9:0),-13).lerp(_v.set(usp?2.6:3.6,usp?.4:1.3,1.6),kb);cam.lookAt(_s);cam.rotation.z+=S.kriv*14*(mirno?0:1)*(1-kb);
 milka.visible=dem;if(dem){milka.position.set(usp?S.x*.3+2.1:cam.position.x*.6+4.1,(usp?2.8:2)+Math.sin(S.t*1.1)*.2,usp?-5:-1.5);milka.scale.setScalar(usp?.6:.7);milka.rotation.set(0,-.35+Math.sin(S.t*.7)*.3,Math.sin(S.t*1.5)*.14)}
 sun.position.x=S.x-14;sun.target.position.set(S.x,0,-6);far.position.x=S.x;far.target.position.set(S.x+S.kriv*900,0,-30);
 if(kb>.002)(S.kp||=new V3()).copy(_p);else S.kp=null;
 if(motG&&ig){motG.gain.value=.2;mot.frequency.value=38+S.v*.8+(vaz?8:0);zv.lfo.frequency.value=6+S.v*.2}
};
const ispis={};const pis=(id,v)=>{if(ispis[id]!==v){ispis[id]=v;$(id).textContent=v}};
const hud=dt=>{for(const id of['o1','o2']){const o=ob[id];if(o.t>0){o.t-=dt;if(id=='o1')naEkran(S.x+(S.x>1?-.9:.9),S.y+2.7,.4,id,S.x>1);else if(o.e&&!o.e.mrt)naEkran(o.e.x,o.e.y+2.9,Math.min(4,S.dist-o.e.d),id);if(o.t<=0||S.mod=='demo')$(id).classList.remove('on')}}
 if(S.mod!='igra'&&S.mod!='kraj')return;pis('poeni',fmt(S.pts));pis('lub',String(S.lub));pis('kok','×'+(1+S.kok)*(S.radio>0?2:1));$('gorivo').style.width=S.gor+'%';$('pg').classList.toggle('malo',S.gor<22);$('nav').classList.toggle('dalj',nv.t<=0);if(nv.t>0){nv.t-=dt;pis('nav-t',T(nv.s))}else pis('nav-t',T('Pijaca za '+Math.max(0,Math.ceil((S.pij-S.dist)/10)*10)+' m'));$('pl').classList.toggle('upoz',S.lub<=4&&!S.pz);$('sirena').classList.toggle('prazna',S.sir>0)};

/* sličice za meni: slikaju se od istih 3D modela */
const sl={};{const s2=new THREE.Scene(),c2=new THREE.PerspectiveCamera(30,1,.1,30);s2.add(new THREE.HemisphereLight(0xffffff,0xccbbaa,2.2));const d=new THREE.DirectionalLight(0xffffff,2.4);d.position.set(-2,4,5);s2.add(d);ren.setPixelRatio(1);ren.setSize(112,112,false);
 for(const k of['nafta','papr','koka','lub','radio','krava']){const m=new THREE.Mesh(G[k],Mravno);G[k].computeBoundingSphere();const b=G[k].boundingSphere;m.rotation.y=k=='koka'||k=='krava'?.7:.35;s2.add(m);c2.position.set(b.center.x,b.center.y+.7,b.radius*3.7);c2.lookAt(b.center);ren.setClearColor(0,0);ren.render(s2,c2);sl[k]=cv.toDataURL();s2.remove(m)}}
$('i-nafta').src=sl.nafta;$('i-lub').src=sl.lub;$('i-kok').src=sl.koka;
/* početni ekran: traktor vozi sam */
const pocetak=()=>{O.forEach(makni);O=[];lete.splice(0).forEach(l=>sc.remove(l.m));S=novo();for(let i=0;i<NK;i++)for(let r=0;r<RED.length;r++)posadi(i-6,r,'kuk');kGl=NK-6;S.kok=2;S.prase=2;napuni();for(const[t,x,d]of[['krava',-4,26],['koka',3.4,18],['stras',4.4,34],['wc',-4.6,48]])dodaj(t,x,d,{ry:.5});tema(1);$('start').hidden=false};
pocetak();pisi();
document.fonts?.load('800 40px Milka','ŽЖž').then(()=>ziva&&tablica(),()=>{});
/* slabiji uređaji: prvo manja rezolucija, pa bez senki */
let pre=0,spor=0,stepen=0,vidi=true,raf=0;
const petlja=n=>{raf=requestAnimationFrame(petlja);if(!vidi){pre=n;return}{const f=n-pre;spor=f>27&&f<200?spor+1:Math.max(0,spor-1);if(spor>70&&stepen<2){spor=0;if(++stepen==1){ren.setPixelRatio(1);ren.setSize(W,Hh,false)}else sun.castShadow=false}}const dt=Math.min(.05,(n-pre)/1000||0);pre=n;velicina();if(!W)return;if(S.mod!='pauza'){korak(dt);if(S.mod=='demo'&&O.length<40&&S.dist>S.sled){S.sled=S.dist+30;dodaj(iz(['krava','koka','bala','stras','wc']),iz([-4.6,4.6]),S.dist+150,{ry:R(-1,1)})}}hud(dt);ren.render(sc,cam)};
raf=requestAnimationFrame(petlja);
/* kad tabla izađe iz ekrana, 3D se ne crta (baterija) */
const io=new IntersectionObserver(([e])=>{vidi=e.isIntersecting;if(!vidi&&S.mod=='igra')pauza(1)});io.observe(domacin);
let zbogProzora=false;
return{slike:sl,novaVoznja:kreni,pocetak,
 /** Dok je otvoren prozor sa uputstvom, vožnja stoji, pa se posle nastavi. */
 prozorOtvoren(da){if(da){if(S.mod=='igra'){pauza();zbogProzora=true}}else{if(zbogProzora&&S.mod=='pauza')pauza();zbogProzora=false}},
 unisti(){ziva=false;gasi.abort();io.disconnect();cancelAnimationFrame(raf);clearTimeout(natT);if(ac)ac.close();sc.traverse(o=>{o.geometry?.dispose();for(const m of[o.material].flat())if(m){m.map?.dispose();m.dispose()}});ren.dispose();ren.forceContextLoss();domacin.replaceChildren()}};
}
