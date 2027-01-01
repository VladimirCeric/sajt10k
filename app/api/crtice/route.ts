import {db} from '@/lib/db';
import {localeOf} from '@/lib/i18n';
import {belgradeParts} from '@/lib/schedule';
import {crticeIzArhive,procitajIzbor,IZBOR_KEY} from '@/lib/crtice';
export const dynamic='force-dynamic';
/** Crtice iz arhive koje je pregledač izabrao za danas: /api/crtice?ids=a,b&pismo=sr-latn */
export async function GET(req:Request){
 const q=new URL(req.url).searchParams,iz=procitajIzbor((await db.setting.findUnique({where:{key:IZBOR_KEY}}))?.value);
 return Response.json(crticeIzArhive((q.get('ids')??'').split(',').slice(0,2),belgradeParts(new Date()).date,localeOf(q.get('pismo')??''),iz));
}
