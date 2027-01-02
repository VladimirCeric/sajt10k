// „U istom ritmu“ — ovde je sve što se dešava u tabli; naslov i deljenje su u UIstomRitmu.tsx.
// Tabla živi u svom „shadow“ delu strane, pa njen stil ne dodiruje sajt.
// Svi tekstovi se pišu latinicom, ćirilica nastaje sama. Žanrovi ostaju latinicom, kao svuda na sajtu.
// Težina se menja u prvih nekoliko redova posle „pokreni“: PUNI, PO_NIVOU, NAJBRZE, VRATI i ZGODNIH.
const SLIKE='/u-istom-ritmu/ekipa';   // ekipa-0 do ekipa-7, po jedan list likova za svaki žanr, 6 x 4 polja od 240 px
const SL=Object.fromEntries([...'abvgdđežzijklmnoprstćufhcčš'].map((c,i)=>[c,[...'абвгдђежзијклмнопрстћуфхцчш'][i]])),
  rec=w=>w==='MIX'?'МИКС':w.replace(/dž|Dž|DŽ|lj|Lj|LJ|nj|Nj|NJ/g,m=>({dž:'џ',Dž:'Џ',DŽ:'Џ',lj:'љ',Lj:'Љ',LJ:'Љ',nj:'њ',Nj:'Њ',NJ:'Њ'})[m]).replace(/[a-zđžćčš]/gi,c=>SL[c]??(SL[c.toLowerCase()]?.toUpperCase()??c));
export const uCirilicu=s=>String(s).replace(/<[^>]*>|&#?\w+;|Techno|Disco|RnB|Pop\b|Rock ’n’ roll|Hip-hop|Jazz|Metal|[a-zđžćčš]+/gi,m=>/^(<|&|Techno$|Disco$|RnB$|Pop$|Rock|Hip-hop|Jazz$|Metal$)/.test(m)?m:rec(m));
const STIL=`*{box-sizing:border-box;min-width:0}
[hidden]{display:none!important}
:host{display:block}
.okvir{color:#c3c8de;font:15px/1.4 'Inter Variable',Inter,system-ui,sans-serif;font-feature-settings:'locl' 0;color-scheme:dark;text-align:left}
button{margin:0;text-transform:none;letter-spacing:normal;font-feature-settings:inherit}
#T{margin-inline:auto}
/* W: sirina table, ista kao na sajtu; u, h: najveca kartica gore; B: veliko polje dole; d: kartica u njemu */
.okvir{--W:min(546px,100cqw);--u:min(calc(var(--W)*.27),136px,max(84px,(100dvh - 400px)/2));--h:var(--u);--B:calc(var(--W)*.28);--d:calc(var(--B)*.76)}
b,button{font-family:'Montserrat Alternates',sans-serif;font-weight:600}
#pauza::after{content:"";position:absolute;inset:-8px}
/* brojevi su u polju, kao u Osvajanju galaksije */
#brojke{position:absolute;inset:0 0 auto;height:52px;color:#9aa1bd;font-size:11px;line-height:1.25;letter-spacing:.3px;font-variant-numeric:tabular-nums}
#brojke>div{position:absolute;top:9px;text-align:center;left:50%;translate:-50% 0;white-space:nowrap}#brojke>div.desno{left:auto;right:13px;translate:none;text-align:right}
#brojke b{display:block;color:#fff;font-size:20px;line-height:1.1;letter-spacing:0}#brojke .desno b{font-size:15px;line-height:1.35}#brojke span{color:#c3c8de}
#pauza{position:absolute;left:11px;top:11px;background:#0a0d1a;border:1px solid #5a5f86;color:#fff;border-radius:10px;height:28px;padding:0 11px;font-size:12px;cursor:pointer}
#tekst{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}   
#T{position:relative;width:var(--W);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;cursor:pointer}
#red{position:relative;z-index:1;height:calc(var(--h)*2 + 79px);background:#0a0d1a;border:1px solid #ffffff33;border-radius:13px;overflow:hidden}
#dok{position:relative;z-index:2;height:calc(var(--B) + 13px)}
.polje{position:absolute;bottom:0;height:var(--B);background:#0a0d1a;border:1px solid #ffffff33;border-radius:16px}
/* veliko polje je u sredini, a sa svake strane po jedan kanal sa dvoje koji cekaju */
.polje.mali{--m:calc(((var(--W) - var(--B))/2 - 18px)*.45 + 20px);overflow:hidden;width:calc((100% - var(--B))/2 - 8px);height:var(--m);bottom:calc((var(--B) - var(--m))/2)}#levo{left:0}#desno{right:0}#veliko{left:calc(50% - var(--B)/2);width:var(--B)}
#linija{position:absolute;left:calc(50% - var(--B)/2);bottom:0;width:var(--B);height:var(--B);overflow:visible;z-index:5;pointer-events:none}#linija rect{fill:none;stroke:#e879c9;stroke-width:3.5;stroke-linecap:round;filter:drop-shadow(0 0 calc(2px + var(--n,0)*9px) #e879c9)}
#varnice{position:absolute;inset:0;width:100%;height:100%;z-index:15;pointer-events:none}
/* kljucni trenuci: svetlo u boji zanra i poskok table */
#sara{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#red{transition:background-color 1.6s}
#sjaj{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at var(--sx) var(--sy),var(--sb),transparent 68%)}
#sjaj.da{animation:sj .95s ease-out}@keyframes sj{0%{opacity:0}14%{opacity:var(--sj,.5)}100%{opacity:0}}
#red.bum{animation:bum .42s ease-out}@keyframes bum{25%{transform:scale(1.022)}60%{transform:scale(.995)}}
#red.trese{animation:trese .5s}@keyframes trese{15%{transform:translate(-5px,2px) rotate(-.5deg)}35%{transform:translate(5px,-2px) rotate(.5deg)}55%{transform:translate(-3px,1px)}75%{transform:translate(3px,0)}}
#red.mesa{animation:trese .5s 3}
.ime.nv.mix{z-index:120;font-size:calc(var(--W)*.15);animation:mx 1.7s both;text-shadow:0 0 30px #e879c9,0 3px 14px #0a0d1a}@keyframes mx{0%{opacity:0;scale:.2;rotate:-14deg}16%{opacity:1;scale:1.25;rotate:5deg}26%,78%{opacity:1;scale:1;rotate:-3deg}52%{scale:1.1;rotate:3deg}100%{opacity:0;scale:1.5}}
.tesno{position:absolute;left:50%;translate:-50% -50%;z-index:110;text-align:center;white-space:nowrap;pointer-events:none;font:600 calc(var(--W)*.082)/1.12 'Montserrat Alternates';color:#fff;text-shadow:0 0 22px #e879c9,0 3px 12px #0a0d1a;animation:tes 1.9s both}
.tesno span,.tesno i{display:inline-block;font-style:normal}.tesno span{animation:gura .55s var(--c) cubic-bezier(.3,1.5,.5,1) both}.tesno i{animation:drhti .22s var(--t) infinite alternate ease-in-out}
@keyframes gura{0%{opacity:0;transform:translateX(var(--x)) rotate(var(--o))}60%{opacity:1;transform:translateX(0) scaleX(.6) scaleY(1.3)}100%{transform:none}}
@keyframes drhti{0%{transform:translate(-.6px,1px) rotate(-3deg)}100%{transform:translate(.6px,-1.5px) rotate(3deg)}}
@keyframes tes{0%,86%{opacity:1;scale:1}100%{opacity:0;scale:.3 1.5}}
.ime.nv.nivo{font-size:calc(var(--W)*.135);animation-duration:2.2s}.ime.nv.nivo small{font-size:max(15px,.25em);margin-top:.5em}
#veliko.sleti{animation:sleti .5s ease-out}@keyframes sleti{0%{box-shadow:0 0 0 0 var(--vb)}100%{box-shadow:0 0 0 26px transparent}}
/* dim: sve gusci sto je kolona blize kraju */
#dim{position:absolute;z-index:6;left:calc(50% - var(--B)/2);bottom:0;width:var(--B);height:var(--B);pointer-events:none;opacity:var(--dim,0);transition:opacity .4s}
#dim i{position:absolute;top:12%;left:var(--l);width:calc(var(--B)*.2);aspect-ratio:1;border-radius:50%;background:radial-gradient(#f6d7ef,#e879c988 45%,#e879c900 70%);animation:dim 1.5s var(--c) infinite ease-out both}
@keyframes dim{0%{opacity:0;transform:scale(.3)}22%{opacity:.85}100%{opacity:0;transform:translate(var(--x),calc(var(--B)*-.42)) scale(1.9)}}
.k{position:absolute;left:0;top:0;width:var(--w);height:var(--v);border-radius:11px;overflow:hidden;background:color-mix(in srgb,var(--b) 40%,#0f1328);will-change:transform}
.k i{position:absolute;top:0;height:100%;aspect-ratio:1;left:50%;margin-left:calc(var(--v)/-2);background-size:600% 400%;transition:transform .2s}
.k.lv i{transform:scaleX(-1)}
#red .k{--w:var(--u);--v:var(--h);left:calc(var(--u)/-2);top:calc(var(--h)/-2);transition:opacity .25s,background-color .55s ease-out}
#dok .k{--w:var(--d);--v:var(--d);left:calc(var(--d)/-2);top:calc(var(--d)/-2);z-index:2}
/* u redu za cekanje su bez boje: muzika se otkrije tek u velikoj kartici */
#dok .mali .k{background:#1b2038}#dok .mali .k i{filter:saturate(.3) brightness(.66)}
#dok .mali .k.sled{background:#2b3154}#dok .mali .k.sled i{filter:saturate(.3) brightness(1)}/* sledeci je malo svetliji */
/* onaj koji je na redu je u jakim bojama; kad udje u red, vrati se u obicne */
.k{transition:background-color .55s ease-out}.k i{transition:transform .2s,filter .55s ease-out}
#dok .k.prvi,#sen .k,#red .k.vruc{background:color-mix(in srgb,var(--j) 74%,#0f1328)}#dok .k.prvi i,#sen .k i,#red .k.vruc i{filter:saturate(1.75) brightness(1.13)}
.k.vuce{z-index:9;filter:drop-shadow(0 8px 14px #000c)}
.k.ode{opacity:0}
.k.sp{background:var(--j);box-shadow:0 0 30px var(--j)}.k svg{position:absolute;inset:0;width:100%;height:100%;background:var(--j);animation:tr .5s .16s both}
@keyframes tr{0%{opacity:0}25%,100%{opacity:.86}}
#sen{position:absolute;pointer-events:none;opacity:0}#sen.ima{opacity:1;transition:opacity .12s}#sen .k{opacity:.92;z-index:60;outline:2.5px dashed #fff;outline-offset:2px}
#zn{position:absolute;left:0;top:0;pointer-events:none;font:600 13px/1 'Montserrat Alternates';color:#fff;white-space:nowrap;background:color-mix(in srgb,var(--b) 65%,#0a0d1a);border-radius:20px;padding:5px 9px;z-index:7}
.ime{position:absolute;z-index:99;display:flex;flex-direction:column;align-items:center;translate:-50% -50%;pointer-events:none;font:600 clamp(20px,calc(var(--u)*.25),32px)/1 'Montserrat Alternates';color:#fff;white-space:nowrap;text-shadow:0 2px 12px #0a0d1a,0 0 6px #0a0d1a,0 0 26px var(--j,#0a0d1a);animation:im 1.15s .1s both}.ime small{font-size:.66em;margin-top:.25em}
@keyframes im{0%{opacity:0;scale:.4}14%{opacity:1;scale:1.22}24%,70%{opacity:1;scale:1}100%{opacity:0;margin-top:-14px}}
.ime.nv{left:50%;top:calc(50% + 22px);animation-duration:1.7s;font-size:34px}.ime.nv small{font-size:.5em}
button:focus-visible{outline:2px solid #e8ecff;outline-offset:2px}
#prozor{position:absolute;inset:0 0 -3px;z-index:20;background:#0a0d1aee;border-radius:13px;display:grid;place-content:safe center;overflow-y:auto;justify-items:center;text-align:center;gap:7px;padding:12px;cursor:default}
#prozor[hidden]{display:none!important}#prozor p{margin:0;max-width:38ch;font-size:clamp(13px,2.6vw,15px);line-height:1.35}#prozor b{font-size:36px;color:#fff;line-height:1.05}#prozor strong{color:#fff}
#prozor button{background:#e879c9;color:#1b0f24;border:0;border-radius:30px;min-height:44px;padding:0 28px;font-size:16px;margin-top:4px;cursor:pointer}
#prozor button.drugo{background:none;border:1px solid #5a5f86;color:#fff}
/* kraj partije: ekipa plese, pa rezultat */
.ekipa{display:flex;align-items:flex-end;justify-content:center;gap:calc(var(--W)*.016);height:calc(var(--W)*.285);margin-bottom:6px}
.ekipa .lik{--k:calc(var(--W)*.13);margin:0;border-radius:14px;cursor:default;animation:plese .62s var(--c) infinite alternate ease-in-out}.ekipa .lik:nth-child(2),.ekipa .lik:nth-child(4){--k:calc(var(--W)*.18)}.ekipa .lik:nth-child(3){--k:calc(var(--W)*.245)}
@keyframes plese{0%{transform:translateY(0) rotate(-3.5deg)}50%{transform:translateY(-9%) rotate(0)}100%{transform:translateY(0) rotate(3.5deg)}}
dialog{--W:min(410px,100vw - 72px);margin:auto;border:1px solid #5a5f86;border-radius:20px;color:#fff;box-shadow:0 24px 100px #0008;overflow:hidden auto}dialog::backdrop{background:#0a0d1acc;backdrop-filter:blur(7px)}
dialog h2{margin:0;font:600 22px/1.25 'Montserrat Alternates';color:#fff}dialog p{margin:0}dialog button{font:600 14.5px/1.3 'Montserrat Alternates',sans-serif;cursor:pointer}
.dx{width:38px;height:38px;padding:0;border-radius:50%;border:1px solid #5a5f86;background:none;color:#fff;font:400 22px/1 Inter,Arial,sans-serif!important}
#krajd{width:min(470px,100vw - 28px);max-height:90dvh;padding:34px 30px 30px;background:radial-gradient(circle at 50% 22%,#3a1f4a,#141831 62%);text-align:center}#krajd .dx{position:absolute;right:14px;top:14px;z-index:2}
#krajd p{margin:8px 0 20px;font-size:14px;color:#c3c8de}#krajd .glavno{display:block;width:100%;min-height:46px;margin-top:10px;border:0;border-radius:999px;background:#e879c9;color:#1b0f24}
.note{position:absolute;inset:0;overflow:hidden;pointer-events:none}.note i{position:absolute;bottom:-30px;left:var(--l);color:var(--j);font:normal var(--v)/1 sans-serif;animation:leti var(--t) var(--c) 2 ease-out both}@keyframes leti{0%{transform:none;opacity:0}12%{opacity:1}100%{transform:translate(var(--x),-460px) rotate(var(--x2));opacity:0}}
#krajd h2.rek{font-size:clamp(25px,calc(var(--W)*.085),35px);text-shadow:0 0 24px #e879c9,0 2px 10px #0a0d1a;animation:rek 1s ease-in-out infinite alternate}@keyframes rek{0%{transform:rotate(-2deg) scale(1)}100%{transform:rotate(2deg) scale(1.06)}}
#krajd b.zbir{display:block;font-size:clamp(48px,calc(var(--W)*.17),70px);line-height:1;margin-top:10px}
/* pocetni ekran: galerija likova u jakim bojama, dva reda klize jedan mimo drugog */
#prozor.pocetak{display:flex;flex-direction:column;align-items:center;padding:0;gap:0;overflow:hidden;background:#0a0d1a}
.traka{--k:calc(var(--W)*.305);flex:none;width:100%;height:calc(var(--k) + 8px);overflow:hidden}
.niz{display:flex;width:max-content;animation:klizi 46s linear infinite}.traka+.traka .niz{animation-direction:reverse;animation-duration:54s}@keyframes klizi{to{transform:translateX(-50%)}}
.lik{position:relative;flex:none;width:var(--k);height:var(--k);margin:0 8px 8px 0;border-radius:16px;overflow:hidden;cursor:pointer;background:color-mix(in srgb,var(--j) 74%,#0f1328);transition:background-color .35s}
.lik i{position:absolute;inset:0;background-size:600% 400%;filter:saturate(1.75) brightness(1.13)}.lik.lv i{transform:scaleX(-1)}
.lik span{position:absolute;left:50%;bottom:9px;translate:-50% 0;font:600 13px/1 'Montserrat Alternates';color:#fff;white-space:nowrap;background:color-mix(in srgb,var(--j) 60%,#0a0d1a);border-radius:20px;padding:5px 10px;opacity:0;transition:opacity .25s}
.lik.skok{animation:skok .6s ease-out}.lik.skok span,.lik:hover span{opacity:1}@keyframes skok{30%{transform:translateY(-5%) scale(1.07) rotate(-3deg)}62%{transform:scale(.97) rotate(2deg)}}
.ispod{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:4px 16px 8px}.ispod p{color:#c3c8de}.dugmad{display:flex;gap:10px}
kbd{font:600 12px 'Montserrat Alternates';border:1px solid #5a5f86;border-radius:5px;padding:1px 6px;color:#fff}
.mis{display:none}@media(hover:hover) and (pointer:fine){.mis{display:block}.prstom{display:none}}
#prozor p.mis{max-width:none}@media(max-width:400px){#prozor h2{display:none}#prozor{gap:5px;padding-block:8px}#prozor ol{gap:4px;line-height:1.3}}
@media(max-width:350px){#prozor{gap:4px;padding:8px}#prozor h2{display:none}#prozor button{padding:0 18px}}
#prozor h2{margin:0;font:600 20px/1.2 'Montserrat Alternates';color:#fff}#prozor ol{margin:2px 0;padding:0;list-style:none;counter-reset:k;text-align:left;max-width:410px;display:grid;gap:clamp(5px,1.6vw,9px);font-size:clamp(13px,2.6vw,15px);line-height:1.35}
#prozor li{counter-increment:k;position:relative;padding-left:30px}#prozor li::before{content:counter(k);position:absolute;left:0;top:0;width:20px;height:20px;border-radius:50%;background:#2c3254;color:#fff;font:600 11px/20px 'Montserrat Alternates';text-align:center}#prozor .roze{color:#e879c9}
#T:has(#prozor:not([hidden])) #linija,#T:has(#prozor:not([hidden])) #dim{visibility:hidden}.dugmad button{white-space:nowrap}
#T:has(#prozor:not([hidden])){touch-action:pan-y}   /* dok se ne igra, prstom moze da se pomera strana */
@media (prefers-reduced-motion:reduce){.niz,.lik.skok,.ekipa .lik,.rek,.note i,.k svg,.tesno *,#dim i,#red,#veliko.sleti{animation:none!important}}`;
const TELO=`<div id="T"><div id="red"><canvas id="sara"></canvas><div id="sjaj"></div><div id="brojke"><div><b id="poeni">0</b>rekord <span id="rekord">0</span></div><div class="desno"><b>Nivo <span style="color:#fff" id="nivo">1</span></b>još <span id="ukolu">0</span></div><button id="pauza">Pauza</button></div><div id="sen"></div></div><div id="dok"><div class="polje mali" id="levo"></div><div class="polje mali" id="desno"></div><div class="polje" id="veliko"></div><svg id="linija"><rect x="1" y="1" rx="15" pathLength="100" stroke-dasharray="0 200"/></svg><div id="dim"></div><div id="zn" hidden></div></div><canvas id="varnice"></canvas><div id="prozor" role="dialog"></div></div>
<div id="tekst" aria-live="polite"></div>
<dialog id="krajd" aria-labelledby="krajh"></dialog>`;

/** el: mesto za tablu; celina: cela igra sa zaglavljem (hvata tastaturu); naDeljenje(rezultat, javi) otvara deljenje. */
export function pokreni(el,{cir,kljuc,celina,naDeljenje}){
const domacin=document.createElement('div'),kor=domacin.attachShadow({mode:'open'}),pis=s=>cir?uCirilicu(s):String(s);
kor.innerHTML=`<style>${STIL}</style><div class="okvir">${pis(TELO)}</div>`;el.replaceChildren(domacin);
const fokus=()=>celina.focus({preventScroll:true}),uFokusu=()=>celina.contains(document.activeElement);let krug=0,vidi=true;
const SLEDECIH=4, MESTA=6;                                    // koliko se narednih vidi dole; koliko ljudi staje u jedan red gore
const PUNI=8600, PO_NIVOU=.928, NAJBRZE=2000;                 // za koliko ms se linija zatvori; brze sa svakim nivoom
const VRATI=.4;                                               // koliko linije vrati ubacivanje; spajanje je vrati na nulu
const ZGODNIH=.8;                                             // koliko cesto izadje neko ko bas odgovara nekome gore
const pocetno=n=>Math.min(8,4+2*n), zanrovi=n=>Math.min(8,2+n);   // nivo 1: 6 ljudi i 3 zanra, a na svakom sledecem po jedan novi, do osam na sestom
const IVICA=.5;                                               // velicina kartice na krajevima oka (u sredini je 1)
const BOJE=['#6c8fdc','#c673b8','#cfa955','#4caa98','#d4735a','#8fbf4a','#7a52da','#b8324a'], ZANR=['Techno','Pop','Disco','RnB','Rock ’n’ roll','Hip-hop','Jazz','Metal'];
// broj lika: [mesto na slikama ekipa-0 do ekipa-4, po 6 u redu; kuda gleda na crtezu, 1 = udesno; pomeraj isecka da lice bude u sredini]
const LIKOVI={1:[0,0,0],2:[1,1,0],3:[2,0,-.13],4:[3,0,0],6:[5,1,0],8:[6,1,0],9:[7,1,.1],10:[8,1,0],15:[10,1,0],16:[11,1,0],17:[12,1,.15],19:[14,1,.12],21:[15,0,-.12],22:[16,0,0],23:[17,1,0],24:[18,1,0],26:[19,1,0],28:[20,0,0],30:[21,1,0],31:[22,0,0]};
const JAKE=['#4f86ff','#ff55cf','#ffc62e','#22dcb0','#ff7440','#a4e635','#8a4dff','#f0244e'];     // iste boje, samo jace: za trenutke kad se nesto desi
const miran=matchMedia('(prefers-reduced-motion:reduce)').matches;
const VREDI=n=>[0,0,20,60,150,300,500][n]??500+250*(n-6);      // 2: 20, 3: 60, 4: 150... i puta broj karike u lancu
const $=i=>kor.getElementById(i), slucaj=n=>Math.random()*n|0, T=$('T'), R=$('red'), D=$('dok');
let red=[[],[]],dok=[],poeni,nivo,linija,tece=false,kraj=true,prst=null,kur=null,vuce=null,spil=[],rekord=0,skupio,lanac,uvod,partija=0,W,H,CW,CH,DW,smena=false,zadnja,mirno=0,mix=0,S2,MT=0,SR=0,sara=null,razlet=false,tesno=-1,najavljeno=false,strana=1,B,varnice=[],C,X2,zebnja=0,faza=0;   // mirno: do tada se ne pokazuje senka sledeceg
try{rekord=+localStorage.getItem(kljuc+'-rekord')||0}catch{}
const kazi=t=>$('tekst').textContent=pis(t), mod=x=>x-Math.floor(x);
function mere(){W=R.clientWidth;H=R.clientHeight;SR=H/2+22;const p=document.createElement('div');p.style.cssText='position:absolute;width:var(--u);height:var(--h)';R.append(p);CW=p.offsetWidth;CH=p.offsetHeight;p.remove();B=$('veliko').offsetWidth;DW=B*.76;MT=$('levo').offsetTop+1;const r=$('linija').firstChild;r.setAttribute('width',B-2);r.setAttribute('height',B-2);C=$('varnice');X2=C.getContext('2d');const g=Math.min(2,devicePixelRatio||1);C.width=T.clientWidth*g;C.height=T.clientHeight*g;X2.setTransform(g,0,0,g,0,0);const c=$('sara');S2=c.getContext('2d');c.width=W*g;c.height=H*g;S2.setTransform(g,0,0,g,0,0)}
/* dva reda u obliku oka: gornji je 0, donji 1, a t ide od levog kraja (0) do desnog (1). Niko se ne pomera dok ga igrac ne pomeri. */
var INT=IVICA+(1-IVICA)*2/Math.PI;
function tacka(r,t){
  const si=Math.sin(Math.PI*Math.max(0,Math.min(1,t))),s=IVICA+(1-IVICA)*si,put=(IVICA*t+(1-IVICA)*(1-Math.cos(Math.PI*t))/Math.PI)/INT;
  const rub=CW*IVICA/2+5,sir=W-2*rub;
  return{x:rub+sir*put,y:SR+(r?1:-1)*(CH/2+7)*s*Math.min(1,si*2.6),s,razmak:sir*s/INT};
}
// j-ti od m ljudi u redu r: stoje jedno uz drugo, oko sredine
function mesto(r,j,m){
  const d=Math.min(1/Math.max(m,1),CW*1.05*INT/(W-CW*IVICA-10)),p=tacka(r,.5+(j-(m-1)/2)*d);p.s=Math.min(p.s,p.razmak*d*.96/CW);p.y=SR+(r?1:-1)*(CH/2*p.s+4);return p;
}
const svi=()=>red.flat().filter(q=>!q.ode);
function covek(b,gde){
  if(!spil.length)spil=Object.keys(LIKOVI).sort(()=>Math.random()-.5);
  const lik=+spil.pop(),[m,g,p]=LIKOVI[lik],e=document.createElement('div');
  e.className='k';e.style.setProperty('--b',BOJE[b]);e.style.setProperty('--j',JAKE[b]);
  e.innerHTML=`<i style="background-image:url(${SLIKE}-${b}.webp);background-position:${m%6*20}% ${(m/6|0)*100/3}%"></i>`;
  gde.append(e);return{b,e,g,p,lik,s:0,x:null,y:null};
}
function gledaj(q,d){if(q.d===d)return;q.d=d;const okr=q.g!==d;q.e.classList.toggle('lv',okr);q.e.firstChild.style.translate=''}
// naredni stizu naizmenicno sleva i zdesna, a onaj koji je na redu stoji u sredini. Cesto odgovara nekome gore: ista muzika, a gleda na drugu stranu
function napravi(){
  // ko fali: za svakog gore i dole koji jos nema para, neko iste muzike ko gleda na drugu stranu
  const F=[];for(const o of[...svi(),...dok]){const r=F.findIndex(f=>f.b===o.b&&f.d===o.d);if(r>=0)F.splice(r,1);else F.push({b:o.b,d:1-o.d})}
  let b,d,i=0;do{if(F.length&&Math.random()<(svi().length<5?1:ZGODNIH)){({b,d}=F[slucaj(F.length)])}else{b=slucaj(zanrovi(nivo));d=slucaj(2)}}while(b===zadnja&&i++<2);
  zadnja=b;const q=covek(b,D);gledaj(q,d);q.str=strana=-strana;$(strana<0?'levo':'desno').append(q.e);q.e.firstChild.style.backgroundImage=`url(${SLIKE}-0.webp)`;return q;   // svi isti list, da ni nijansa sive ne oda muziku

}
function dopuni(){
  const t=performance.now();let i=0;
  while(dok.length<=SLEDECIH){const q=napravi();q.ulaz={t:t+140+90*i++,v:slucaj(4)};dok.push(q)}
  const q=dok[0];if(q&&!q.skok){q.skok=t;q.ulaz=null;q.e.style.cssText+=';background:#232844';q.e.firstChild.style.filter='saturate(.3) brightness(.9)';q.e.firstChild.style.backgroundImage=`url(${SLIKE}-${q.b}.webp)`;D.append(q.e);void q.e.offsetWidth;q.e.style.background='';q.e.firstChild.style.filter='';const v=$('veliko');v.style.setProperty('--vb',JAKE[q.b]);v.classList.remove('sleti');setTimeout(()=>{if(dok[0]!==q)return;v.classList.add('sleti');const[x,y]=centar(v);prskaj(x,y+B*.3,[JAKE[q.b],'#fff'],12,.6)},430)}
}
// varnice: stubici kao na radiju, tackice i note
const centar=e=>{const a=e.getBoundingClientRect(),b=T.getBoundingClientRect();return[a.left+a.width/2-b.left,a.top+a.height/2-b.top]};
function prskaj(x,y,boje,n,jako=1){
  if(miran)return;for(let i=0;i<n;i++){const u=Math.random()*Math.PI*2,v=(.08+Math.random()*.3)*jako;varnice.push({x,y,vx:Math.cos(u)*v,vy:Math.sin(u)*v-.12*jako,b:boje[i%boje.length],z:1,tr:600+Math.random()*700,o:slucaj(5),r:2+Math.random()*3.5,u:Math.random()*6})}
}
function crtajVarnice(dt,t){
  const w=T.clientWidth,h=T.clientHeight;if(!varnice.length){if(C.ima){X2.clearRect(0,0,w,h);C.ima=0}return}
  C.ima=1;X2.clearRect(0,0,w,h);
  varnice=varnice.filter(c=>(c.z-=dt/c.tr)>0);
  for(const c of varnice){c.vy+=dt*.00042;c.x+=c.vx*dt;c.y+=c.vy*dt;c.u+=dt*.006;X2.globalAlpha=Math.min(1,c.z*2);X2.fillStyle=c.b;
    if(c.o<2){const v=c.r*(2+2.4*Math.abs(Math.sin(c.u*2)));X2.fillRect(c.x-c.r/2,c.y-v/2,c.r,v)}else if(c.o<4){X2.beginPath();X2.arc(c.x,c.y,c.r*.8,0,7);X2.fill()}else{X2.font=`${c.r*5}px sans-serif`;X2.fillText('♪',c.x,c.y)}}
  X2.globalAlpha=1;
}
// svaki nivo ima saru jednog zanra: pojavi se iza ljudi, smiri se i nestane, a tabla zadrzi jedva primetnu nijansu
const SARE=[0,3,4,5,6,7,2,1];      // zanr koji tada stize; sedmi i osmi su disko i pop, pa ispocetka
function novaSara(){const z=SARE[(nivo-1)%SARE.length];R.style.backgroundColor=`color-mix(in srgb,${BOJE[z]} 7%,#0a0d1a)`;sara=miran?null:{z,t:performance.now()}}
const crtajSaru=[
  (g,t)=>{for(let i=0;i<7;i++){const p=(t/5200+i/7)%1;g.globalAlpha*=1;g.save();g.globalAlpha*=Math.sin(Math.PI*p);g.beginPath();g.ellipse(W/2,H/2,p*W*.62,p*W*.42,0,0,7);g.stroke();g.restore()}},
  (g,t)=>{const d=W/17;for(let y=d/2,r=0;y<H;y+=d,r++)for(let x=d/2+(r%2)*d/2;x<W;x+=d){const v=.5+.5*Math.sin(t/520+x*.016+y*.022);g.beginPath();g.arc(x,y,d*(.05+.15*v*v),0,7);g.fill()}},
  (g,t)=>{for(let k=0;k<7;k++){const n=10+k*5,r=.1+k*.085,v=W*(.012+k*.0035);for(let j=0;j<n;j++){const a=j/n*6.2832+k*.37+t/9000*(k%2?-1:1),x=W/2+Math.cos(a)*W*r,y=H/2+Math.sin(a)*W*r*.72;g.save();g.globalAlpha*=.15+.85*Math.abs(Math.sin(t/620+j*2.1+k*1.3))**2;g.translate(x,y);g.rotate(a);g.beginPath();g.roundRect(-v*.36,-v/2,v*.72,v,v*.18);g.fill();g.restore()}}},
  (g,t)=>{for(let i=0;i<8;i++){g.save();g.globalAlpha*=.4+.6*Math.sin(Math.PI*(i+.5)/8);g.beginPath();for(let x=-8;x<=W+8;x+=8){const y=H*(i+.5)/8+Math.sin(x*6.5/W+t/900+i*.5)*H*.055*(1+.5*Math.sin(t/1300+i));x<0?g.moveTo(x,y):g.lineTo(x,y)}g.stroke();g.restore()}},
  (g,t)=>{const k=W/18;for(let i=0;i<6;i++){g.save();g.globalAlpha*=.45+.55*Math.sin(Math.PI*(i+.5)/6);g.beginPath();const po=(t/26*(i%2?1:-1))%(2*k);for(let j=-3;j<23;j++){const x=j*k+po,y=H*(i+.5)/6+(Math.abs(j)%2?1:-1)*H*.045*(1+.55*Math.sin(t/310+i*1.3));j<-2?g.moveTo(x,y):g.lineTo(x,y)}g.stroke();g.restore()}},
  // hip-hop: ploca koju di-dzej vrti napred-nazad
  (g,t)=>{const u=Math.sin(t/420)*.9+Math.sin(t/1700)*.8;for(let i=0;i<9;i++){const r=W*(.1+i*.055);g.save();g.globalAlpha*=.45+.55*((i%3)/2);for(let k=0;k<3;k++){const a=u*(i%2?1:.7)+i*.5+k*2.094;g.beginPath();g.ellipse(W/2,H/2,r,r*.72,0,a,a+1.35);g.stroke()}g.restore()}},
  // jazz: lagane spirale
  (g,t)=>{for(const[x,y,k,z]of[[.17,.3,1,1],[.83,.7,1,-1],[.82,.2,.62,1],[.16,.84,.62,-1],[.5,.5,1.25,1]]){g.beginPath();for(let a=0;a<15;a+=.25){const r=a*W*.0098*k,u=z*(a+t/1500),px=W*x+Math.cos(u)*r,py=H*y+Math.sin(u)*r;a?g.lineTo(px,py):g.moveTo(px,py)}g.stroke()}},
  // metal: siljci koji udaraju iz sredine
  (g,t)=>{for(let i=0;i<4;i++){const n=18,p=(t/2600+i/4)%1;g.save();g.globalAlpha*=Math.sin(Math.PI*p);g.beginPath();for(let k=0;k<=n*2;k++){const a=k/n*Math.PI+i*.17,r=W*(.1+p*.52)*(k%2?.78:1.06+.07*Math.sin(t/90+k));const x=W/2+Math.cos(a)*r,y=H/2+Math.sin(a)*r*.74;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.restore()}}
];
function pozadina(t){
  if(!sara)return;const p=Math.max(0,t-sara.t);S2.clearRect(0,0,W,H);if(p>7200){sara=null;return}
  const a=Math.min(1,p/900)*(p<2800?1:Math.max(0,1-(p-2800)/4400))**1.5;
  S2.globalAlpha=Math.max(0,a)*.34;S2.strokeStyle=S2.fillStyle=BOJE[sara.z];S2.lineWidth=2;S2.lineJoin=S2.lineCap='round';crtajSaru[sara.z](S2,p);
}
function opali(e,k){e.classList.remove('bum','trese','mesa');void e.offsetWidth;e.classList.add(k)}
const naCem=()=>Math.max(NAJBRZE,PUNI*PO_NIVOU**(nivo-1));
function napuniKolo(){
  const n=pocetno(nivo)/2,z=zanrovi(nivo),red0=[...Array(z).keys()].sort(()=>Math.random()-.5);red=[[],[]];let i=0;
  for(const x of red)for(let j=0;j<n;j++){let b;do b=i<z?red0[i]:slucaj(z);while(j&&x[j-1].b===b&&i>=z);i++;const q=covek(b,R);gledaj(q,slucaj(2));x.push(q)}
}
const TALAS=`<svg viewBox="0 0 40 74" preserveAspectRatio="none">${[0,1,2,3,4].map(i=>{const v=14+50*Math.abs(Math.sin(i*1.3+.6));return`<rect x="${i*8+2}" y="${37-v/2}" width="3.8" height="${v}" fill="#fff"/>`}).join('')}</svg>`;
// dvoje iste muzike jedno do drugog u istom redu, gledaju se: izlaze oni i svi iste muzike uz njih
function trazi(karika){
  for(const r of[0,1])for(let x=red[r],i=0;i+1<x.length;i++){
    const a=x[i],b=x[i+1];if(a.ode||b.ode||a.b!==b.b||!a.d||b.d)continue;
    let p=i,k=i+1;while(p&&!x[p-1].ode&&x[p-1].b===a.b)p--;while(x[k+1]&&!x[k+1].ode&&x[k+1].b===a.b)k++;
    const g=x.slice(p,k+1),m=g.length,dobio=VREDI(m)*karika,t=mesto(r,(p+k)/2,x.length);
    mirno=performance.now()+1480;
    g.forEach(q=>{q.ode=true;q.e.classList.add('sp');q.e.insertAdjacentHTML('beforeend',TALAS)});
    linija=0;const J=JAKE[a.b],sj=$('sjaj');sj.style.animationDuration='';sj.style.setProperty('--sx',t.x+'px');sj.style.setProperty('--sy',t.y+'px');sj.style.setProperty('--sb',J);sj.style.setProperty('--sj',Math.min(.75,.28+m*.07+karika*.08));sj.classList.remove('da');void sj.offsetWidth;sj.classList.add('da');
    opali(R,karika>1||m>3?'trese':'bum');const sad=performance.now();svi().forEach(q=>q.hop=sad+120+Math.hypot(q.x-t.x,q.y-t.y)*.9);
    setTimeout(()=>{for(let j=p;j<=k;j++){const z=mesto(r,j,x.length);prskaj(z.x,z.y,karika>1?[...JAKE,'#fff']:[J,J,'#fff'],14+m*3+karika*6,.8+m*.1+karika*.15)}},180);
    const e=document.createElement('div');e.className='ime';e.style.setProperty('--j',J);if(m>2||karika>1)e.style.fontSize=Math.min(46,24+m*4+karika*4)+'px';e.style.left=Math.max(CW*.6,Math.min(W-CW*.6,t.x))+'px';e.style.top=t.y+'px';e.innerHTML=`<span>${ZANR[a.b]}</span><small>+${dobio}${karika>1?` ${pis('· zaredom')} ×${karika}`:''}</small>`;R.append(e);setTimeout(()=>e.remove(),1300);
    plus(dobio);skupio=Math.max(skupio,m);lanac=Math.max(lanac,karika);
    if(uvod<2){uvod=2;kazi('Tako! Isprazni oba reda i prelaziš na sledeći nivo.')}else kazi(karika>1?`Nizovi zaredom! Poeni puta ${karika}.`:m>3?`Izašlo ih je ${m}!`:'');
    const ja=partija;setTimeout(()=>g.forEach(q=>q.e.classList.add('ode')),900);
    setTimeout(()=>{if(ja!==partija)return;red[r]=red[r].filter(q=>!g.includes(q));g.forEach(q=>q.e.remove());
      if(!red[0].length&&!red[1].length)return predji();setTimeout(()=>{if(ja===partija){if(!trazi(karika+1))popunjen();crtaj()}},330)},1130);
    crtaj();trazi(karika);return true;
  }
  return false;
}
function plus(p){poeni+=p;if(poeni>rekord){rekord=poeni;try{localStorage.setItem(kljuc+'-rekord',rekord)}catch{}}}
function predji(){
  smena=true;linija=0;const sj=$('sjaj');sj.style.cssText='--sx:50%;--sy:56%;--sb:#e879c9;--sj:.42;animation-duration:2.2s';sj.classList.remove('da');void sj.offsetWidth;sj.classList.add('da');for(let i=0;i<6;i++)setTimeout(()=>{prskaj(W*(i%2?.85:.15),H*.75,[BOJE[0],'#9a82c8',BOJE[1],'#c3c6e2'],26,1.5)},i*190);const dobio=200*nivo;plus(dobio);nivo++;const nov=zanrovi(nivo)>zanrovi(nivo-1),ja=partija;
  // veliki natpis i potres kao za MIX, pa se nova ekipa iz sredine zavrti i razleti na svoja mesta
  const z=zanrovi(nivo)-1,e=document.createElement('div');e.className='ime nv mix nivo';e.innerHTML=`<span>${pis('NIVO')} ${nivo}!</span><small>+${dobio}${nov?` · ${pis('stiže')} <b style="color:${BOJE[z]}">${ZANR[z]}</b>`:''}</small>`;R.append(e);setTimeout(()=>e.remove(),2250);
  crtaj();kazi('Oba reda su prazna!');opali(R,'mesa');
  setTimeout(()=>{if(ja!==partija)return;linija=0;napuniKolo();novaSara();
    novoMesanje(svi());svi().forEach(q=>{q.s=0;q.x=W/2;q.y=SR});mix=performance.now();razlet=true;crtaj()},1050);
  setTimeout(()=>{if(ja!==partija)return;mix=0;razlet=false;smiri();opali(R,'bum');prskaj(W/2,SR,[BOJE[0],'#9a82c8','#e879c9','#c3c6e2'],30,1.9);kazi(nov?`Novi ljudi, a među njima i ${ZANR[z]}.`:'Novi ljudi, i stižu brže.')},2290);
  setTimeout(()=>{if(ja===partija)smena=false},2700);
}
// red i mesto u njemu, prema tacki na ekranu
function gde(x,y){const r=y<SR?0:1,X=red[r];let g=0;X.forEach((q,j)=>{if(mesto(r,j,X.length).x<x)g=j+1});return{r,g}}
const puno=r=>red[r].filter(q=>!q.ode).length>=MESTA;
// mesanje: u je mesto osobe u igri (0 do 2 pi), m vreme (0 do 1), sm smer (1 ili -1), i redni broj. Vrsta se bira nasumicno, nikad ista dvaput zaredom
const MESANJA=[
  (u,m,sm)=>{const a=u+sm*m*m*9,r=.55+.45*Math.cos(m*Math.PI);return{x:Math.cos(a)*.33*r,y:Math.sin(a)*.27*r,o:1}},                                  // krug
  (u,m,sm)=>{const a=u+sm*m*6.5;return{x:Math.sin(a)*.35,y:Math.sin(2*a)*.23,o:0,n:Math.cos(a)*16}},                                                // osmica
  (u,m,sm,i)=>{const g=i%2?1:-1;return{x:sm*g*Math.sin(m*Math.PI*3)*.25+(u/6.283-.44)*.34,y:g*.2,o:0,n:sm*g*Math.cos(m*Math.PI*3)*14}},             // levo-desno, redovi jedan mimo drugog
  (u,m,sm)=>{const a=u+sm*m*7.5,d=Math.sin(a);return{x:Math.cos(a)*.37,y:d*.13,o:0,s:.74+.34*d,z:20+d*15|0}},                                       // ringispil, blizi su veci
  (u,m,sm,i)=>{const a=m*Math.PI*4-u*.9;return{x:sm*(u/6.283-.44)*.78*Math.cos(m*Math.PI*2),y:Math.sin(a)*.25,o:0,n:Math.cos(a)*18}}                // talas koji se prevrne na drugu stranu
];
let vrsta=-1,smer=1;
function novoMesanje(L){let v;do v=slucaj(MESANJA.length);while(v===vrsta);vrsta=v;smer=slucaj(2)?1:-1;L.forEach((q,i)=>{q.ug=i/L.length*Math.PI*2;q.rb=i;q.okr=(i%2?-1:1)*360;q.e.classList.add('vruc')})}
const smiri=()=>svi().forEach(q=>q.e.classList.remove('vruc'));
// red se napunio, a niko se ne spaja: MIX. Svi se izmesaju i ravnomerno rasporede. Ako ih je toliko da bi red opet bio pun, kraj je
function popunjen(){
  if(kraj||smena||red.flat().some(q=>q.ode)||!(puno(0)||puno(1)))return;
  const L=svi(),ja=partija;
  if(Math.ceil(L.length/2)>=MESTA){zavrsi('Previše ih je, ni mix više ne pomaže.');return}
  smena=true;linija=0;if(najavljeno)return mesaj();
  // samo prvi put u partiji ide i natpis: slova se naguraju s obe strane, a ljudi u punom redu se guraju
  najavljeno=true;tesno=puno(0)?0:1;const koji=tesno?'u donjem redu':'u gornjem redu';kazi(`Postaje tesno ${koji}!`);
  const n=document.createElement('div');n.className='tesno';n.setAttribute('aria-hidden','true');n.style.top=(tesno?36:77)+'%';
  n.innerHTML=['Postaje tesno',koji].map(pis).map((l,a)=>`<div>${[...l].map((c,i)=>`<span style="--x:${(i<l.length/2?-1:1)*(W*.5+slucaj(60))}px;--o:${slucaj(80)-40}deg;--c:${a*.2+Math.abs(i-l.length/2)*.035}s;--t:${-slucaj(9)*.04}s"><i>${c===' '?'&nbsp;':c}</i></span>`).join('')}</div>`).join('');
  R.append(n);setTimeout(()=>{n.remove();if(ja===partija){tesno=-1;mesaj()}},1900);
}
function mesaj(){
  const L=svi(),ja=partija;mix=performance.now()+260;kazi('Red je pun, pa se svi mešaju!');
  novoMesanje(L);
  const e=document.createElement('div');e.className='ime nv mix';e.innerHTML=`<span>${pis('MIX')}!</span>`;R.append(e);setTimeout(()=>e.remove(),1750);
  setTimeout(()=>{if(ja===partija)opali(R,'mesa')},120);for(let i=0;i<4;i++)setTimeout(()=>{if(ja===partija)prskaj(W/2,SR,[BOJE[0],'#9a82c8','#e879c9','#c3c6e2'],16,1.5)},260+i*260);
  setTimeout(()=>{if(ja!==partija)return;
    // novi raspored, ali tako da se niko ne spoji sam od sebe
    let N,n=0;const sam=x=>x.some((q,i)=>x[i+1]&&q.b===x[i+1].b&&q.d&&!x[i+1].d);
    do{const M=[...L];for(let i=M.length;i>1;){const j=slucaj(i--);[M[i],M[j]]=[M[j],M[i]]}const pola=Math.ceil(M.length/2);N=[M.slice(0,pola),M.slice(pola)];if(slucaj(2))N.reverse()}while(N.some(sam)&&n++<200);
    red=N;mix=0;smiri();if(kur)kur.g=Math.ceil(red[kur.r].length/2);crtaj();
    setTimeout(()=>{if(ja!==partija)return;smena=false;mirno=0;trazi(1);kazi('Nastavi, sad opet ima mesta.');crtaj()},420);
  },1500);
}
// nista ne ulazi naslepo: ako se predlog jos ne vidi, prvi pritisak ga samo pokaze
const pokazi=()=>{if(performance.now()>=mirno)return false;mirno=0;return true};
function ubaci(m){
  if(!tece||smena||!m||!dok.length||!svi().length)return;   // poslednji par vec izlazi: nivo je gotov
  if(puno(m.r)){kazi(`Taj red je pun, staje ih ${MESTA}. Probaj drugi.`);return}
  const q=dok.shift(),r=q.e.getBoundingClientRect(),z=R.getBoundingClientRect();
  q.e.classList.remove('prvi','vuce');q.e.style.opacity=1;R.append(q.e);q.s=.9;q.x=r.left+r.width/2-z.left;q.y=r.top+r.height/2-z.top;q.nov=performance.now();linija=Math.max(0,linija-VRATI);red[m.r].splice(m.g,0,q);
  if(uvod===0){uvod=1;kazi('Niz nastaje samo kad se dvoje fanova istog žanra gledaju.')}else kazi('');
  dopuni();mirno=performance.now()+180;const spoj=trazi(1);crtaj();
  if(!spoj)popunjen();
}
function crtaj(){$('poeni').textContent=poeni;$('nivo').textContent=nivo;$('ukolu').textContent=svi().length;$('rekord').textContent=rekord}
let pre=0;
function kadar(t){
  const dt=Math.min(100,t-pre);pre=t;krug=requestAnimationFrame(kadar);if(!W||!vidi)return;const k=1-Math.exp(-dt/80);
  if(tece&&!smena){
    linija+=dt/naCem();if(linija>=1)zavrsi('Roze linija se zatvorila.');
  }
  // senka pokazuje gde bi prvi usao, a red se za nju razmakne
  const cilj=tece&&!smena&&dok[0]?vuce?vuce.p&&gde(vuce.p.x,vuce.p.y):prst?gde(prst.x,prst.y):kur&&{r:kur.r,g:Math.min(kur.g,red[kur.r].length)}:null,m=cilj&&t>mirno&&!puno(cilj.r)?cilj:null,sn=$('sen');sn.classList.toggle('ima',!!m);
  red.forEach((X,r)=>{const o=m&&m.r===r;X.forEach((q,j)=>{
    let p=mesto(r,j+(o&&j>=m.g?1:0),X.length+(o?1:0)),okr=0;let mt=mix?(t-mix)/1240:-1;if(razlet&&mt>0)mt=Math.max(.001,1-mt);
let zi=0;if(mt>0){const c=MESANJA[vrsta](q.ug,Math.min(1,mt),smer,q.rb),v=.62*(c.s||1)*(razlet?Math.min(1,(1-mt)*2.5):1);p={x:W/2+c.x*W,y:SR+c.y*H,s:v};zi=c.z||0;okr=miran?0:c.o?q.okr*Math.min(1,mt):c.n*Math.min(1,mt*6,(1-Math.min(1,mt))*6)||0}
if(q.x===null){q.x=p.x;q.y=p.y}
    q.x+=(p.x-q.x)*k;q.y+=(p.y-q.y)*k;q.s+=(p.s*(q.ode?1.05:1)-q.s)*k;let gx=0;if(tesno===r&&!miran){gx=Math.sin(t/38+j*2.3)*CW*.022+(X.length/2-.5-j)*CW*.03*(1+Math.sin(t/120));okr=Math.sin(t/46+j*1.9)*4}q.e.style.opacity=q.ode?'':tesno>=0&&tesno!==r?.22:'';const hp=(t-q.hop)/340,hy=!miran&&hp>0&&hp<1?-Math.sin(Math.PI*hp)*CH*.11*q.s:0;q.e.style.transform=`translate(${q.x+gx}px,${q.y+hy}px) rotate(${okr}deg) scale(${q.s})`;q.e.style.zIndex=zi||(t-q.nov<500?50:1);
  })});
  if(m){const q=dok[0],p=mesto(m.r,m.g,red[m.r].length+1);if(sn.q!==q){sn.q=q;sn.replaceChildren(q.e.cloneNode(true));sn.firstChild.className='k'+(q.g!==q.d?' lv':'')}sn.firstChild.style.transform=`translate(${p.x}px,${p.y}px) scale(${p.s*.96})`}
  pozadina(t);crtajVarnice(dt,t);
  // dole: naredni stoje u jednom redu i upadaju svaki na svoj nacin, a prvi uskoci u veliko polje
  const DH=D.clientHeight,DWd=D.clientWidth,pw=(DWd-B)/2-8,sl=Math.min((pw-10)/2,B*.72),ms=sl*.9/DW,sredina=DH-B/2;
  zebnja+=((smena?0:linija)-zebnja)*k*(linija<zebnja?.6:1);if(tece)faza+=dt*(.004+zebnja**2*.016);
  D.style.setProperty('--n',zebnja);D.style.setProperty('--dim',Math.max(0,(zebnja-.4)/.4));$('linija').firstChild.setAttribute('stroke-dasharray',`${zebnja<.01?0:zebnja*100} 200`);
  dok.forEach((q,i)=>{
    const prvi=i===0;let x=q.str<0?pw/2+(i<3?.5:-.5)*sl:DWd-pw/2+(i<3?-.5:.5)*sl,y=sredina,s=ms,rot=0,okret=0,mul=1,vidi=1;
    if(prvi){x=DWd/2;s=1+zebnja*.14+Math.sin(faza)*(.008+zebnja*.06);if(zebnja>.7)rot=Math.sin(faza*2.3)*(zebnja-.7)*9}
    if(q.x===null){q.x=x;q.y=y;q.s=s}const kk=prvi&&t-q.skok<520?1-Math.exp(-dt/120):k;q.x+=(x-q.x)*kk;q.y+=(y-q.y)*k;q.s+=(s-q.s)*kk;let px=q.x,py=q.y;
    if(prvi&&!miran){const p=(t-q.skok)/520;if(p<1){py-=Math.sin(Math.PI*p)*B*.5;okret=(1-p)**2*q.str*360;mul=1+.22*Math.sin(Math.PI*p)}else{const o=(p-1)*520/420;if(o<1)mul=1+.09*Math.sin(o*Math.PI*3)*(1-o)}}
    if(q.ulaz){const p=Math.max(0,(t-q.ulaz.t)/620),e=1-(1-Math.min(1,p))**3,o=miran?1:e,v=q.ulaz.v;vidi=Math.min(1,p*4);if(p>=1)q.ulaz=null;
      if(v===0){px+=(1-o)*(q.str<0?-(px+sl):DWd+sl-px);rot=(1-o)*q.str*420}                                                  // dokotrlja se
      else if(v===1){const b=1-Math.abs(Math.cos(Math.PI*2.5*Math.min(1,p)))*(1-Math.min(1,p))**1.4;py-=miran?0:(1-b)*B*.85}   // padne i odskoci
      else if(v===2){mul=miran?1:o*(1+.35*Math.sin(Math.PI*Math.min(1,p)));rot=(1-o)*180}                 // iskoci iz nicega
      else{okret=(1-o)*540;py+=(1-o)*B*.5}}                                                            // izroni i okrene se
    q.e.classList.toggle('prvi',prvi);q.e.classList.toggle('sled',i===1);q.e.style.opacity=vidi;q.e.style.zIndex=prvi?4:2;
    q.e.style.transform=prvi&&vuce?.pomeren?`translate(${vuce.x}px,${vuce.y}px) scale(${q.s*.9})`:`translate(${px-(prvi?0:q.str<0?1:DWd-pw+1)}px,${py-(prvi?0:MT)}px) perspective(600px) rotateY(${okret}deg) rotate(${rot}deg) scale(${q.s*mul})`;
  });
  const z=$('zn'),q=dok[0];z.hidden=!q||!!vuce?.pomeren;if(q){if(z.dataset.b!=q.b){z.dataset.b=q.b;z.textContent=ZANR[q.b];z.style.setProperty('--b',JAKE[q.b])}z.style.transform=`translate(${DWd/2}px,${DH-29}px) translateX(-50%)`}
}
// prst i mis: dodir na kolo ubacuje prvog iz kolone, a moze i da se prevuce
const uKolu=e=>{const b=R.getBoundingClientRect();return e.clientY<b.bottom+4&&e.clientY>b.top-20?{x:e.clientX-b.left,y:e.clientY-b.top}:null};
T.addEventListener('pointerdown',e=>{
  if(!tece||e.target.closest('#prozor,#pauza'))return;e.preventDefault();kur=null;const p=uKolu(e);
  if(p){if(e.pointerType==='mouse'){prst=p;if(pokazi())return}if(e.pointerType==='mouse')ubaci(gde(p.x,p.y));else{prstom=e.pointerId;prst=p;mirno=0;try{T.setPointerCapture(e.pointerId)}catch{}}return}
  const q=dok[0],b=q?.e.getBoundingClientRect();if(!q||e.clientX<b.left-10||e.clientX>b.right+10)return;
  vuce={id:e.pointerId,x0:e.clientX,y0:e.clientY,p:null,dodir:e.pointerType!=='mouse'};try{T.setPointerCapture(e.pointerId)}catch{}
});
T.addEventListener('pointermove',e=>{
  const p=uKolu(e);if(e.pointerId===prstom&&e.pointerType!=='mouse'){prst=p;return}
  if(vuce&&e.pointerId===vuce.id){
    if(!vuce.pomeren&&Math.hypot(e.clientX-vuce.x0,e.clientY-vuce.y0)<7)return;
    const b=D.getBoundingClientRect();vuce.pomeren=true;mirno=0;dok[0]?.e.classList.add('vuce');vuce.x=e.clientX-b.left;vuce.y=e.clientY-b.top-(vuce.dodir?DW*.35:0);vuce.p=p;return;
  }
  if(e.pointerType==='mouse'){kur=null;prst=p}
});
let prstom=null;
function pusti(e){
  if(prstom!==null&&e.pointerId===prstom){prstom=null;const p=prst;prst=null;if(e.type==='pointerup'&&p)ubaci(gde(p.x,p.y));return}
  if(!vuce||e.pointerId!==vuce.id)return;const v=vuce;vuce=null;const q=dok[0];if(!q)return;q.e.classList.remove('vuce');
  if(v.pomeren){q.x=v.x;if(e.type==='pointerup'&&v.p)ubaci(gde(v.p.x,v.p.y))}
}
T.addEventListener('pointerup',pusti);T.addEventListener('pointercancel',pusti);T.addEventListener('pointerleave',()=>{if(prstom===null)prst=null});
// tastatura: levo i desno biraju mesto, gore i dole red, razmak ubacuje
const naTaster=e=>{
  if(!$('prozor').hidden||e.ctrlKey||e.metaKey||e.altKey)return;
  const p={ArrowLeft:-1,ArrowRight:1}[e.key],v={ArrowUp:0,ArrowDown:1}[e.key];
  if(p||v!==undefined){e.preventDefault();if(kor.activeElement)fokus();prst=null;mirno=0;if(!kur){kur={r:v||0,g:Math.ceil(red[v||0].length/2)};return}
    if(p)kur.g=Math.max(0,Math.min(red[kur.r].length,Math.min(kur.g,red[kur.r].length)+p));else if(v!==kur.r){const a=mesto(kur.r,kur.g-.5,red[kur.r].length);kur=gde(a.x,v?H:0)}if(puno(kur.r))kazi(`Taj red je pun, staje ih ${MESTA}. Probaj drugi.`)}
  else if((e.key===' '||e.key==='Enter')&&!e.composedPath()[0].closest?.('button')){e.preventDefault();if(!kur)kur={r:0,g:Math.ceil(red[0].length/2)};else if(!e.repeat){if(!$('sen').classList.contains('ima')&&!puno(kur.r))mirno=0;else ubaci({r:kur.r,g:Math.min(kur.g,red[kur.r].length)})}}
  else if(e.key.toLowerCase()==='p')pauza();
};
celina.addEventListener('keydown',naTaster);
let poslednji;
function prozor(h,d,f){const w=$('prozor');tece=false;poslednji=[h,d,f];w.innerHTML=pis(h)+`<button id="dalje">${pis(d)}</button>`;w.className='';w.dataset.ko='';w.hidden=false;$('dalje').onclick=()=>{w.hidden=true;f()};uFokusu()&&$('dalje').focus({preventScroll:true})}
function drugo(t,f){const b=document.createElement('button');b.className='drugo';b.textContent=pis(t);b.onclick=f;$('dalje').after(b)}
// pocetni ekran
function pocetni(){
  const L=Object.keys(LIKOVI).sort(()=>Math.random()-.5),pola=L.length/2;
  const lik=(l,i)=>{const b=(i*3+(i/8|0))%8,[m,g]=LIKOVI[l];return`<div class="lik${g!==slucaj(2)?' lv':''}" data-b="${b}" style="--j:${JAKE[b]}"><i style="background-image:url(${SLIKE}-${b}.webp);background-position:${m%6*20}% ${(m/6|0)*100/3}%"></i><span>${ZANR[b]}</span></div>`};
  const niz=A=>{const h=A.map(lik).join('');return`<div class="traka"><div class="niz">${h}${h}</div></div>`};
  prozor('','Počni',nova);const w=$('prozor'),d=$('dalje');w.className='pocetak';
  w.insertAdjacentHTML('afterbegin',niz(L.slice(0,pola))+niz(L.slice(pola))+pis(`<div class="ispod"><p>Kad se dvoje fanova istog muzičkog žanra <strong>pogledaju</strong>, napravljen je niz i izlaze.</p><div class="dugmad"></div></div>`));
  w.querySelector('.dugmad').append(d);
  // s vremena na vreme neko poskoci i promeni muziku; isto i kad ga dodirnes
  const promeni=e=>{const b=(+e.dataset.b+1+slucaj(7))%8;e.dataset.b=b;e.style.setProperty('--j',JAKE[b]);e.firstChild.style.backgroundImage=`url(${SLIKE}-${b}.webp)`;e.lastChild.textContent=ZANR[b];e.classList.remove('skok');void e.offsetWidth;e.classList.add('skok');setTimeout(()=>e.classList.remove('skok'),1300)};
  w.querySelectorAll('.lik').forEach(e=>e.onclick=()=>promeni(e));
  const sat=setInterval(()=>{if(w.hidden||w.className!=='pocetak')return clearInterval(sat);if(miran)return;const r=w.getBoundingClientRect(),V=[...w.querySelectorAll('.lik:not(.skok)')].filter(e=>{const b=e.getBoundingClientRect();return b.left>r.left-20&&b.right<r.right+20});if(V.length)promeni(V[slucaj(V.length)])},1500);
}
const nastavi=()=>{fokus();tece=!kraj};
function pauza(){if(!kraj&&tece){prozor('<b>Pauza</b>','Nastavi',nastavi);$('prozor').dataset.ko='pauza';drugo('Nova igra',()=>{$('prozor').hidden=true;nova()})}}
const likHTML=(q,c='')=>{const[m,g]=LIKOVI[q.lik];return`<div class="lik${g!==q.d?' lv':''}" style="--j:${JAKE[q.b]};--c:${c}"><i style="background-image:url(${SLIKE}-${q.b}.webp);background-position:${m%6*20}% ${(m/6|0)*100/3}%"></i></div>`};
let rez=null;
// kraj se prvo vidi na polju, pa tek onda stize prozor: inace potez koji je vec krenuo pokrene novu igru
function zavrsi(zasto){
  if(kraj)return;kraj=true;tece=false;kazi(zasto);const ja=partija,e=document.createElement('div');e.className='ime nv mix';e.innerHTML=`<span>${pis('KRAJ')}!</span>`;R.append(e);opali(R,'mesa');setTimeout(()=>e.remove(),1750);
  setTimeout(()=>{if(ja===partija)gotovo(zasto)},1500);
}
function gotovo(zasto){
  kraj=true;partija++;
  if(!rez){const V=new Set(),E=[...svi().sort(()=>Math.random()-.5),...dok].filter(q=>!V.has(q.lik)&&V.add(q.lik)).map(q=>({lik:q.lik,b:q.b,d:q.d}));
    for(const l of Object.keys(LIKOVI))if(E.length<6&&!V.has(+l))E.push({lik:+l,b:E.length%zanrovi(nivo),d:E.length%2});
    // sto sarenije: boje se smenjuju
    const Z=[];while(E.length){const n=b=>Z.filter(q=>q.b===b).length,z=Z.at(-1)?.b;E.sort((a,b)=>(n(a.b)-n(b.b))||((a.b===z)-(b.b===z)));Z.push(E.shift())}E.push(...Z.slice(0,6));
    rez={E,poeni,nivo,niz:skupio,rekord:poeni>0&&poeni===rekord,zasto}}
  podloga();krajProzor();
}
// ispod prozora, u samoj kartici: da ostane i kad se prozor zatvori
function podloga(){const r=rez;prozor(`<b>${r.poeni}</b><p>Nivo ${r.nivo} · rekord: ${rekord}</p>`,'Nova igra',nova);$('prozor').className='krajp';drugo('Podeli rezultat',podeliRezultat)}
const X=()=>`<button type="button" class="dx" aria-label="${pis('Zatvori')}">×</button>`;
function otvori(d,h){d.innerHTML=h;d.querySelector('.dx').onclick=()=>d.close();d.onclick=e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}};if(!d.open)d.showModal()}
function krajProzor(){
  const r=rez,d=$('krajd'),note=r.rekord&&!miran?`<div class="note" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i style="--l:${slucaj(100)}%;--j:${JAKE[i%8]};--v:${16+slucaj(20)}px;--t:${1.6+Math.random()*1.4}s;--c:${Math.random()*1.2}s;--x:${slucaj(120)-60}px;--x2:${slucaj(120)-60}deg">${i%3?'♪':'♫'}</i>`).join('')}</div>`:'';
  otvori(d,X()+note+`<div class="ekipa">${r.E.slice(0,5).map((q,i)=>likHTML(q,-i*.21+'s')).join('')}</div>`+pis(`<h2 id="krajh"${r.rekord?' class="rek">Novi rekord!':'>'+r.zasto}</h2><b class="zbir">${r.poeni}</b><p>${r.poeni%10===1&&r.poeni%100!==11?'poen':'poena'} · nivo ${r.nivo}${r.niz>1?` · najduži niz: ${r.niz}`:''}${r.rekord?`<br>${r.zasto}`:` · rekord: ${rekord}`}</p><button type="button" class="glavno" id="opet">Nova igra</button><button type="button" class="glavno" id="podeli">Podeli rezultat ↗︎</button>`));
  $('opet').onclick=()=>{d.close();$('prozor').hidden=true;nova()};$('podeli').onclick=podeliRezultat;
  // razmak i klik u zaletu ne smeju nista da pokrenu
  d.tabIndex=-1;d.style.outline='none';d.focus({preventScroll:true});const B=d.querySelectorAll('.glavno');B.forEach(b=>b.style.pointerEvents='none');setTimeout(()=>B.forEach(b=>b.style.pointerEvents=''),700);
}
// slika i prozor za deljenje su u lib/podela.ts; ovde se samo spreme podaci
function podeliRezultat(){const r=rez;naDeljenje({...r,ekipa:r.E.map(q=>{const[m,g]=LIKOVI[q.lik];return{slika:`${SLIKE}-${q.b}.webp`,isecak:[m%6*240,(m/6|0)*240,240,240],ogledalo:g!==q.d,boja:JAKE[q.b]}})},t=>{const b=$('podeli');if(b)b.textContent=pis(t)})}
const PRAVILA=`<h2>Kako se igra?</h2><ol><li>Osobu iz velike kartice ubaci u gornji ili donji red.</li><li>Kad se dvoje fanova istog žanra <strong>pogledaju</strong>, napravljen je niz i izlaze. Sa njima izlaze i fanovi istog žanra koji stoje uz njih.</li><li><strong>Isprazni oba reda</strong> i prelaziš na sledeći nivo.</li><li>Požuri! Kad se <strong class="roze">roze linija</strong> oko kartice zatvori, kraj je. Svaki niz je vraća na početak.</li><li>Kada se jedan red napuni, sledi <strong>MIX</strong>: svi se izmešaju i nastavljaš.</li></ol><p class="mis">Klikni ili prevuci, a možeš i <kbd>strelice</kbd> i <kbd>razmak</kbd>.</p><p class="prstom">Spusti prst na red, pomeri ga do pravog mesta i pusti.</p>`;
function nova(){rez=null;fokus();
  partija++;kor.querySelectorAll('.k,.ime,.tesno').forEach(e=>e.remove());dok=[];poeni=skupio=uvod=linija=0;lanac=nivo=1;zadnja=-1;smena=false;prst=kur=vuce=null;$('sen').q=null;spil=[];mere();
  zebnja=mix=0;razlet=false;najavljeno=false;tesno=-1;varnice=[];napuniKolo();novaSara();dopuni();kraj=false;tece=true;kazi('Dodirni mesto u redu i on ulazi tu.');crtaj();
}
$('pauza').onclick=pauza;
function pomoc(){fokus();const w=$('prozor');if(w.hidden)prozor(PRAVILA,'Nastavi',nastavi);else if(w.className==='pocetak')prozor(PRAVILA,'Počni',nova);else if(w.dataset.ko==='pauza')prozor(PRAVILA,'Nastavi',nastavi)}
const skriven=()=>{if(document.hidden)pauza()};document.addEventListener('visibilitychange',skriven);
// kad kartica ode sa ekrana, igra stane i nista se ne crta
const oko=new IntersectionObserver(([e])=>{vidi=e.isIntersecting;if(e.intersectionRatio<.25)pauza()},{threshold:[0,.25]});oko.observe(T);
const mera=new ResizeObserver(()=>mere());mera.observe(T);
$('dim').innerHTML=[[8,-14],[72,14],[18,-8],[62,10],[2,-18],[78,18]].map(([l,x],i)=>`<i style="--l:${l}%;--x:${x}px;--c:${-i*.25}s"></i>`).join('');
for(let b=0;b<8;b++)new Image().src=`${SLIKE}-${b}.webp`;
$('rekord').textContent=rekord;mere();pocetni();krug=requestAnimationFrame(kadar);
return{pomoc,unisti(){partija++;kraj=true;tece=false;cancelAnimationFrame(krug);oko.disconnect();mera.disconnect();celina.removeEventListener('keydown',naTaster);document.removeEventListener('visibilitychange',skriven);$('krajd').close();$('prozor').hidden=true;domacin.remove()}};
}
