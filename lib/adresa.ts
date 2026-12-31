/** Puna adresa sajta za slike uz podeljene linkove (moraju biti apsolutne). */
import {headers} from 'next/headers';
export async function adresaSajta(){
 const e=process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/,'');if(e&&!e.includes('localhost'))return e;
 if(process.env.NODE_ENV==='production')return 'https://10k.viser.edu.rs';
 return `http://${(await headers()).get('host')??'localhost:3000'}`;
}
