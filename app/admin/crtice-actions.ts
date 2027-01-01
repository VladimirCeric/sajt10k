'use server';
import {db} from '@/lib/db';import {requireEditor} from '@/lib/auth';import {revalidatePath} from 'next/cache';
import {belgradeParts} from '@/lib/schedule';
import {IZBOR_KEY,nedeljaCrtice,petakNedelje,postoji,procitajIzbor,promeniIzbor} from '@/lib/crtice';
/** Urednik bira jednu ili dve crtice za petak ili ih vraća na automatiku (null). Prošle nedelje ne mogu da se menjaju. */
export async function postaviCrtice(petak:string,ids:string[]|null):Promise<{ok:boolean;poruka?:string}>{
 await requireEditor();
 const danas=belgradeParts(new Date()).date,n=/^\d{4}-\d{2}-\d{2}$/.test(petak)?nedeljaCrtice(petak):-1;
 if(n<nedeljaCrtice(danas)||petakNedelje(n)!==petak)return {ok:false,poruka:'Ta nedelja je prošla. Osveži stranu.'};
 if(ids!==null&&(!Array.isArray(ids)||ids.length<1||ids.length>2||new Set(ids).size!==ids.length||!ids.every(postoji)))return {ok:false,poruka:'Izbor nije ispravan.'};
 const red=await db.setting.findUnique({where:{key:IZBOR_KEY}}),value=JSON.stringify(promeniIzbor(procitajIzbor(red?.value),petak,ids,danas));
 await db.setting.upsert({where:{key:IZBOR_KEY},update:{value},create:{key:IZBOR_KEY,value}});
 revalidatePath('/','layout');return {ok:true};
}
