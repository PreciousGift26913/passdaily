"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {verseForDate} from "./daily-verses";
function dateNow(){const p=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Toronto",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());return ["year","month","day"].map(t=>p.find(v=>v.type===t)?.value).join("-");}
function wrap(ctx:CanvasRenderingContext2D,words:string,width:number){const lines:string[]=[];let line="";for(const word of words.split(/\s+/)){const next=line?line+" "+word:word;if(line&&ctx.measureText(next).width>width){lines.push(line);line=word}else line=next;}if(line)lines.push(line);return lines;}
async function buildCard(ref:string,verse:string,date:string,theme:string){
 const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1080;
 const c=canvas.getContext("2d");if(!c)throw Error("Image creation is unavailable.");
 const palettes:Record<string,[string,string,string,string]>={forest:["#102e24","#47734c","#fff9e9","#b9d69f"],cream:["#fff9e9","#d8e6c9","#214632","#507c49"],midnight:["#192942","#354d64","#fff9e9","#e9cf8a"]};
 const [a,b,ink,accent]=palettes[theme]||palettes.forest;const g=c.createLinearGradient(0,0,1080,1080);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,1080,1080);
 c.strokeStyle=accent;c.lineWidth=2;c.strokeRect(55,55,970,970);c.globalAlpha=.22;c.beginPath();c.arc(950,110,230,0,Math.PI*2);c.stroke();c.beginPath();c.arc(950,110,185,0,Math.PI*2);c.stroke();c.globalAlpha=1;
 c.textAlign="center";c.fillStyle=accent;c.font="600 27px sans-serif";c.fillText("DAILY SCRIPTURE",540,203);try{const logo=new Image();logo.src="/pass-daily-logo.webp";await logo.decode();c.fillStyle="#ffffff";c.beginPath();c.roundRect(390,77,300,99,15);c.fill();c.drawImage(logo,410,84,260,86);}catch{c.fillStyle=accent;c.fillText("PASS DAILY",540,125);}
 const area=790;let size=63;let lines:string[]=[];while(size>=36){c.font="600 "+size+"px Georgia, serif";lines=wrap(c,verse,area);if(lines.length*size*1.26<=490)break;size-=2;}
 c.fillStyle=ink;c.textBaseline="middle";const height=lines.length*size*1.26;lines.forEach((s,i)=>c.fillText(s,540,530-height/2+(i+.5)*size*1.26));
 c.fillStyle=accent;c.font="600 29px sans-serif";c.fillText(ref+"  ·  KJV",540,842);c.font="23px sans-serif";c.fillText("Plant a Spiritual Seed Daily",540,927);c.font="20px sans-serif";c.fillText("passdaily.org  ·  "+date,540,964);
 return new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("Unable to create the card.")),"image/png"));
}
export default function DailyVerse(){
 const [date,setDate]=useState(""),[theme,setTheme]=useState("forest"),[status,setStatus]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{setDate(dateNow());const onFocus=()=>setDate(dateNow());window.addEventListener("focus",onFocus);return()=>window.removeEventListener("focus",onFocus)},[]);
 const entry=date?verseForDate(date):null;
 async function share(card:boolean){
  if(!entry||busy)return;setBusy(true);setStatus("");const [ref,verse]=entry;const message=verse+"\n— "+ref+" (KJV)\nhttps://www.passdaily.org/daily-verse";
  try{
   if(card){const blob=await buildCard(ref,verse,date,theme),file=new File([blob],"PASS-Daily-"+date+".png",{type:"image/png"});if(navigator.canShare?.({files:[file]})&&navigator.share){await navigator.share({files:[file],title:ref,text:message});setStatus("Sharing complete.");}else{const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setStatus("Your card has been downloaded.");}}
   else if(navigator.share){await navigator.share({title:ref,text:message});setStatus("Sharing complete.");}
   else {await navigator.clipboard.writeText(message);setStatus("Scripture copied. You can paste it into WhatsApp or another app.");}
  }catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setStatus("Sharing was unavailable. Try downloading the card or copying the Scripture.");}finally{setBusy(false)}
 }
 async function copy(){if(!entry)return;try{await navigator.clipboard.writeText(entry[1]+"\n— "+entry[0]+" (KJV)\nhttps://www.passdaily.org/daily-verse");setStatus("Scripture copied.");}catch{setStatus("Copy is unavailable in this browser. Select the verse text manually.");}}
 if(!entry)return <div className="verse-loading" role="status">Preparing today’s Scripture…</div>;
 const [ref,verse,reflection,prayer]=entry;
 return <div className="daily-verse-grid"><div><article className={"daily-verse-card verse-theme-"+theme}><div className="verse-card-brand"><img src="/pass-daily-logo.webp" alt="PASS Daily"/><span>Daily Scripture</span></div><blockquote>{verse}</blockquote><p className="verse-card-reference">{ref} · KJV</p><footer>Plant a Spiritual Seed Daily <small>passdaily.org · {date}</small></footer></article><div className="verse-theme-select"><span>Card appearance</span>{["forest","cream","midnight"].map(t=><button type="button" key={t} className={"theme-swatch swatch-"+t} aria-label={t+" theme"} aria-pressed={theme===t} onClick={()=>setTheme(t)}/>)}</div><div className="verse-share-actions"><button className="button button-primary" type="button" disabled={busy} onClick={()=>void share(true)}>Share or Download Card</button><button className="button" type="button" disabled={busy} onClick={()=>void share(false)}>Share Scripture</button><button className="journey-inline" type="button" onClick={()=>void copy()}>Copy</button></div><p role="status" className="verse-share-status">{status}</p></div><div className="verse-devotion"><p className="eyebrow">TODAY’S REFLECTION</p><h2>Plant the Word in Your Heart</h2><p>{reflection}</p><h3>Prayer</h3><p>{prayer}</p><Link className="button button-primary" href={"/bible?ref="+encodeURIComponent(ref)}>Read in Context →</Link><Link className="journey-inline" href="/the-word">Explore Reading Journeys →</Link><p className="community-muted">King James Version · Daily selection rotates through a curated Scripture collection.</p></div></div>;
}
