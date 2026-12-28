"use client";
import {useEffect,useRef,useState} from "react";
import { DISCIPLESHIP_ENABLED } from "../../lib/feature-flags";
import {mediaUrl,mediaSrcSet,fallbackMedia} from "../../lib/public-media";

const localVideo="/seasonal/new-year-2027.mp4";
const localPoster="/seasonal/new-year-2027-poster.webp";
// Public ImageKit media URLs only; never use an upload API key on the client.
const videoURL=process.env.NEXT_PUBLIC_NEW_YEAR_VIDEO_URL||mediaUrl(localVideo);
const posterURL=process.env.NEXT_PUBLIC_NEW_YEAR_POSTER_URL||mediaUrl(localPoster,"w-960,q-80");
const normalHero="/passdaily-hero.webp";
const dateFormat=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Toronto",year:"numeric",month:"2-digit",day:"2-digit"});
function torontoDate(date:Date){
 const parts=dateFormat.formatToParts(date);
 return ["year","month","day"].map(t=>parts.find(p=>p.type===t)?.value).join("-");
}
export function newYearActive(date:Date){
 const day=torontoDate(date);
 return day>="2027-01-01"&&day<="2027-01-05";
}

export default function HomeHero(){
 const [celebrate,setCelebrate]=useState(false);
 const [allowMotion,setAllowMotion]=useState(false),[loadVideo,setLoadVideo]=useState(false);
 const [paused,setPaused]=useState(false),[playing,setPlaying]=useState(false);
 const [source,setSource]=useState(videoURL),[poster,setPoster]=useState(posterURL);
 const [failed,setFailed]=useState(false);
 const section=useRef<HTMLElement>(null),video=useRef<HTMLVideoElement>(null);
 useEffect(()=>{
  const update=()=>setCelebrate(newYearActive(new Date())||new URLSearchParams(window.location.search).get("newyear-preview")==="1");
  update();const interval=window.setInterval(update,30000);
  return()=>window.clearInterval(interval);
 },[]);
 useEffect(()=>{
  if(!celebrate)return;
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection;
  const update=()=>setAllowMotion(!preference.matches&&!connection?.saveData&&!["slow-2g","2g","3g"].includes(connection?.effectiveType||""));
  update();preference.addEventListener("change",update);
  return()=>preference.removeEventListener("change",update);
 },[celebrate]);
 useEffect(()=>{
  if(!celebrate||!allowMotion)return;
  let timer:number|undefined;
  const schedule=()=>{timer=window.setTimeout(()=>setLoadVideo(true),900)};
  if(document.readyState==="complete")schedule();else window.addEventListener("load",schedule,{once:true});
  return()=>{window.removeEventListener("load",schedule);if(timer!==undefined)window.clearTimeout(timer)};
 },[celebrate,allowMotion]);
 useEffect(()=>{
  const el=video.current,hero=section.current;
  if(!el||!hero||!celebrate||!allowMotion||!loadVideo||failed)return;
  let inView=true;
  const sync=()=>{if(!paused&&inView&&!document.hidden)void el.play().catch(()=>setPlaying(false));else el.pause()};
  const observer=new IntersectionObserver(entries=>{inView=entries[0]?.isIntersecting??false;sync()},{threshold:.15});
  observer.observe(hero);document.addEventListener("visibilitychange",sync);sync();
  return()=>{observer.disconnect();document.removeEventListener("visibilitychange",sync);el.pause()};
 },[celebrate,allowMotion,loadVideo,paused,source,failed]);
 const toggle=()=>{
  if(playing){setPaused(true);video.current?.pause()}
  else {setPaused(false);void video.current?.play().catch(()=>setPlaying(false))}
 };
 return <section ref={section} className={celebrate?"hero hero-new-year":"hero hero-cdn"}>
  {!celebrate&&<img className="hero-cdn-photo" src={mediaUrl(normalHero,"w-960,q-80")} srcSet={mediaSrcSet(normalHero,[640,960,1440,1920])} sizes="100vw" alt="" aria-hidden="true" fetchPriority="high" onError={e=>fallbackMedia(e.currentTarget,normalHero)}/>}
  {celebrate&&<>
   <img className="new-year-media" src={poster} alt="" aria-hidden="true" fetchPriority="high" onError={()=>{if(poster!==localPoster)setPoster(localPoster)}}/>
   {allowMotion&&loadVideo&&!failed&&<video ref={video} className={"new-year-media new-year-video"+(playing?" is-playing":"")} src={source} muted loop playsInline preload="none" aria-hidden="true" onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>{if(source!==localVideo)setSource(localVideo);else setFailed(true);setPlaying(false)}}/>}
  </>}
  <div className="hero-copy">
   <p className="eyebrow">PLANT A SPIRITUAL SEED DAILY</p>
   {celebrate?<><h1 className="new-year-greeting"><span className="new-year-gold-label new-year-gold" data-gold="Happy New Year"><span className="new-year-gold-face">Happy New Year</span></span> <span className="new-year-gold-year new-year-gold" data-gold="2027"><span className="new-year-gold-face">2027</span><i className="new-year-gold-spark" aria-hidden="true"/></span></h1><p className="new-year-blessing">A new year to grow in grace, walk in faith and stay rooted in God's Word.</p></>:<h1>Rooted in the Word.<br/><em>Growing</em> Every Day.</h1>}
   <p className="hero-intro">{DISCIPLESHIP_ENABLED ? "Read the Bible, follow free reading and prayer plans, and grow through Christian discipleship — one day at a time." : "Read the Bible, follow free reading and prayer plans, and grow in your walk with God — one day at a time."}</p>
   <div className="hero-actions"><a className="button button-primary" href="/the-word#journeys">Explore Reading Plans <span aria-hidden="true">→</span></a><a className="text-link" href="/bible">Open the Bible</a><a className="text-link" href="/account/sign-in">Sign In</a></div>
   <div className="hero-welcome"><p className="hero-note">Come as you are. There is room to grow.</p></div>
  </div>
  {celebrate&&allowMotion&&loadVideo&&!failed&&<button type="button" className="new-year-motion-toggle" onClick={toggle}>{playing?"Pause fireworks":"Play fireworks"}</button>}
 </section>;
}
