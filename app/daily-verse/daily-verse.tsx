"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {verseForDate,type VerseEntry} from "./daily-verses";

type Theme="natural"|"warm"|"evening";
const themes:Record<Theme,[string,string,string,string]>={natural:["rgba(11,25,23,.16)","rgba(12,24,25,.52)","rgba(5,15,15,.89)","#ffe3a0"],warm:["rgba(55,30,4,.13)","rgba(40,21,8,.55)","rgba(24,15,6,.90)","#ffdf9d"],evening:["rgba(14,26,56,.28)","rgba(15,26,54,.57)","rgba(8,15,34,.92)","#e2dcff"]};
function dateNow(){const p=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Toronto",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());return ["year","month","day"].map(t=>p.find(v=>v.type===t)?.value).join("-");}
const imagePath=(e:VerseEntry)=>"/daily-verse-images/"+e.image+".webp";
function displayDate(date:string){return new Intl.DateTimeFormat("en-CA",{dateStyle:"long",timeZone:"UTC"}).format(new Date(date+"T12:00:00Z"))}
function wrap(ctx:CanvasRenderingContext2D,words:string,width:number){const lines:string[]=[];let line="";for(const word of words.split(/\s+/)){const next=line?line+" "+word:word;if(line&&ctx.measureText(next).width>width){lines.push(line);line=word}else line=next;}if(line)lines.push(line);return lines;}
async function picture(url:string){const img=new Image();img.src=url;await img.decode();return img;}
function cover(c:CanvasRenderingContext2D,img:HTMLImageElement){const size=Math.min(img.naturalWidth,img.naturalHeight);c.drawImage(img,(img.naturalWidth-size)/2,(img.naturalHeight-size)/2,size,size,0,0,1080,1080);}
async function buildCard(e:VerseEntry,date:string,theme:Theme){
 const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1080;
 const c=canvas.getContext("2d");if(!c)throw Error("Image creation is unavailable.");
 const [top,mid,bottom,accent]=themes[theme];c.fillStyle="#233b30";c.fillRect(0,0,1080,1080);
 const [background,logo]=await Promise.all([picture(imagePath(e)),picture("/pass-daily-logo.webp")]);cover(c,background);
 const g=c.createLinearGradient(0,0,0,1080);g.addColorStop(0,top);g.addColorStop(.35,mid);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(0,0,1080,1080);
 // Preserve the current transparent brand mark without a white backing.
 const christmas=e.image==="christmas";c.save();c.shadowColor="rgba(255,234,181,.7)";c.shadowBlur=10;if(christmas)c.drawImage(logo,755,42,278,92.6);else c.drawImage(logo,365,55,350,116.55);c.restore();
 c.textAlign="center";c.textBaseline="middle";c.fillStyle=accent;c.font="600 25px sans-serif";c.shadowColor="#000";c.shadowBlur=8;c.fillText((e.occasion||"Daily Scripture").toUpperCase(),540,christmas?505:207);
 let size=christmas?43:e.verse.length>170?48:62,lines:string[]=[];while(size>=30){c.font="600 "+size+"px Georgia, serif";lines=wrap(c,e.verse,890);if(lines.length*size*1.30<=(christmas?330:420))break;size-=2;}
 c.fillStyle="#fffdf4";const height=lines.length*size*1.30;lines.forEach((line,i)=>c.fillText(line,540,(christmas?700:634)-height/2+(i+.5)*size*1.30));
 c.fillStyle=accent;c.font="700 30px sans-serif";c.fillText(e.ref+"  ·  KJV",540,891);
 c.shadowBlur=3;c.fillStyle="#fff9ea";c.font="23px sans-serif";c.fillText("Plant a Spiritual Seed Daily",540,974);c.font="18px sans-serif";c.fillText("passdaily.org  ·  "+displayDate(date),540,1010);
 return new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("Unable to create the card.")),"image/png"));
}
function download(blob:Blob,date:string){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="PASS-Daily-"+date+".png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export default function DailyVerse(){
 const [date,setDate]=useState(""),[theme,setTheme]=useState<Theme>("natural"),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[prepared,setPrepared]=useState<{key:string;blob:Blob}|null>(null),[cardError,setCardError]=useState(false);
 useEffect(()=>{setDate(dateNow());const update=()=>setDate(dateNow());window.addEventListener("focus",update);const timer=window.setInterval(update,60000);return()=>{window.removeEventListener("focus",update);window.clearInterval(timer)}},[]);
 const entry=date?verseForDate(date):null;
 const key=date+":"+theme;
 useEffect(()=>{if(!date)return;let active=true;setCardError(false);setPrepared(null);buildCard(verseForDate(date),date,theme).then(blob=>{if(active)setPrepared({key:date+":"+theme,blob})}).catch(()=>{if(active)setCardError(true)});return()=>{active=false}},[date,theme]);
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
 return <div className="daily-verse-grid"><div>
  <article className={"daily-verse-card photo-verse-card"+(entry.verse.length>170?" photo-verse-long":"")+(entry.image==="christmas"?" is-christmas":"")} style={{backgroundImage:"linear-gradient(180deg,"+top+" 0%,"+mid+" 35%,"+bottom+" 100%),url('"+imagePath(entry)+"')","--verse-accent":accent} as React.CSSProperties}>
   <div className="verse-card-brand"><img src="/pass-daily-logo.webp" alt="PASS Daily"/><span>{entry.occasion||"Daily Scripture"}</span></div>
   <div className="photo-verse-message"><blockquote>{entry.verse}</blockquote><p className="verse-card-reference">{entry.ref} · KJV</p></div>
   <footer>Plant a Spiritual Seed Daily <small>passdaily.org · {displayDate(date)}</small></footer>
  </article>
  <div className="verse-theme-select"><span>Photo tone</span>{(["natural","warm","evening"] as const).map(t=><button type="button" key={t} className={"theme-swatch swatch-"+t} aria-label={t+" tone"} title={t} aria-pressed={theme===t} onClick={()=>setTheme(t)}/>)}</div>
  <div className="verse-share-actions"><button className="button button-primary" type="button" disabled={busy||!blob} onClick={()=>void share("card")}>Share Card</button><button className="button" type="button" disabled={busy||!blob} onClick={()=>void share("download")}>Download Card</button><button className="journey-inline" type="button" disabled={busy} onClick={()=>void share("text")}>Share Scripture</button><button className="journey-inline" type="button" onClick={()=>void copy()}>Copy</button></div>
  <p role="status" className="verse-share-status">{status||(!blob?(cardError?"Image preparation failed. Refresh to try again.":"Preparing your shareable Scripture card…"):"")}</p>
 </div><div className="verse-devotion"><p className="eyebrow">{entry.occasion?entry.occasion.toUpperCase():"TODAY’S REFLECTION"}</p><h2>{entry.occasion==="Christmas Day"?"The Gift of Our Saviour":"Plant the Word in Your Heart"}</h2><p>{entry.reflection}</p><h3>Prayer</h3><p>{entry.prayer}</p><Link className="button button-primary" href={"/bible?ref="+encodeURIComponent(entry.ref)}>Read in Context →</Link><Link className="journey-inline" href="/the-word">Explore Reading Journeys →</Link><p className="community-muted">King James Version · A curated Scripture for each day and special Christian occasions.</p></div></div>;
}
