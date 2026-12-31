'use client';
import {useState} from 'react';
/** Izbor ljudi iz ekipe („O nama“), sa slobodnim unosom za goste. Šalje jedno ili više polja istog imena. */
const OTHER='__drugo';
type Row={key:number;value:string;free:boolean};
export default function PersonPick({name,label,defaults,groups,max=3}:{name:string;label:string;defaults:string[];groups:{label:string;names:string[]}[];max?:number}){
 const known=new Set(groups.flatMap(g=>g.names));
 const [rows,setRows]=useState<Row[]>((defaults.length?defaults:['']).map((v,i)=>({key:i,value:v,free:!!v&&!known.has(v)})));
 const set=(key:number,p:Partial<Row>)=>setRows(r=>r.map(x=>x.key===key?{...x,...p}:x));
 return <div className="field"><label>{label}</label>
  <div style={{display:'flex',flexDirection:'column',gap:8}}>{rows.map((r,i)=><div key={r.key} style={{display:'flex',gap:8,flexWrap:'wrap'}}>
   <select name={r.free?undefined:name} aria-label={`${label}, ${i+1}. osoba`} value={r.free?OTHER:r.value} style={{height:44,boxSizing:'border-box',fontSize:'13.3333px',fontFamily:'inherit'}}
    onChange={e=>e.target.value===OTHER?set(r.key,{free:true,value:''}):set(r.key,{free:false,value:e.target.value})}>
    <option value="">— ne prikazuje se —</option>
    {groups.filter(g=>g.names.length).map(g=><optgroup key={g.label} label={g.label}>{g.names.map(n=><option key={n} value={n}>{n}</option>)}</optgroup>)}
    <option value={OTHER}>Neko drugi (upiši ime)…</option></select>
   {r.free?<input name={name} value={r.value} maxLength={80} placeholder="Ime i prezime" aria-label={`${label}, ime`} onChange={e=>set(r.key,{value:e.target.value})}/>:null}
  </div>)}</div>
  {rows.length<max&&!!rows[rows.length-1].value&&<button type="button" className="pill text-xs mt-2" onClick={()=>setRows(r=>[...r,{key:Math.max(...r.map(x=>x.key))+1,value:'',free:false}])}>+ još jedna osoba</button>}
 </div>}
