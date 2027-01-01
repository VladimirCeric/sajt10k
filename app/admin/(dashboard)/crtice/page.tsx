import Link from 'next/link';
import {db} from '@/lib/db';
import {requireEditor} from '@/lib/auth';
import {belgradeParts} from '@/lib/schedule';
import {IZBOR_KEY,brojObjava,SERIJE,nedeljaCrtice,petakNedelje,procitajIzbor,raspored,sveCrtice} from '@/lib/crtice';
import CrticePlan from '@/components/admin/CrticePlan';
export default async function CrticeAdmin({searchParams}:{searchParams:Promise<{n?:string}>}){
 await requireEditor();
 const koliko=Math.min(150,Math.max(10,Number((await searchParams).n)||10));
 const iz=procitajIzbor((await db.setting.findUnique({where:{key:IZBOR_KEY}}))?.value);
 const sada=nedeljaCrtice(belgradeParts(new Date()).date),plan=raspored(sada+koliko-1,iz);
 const nedelje=plan.slice(sada).map((ids,i)=>{const petak=petakNedelje(sada+i);return {petak,ids,rucno:!!iz.izbor[petak]}});
 // Kad je koja crtica izašla ili je ručno zakazana, da se u spisku za biranje odmah vidi.
 const izasle:Record<string,string>={},zakazane:Record<string,string>={};
 plan.slice(0,sada+1).forEach((ids,n)=>{for(const id of ids)izasle[id]=petakNedelje(n)});
 for(const [d,ids] of Object.entries(iz.izbor))if(d>petakNedelje(sada))for(const id of ids)zakazane[id]=d;
 return <>
  <h1 className="text-4xl font-black my-6">Crtice iz života</h1>
  <p className="muted mb-4">Nove crtice izlaze svakog petka: jednu nedelju duža, drugu dve kratke. Ako ništa ne izabereš, smenjuju se same, mešano po autorima i bez ponavljanja. Kad za neki petak izabereš svoje, ostale se same pomere oko njih.</p>
  <CrticePlan nedelje={nedelje} crtice={sveCrtice()} serije={SERIJE} izasle={izasle} zakazane={zakazane} objave={brojObjava(sada,iz)}/>
  {koliko<150&&<p className="mt-4"><Link href={`/admin/crtice?n=${koliko+10}`} scroll={false} className="ac-d">Prikaži još 10 nedelja</Link></p>}
 </>}
