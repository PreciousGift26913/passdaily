import "server-only";
import {ImageResponse} from "next/og";
import sharp from "sharp";
import {verseForDate} from "../app/daily-verse/daily-verses";

export function socialDate(now=new Date()){
  const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Toronto",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
  return ["year","month","day"].map(t=>parts.find(p=>p.type===t)?.value).join("-");
}
export function socialCaption(date:string){
  const e=verseForDate(date);
  return (e.greeting?e.greeting+"!\n\n":"")+e.verse+"\n— "+e.ref+" (KJV)\n\n"+e.reflection+"\n\nRead, reflect and pray with PASS Daily.\nhttps://www.passdaily.org/daily-verse\n\n#PASSDaily #VerseOfTheDay #BibleVerse #PlantASpiritualSeed"+(e.promise?" #BiblePromises":"");
}
export async function socialCard(date:string):Promise<Buffer>{
  const e=verseForDate(date);
  if(!/^[a-z0-9-]+$/.test(e.image))throw Error("Invalid artwork.");
  const response=await fetch("https://www.passdaily.org/daily-verse-images/"+e.image+".webp",{signal:AbortSignal.timeout(10000),cache:"force-cache"});
  if(!response.ok)throw Error("The day's artwork is unavailable.");
  const data=Buffer.from(await response.arrayBuffer());
  if(data.length>10_000_000)throw Error("Artwork exceeds size limit.");
  const background=await sharp(data).resize(1080,1080,{fit:"cover"}).jpeg({quality:90}).toBuffer();
  const fontSize=e.verse.length>210?43:e.verse.length>170?48:e.verse.length>120?54:64;
  const rendered=new ImageResponse(
    <div style={{display:"flex",position:"relative",width:"100%",height:"100%",backgroundColor:"#233b30",color:"#fffdf4"}}>
      {/* The background is the exact same photograph used on the Daily Verse page. */}
      <img src={"data:image/jpeg;base64,"+background.toString("base64")} width={1080} height={1080} alt="" style={{position:"absolute",top:0,left:0}}/>
      <div style={{display:"flex",position:"absolute",top:0,left:0,width:"100%",height:"100%",backgroundImage:"linear-gradient(180deg,rgba(11,25,23,0.04) 0%,rgba(12,24,25,0.22) 44%,rgba(5,15,15,0.90) 100%)"}}/>
      {e.greeting&&<div style={{display:"flex",position:"absolute",top:48,left:65,right:65,justifyContent:"center",fontSize:43,fontWeight:600,color:"#fff3cb",padding:"14px 24px",backgroundColor:"rgba(4,12,25,.70)",borderRadius:10}}>{e.greeting}</div>}
      <div style={{display:"flex",position:"absolute",bottom:86,left:90,right:90,flexDirection:"column",gap:28}}>
        <div style={{display:"flex",fontSize,fontWeight:400,lineHeight:1.3,whiteSpace:"normal",color:"#fffdf4"}}>{e.verse}</div>
        <div style={{display:"flex",fontSize:30,fontWeight:600,color:"#ffe3a0"}}>{e.ref} · KJV</div>
      </div>
    </div>,{width:1080,height:1080});
  const jpeg=await sharp(Buffer.from(await rendered.arrayBuffer())).jpeg({quality:92}).toBuffer();
  if(jpeg.length>8_000_000)throw Error("Generated artwork exceeds size limit.");
  return jpeg;
}
