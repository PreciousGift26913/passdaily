export function readingReferences(reading:string):string[]{
 const result:string[]=[];
 for(const segment of reading.split(/[;·]/)){
  let book="";
  for(const part of segment.split(",")){
   const value=part.trim();
   const verse=value.match(/^(?:(.+?)\s+)?(\d+):(\d+)(?:\s*[-–—]\s*(\d+))?$/);
   if(verse){if(verse[1])book=verse[1];if(book)result.push(book+" "+verse[2]+":"+verse[3]+(verse[4]?"-"+verse[4]:""));continue;}
   const m=value.match(/^(?:(.+?)\s+)?(\d+)(?:\s*[-–—]\s*(\d+))?$/);
   if(!m){if(/^[\w\s]+$/.test(value)&&value)result.push(value+" 1");continue;}
   if(m[1])book=m[1];
   if(!book)continue;
   const first=Number(m[2]),last=Number(m[3]||m[2]);
   if(first<1||last<first||last>150)continue;
   for(let i=first;i<=last;i++)result.push(book+" "+i);
  }
 }
 return result;
}
export default function ReadingLinks({reading}:{reading:string}){
 const refs=readingReferences(reading);
 return <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:12}} aria-label="Open assigned Bible chapters">{!refs.length&&<a href="/bible">Open Bible Reader ↗</a>}{refs.map((ref,i)=><a key={ref+i} href={"/bible?ref="+encodeURIComponent(ref)} target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",alignItems:"center",minHeight:44,padding:"6px 12px",border:"1px solid currentColor",borderRadius:8}}>{ref} ↗</a>)}</div>;
}
