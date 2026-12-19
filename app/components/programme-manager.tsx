"use client";
import {useState} from "react";
import {collection,addDoc,doc,updateDoc,Timestamp} from "firebase/firestore";
import {getFirebaseDb} from "../../lib/firebase/client";
import {getPlan,journeyPlans} from "../the-word/journey-plans";
import {dateForDay,displayDate,validDate,validZone} from "../../lib/reading-journeys";
export type ManagedGroup={id:string;title:string;planId:string;startDate:string;timeZone:string;published:boolean;registrationOpen:boolean;orientationDate?:string;registrationOpensAt?:{toDate():Date};registrationClosesAt?:{toDate():Date}};
function localInstant(value:string,zone:string):Date|null{
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)||!validZone(zone)||!validDate(value.slice(0,10)))return null;
 const target=Date.parse(value+":00Z");
 if(!Number.isFinite(target))return null;
 const fmt=new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
 function local(d:Date){const p=fmt.formatToParts(d),v=(k:string)=>p.find(x=>x.type===k)?.value||"";return v("year")+"-"+v("month")+"-"+v("day")+"T"+v("hour")+":"+v("minute")}
 let time=target;
 for(let n=0;n<4;n++){const wall=Date.parse(local(new Date(time))+":00Z");if(wall===target)break;time+=target-wall;}
 if(local(new Date(time))!==value)return null;
 // Reject ambiguous or nonexistent local times around clock changes.
 if([-7200000,-3600000,-1800000,1800000,3600000,7200000].some(offset=>local(new Date(time+offset))===value))return null;
 return new Date(time);
}
export default function ProgrammeManager({groups,onSelect}:{groups:ManagedGroup[];onSelect:(id:string)=>void}){
 const [planId,setPlanId]=useState("old-testament");
 const [title,setTitle]=useState("");
 const [start,setStart]=useState("");
 const [orientation,setOrientation]=useState("");
 const [zone,setZone]=useState("America/Toronto");
 const [opens,setOpens]=useState("");
 const [closes,setCloses]=useState("");
 const [description,setDescription]=useState("");
 const [notes,setNotes]=useState("");
 const [show,setShow]=useState(false);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const plan=getPlan(planId);
 async function create(){
   if(busy)return;
   const from=localInstant(opens,zone),to=localInstant(closes,zone);
   if(!plan||!title.trim()||!validDate(start)||!from||!to||from>=to||orientation&&(!validDate(orientation)||orientation>start)){setMessage("Check your dates, orientation and registration window. Avoid ambiguous local times around clock changes.");return;}
   const last=dateForDay(start,plan.days.length,plan.daysPerWeek), afterLast=new Date(last+"T00:00:00Z");afterLast.setUTCDate(afterLast.getUTCDate()+1);
   const deadline=localInstant(afterLast.toISOString().slice(0,10)+"T00:00",zone);
   if(!deadline||to>deadline){setMessage("Registration cannot close after the programme ends.");return;}
   setBusy(true);setMessage("");
   try{
     const ref=await addDoc(collection(getFirebaseDb(),"groups"),{planId,title:title.trim(),published:false,registrationOpen:false,startDate:start,timeZone:zone,registrationOpensAt:Timestamp.fromDate(from),registrationClosesAt:Timestamp.fromDate(to),orientationDate:orientation,description:description.trim(),meetingNotes:notes.trim()});
     setTitle("");setDescription("");setNotes("");setStart("");setOrientation("");setOpens("");setCloses("");setShow(false);onSelect(ref.id);setMessage("Draft created. Review it before publishing.");
   }catch{setMessage("Could not create the draft. Confirm director access and the latest Firestore rules.")}finally{setBusy(false)}
 }
 async function change(g:ManagedGroup,kind:"publish"|"registration"){
   if(busy)return;
   if(kind==="publish"&&!window.confirm("Publish this programme? The schedule will be visible to all readers."))return;
   setBusy(true);setMessage("");
   try{await updateDoc(doc(getFirebaseDb(),"groups",g.id),kind==="publish"?{published:true,registrationOpen:false}:{registrationOpen:!g.registrationOpen});setMessage(kind==="publish"?"Programme published with registration closed. You can enable registration separately.":"Registration setting updated. The configured date window still applies.")}
   catch{setMessage("Could not update the programme.")}finally{setBusy(false)}
 }
 return <section className="director-panel"><div className="director-row"><h2>Programme Management</h2><button type="button" className="button button-primary" onClick={()=>setShow(v=>!v)}>{show?"Cancel":"Create Programme"}</button></div>
 {message&&<p role="status" className="journey-alert">{message}</p>}
 {show&&<form className="director-programme-form" onSubmit={e=>{e.preventDefault();void create()}}>
   <label>Reading / Prayer Plan<select value={planId} onChange={e=>setPlanId(e.target.value)}>{journeyPlans.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
   <label>Programme Title<input value={title} onChange={e=>setTitle(e.target.value)} required maxLength={120} placeholder={plan?.title}/></label>
   <div className="director-form"><label>Start Date<input type="date" value={start} onChange={e=>setStart(e.target.value)} required/></label><label>Orientation Date (Optional)<input type="date" value={orientation} onChange={e=>setOrientation(e.target.value)} max={start||undefined}/></label></div>
   <label>Time Zone<input value={zone} onChange={e=>setZone(e.target.value)} required maxLength={80} list="programme-zones"/><datalist id="programme-zones">{["America/Toronto","Africa/Lagos","UTC","Europe/London","America/New_York","America/Chicago","America/Los_Angeles","Africa/Accra"].map(z=><option value={z} key={z}/>)}</datalist></label>
   <div className="director-form"><label>Registration Opens (Local Time)<input type="datetime-local" value={opens} onChange={e=>setOpens(e.target.value)} required/></label><label>Registration Closes (Local Time)<input type="datetime-local" value={closes} onChange={e=>setCloses(e.target.value)} required/></label></div>
   {plan&&validDate(start)&&<p>Final reading day: {displayDate(dateForDay(start,plan.days.length,plan.daysPerWeek))} · {plan.days.length} assignment days.</p>}
   <label>Public Description (Optional)<textarea value={description} onChange={e=>setDescription(e.target.value)} maxLength={1000} rows={3}/></label>
   <label>Public Meeting Notes (Optional)<textarea value={notes} onChange={e=>setNotes(e.target.value)} maxLength={1000} rows={3}/></label>
   <p>Do not include personal information or private meeting links. Plan, dates and time zone cannot be edited after saving, to preserve enrolled readers' schedules. Registration and publication are controlled separately.</p>
   <button type="submit" className="button button-primary" disabled={busy}>{busy?"Saving…":"Save Draft"}</button>
 </form>}
 {groups.length>0&&<div className="director-teams">{groups.map(g=><div key={g.id}><strong>{g.title}</strong><span>{displayDate(g.startDate)} · {g.published?"Published":"Draft"}</span>{g.orientationDate&&validDate(g.orientationDate)&&<span>Orientation: {displayDate(g.orientationDate)}</span>}{g.registrationOpensAt&&g.registrationClosesAt&&<span>Registration: {new Intl.DateTimeFormat("en-CA",{dateStyle:"medium",timeStyle:"short",timeZone:g.timeZone}).format(g.registrationOpensAt.toDate())} – {new Intl.DateTimeFormat("en-CA",{dateStyle:"medium",timeStyle:"short",timeZone:g.timeZone}).format(g.registrationClosesAt.toDate())} · {g.timeZone}</span>}<button className="journey-inline" onClick={()=>onSelect(g.id)}>View Group Report</button>{!g.published?<button type="button" className="button button-primary" disabled={busy} onClick={()=>void change(g,"publish")}>Publish</button>:<button type="button" className="journey-inline" disabled={busy} onClick={()=>void change(g,"registration")}>{g.registrationOpen?"Close Registration":"Enable Registration"}</button>}</div>)}</div>}
 </section>
}
