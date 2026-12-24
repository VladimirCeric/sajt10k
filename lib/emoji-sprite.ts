// Crta emodži tačno u sredinu kvadrata box×box, po stvarnom obrisu znaka.
// (Centriranje preko textAlign zna da pomeri emodži udesno kad pregledač pogrešno izmeri
// širinu znaka sa varijacijom, npr. ☁️ ❤️, pa se znak odseče sa strane.)
export function drawEmoji(x:CanvasRenderingContext2D,e:string,px:number,box:number,font:string){
 x.font=`${px}px ${font}`;x.textAlign='left';x.textBaseline='alphabetic';
 const m=x.measureText(e),l=m.actualBoundingBoxLeft,r=m.actualBoundingBoxRight,a=m.actualBoundingBoxAscent,d=m.actualBoundingBoxDescent;
 const w=l+r,h=a+d;
 if(!(w>0&&h>0)){x.textAlign='center';x.textBaseline='middle';x.fillText(e,box/2,box/2+px*.06);return}
 const k=Math.min(1,box*.96/w,box*.96/h); // ako je znak veći od kvadrata, smanji ga
 x.save();x.translate(box/2,box/2);x.scale(k,k);x.fillText(e,-(r-l)/2,(a-d)/2);x.restore();
}
