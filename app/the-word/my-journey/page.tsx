"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, onSnapshot, runTransaction, serverTimestamp } from "firebase/firestore";
import { getFirebaseAuth,getFirebaseDb } from "../../../lib/firebase/client";
import { dateForDay,displayDate,PLAN_ID,today,validDate,validZone,orientationDateFor,unlockedWeek,type Enrollment } from "../../../lib/reading-journeys";
import { getPlan,planWeeks,rhythmLabel } from "../journey-plans";
import ReadingLinks, {readingReferences} from "../reading-links";
import {usePrivateSync} from "../../../lib/private-sync";
import { ReadingDayCelebration, useReadingDayCelebration } from "../../components/reading-day-celebration";
import BrandFooter from "../../components/brand-footer";
import ReaderAccountLink from "../../components/reader-account-link";
import { PASS_LOGO_DATA } from "../../pass-logo-data";

export default function MyJourney(){
 const [id,setId]=useState("");
 const [user,setUser]=useState<User|null>(null);
 const [authReady,setAuthReady]=useState(false);
 const [enrollment,setEnrollment]=useState<Enrollment|null>(null);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [selected,setSelected]=useState(0);
 const [busy,setBusy]=useState(false);
 const completing=useRef(false);
 const localCompletionIntent=useRef<{uid:string;id:string;day:number;prayer:boolean}|null>(null);
 const {event,celebrate}=useReadingDayCelebration();
 const [reflection,setReflection]=useState("");
 const [orientation,setOrientation]=useState<string|null>(null);
 useEffect(()=>{
   const key=new URLSearchParams(window.location.search).get("enrollment")||"";
   if((key.startsWith("individual-")&&getPlan(key.slice(11)))||/^group-[A-Za-z0-9_-]{1,120}$/.test(key))setId(key);
   else {setError("Choose a reading journey first.");setLoading(false);}
   try{return onAuthStateChanged(getFirebaseAuth(),u=>{setUser(u?.emailVerified?u:null);setAuthReady(true)},()=>setAuthReady(true));}catch{setAuthReady(true);}
 },[]);
 useEffect(()=>{
   setEnrollment(null);setSelected(0);
   if(!user||!id)return;
   setLoading(true);setError("");
   try{return onSnapshot(doc(getFirebaseDb(),"users",user.uid,"enrollments",id),s=>{
     const d=s.data();
     const registeredPlan=getPlan(d?.planId);
     if(!d||!registeredPlan||!validDate(d.startDate)||!validZone(d.timeZone)||!Number.isInteger(d.completedDays)||d.completedDays<0||d.completedDays>registeredPlan.days.length){setEnrollment(null);setError("This enrollment is not available.");}
     else setEnrollment({...d,id:s.id} as Enrollment);
     setLoading(false);
   },()=>{setError("Could not load your account-backed journey. Please try again later.");setLoading(false);});}catch{setError("Reading progress is unavailable.");setLoading(false);}
 },[user,id]);
 const groupId=enrollment?.mode==="group"?enrollment.groupId:"";
 const groupZone=enrollment?.timeZone||"America/Toronto";
 useEffect(()=>{
   setOrientation(null);
   if(!groupId)return;
   try{return onSnapshot(doc(getFirebaseDb(),"groups",groupId),snapshot=>{
     setOrientation(orientationDateFor(snapshot.data()?.orientationDate,groupZone)||null);
   },()=>setOrientation(null));}catch{setOrientation(null);}
 },[groupId,groupZone]);
 const plan=getPlan(enrollment?.planId)||getPlan(id.startsWith("individual-")?id.slice(11):PLAN_ID)||getPlan(PLAN_ID)!;
 const planDays=plan.days, weekThemes=plan.weekThemes, TOTAL_DAYS=planDays.length;
 const prayer=plan.kind==="prayer";
 const availableWeek=unlockedWeek(enrollment?.completedDays||0,plan);
 const availableDays=planDays.filter(d=>d.week<=availableWeek);
 const current=availableDays[Math.max(0,Math.min(availableDays.length-1,(selected||((enrollment?.completedDays||0)+1))-1))];
 const weekDays=availableDays.filter(d=>d.week===current.week);
 function chooseDay(day:number){
   if(!availableDays.some(d=>d.day===day))return;
   setSelected(day);setNotice("");
 }
 const reflectionKey=user&&id?"passdaily-reflection:"+user.uid+":"+id+":"+current.day:"";
 useEffect(()=>{setReflection("");if(reflectionKey)try{setReflection(localStorage.getItem(reflectionKey)||"")}catch{}},[reflectionKey]);
 const due=enrollment?planDays.filter(d=>dateForDay(enrollment.startDate,d.day,plan.daysPerWeek)<=today(enrollment.timeZone)).length:0;
 const started=enrollment?today(enrollment.timeZone)>=enrollment.startDate:false;
 const canComplete=!!enrollment&&started&&current.day===enrollment.completedDays+1;
 const refs=useMemo(()=>readingReferences(current.reading),[current.reading]);
 const taskPrefix=user&&id?"passdaily-chapter:"+user.uid+":"+id+":"+current.day+":":"";
 const scope=id&&enrollment&&!prayer?"chapter:"+id+":"+current.day:"";
 const sync=usePrivateSync(user?.uid||"",scope,()=>{
   try{return Object.fromEntries(refs.filter(ref=>taskPrefix&&localStorage.getItem(taskPrefix+ref)==="1").map(ref=>[ref,"1"]));}catch{return {};}
 });
 const readChapters=refs.filter(ref=>sync.items[ref]==="1");
 function toggleChapter(reference:string,checked:boolean){
   if(!canComplete||busy||!taskPrefix||!refs.includes(reference))return;
   if(!sync.write({[reference]:checked?"1":""}))setNotice("Chapter change could not be saved locally. Check the sync status before leaving.");
   else {
     if(checked&&user&&refs.every(ref=>ref===reference||sync.items[ref]==="1"))localCompletionIntent.current={uid:user.uid,id,day:current.day,prayer};
     else if(!checked&&localCompletionIntent.current?.day===current.day)localCompletionIntent.current=null;
     setNotice("");
   }
 }
 const allRead=refs.length>0&&refs.every(ref=>readChapters.includes(ref));
 useEffect(()=>{if(!prayer&&canComplete&&allRead&&sync.status==="synced"&&!busy)void complete();},[allRead,canComplete,scope,sync.status]);
 useEffect(()=>{
   const intent=localCompletionIntent.current;
   if(!intent||!user||!enrollment||intent.uid!==user.uid||intent.id!==id||enrollment.completedDays<intent.day)return;
   celebrate(intent.day,intent.prayer,intent.uid+":"+intent.id+":"+intent.day);
   localCompletionIntent.current=null;
 },[user,id,enrollment?.completedDays,celebrate]);
 async function complete(){
   if(!user||!enrollment||!canComplete||busy||completing.current)return;
    completing.current=true;
    if(!allRead||prayer) localCompletionIntent.current={uid:user.uid,id,day:current.day,prayer};
   setBusy(true);setNotice("");
   try{
     const db=getFirebaseDb(),ref=doc(db,"users",user.uid,"enrollments",id);
     const completed=await runTransaction(db,async tx=>{const d=(await tx.get(ref)).data();if(!d||d.planId!==plan.id)throw Error("Missing enrollment");if(d.completedDays>=current.day)return false;if(d.completedDays!==current.day-1)throw Error("Complete previous day first");tx.update(ref,{completedDays:current.day,updatedAt:serverTimestamp()});return true;});
      if(completed)celebrate(current.day,prayer,user.uid+":"+id+":"+current.day);
     let reflectionSaved=true;
     if(reflectionKey&&reflection.trim())try{localStorage.setItem(reflectionKey,reflection)}catch{reflectionSaved=false;}
     setNotice(reflectionSaved?"Reading complete! Your progress is saved to your account.":"Reading complete! Your progress is saved, but your reflection could not be saved on this device.");
     if(reflectionSaved)setSelected(0);
   }catch{setNotice("Completion was not saved. Check your connection and try again.");}
   finally{completing.current=false;setBusy(false);}
 }
 return <main className="ot-journey-page cloud-journey"><header className="ot-journey-header"><a href="/" className="ot-header-brand"><img src={PASS_LOGO_DATA} alt="PASS Daily"/></a><div className="reading-header-links"><Link href="/the-word#journeys" className="ot-back-link">← Reading Journeys</Link><ReaderAccountLink className="ot-back-link"/></div></header>
  <section className="cloud-reading-intro"><p className="eyebrow">{prayer?"MY PRAYER JOURNEY":"MY READING JOURNEY"}</p><h1>{plan.title}</h1>
  {!authReady?<p>Checking your account…</p>:!user?<p><Link className="button button-primary" href={"/account/sign-in?next="+encodeURIComponent("/the-word/my-journey?enrollment="+id)}>Sign In to Continue →</Link></p>:loading?<p>Loading your enrollment…</p>:error?<p role="alert">{error}</p>:enrollment&&<><p>{enrollment.mode==="group"?"Structured Group Journey":"Individual Journey"} · Starts {displayDate(enrollment.startDate)}</p><p>{rhythmLabel(plan)}</p>{enrollment.mode==="group"&&<p><strong>Group Orientation & Training:</strong> {orientation?displayDate(orientation):"Check the group schedule for details."}</p>}<div className="journey-enrollment"><div><strong>My Progress: {enrollment.completedDays}/{TOTAL_DAYS} {prayer?"prayer days":"reading days"}</strong><progress max={TOTAL_DAYS} value={enrollment.completedDays}/></div>{enrollment.mode==="group"&&<strong>Group Schedule: {due}/{TOTAL_DAYS} days</strong>}</div>{!started&&<p>Your scheduled start date has not arrived. You can preview your available readings below.</p>}{enrollment.mode==="group"&&due>enrollment.completedDays&&<p>You have {due-enrollment.completedDays} scheduled reading day(s) to complete. Take it one day at a time.</p>}</>}
  </section>
  {user&&enrollment&&!error&&<section className="cloud-reading-body"><div className="journey-schedule"><button type="button" className="button button-primary" onClick={()=>{setSelected(0);setNotice("");document.getElementById("current-reading")?.scrollIntoView({block:"start",behavior:"smooth"})}}>Continue My Reading →</button><label>Choose Week <select value={current.week} onChange={e=>{const first=availableDays.find(d=>d.week===Number(e.target.value));if(first)chooseDay(first.day)}}>{Array.from({length:availableWeek},(_,i)=>i+1).map(w=><option key={w} value={w}>Week {w} — {weekThemes[w]} ({planDays.filter(d=>d.week===w&&d.day<=enrollment.completedDays).length}/{planDays.filter(d=>d.week===w).length} complete)</option>)}</select></label><label>Choose Day <select value={current.day} onChange={e=>chooseDay(Number(e.target.value))}>{weekDays.map(d=><option key={d.day} value={d.day}>Day {d.day} · {d.reading}{d.day<=enrollment.completedDays?" ✓":""}</option>)}</select></label><p>{availableWeek<planWeeks(plan)?"Complete all the readings in your current week to unlock the next week. Completed weeks remain available for review.":"All weeks are now available for review."}</p></div><article className="ot-day-detail" id="current-reading" style={{scrollMarginTop:"1rem"}}><div className="ot-detail-topline"><span>WEEK {current.week} · DAY {current.day}</span><span>{current.day<=enrollment.completedDays?"COMPLETED":canComplete?"READY TO READ":"PREVIEW"}</span></div><h3>{current.title||weekThemes[current.week]}</h3>{enrollment.mode==="group"&&<p>Scheduled: {displayDate(dateForDay(enrollment.startDate,current.day,plan.daysPerWeek))}</p>}<div className="ot-scripture-box"><span className="ot-scripture-label">TODAY'S SCRIPTURE</span><strong>{current.reading}</strong>{prayer||!refs.length?<ReadingLinks reading={current.reading}/>:<><div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:12}}>{refs.map((ref,i)=>{const done=current.day<=enrollment.completedDays||readChapters.includes(ref);return <div key={ref+i} style={{display:"inline-flex",alignItems:"center",minHeight:44,padding:"0 8px",border:"1px solid currentColor",borderRadius:8,background:done?"#e4f3e6":undefined,color:done?"#24763c":undefined}}><label style={{display:"inline-flex",alignItems:"center",justifyContent:"center",minWidth:40,minHeight:44,cursor:canComplete&&!busy?"pointer":"default"}}><input type="checkbox" aria-label={"Mark "+ref+" as read"} checked={done} disabled={!canComplete||busy} onChange={e=>toggleChapter(ref,e.target.checked)} style={{width:19,height:19,accentColor:"#24763c",margin:0}}/></label><a href={"/bible?ref="+encodeURIComponent(ref)+(canComplete?"&task="+encodeURIComponent(taskPrefix+ref):"")} target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",alignItems:"center",minHeight:44,padding:"6px 6px"}}>{ref} {done?"✓":"↗"}</a></div>})}</div><small aria-live="polite">{current.day<=enrollment.completedDays?refs.length:refs.filter(ref=>readChapters.includes(ref)).length}/{refs.length} passages read</small>{canComplete&&<small role="status" style={{display:"block"}}>{sync.status==="synced"?"Chapter progress synced":sync.status==="loading"?"Connecting to your account…":sync.status==="pending"?"Chapter progress pending sync":"Chapter progress saved on this device; cloud sync unavailable."}</small>}{canComplete&&<p style={{fontSize:14,margin:"8px 0 0"}}>Read in PASS Daily, a physical Bible, or any other Bible app. Tick each passage when you finish, or mark all as read below.</p>}</>}</div><div className="ot-introduction"><span className="ot-scripture-label">{prayer?"BEFORE YOU PRAY":"BEFORE YOU READ"}</span><p>{current.introduction||"Take a quiet moment to read the assigned passages thoughtfully. Notice what they reveal about God and how you can respond."}</p></div>
  {prayer&&<div className="ot-introduction"><span className="ot-scripture-label">PRAYER PRACTICE</span><p>Pray the assigned Psalms aloud or silently. Respond to the words with thanksgiving, honest petitions and a personal commitment to trust God. Finish with a moment of stillness and record a prayer or insight if you wish.</p></div>}{(canComplete||current.day<=enrollment.completedDays)&&<div className="ot-godshot"><label htmlFor="cloud-godshot">{prayer?"PRAYER REFLECTION (OPTIONAL)":"YOUR GOD-SHOT (OPTIONAL)"}</label><textarea id="cloud-godshot" placeholder="What did today’s Scripture reveal to you about God?" rows={4} value={reflection} onChange={e=>setReflection(e.target.value)}/><div className="ot-reflection-actions"><span>Private on this device, not shared with leaders. Your reflection is also saved when you complete the reading.</span><button type="button" onClick={()=>{try{localStorage.setItem(reflectionKey,reflection);setNotice("Reflection saved on this device.")}catch{setNotice("Reflection could not be saved.")}}}>Save Reflection</button></div></div>}
  <div className="ot-complete-row"><button type="button" disabled={!canComplete||busy} onClick={complete}>{busy?"Saving…":current.day<=enrollment.completedDays?"✓ Completed":canComplete?(prayer?"Mark This Prayer Day Complete":allRead?"Save Completed Reading":"Mark All as Read"):"Complete Previous Days or Wait for the Start Date"}</button></div>{notice&&<p role="status">{notice}</p>}<div className="ot-day-navigation"><button disabled={current.day===1} onClick={()=>chooseDay(current.day-1)}>← Previous Day</button><button disabled={current.day===availableDays[availableDays.length-1].day} onClick={()=>chooseDay(current.day+1)}>Next Day →</button></div></article></section>}
  <ReadingDayCelebration event={event}/>
   <BrandFooter/>
 </main>
}
