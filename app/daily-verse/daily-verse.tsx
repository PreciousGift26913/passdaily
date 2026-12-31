"use client";
import {useCallback,useEffect,useId,useRef,useState,type FormEvent} from "react";
import {onIdTokenChanged,type User} from "firebase/auth";
import {getFirebaseAuth} from "../../lib/firebase/client";
import Link from "next/link";
import {mediaUrl,mediaSrcSet,fallbackMedia} from "../../lib/public-media";
import {verseForDate,encouragementText,type VerseEntry} from "./daily-verses";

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
 if(e.greeting){c.fillStyle="rgba(4,12,25,.70)";c.fillRect(65,48,950,78);c.textAlign="center";c.fillStyle="#fff3cb";c.font="600 43px Georgia, serif";c.fillText(e.greeting,540,87);c.textAlign="left";}
 // Keep export typography proportional to the on-page square card, at 1080px.
 let size=e.message.length>85?64:74,lines:string[]=[];
 while(size>=30){c.font="600 "+size+"px Georgia, serif";lines=wrap(c,e.message,900);if(lines.length*size*1.24<=470)break;size-=2;}
 const lineHeight=size*1.24, lastCenter=930;
 c.fillStyle=accent;c.font="700 29px sans-serif";c.fillText(("Daily "+e.kind).toUpperCase(),90,lastCenter-(lines.length-1)*lineHeight-size*.65-40);
 // Canvas font is mutable: restore the fitted headline font after drawing the label.
 c.font="600 "+size+"px Georgia, serif";c.fillStyle="#fffdf4";
 lines.forEach((line,i)=>c.fillText(line,90,lastCenter-(lines.length-1-i)*lineHeight));
 c.fillStyle=accent;c.font="600 34px sans-serif";c.fillText(e.ref,90,1001);
 return new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("Unable to create the card.")),"image/png"));
}
function download(blob:Blob,date:string){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="PASS-Daily-"+date+".png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
type VerseComment={id?:string;body:string;own:boolean};
type Engagement={date:string;likes:number;comments:number;liked:boolean;discussion?:VerseComment[];own?:{status:string;body:string}|null;moderator?:boolean;pending?:VerseComment[]};
async function engagementRequest<T>(user:User|null,discussion:boolean,body?:Record<string,unknown>,signal?:AbortSignal):Promise<T>{
 const headers:Record<string,string>={};
 if(user)headers.Authorization="Bearer "+await user.getIdToken();
 if(body)headers["Content-Type"]="application/json";
 const res=await fetch("/api/daily-verse/engagement"+(discussion?"?discussion=1":""),{method:body?"POST":"GET",headers,body:body?JSON.stringify(body):undefined,cache:"no-store",signal});
 const data=await res.json().catch(()=>null);
 if(!res.ok||!data)throw Error(data?.error||"Engagement is temporarily unavailable.");
 return data as T;
}
function PremiumHeart({className=""}:{className?:string}){
 const id=useId();
 return <svg className={className} viewBox="0 0 100 100" width="100" height="100" aria-hidden="true"><defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffb8cc"/><stop offset="28%" stopColor="#ff526f"/><stop offset="67%" stopColor="#d51848"/><stop offset="100%" stopColor="#810833"/></linearGradient></defs><path d="M50 91 11 52C-12 28 15 1 35 10c7 3 12 8 15 13 4-5 9-10 15-13 21-9 47 18 24 42Z" fill={"url(#"+id+")"} stroke="#ff9fb2" strokeWidth="2"/><path d="M13 34C11 18 30 13 38 23" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="5" strokeLinecap="round"/></svg>
}
function HeartCelebration(){
 const particles=[[-39,-64,22,-22],[-28,-78,16,20],[-14,-52,27,-14],[0,-83,22,0],[14,-68,17,24],[28,-77,24,-20],[39,-53,20,24],[-40,-32,14,-30],[37,-31,14,25],[-15,-36,14,-12],[17,-40,12,16],[3,-48,18,0]];
 return <div className="verse-heart-celebration" aria-hidden="true"><div className="verse-heart-glow"/><PremiumHeart className="verse-heart-center"/>{particles.map(([x,y,size,tilt],i)=><span key={i} className="verse-heart-particle" style={{"--x":x+"cqi","--y":y+"cqi","--size":size+"px","--tilt":tilt+"deg","--delay":(i%5)*75+"ms"} as React.CSSProperties}><PremiumHeart/></span>)}</div>
}
function VerseIcon({kind,filled=false}:{kind:"like"|"comment"|"share";filled?:boolean}){
 return <svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill={filled?"currentColor":"none"}>{kind==="like"?<path d="M20.8 4.8a5.3 5.3 0 0 0-7.5 0L12 6.1l-1.3-1.3a5.3 5.3 0 0 0-7.5 7.5L12 21l8.8-8.7a5.3 5.3 0 0 0 0-7.5Z"/>:kind==="comment"?<path d="M21 11.4a8.7 8.7 0 0 1-9.1 8.3c-1.3 0-2.4-.2-3.5-.7L3 21l1.5-5a8 8 0 0 1-1.7-4.6A8.7 8.7 0 0 1 12 3a8.7 8.7 0 0 1 9 8.4Z"/>:<><path d="M12 15V3m-4 4 4-4 4 4"/><path d="M5 11H4v9h16v-9h-1"/></>}</svg>
}
export default function DailyVerse({home=false}:{home?:boolean}){
 const [date,setDate]=useState(""),[theme,setTheme]=useState<Theme>("natural"),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[prepared,setPrepared]=useState<{key:string;blob:Blob}|null>(null),[cardError,setCardError]=useState(false);
 useEffect(()=>{setDate(dateNow());const update=()=>setDate(dateNow());window.addEventListener("focus",update);const timer=window.setInterval(update,60000);return()=>{window.removeEventListener("focus",update);window.clearInterval(timer)}},[]);
 const entry=date?verseForDate(date):null;
 const [pulse,setPulse]=useState(0),[burst,setBurst]=useState(false);
 useEffect(()=>{if(!pulse)return;const timer=window.setTimeout(()=>setBurst(false),2750);return()=>window.clearTimeout(timer)},[pulse]);
 useEffect(()=>{setBurst(false)},[date]);
 const [user,setUser]=useState<User|null>(null),[engagement,setEngagement]=useState<Engagement|null>(null),[panel,setPanel]=useState<"share"|"comments"|null>(null),[actionBusy,setActionBusy]=useState(false),[discussionError,setDiscussionError]=useState(""),[comment,setComment]=useState("");
 const requested=useRef(0),writeInProgress=useRef(false);

 useEffect(()=>{try{return onIdTokenChanged(getFirebaseAuth(),u=>setUser(u?.emailVerified?u:null))}catch{return undefined}},[]);
 useEffect(()=>{setEngagement(null);setDiscussionError("");setComment("");requested.current++},[date,user]);
 const loadEngagement=useCallback(async(discussion:boolean,signal?:AbortSignal)=>{
  if(!date||writeInProgress.current)return;
  const seq=++requested.current;
  try{const data=await engagementRequest<Engagement>(user,discussion,undefined,signal);if(!signal?.aborted&&seq===requested.current&&data.date===date){setEngagement(old=>discussion?data:{...old,...data});setDiscussionError("")}}
  catch(e){if(!signal?.aborted&&seq===requested.current)setDiscussionError(e instanceof Error?e.message:"Engagement is unavailable.")}
 },[date,user]);
 useEffect(()=>{if(!date)return;const controller=new AbortController();const refresh=()=>{if(document.visibilityState==="visible")void loadEngagement(panel==="comments",controller.signal)};
 refresh();const timer=window.setInterval(refresh,panel==="comments"?15000:45000);window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",refresh);
 return()=>{controller.abort();window.clearInterval(timer);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",refresh)}},[user,date,panel,loadEngagement]);
 const visibleLikes=engagement?.date===date?engagement.likes:undefined,visibleComments=engagement?.date===date?engagement.comments:undefined;
 const activeLike=engagement?.date===date&&engagement.liked;
 async function toggleLike(){
  if(writeInProgress.current)return;
  if(!engagement||engagement.date!==date){void loadEngagement(panel==="comments");return;}
  const next=!engagement.liked;
  writeInProgress.current=true;requested.current++;setActionBusy(true);setDiscussionError("");
  try{const data=await engagementRequest<Engagement>(user,false,{date,action:"like",active:next});if(data.date===date){setEngagement(old=>({...old,...data}));if(next){setPulse(p=>p+1);setBurst(true)}else setBurst(false)}}
  catch(e){setDiscussionError(e instanceof Error?e.message:"Unable to save reaction.")}
  finally{writeInProgress.current=false;setActionBusy(false)}
 }
 async function commentAction(action:string,id?:string){
  if(!user||writeInProgress.current)return;
  writeInProgress.current=true;requested.current++;setActionBusy(true);setDiscussionError("");
  try{await engagementRequest(user,false,{date,action,...(id?{id}:{}),...(action==="comment"?{body:comment.trim()}:{})});if(action==="comment")setComment("");}
  catch(e){setDiscussionError(e instanceof Error?e.message:"Unable to save comment.");return;}
  finally{writeInProgress.current=false;setActionBusy(false)}
  void loadEngagement(true);
 }
 function submitComment(e:FormEvent){e.preventDefault();if(comment.trim())void commentAction("comment")}
 const key=date+":"+theme;
 const blob=prepared?.key===key?prepared.blob:null;
 const [cardRetry,setCardRetry]=useState(0);
 useEffect(()=>{if(panel!=="share"||!date||blob)return;let active=true;setCardError(false);buildCard(verseForDate(date),theme).then(image=>{if(active)setPrepared({key:date+":"+theme,blob:image})}).catch(()=>{if(active)setCardError(true)});return()=>{active=false}},[date,theme,panel,blob,cardRetry]);
 async function share(kind:"card"|"text"|"download"){
  if(!entry||busy)return;setBusy(true);setStatus("");const message=encouragementText(entry)+"\n\nhttps://www.passdaily.org/daily-verse";
  try{
   if(kind==="card"||kind==="download"){
    if(!blob)throw Error("The image is still preparing.");
    const file=new File([blob],"PASS-Daily-"+date+".png",{type:"image/png"});
    if(kind==="card"&&navigator.canShare?.({files:[file]})&&navigator.share){await navigator.share({files:[file],title:"PASS Daily — "+entry.kind,text:message});setStatus("Sharing complete.")}
    else{download(blob,date);setStatus("Your encouragement card has been downloaded.")}
   }else if(navigator.share){await navigator.share({title:"PASS Daily — "+entry.kind,text:message});setStatus("Sharing complete.")}
   else{await navigator.clipboard.writeText(message);setStatus("Encouragement and Scripture copied. You can paste them into WhatsApp or another app.")}
  }catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setStatus("Sharing was unavailable. Try downloading the card or copying the Scripture.");}finally{setBusy(false)}
 }
 async function copy(){if(!entry)return;try{await navigator.clipboard.writeText(entry.verse+"\n— "+entry.ref+" (KJV)\nhttps://www.passdaily.org/daily-verse");setStatus("Scripture copied.")}catch{setStatus("Copy is unavailable in this browser. Select the verse text manually.")}}
 if(!entry)return <div className="verse-loading" role="status">Preparing today’s Scripture…</div>;
 const [top,mid,bottom,accent]=themes[theme];
 return <><div className="daily-verse-grid"><div>
  <article className={"daily-verse-card verse-artwork"+(entry.message.length>85?" verse-artwork-long":"")} style={{"--verse-accent":accent} as React.CSSProperties}>
   <img key={entry.image} className="verse-artwork-photo" src={mediaUrl(imagePath(entry),"w-640,q-80")} srcSet={mediaSrcSet(imagePath(entry),[480,640,960])} sizes="(max-width: 700px) 90vw, 560px" alt="" aria-hidden="true" loading={home?"lazy":"eager"} onError={e=>fallbackMedia(e.currentTarget,imagePath(entry))}/>
   <div aria-hidden="true" className="verse-artwork-shade" style={{backgroundImage:"linear-gradient(180deg,"+top+" 0%,"+mid+" 44%,"+bottom+" 100%)"}}/>
   {entry.greeting&&<p className="verse-seasonal-greeting">{entry.greeting}</p>}
   <div className="verse-artwork-text"><p className="verse-artwork-kicker">Daily {entry.kind}</p><p className="verse-artwork-message">{entry.message}</p><p className="verse-artwork-reference">{entry.ref}</p></div>
   {burst&&activeLike&&<HeartCelebration key={pulse}/>}
   <div className="verse-artwork-actions" aria-label="Daily encouragement card actions">
    <button type="button" className="verse-artwork-action" aria-label={activeLike?"Unlike":"Like"} title={activeLike?"Unlike":"Like"} aria-pressed={activeLike} disabled={actionBusy||!engagement||engagement.date!==date} onClick={()=>void toggleLike()}><span className={activeLike?"verse-heart liked":"verse-heart"} key={pulse}>{activeLike?<PremiumHeart className="verse-heart-symbol"/>:<VerseIcon kind="like"/>}</span>{visibleLikes!==undefined&&<span className="verse-action-count">{visibleLikes}</span>}</button>
    <button type="button" className="verse-artwork-action" aria-label="Comments" title="Comments" aria-expanded={panel==="comments"} aria-controls="verse-comment-panel" onClick={()=>setPanel(p=>p==="comments"?null:"comments")}><VerseIcon kind="comment"/>{visibleComments!==undefined&&<span className="verse-action-count">{visibleComments}</span>}</button>
    <button type="button" className="verse-artwork-action" aria-label="Share" title="Share" aria-expanded={panel==="share"} aria-controls="verse-share-panel" onClick={()=>setPanel(p=>p==="share"?null:"share")}><VerseIcon kind="share"/></button>
   </div>
  </article>
  {panel==="share"&&<div className="verse-interaction-panel" id="verse-share-panel"><div className="verse-panel-heading"><strong>Share Today’s Encouragement</strong><button type="button" aria-label="Close share options" onClick={()=>setPanel(null)}>×</button></div><div className="verse-panel-buttons"><button className="button button-primary" type="button" disabled={busy||!blob} onClick={()=>void share("card")}>Share Image</button><button className="button button-light" type="button" disabled={busy||!blob} onClick={()=>void share("download")}>Save Image</button><button className="journey-inline" type="button" onClick={()=>void share("text")}>Share Text</button><button className="journey-inline" type="button" onClick={()=>void copy()}>Copy Verse</button></div></div>}
  {panel==="comments"&&<div className="verse-interaction-panel" id="verse-comment-panel"><div className="verse-panel-heading"><strong>Comments {visibleComments!==undefined?"("+visibleComments+")":""}</strong><button type="button" aria-label="Close comments" onClick={()=>setPanel(null)}>×</button></div>
    {engagement?.discussion?engagement.discussion.length?engagement.discussion.map((c,i)=><div className="verse-comment" key={c.id||i}><strong>{c.own?"You":"PASS Daily reader"}</strong><p>{c.body}</p>{engagement.moderator&&c.id&&<button type="button" className="journey-inline" disabled={actionBusy} onClick={()=>void commentAction("remove",c.id)}>Remove</button>}</div>):<p className="community-muted">Be the first to comment.</p>:<p className="community-muted">Loading comments…</p>}
    {!user?<p><Link href="/account/sign-in?next=%2Fdaily-verse" className="journey-inline">Sign in</Link> with a verified account to join the public conversation.</p>:<>
    {engagement?.own&&(engagement.own.status==="approved"||engagement.own.status==="pending")?<div className="verse-own-comment">{engagement.own.status==="pending"&&<p>Your comment is awaiting review: {engagement.own.body}</p>}<button type="button" disabled={actionBusy} className="journey-inline" onClick={()=>void commentAction("withdraw")}>Withdraw my comment</button></div>:<form onSubmit={submitComment}><label htmlFor="verse-comment-field">Leave a comment</label><textarea id="verse-comment-field" rows={2} maxLength={600} required value={comment} onChange={e=>setComment(e.target.value)} placeholder="Amen, or share a thought about today’s verse…" /><p className="community-muted">One comment per day. Your comment will be public without your name. Keep it respectful and avoid sharing private information.</p><button className="button button-primary" type="submit" disabled={actionBusy||!comment.trim()||!engagement?.discussion}>Post Comment</button></form>}
    {engagement?.moderator&&!!engagement.pending?.length&&<div className="verse-moderation"><strong>Awaiting Review</strong>{engagement.pending.map(c=><div className="verse-comment" key={c.id}><p>{c.body}</p><div className="verse-panel-buttons"><button type="button" disabled={actionBusy} className="button button-primary" onClick={()=>void commentAction("approve",c.id)}>Approve</button><button type="button" disabled={actionBusy} className="journey-inline" onClick={()=>void commentAction("reject",c.id)}>Reject</button></div></div>)}</div>}
   </>}
  </div>}
  <div className="verse-artwork-options"><div className="verse-theme-select"><span>Photo tone</span>{(["natural","warm","evening"] as const).map(t=><button type="button" key={t} className={"theme-swatch swatch-"+t} aria-label={t+" tone"} title={t} aria-pressed={theme===t} onClick={()=>setTheme(t)}/>)}</div></div>
  {discussionError&&<p className="verse-engagement-error" role="status">{discussionError}</p>}
  {panel==="share"&&<><p role="status" className="verse-share-status">{status||(!blob?(cardError?"Image preparation failed. You can still share the text.":"Preparing your shareable encouragement card…"):"")}</p>{cardError&&!blob&&<button type="button" className="journey-inline" onClick={()=>{setCardError(false);setStatus("");setCardRetry(n=>n+1)}}>Retry Image</button>}</>}
 </div><div className="verse-devotion"><p className="eyebrow">{entry.occasion?entry.occasion.toUpperCase():"TODAY’S "+entry.kind.toUpperCase()}</p><h2>{entry.message}</h2><h3>Today’s Scripture</h3><blockquote className="verse-full-text">{entry.verse}<cite>{entry.ref} · KJV</cite></blockquote><h3>Reflection</h3><p>{entry.reflection}</p><h3>Prayer</h3><p>{entry.prayer}</p><Link className="button button-primary" href={"/bible?ref="+encodeURIComponent(entry.ref)}>Read in Context →</Link>{home?<Link className="journey-inline" href="/daily-verse">Open Daily Encouragement →</Link>:<Link className="journey-inline" href="/the-word">Explore Reading Journeys →</Link>}<p className="community-muted">King James Version · A curated Scripture for each day and special Christian occasions.</p></div></div>
 <style jsx global>{`
 .daily-verse-card.verse-artwork{display:flex;align-items:stretch;justify-content:flex-end;aspect-ratio:1;min-height:0;padding:7.4% 8.3%;border-radius:16px;background-size:cover;background-position:center;container-type:inline-size;color:#fffdf4;text-align:left;text-shadow:0 2px 9px #000d;overflow:hidden}
 .daily-verse-card.verse-artwork{isolation:isolate;background:#233b30}
 .verse-artwork-photo,.verse-artwork-shade{position:absolute;inset:0;height:100%;width:100%;object-fit:cover;pointer-events:none;z-index:-2}
 .verse-artwork-shade{z-index:-1}
 .daily-verse-card.verse-artwork::before{display:none}
 .verse-artwork .verse-artwork-text{width:100%;display:flex;flex-direction:column;gap:clamp(9px,2.4cqi,17px)}
 .verse-artwork-kicker{font-size:clamp(.62rem,2.65cqi,.9rem);font-weight:700;color:var(--verse-accent);text-transform:uppercase;letter-spacing:.13em;margin:0;line-height:1.2}
 .daily-verse-card.verse-artwork .verse-artwork-message{font-family:Georgia,serif;font-size:clamp(1.03rem,7.3cqi,2.65rem);line-height:1.24;font-weight:600;margin:0;overflow-wrap:break-word}
 .daily-verse-card.verse-artwork.verse-artwork-long .verse-artwork-message{font-size:clamp(.97rem,6.4cqi,2.25rem)}
 .verse-devotion .verse-full-text{margin:0 0 20px;padding:13px 15px;border-left:3px solid #8aa78b;background:#f3f7f0;border-radius:0 8px 8px 0;font-family:Georgia,serif;line-height:1.65;color:#29483a}
 .verse-full-text cite{display:block;font-family:system-ui,sans-serif;font-style:normal;font-size:.78rem;font-weight:700;margin-top:9px;color:#47664e}
 .verse-artwork .verse-artwork-reference{font-size:clamp(.75rem,3.3cqi,1.15rem);font-weight:600;line-height:1.3;letter-spacing:.025em;color:var(--verse-accent);margin:0}
 .verse-artwork-actions{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:7px;padding:4px 8px;background:#10251d9c;border:1px solid #ffffff34;border-radius:100px;backdrop-filter:blur(7px);z-index:2}
 .daily-verse-card.verse-artwork{padding-bottom:calc(7.4% + 48px)}
 .verse-artwork-action{min-width:47px;min-height:40px;display:flex;align-items:center;justify-content:center;gap:5px;padding:5px 8px;border:0;border-radius:20px;color:#fff;background:transparent;cursor:pointer;transition:background .18s,transform .18s}
 .verse-artwork-action:hover,.verse-artwork-action:focus-visible,.verse-artwork-action[aria-expanded=true]{background:#ffffff24}
 .verse-artwork-action:active{transform:scale(.9)}
 .verse-artwork-action:focus-visible{outline:2px solid #fff;outline-offset:2px}
 .verse-artwork-action:disabled{opacity:.65;cursor:wait}
 .verse-artwork-action[aria-pressed=true]{color:#ff7788}
 .verse-heart{position:relative;display:flex;align-items:center;justify-content:center}
 .verse-heart-symbol{display:block;flex:none;width:23px;height:23px;filter:drop-shadow(0 1px 3px #ff315a99)}
 .verse-heart.liked>svg{animation:verse-heart-pop .5s cubic-bezier(.22,1,.36,1) both}
 @keyframes verse-heart-pop{0%{transform:scale(.65)}45%{transform:scale(1.35)}100%{transform:scale(1)}}
 .verse-heart-celebration{position:absolute;inset:0;pointer-events:none;z-index:4;overflow:hidden}
 .verse-heart-center{position:absolute;top:45%;left:50%;width:clamp(90px,27cqi,170px);height:auto;filter:drop-shadow(0 8px 22px #ed1c6988);animation:verse-heart-center 1.55s cubic-bezier(.2,.8,.23,1) both}
 .verse-heart-glow{position:absolute;top:45%;left:50%;width:45cqi;height:45cqi;border-radius:50%;background:radial-gradient(circle,#ff82aa66,transparent 70%);animation:verse-heart-glow 1.5s ease-out both}
 .verse-heart-particle{position:absolute;left:50%;top:88%;width:clamp(18px,var(--size),36px);opacity:0;filter:drop-shadow(0 2px 4px #0005);animation:verse-heart-rise 2.2s cubic-bezier(.17,.56,.29,1) var(--delay) both}
 .verse-heart-particle>svg{display:block;width:100%;height:auto}
 @keyframes verse-heart-center{0%{opacity:0;transform:translate(-50%,-50%) scale(.25) rotate(-12deg)}20%{opacity:1;transform:translate(-50%,-50%) scale(1.15) rotate(3deg)}35%,60%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-85%) scale(.84)}}
 @keyframes verse-heart-glow{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}30%{opacity:1;transform:translate(-50%,-50%) scale(1.2)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.7)}}
 @keyframes verse-heart-rise{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}12%{opacity:1}65%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) rotate(var(--tilt)) scale(.85)}}
 @media(prefers-reduced-motion:reduce){.verse-heart.liked>svg{animation:none}.verse-heart-celebration{display:none}.verse-artwork-action{transition:none}}
 .verse-action-count{font-size:.76rem;font-weight:600;font-variant-numeric:tabular-nums;line-height:1}
 .verse-interaction-panel{margin-top:10px;background:white;border:1px solid #dbe5d8;border-radius:13px;padding:16px;color:#244d32;animation:verse-panel-enter .18s ease-out;overflow-wrap:anywhere}
 @keyframes verse-panel-enter{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:translateY(0)}}
 .verse-panel-heading{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}
 .verse-panel-heading button{font-size:1.6rem;background:none;border:0;cursor:pointer;color:#244d32;line-height:1}
 .verse-panel-buttons{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
 .verse-panel-buttons button.journey-inline,.verse-interaction-panel button.journey-inline{background:none;border:0;cursor:pointer}
 .verse-interaction-panel .button-light{margin:0}
 .verse-interaction-panel form{display:grid;gap:8px}
 .verse-interaction-panel textarea{font:inherit;border:1px solid #d6dfd4;border-radius:8px;padding:9px;width:100%;resize:vertical}
 .verse-interaction-panel p{margin:5px 0;font-size:.88rem}
 .verse-comment{border-top:1px solid #e3eae0;padding:12px 0}
 .verse-comment strong{font-size:.8rem}
 .verse-own-comment,.verse-moderation{border-top:1px solid #dbe5d8;padding-top:10px;margin-top:10px}
 .verse-engagement-error{font-size:.84rem;color:#91454c}
 .verse-artwork-options{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-top:14px}
 .verse-artwork-options .verse-theme-select{margin:0;font-size:.84rem;gap:9px}
 .verse-artwork-options .theme-swatch{width:27px;height:27px}
 .verse-artwork-text-actions{display:flex;gap:12px;align-items:center}
 .verse-artwork-text-actions button{background:transparent;border:0;padding:4px 0;cursor:pointer}
 @media(max-width:400px){.daily-verse-card.verse-artwork{aspect-ratio:1;min-height:0;padding:6% 7% calc(5% + 43px)}.verse-artwork-action{min-height:36px;min-width:40px;padding:4px 7px}.verse-artwork-action svg{width:20px;height:20px}.verse-artwork-actions{bottom:7px;padding:3px 5px}.verse-artwork .verse-artwork-text{gap:8px}}
 `}</style></>;
}
