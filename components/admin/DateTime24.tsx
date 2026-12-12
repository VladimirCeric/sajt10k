/** Datum (kalendar) + vreme u 24 sata (padajući meniji), umesto datetime-local koji u Safariju pokazuje AM/PM.
 *  Šalje tri polja: <name>_d (GGGG-MM-DD), <name>_h (00–23), <name>_m (00–55). */
export default function DateTime24({name,label,value}:{name:string;label:string;value?:string}){
 const [d,t]=(value||'').split('T'),[h,m]=(t||'').split(':');
 const hh=Array.from({length:24},(_,i)=>String(i).padStart(2,'0')),mm=Array.from({length:12},(_,i)=>String(i*5).padStart(2,'0'));
 const mv=m?String(Math.round(Number(m)/5)*5%60).padStart(2,'0'):'00';
 return <div className="field"><label>{label}</label><div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
  <input type="date" name={`${name}_d`} defaultValue={d||''} style={{flex:'1 1 150px'}}/>
  <select name={`${name}_h`} defaultValue={h||'00'} aria-label={`${label}: sati`} style={{width:80}}>{hh.map(x=><option key={x}>{x}</option>)}</select>
  <span>:</span>
  <select name={`${name}_m`} defaultValue={mv} aria-label={`${label}: minuti`} style={{width:80}}>{mm.map(x=><option key={x}>{x}</option>)}</select>
 </div></div>;
}
