"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {verseForDate,type VerseEntry} from "./daily-verses";

type Theme="natural"|"warm"|"evening";
const themes:Record<Theme,[string,string,string,string]>={natural:["rgba(11,25,23,.04)","rgba(12,24,25,.22)","rgba(5,15,15,.88)","#ffe3a0"],warm:["rgba(55,30,4,.08)","rgba(40,21,8,.28)","rgba(24,15,6,.90)","#ffdf9d"],evening:["rgba(14,26,56,.14)","rgba(15,26,54,.35)","rgba(8,15,34,.92)","#e2dcff"]};
function dateNow(){const p=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Toronto",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());return ["year","month","day"].map(t=>p.find(v=>v.type===t)?.value).join("-");}
const imagePath=(e:VerseEntry)=>"/daily-verse-images/"+e.image+".webp";
function wrap(ctx:CanvasRenderingContext2D,words:string,width:number){const lines:string[]=[];let line="";for(const word of words.split(/\s+/)){const next=line?line+" "+word:word;if(line&&ctx.measureText(next).width>width){lines.push(line);line=word}else line=next;}if(line)lines.push(line);return lines;}
async function picture(url:string){const img=new Image();img.src=url;await img.decode();return img;}
function cover(c:CanvasRenderingContext2D,img:HTMLImageElement){const size=Math.min(img.naturalWidth,img.naturalHeight);c.drawImage(img,(img.naturalWidth-size)/2,(img.naturalHeight-size)/2,size,size,0,0,1080,1080);}
async function buildCard(e:VerseEntry,theme:Theme){
 const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1080;
 const c=canvas.getContext("2d");if(!c)throw Error("Image creation is unavailable.");
 const [top,mid,bottom,accent]=themes[theme];c.fillStyle="#233b30";c.fillRect(0,0,1080,1080);
 cover(c,await picture(imagePath(e)));
 const g=c.createLinearGradient(0,0,0,1080);g.addColorStop(0,top);g.addColorStop(.44,mid);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(0,0,1080,1080);
 c.textAlign="left";c.textBaseline="middle";c.shadowColor="rgba(0,0,0,.9)";c.shadowBlur=8;
 let size=e.verse.length>170?50:64,lines:string[]=[];
 while(size>=30){c.font="500 "+size+"px Georgia, serif";lines=wrap(c,e.verse,900);if(lines.length*size*1.31<=410)break;size-=2;}
 const lineHeight=size*1.31, lastCenter=930;
 lines.forEach((line,i)=>{c.fillStyle="#fffdf4";c.fillText(line,90,lastCenter-(lines.length-1-i)*lineHeight);});
 c.fillStyle=accent;c.font="600 30px sans-serif";c.fillText(e.ref+"  ·  KJV",90,1001);
 return new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("Unable to create the card.")),"image/png"));
}
function download(blob:Blob,date:string){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="PASS-Daily-"+date+".png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export default function DailyVerse(){
 const [date,setDate]=useState(""),[theme,setTheme]=useState<Theme>("natural"),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[prepared,setPrepared]=useState<{key:string;blob:Blob}|null>(null),[cardError,setCardError]=useState(false);
 useEffect(()=>{setDate(dateNow());const update=()=>setDate(dateNow());window.addEventListener("focus",update);const timer=window.setInterval(update,60000);return()=>{window.removeEventListener("focus",update);window.clearInterval(timer)}},[]);
 const entry=date?verseForDate(date):null;
 const [liked,setLiked]=useState(false);
 const likeKey=date?"passdaily.daily-verse.like."+date:"";
 useEffect(()=>{if(!likeKey)return;try{setLiked(localStorage.getItem(likeKey)==="1")}catch{setLiked(false)}},[likeKey]);
 function toggleLike(){const next=!liked;setLiked(next);try{if(next)localStorage.setItem(likeKey,"1");else localStorage.removeItem(likeKey)}catch{/* reaction still works for the current session */}}
 const key=date+":"+theme;
 useEffect(()=>{if(!date)return;let active=true;setCardError(false);setPrepared(null);buildCard(verseForDate(date),theme).then(blob=>{if(active)setPrepared({key:date+":"+theme,blob})}).catch(()=>{if(active)setCardError(true)});return()=>{active=false}},[date,theme]);
 const blob=prepared?.key===key?prepared.blob:null;
 async function share(kind:"card"|"text"|"download"){
  if(!entry||busy)return;setBusy(true);setStatus("");const message=entry.verse+"\n— "+entry.ref+" (KJV)\nhttps://www.passdaily.org/daily-verse";
  try{
   if(kind==="card"||kind==="download"){
    if(!blob)throw Error("The image is still preparing.");
    const file=new File([blob],"PASS-Daily-"+date+".png",{type:"image/png"});
    if(kind==="card"&&navigator.canShare?.({files:[file]})&&navigator.share){await navigator.share({files:[file],title:entry.ref,text:message});setStatus("Sharing complete.")}
    else{download(blob,date);setStatus("Your Scripture card has been downloaded.")}
   }else if(navigator.share){await navigator.share({title:entry.ref,text:message});setStatus("Sharing complete.")}
   else{await navigator.clipboard.writeText(message);setStatus("Scripture copied. You can paste it into WhatsApp or another app.")}
  }catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setStatus("Sharing was unavailable. Try downloading the card or copying the Scripture.");}finally{setBusy(false)}
 }
 async function copy(){if(!entry)return;try{await navigator.clipboard.writeText(entry.verse+"\n— "+entry.ref+" (KJV)\nhttps://www.passdaily.org/daily-verse");setStatus("Scripture copied.")}catch{setStatus("Copy is unavailable in this browser. Select the verse text manually.")}}
 if(!entry)return <div className="verse-loading" role="status">Preparing today’s Scripture…</div>;
 const [top,mid,bottom,accent]=themes[theme];
 return <><div className="daily-verse-grid"><div>
  <article className={"daily-verse-card verse-artwork"+(entry.verse.length>170?" verse-artwork-long":"")} style={{backgroundImage:"linear-gradient(180deg,"+top+" 0%,"+mid+" 44%,"+bottom+" 100%),url('"+imagePath(entry)+"')","--verse-accent":accent} as React.CSSProperties}>
   <div className="verse-artwork-text"><blockquote>{entry.verse}</blockquote><p className="verse-artwork-reference">{entry.ref} · KJV</p></div>
  </article>
  <div className="verse-artwork-actions" aria-label="Scripture card actions">
   <button type="button" className="verse-artwork-action" aria-pressed={liked} onClick={toggleLike}><span aria-hidden="true" className="verse-heart">{liked?"♥":"♡"}</span><span>{liked?"Liked":"Like"}</span></button>
   <button type="button" className="verse-artwork-action" disabled={busy||!blob} onClick={()=>void share("card")}><span aria-hidden="true" className="verse-action-symbol">↗</span><span>Share</span></button>
   <button type="button" className="verse-artwork-action" disabled={busy||!blob} onClick={()=>void share("download")}><span aria-hidden="true" className="verse-action-symbol">↓</span><span>Download</span></button>
  </div>
  <div className="verse-artwork-options"><div className="verse-theme-select"><span>Photo tone</span>{(["natural","warm","evening"] as const).map(t=><button type="button" key={t} className={"theme-swatch swatch-"+t} aria-label={t+" tone"} title={t} aria-pressed={theme===t} onClick={()=>setTheme(t)}/>)}</div><div className="verse-artwork-text-actions"><button className="journey-inline" type="button" disabled={busy} onClick={()=>void share("text")}>Share Scripture</button><button className="journey-inline" type="button" onClick={()=>void copy()}>Copy</button></div></div>
  <p role="status" className="verse-share-status">{status||(!blob?(cardError?"Image preparation failed. Refresh to try again.":"Preparing your shareable Scripture card…"):"")}</p>
 </div><div className="verse-devotion"><p className="eyebrow">{entry.occasion?entry.occasion.toUpperCase():"TODAY’S REFLECTION"}</p><h2>{entry.occasion==="Christmas Day"?"The Gift of Our Saviour":"Plant the Word in Your Heart"}</h2><p>{entry.reflection}</p><h3>Prayer</h3><p>{entry.prayer}</p><Link className="button button-primary" href={"/bible?ref="+encodeURIComponent(entry.ref)}>Read in Context →</Link><Link className="journey-inline" href="/the-word">Explore Reading Journeys →</Link><p className="community-muted">King James Version · A curated Scripture for each day and special Christian occasions.</p></div></div>
 <style jsx global>{`
 .daily-verse-card.verse-artwork{display:flex;align-items:stretch;justify-content:flex-end;aspect-ratio:1;min-height:0;padding:7.4% 8.3%;border-radius:16px;background-size:cover;background-position:center;container-type:inline-size;color:#fffdf4;text-align:left;text-shadow:0 2px 9px #000d;overflow:hidden}
 .daily-verse-card.verse-artwork::before{display:none}
 .verse-artwork .verse-artwork-text{width:100%;display:flex;flex-direction:column;gap:clamp(9px,2.4cqi,17px)}
 .daily-verse-card.verse-artwork blockquote{font-family:Georgia,serif;font-size:clamp(.99rem,6.8cqi,2.4rem);line-height:1.31;font-weight:500;margin:0;overflow-wrap:break-word}
 .daily-verse-card.verse-artwork.verse-artwork-long blockquote{font-size:clamp(.86rem,5.5cqi,1.9rem)}
 .verse-artwork .verse-artwork-reference{font-size:clamp(.75rem,3.3cqi,1.15rem);font-weight:600;line-height:1.3;letter-spacing:.025em;color:var(--verse-accent);margin:0}
 .verse-artwork-actions{display:flex;align-items:stretch;margin-top:12px;border:1px solid #dbe5d8;border-radius:12px;background:#fff;overflow:hidden}
 .verse-artwork-action{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:9px;border:0;border-right:1px solid #e6ece4;background:transparent;padding:13px 7px;font-family:inherit;font-size:.88rem;font-weight:600;color:#274d37;cursor:pointer}
 .verse-artwork-action:last-child{border-right:0}
 .verse-artwork-action:hover,.verse-artwork-action:focus-visible{background:#eff5ed}
 .verse-artwork-action:focus-visible{outline:2px solid #447653;outline-offset:-3px}
 .verse-artwork-action:disabled{opacity:.46;cursor:wait}
 .verse-artwork-action[aria-pressed=true]{color:#a63843;background:#fff5f5}
 .verse-heart,.verse-action-symbol{font-size:1.5rem;line-height:1}
 .verse-artwork-options{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-top:14px}
 .verse-artwork-options .verse-theme-select{margin:0;font-size:.84rem;gap:9px}
 .verse-artwork-options .theme-swatch{width:27px;height:27px}
 .verse-artwork-text-actions{display:flex;gap:12px;align-items:center}
 .verse-artwork-text-actions button{background:transparent;border:0;padding:4px 0;cursor:pointer}
 @media(max-width:400px){.daily-verse-card.verse-artwork{aspect-ratio:1;min-height:0;padding:7.4% 8.3%}.verse-artwork-action{gap:6px;padding:12px 5px;font-size:.8rem}.verse-artwork .verse-artwork-text{gap:8px}}
 `}</style></>;
}
