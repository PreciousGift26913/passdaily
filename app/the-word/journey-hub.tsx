"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged, type User } from "firebase/auth";
import { collection, doc, onSnapshot, query, where, runTransaction, setDoc, updateDoc, serverTimestamp, type DocumentData } from "firebase/firestore";
import { getFirebaseAuth, getFirebaseDb } from "../../lib/firebase/client";
import { dateForDay, displayDate, groupStatus, today, validDate, validZone, orientationDateFor, unlockedWeek, type GroupEdition, type Enrollment } from "../../lib/reading-journeys";
import ReaderAssignment from "../components/reader-assignment";
import GroupProfile from "../components/group-profile";
import JourneyPhoto from "../components/journey-photography";
import { getPlan, journeyPlans, planWeeks, rhythmLabel, type JourneyPlan } from "./journey-plans";

function validGroup(id:string, data:DocumentData): GroupEdition | null {
  if (!getPlan(data.planId) || typeof data.title !== "string" || !validDate(data.startDate) || !validZone(data.timeZone) || typeof data.registrationOpensAt?.toMillis !== "function" || typeof data.registrationClosesAt?.toMillis !== "function") return null;
  return {id,planId:data.planId,title:data.title,startDate:data.startDate,timeZone:data.timeZone,registrationOpen:data.registrationOpen===true,registrationOpensAt:data.registrationOpensAt,registrationClosesAt:data.registrationClosesAt,orientationDate:orientationDateFor(data.orientationDate,data.timeZone),meetingNotes:typeof data.meetingNotes==="string"?data.meetingNotes:undefined,description:typeof data.description==="string"?data.description:undefined};
}
export default function JourneyHub({ compact=false }: {compact?:boolean}) {
  const [track,setTrack]=useState<"all"|"individual"|"group">("all");
  const [groups,setGroups]=useState<GroupEdition[]>([]);
  const [groupState,setGroupState]=useState<"loading"|"ready"|"error">("loading");
  const [incompleteGroups,setIncompleteGroups]=useState(0);
  const [user,setUser]=useState<User|null>(null);
  const [authReady,setAuthReady]=useState(false);
  const [enrollments,setEnrollments]=useState<Enrollment[]>([]);
  const [enrollmentError,setEnrollmentError]=useState(false);
  const [enrollmentsReady,setEnrollmentsReady]=useState(false);
  const [selectedJourney,setSelectedJourney]=useState("");
  const [zone,setZone]=useState("America/Toronto");
  const [start,setStart]=useState("");
  const [groupName,setGroupName]=useState("");
  const [choice,setChoice]=useState<string|null>(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [schedule,setSchedule]=useState<string|null>(null);
  const [week,setWeek]=useState(1);
  useEffect(()=>{
    const z=Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Toronto";
    setZone(z);setStart(today(z));
    let stopAuth: ()=>void=()=>{},stopGroups: ()=>void=()=>{};
    try {
      stopAuth=onAuthStateChanged(getFirebaseAuth(),u=>{setUser(u?.emailVerified?u:null);setAuthReady(true);},()=>setAuthReady(true));
      stopGroups=onSnapshot(query(collection(getFirebaseDb(),"groups"),where("published","==",true)),snapshot=>{
        const valid=snapshot.docs.flatMap(d=>{const group=validGroup(d.id,d.data());return group?[group]:[]}).sort((a,b)=>a.startDate.localeCompare(b.startDate));
        setGroups(valid);setIncompleteGroups(snapshot.docs.length-valid.length);setGroupState("ready");
      },()=>setGroupState("error"));
    } catch {setAuthReady(true);setGroupState("error");}
    return ()=>{stopAuth();stopGroups()};
  },[]);
  useEffect(()=>{
    setEnrollments([]);setEnrollmentError(false);setEnrollmentsReady(false);
    if(!user)return;
    try {return onSnapshot(collection(getFirebaseDb(),"users",user.uid,"enrollments"),s=>{setEnrollments(s.docs.map(d=>({...d.data(),id:d.id}) as Enrollment).filter(e=>!!getPlan(e.planId)));setEnrollmentsReady(true)},()=>{setEnrollmentError(true);setEnrollmentsReady(true)});}
    catch{setEnrollmentError(true);setEnrollmentsReady(true)}
  },[user]);
  async function enroll(plan:JourneyPlan, group?:GroupEdition, reminders=false){
    if(!user || busy || (group&&!groupName.trim()))return;
    if(group?!groupStatus(group).open:!validDate(start)||start<today(zone))return;
    setBusy(true);setMessage("");
    const id=group?"group-"+group.id:"individual-"+plan.id;
    try {
      const db=getFirebaseDb(), ref=doc(db,"users",user.uid,"enrollments",id);
      await runTransaction(db,async tx=>{
        if((await tx.get(ref)).exists())return;
        tx.set(ref,{planId:plan.id,mode:group?"group":"individual",groupId:group?.id||"",startDate:group?.startDate||start,timeZone:group?.timeZone||zone,completedDays:0,emailReminders:!!group&&reminders,createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
      });
      if(group)await setDoc(doc(db,"groups",group.id,"members",user.uid),{name:groupName.trim(),contactEmail:"",updatedAt:serverTimestamp()});
      setChoice(null);setMessage(group?"Registration recorded. Your team assignment is pending.":"Your individual journey is ready.");
    }catch{setMessage("Enrollment could not be saved. Please try again later; browsing and guest reading are still available.");}
    finally{setBusy(false);}
  }
  async function changeReminder(e:Enrollment){
    if(!user||busy)return;setBusy(true);setMessage("");
    try{await updateDoc(doc(getFirebaseDb(),"users",user.uid,"enrollments",e.id),{emailReminders:!e.emailReminders,updatedAt:serverTimestamp()});setMessage("Reminder preference saved.");}
    catch{setMessage("Could not update your reminder preference.");}finally{setBusy(false);}
  }
  const signIn="/account/sign-in?next="+encodeURIComponent("/the-word#journeys");
  
  const renderEnrollment=(e:Enrollment)=> { const plan=getPlan(e.planId)!;return <div className="journey-enrollment" data-reading-welcome key={e.id}><div><strong>{e.mode==="individual"?plan.title:groups.find(g=>g.id===e.groupId)?.title||plan.title+" · Group"}</strong><p>{e.mode==="individual"?"Individual": "Group"} · {e.completedDays}/{plan.days.length} {plan.kind==="prayer"?"prayer":"reading"} days complete</p><progress max={plan.days.length} value={e.completedDays}/><label className="journey-consent"><input type="checkbox" checked={e.emailReminders} disabled={busy} onChange={()=>void changeReminder(e)}/> {e.mode==="group"?"Email Encouragement Reminders":"Individual email reminder preference (delivery not available yet)"}</label>{user&&e.mode==="group"&&<><ReaderAssignment key={user.uid+e.groupId} uid={user.uid} groupId={e.groupId}/><GroupProfile user={user} groupId={e.groupId}/></>}</div><Link className="button button-primary" href={"/the-word/my-journey?enrollment="+encodeURIComponent(e.id)}>Continue Journey →</Link></div>; };
  function form(plan:JourneyPlan,group?:GroupEdition){
    return <form className="journey-enroll-form" onSubmit={e=>{e.preventDefault();void enroll(plan,group,!!group&&(e.nativeEvent as SubmitEvent).submitter?.getAttribute("value")==="on")}}>{group&&<label>Your Name for Group Accountability<input required maxLength={80} autoComplete="name" value={groupName} onChange={e=>setGroupName(e.target.value)}/></label>}{!group&&<label>Start Date<input type="date" value={start} onChange={e=>setStart(e.target.value)} required min={today(zone)}/></label>}{group?<p>Joining with encouragement includes occasional email reminders at 2 or 7 overdue reading days and scheduled catch-up days, with at least 48 hours between attempts. You can join without reminders or turn them off any time in My Enrolled Journeys. Essential team and role assignments are sent separately.</p>:<p>Individual email reminders are not available yet.</p>}{group&&<p>By joining, you agree to the published schedule and to share your group reading progress with authorized leaders. Your team will be assigned later. Your personal reflections remain private. Your name is shared with authorized leaders regardless of email preference. You may separately enable personal email support in My Enrolled Journeys.</p>}<button type="submit" value="on" className="button button-primary" disabled={busy||enrollmentError}>{busy?"Saving…":group?"Join & Receive Encouragement":"Start My Journey"}</button>{group&&<button type="submit" value="off" className="journey-inline" disabled={busy||enrollmentError}>Join Without Email Encouragement</button>}<button type="button" className="journey-inline" onClick={()=>setChoice(null)}>Cancel</button></form>;
  }
  if(compact){
    const count=(e:Enrollment)=>Math.max(0,Math.min(getPlan(e.planId)!.days.length,Number.isFinite(e.completedDays)?Math.floor(e.completedDays):0));
    const scheduled=(e:Enrollment)=>validDate(e.startDate)&&validZone(e.timeZone);
    const rank=(e:Enrollment)=>count(e)>=getPlan(e.planId)!.days.length?2:scheduled(e)&&e.startDate>today(e.timeZone)?1:0;
    const ordered=[...enrollments].sort((a,b)=>rank(a)-rank(b)||Number(count(b)>0)-Number(count(a)>0)||String(a.startDate).localeCompare(String(b.startDate))||a.id.localeCompare(b.id));
    const current=ordered.find(e=>e.id===selectedJourney)||ordered[0];
    const title=(e:Enrollment)=>e.mode==="group"?groups.find(g=>g.id===e.groupId)?.title||getPlan(e.planId)!.title+" · Group":getPlan(e.planId)!.title;
    const plan=current?getPlan(current.planId)!:null;
    const completed=current?count(current):0;
    const total=plan?.days.length||0;
    const next=plan?.days[completed];
    const upcoming=!!current&&scheduled(current)&&current.startDate>today(current.timeZone)&&completed===0;
    const nextDate=current&&next&&scheduled(current)?dateForDay(current.startDate,next.day,plan!.daysPerWeek):null;
    return <section className="growth-journeys" id="journeys" aria-labelledby="growth-journeys-title">
      <div className="growth-section-heading"><h2 id="growth-journeys-title">My Journeys</h2><Link href="/the-word#journeys">Explore Plans →</Link></div>
      {message&&<p role="status" className="journey-alert">{message}</p>}
      {enrollmentError?<div className="growth-reading-card" role="alert">Your saved progress is temporarily unavailable. Please try refreshing or <Link href="/bible">read the Bible</Link>.</div>:
        !authReady||!enrollmentsReady?<div className="growth-reading-card" role="status">Loading your journeys…</div>:
        !current||!plan?<div className="growth-reading-card growth-empty"><h3>Begin Your Journey</h3><p>Choose an individual or group reading plan to track your progress here.</p><Link className="button button-primary" href="/the-word#journeys" data-reading-welcome>Explore Reading Plans →</Link></div>:
        <>
          <article className="growth-reading-card" data-reading-welcome>
            {ordered.length>1&&<label className="growth-journey-picker">Switch journey<select value={current.id} onChange={event=>setSelectedJourney(event.target.value)}>{ordered.map(e=><option key={e.id} value={e.id}>{title(e)}</option>)}</select></label>}
            <div className="growth-reading-top"><div><p className="growth-reading-mode">{current.mode==="group"?"Group Journey":"Individual Journey"}</p><h3>{title(current)}</h3></div><strong className="growth-percent">{Math.round(completed/Math.max(total,1)*100)}%</strong></div>
            <progress aria-label="Journey completion" max={total} value={completed}/>
            <p className="growth-count">{completed} of {total} {plan.kind==="prayer"?"prayer":"reading"} days completed</p>
            {next?<div className="growth-next"><div><span>{upcoming?"Starts "+displayDate(current.startDate):"Next: Day "+next.day}{!upcoming&&nextDate&&current.mode==="group"?" · "+(nextDate===today(current.timeZone)?"Today":"Scheduled "+displayDate(nextDate)):""}</span><strong>{next.reading}</strong></div><Link className="button button-primary" href={"/the-word/my-journey?enrollment="+encodeURIComponent(current.id)}>{upcoming?"View Journey":completed===0?"Start Journey":"Continue Journey"} →</Link></div>:<div className="growth-next"><div><strong>Journey completed!</strong><span>Well done for staying committed.</span></div><Link className="button button-primary" href={"/the-word/my-journey?enrollment="+encodeURIComponent(current.id)}>Review Journey →</Link></div>}
          </article>
          <details className="growth-menu growth-enrollment-details"><summary>All Enrolled Journeys ({ordered.length}) & Preferences</summary><div className="growth-menu-body">{ordered.map(renderEnrollment)}</div></details>
        </>}
    </section>;
  }
  return <section className="journey-hub" id="journeys">
    <div className="journey-hub-heading"><div><p className="eyebrow">SCRIPTURE & PRAYER</p><h2>{compact?"My Journeys":"Choose Your Journey"}</h2><p>Read and pray at your own pace or grow alongside a team with a shared schedule and accountability.</p></div>{compact&&<Link href="/the-word#journeys">Explore All Journeys →</Link>}</div>
    {message&&<p role="status" className="journey-alert">{message}</p>}
    {user&&enrollmentError&&<p role="alert" className="journey-alert">Account-backed progress is currently unavailable. You can still browse and read on this device.</p>}
    {user&&enrollments.length>0&&<div className="journey-saved"><h3>My Enrolled Journeys</h3>{enrollments.map(renderEnrollment)}</div>}
    <div className="journey-tabs" role="group" aria-label="Reading track">{(["all","group","individual"] as const).map(t=><button key={t} type="button" aria-pressed={track===t} onClick={()=>{setTrack(t);setChoice(null)}}>{t==="all"?"All Journeys":t==="group"?"Group Journeys":"Individual Journeys"}</button>)}</div>
    {track!=="individual"&&<div className="journey-track"><h3>Group Journeys</h3><p className="journey-muted">Shared start dates, scheduled readings and active team accountability.</p>
      {groupState==="loading"?<p>Loading published schedules…</p>:groupState==="error"?<p className="journey-alert">Group schedules are currently unavailable. Please check again later.</p>:groups.length===0?<div className="journey-empty"><h4>{incompleteGroups>0?"Group Schedule in Preparation":"No Published Group Schedules"}</h4><p>{incompleteGroups>0?"A published group has missing or invalid schedule details. Registration will appear when its schedule is complete.":"Check back for the next group journey. You can begin an individual reading plan meanwhile."}</p></div>:<div className="journey-card-grid">{[...groups].sort((a,b)=>{const rank: Record<string,number>={ "In progress":0, "Upcoming":1, "Completed":2 };return rank[groupStatus(a).state]-rank[groupStatus(b).state]||a.startDate.localeCompare(b.startDate)}).map(g=>{
        const plan=getPlan(g.planId)!;const status=groupStatus(g);const enrolled=enrollments.find(e=>e.groupId===g.id);const availableWeek=unlockedWeek(enrolled?.completedDays||0,plan);const shownWeek=Math.min(week,availableWeek);
        return <article className="journey-plan-card" data-reading-welcome key={g.id}><JourneyPhoto id={plan.id} type="group" className="journey-image journey-photo"/><div className="journey-plan-body"><div className="journey-tags"><span data-tone={status.state==="In progress"?"green":status.state==="Upcoming"?"blue":"neutral"}>{status.state==="In progress"?"In Progress":status.state}</span><span data-tone={status.open?"green":"gold"}>{status.open?"Registration Open":"Registration Closed"}</span></div><h4>{g.title}</h4><p>{g.description||plan.description+" With team accountability."}</p><p><strong>{displayDate(g.startDate)} – {displayDate(status.end)}</strong><br/>{plan.days.length} {plan.kind==="prayer"?"prayer days":"reading days"} · {g.timeZone}</p><p><strong>Group Orientation & Training:</strong> {g.orientationDate?displayDate(g.orientationDate):"Date to Be Announced"}</p>{status.state!=="Completed"&&<p><strong>Registration {status.open?"Closes":"Window Ends"}:</strong> {new Intl.DateTimeFormat("en-CA",{timeZone:g.timeZone,month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"}).format(new Date(g.registrationClosesAt.toMillis()))}</p>}{g.meetingNotes&&<p>{g.meetingNotes}</p>}
          {status.state!=="Upcoming"&&<><p><strong>Group: Day {status.due}/{plan.days.length}</strong>{status.catchUp?" · Catch-Up Day":""}</p><progress max={plan.days.length} value={status.due}/></>}{enrolled&&<p>My Progress: {enrolled.completedDays}/{plan.days.length} days</p>}
          <button className="journey-inline" type="button" onClick={()=>{setSchedule(schedule===g.id?null:g.id);setWeek(1)}}>{schedule===g.id?"Hide":"View"} Available Reading Schedule</button>
          {schedule===g.id&&<div className="journey-schedule"><label>Week <select value={shownWeek} onChange={e=>setWeek(Number(e.target.value))}>{Array.from({length:availableWeek},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label><ul>{plan.days.filter(d=>d.week===shownWeek).map(d=><li key={d.day}><strong>{displayDate(dateForDay(g.startDate,d.day,plan.daysPerWeek))}</strong> · Day {d.day}: {d.reading}</li>)}</ul><small>{rhythmLabel(plan)}. {availableWeek<planWeeks(plan)?"The next week’s readings unlock when the current week is completed.":"All weeks are now available."}</small></div>}
          {enrolled?<Link className="button button-primary" href={"/the-word/my-journey?enrollment="+encodeURIComponent(enrolled.id)}>Open Group Journey →</Link>:status.open?(authReady&&!user?<Link className="button button-primary" href={signIn}>Sign In to Register →</Link>:user&&choice==="group:"+g.id?form(plan,g):<button disabled={!authReady||enrollmentError} className="button button-primary" onClick={()=>{setChoice("group:"+g.id);setGroupName(user?.displayName||"")}}>Register for Group →</button>):<p className="journey-muted">Choose individual reading or await another edition.</p>}
        </div></article>})}</div>}
    </div>}
    {track!=="group"&&<div className="journey-track"><h3>Individual Journeys</h3><p className="journey-muted">Choose your own start date and progress at a steady pace.</p>
    {(["reading","prayer"] as const).map(kind=><div key={kind} id={kind==="prayer"?"prayer-journeys":undefined}><h4 className="journey-category-heading">{kind==="reading"?"Bible Reading Plans":"Prayer Journeys"}</h4><div className="journey-card-grid">{journeyPlans.filter(plan=>plan.kind===kind).sort((a,b)=>Number(b.id==="proverbs")-Number(a.id==="proverbs")).map(plan=>{
      const personal=enrollments.find(e=>e.mode==="individual"&&e.planId===plan.id);
      return <article key={plan.id} id={compact?undefined:"plan-"+plan.id} style={{scrollMarginTop:100}} className="journey-plan-card" data-reading-welcome><JourneyPhoto id={plan.id} type="plan" className="journey-image journey-photo"/><div className="journey-plan-body"><div className="journey-tags"><span data-tone={plan.id==="proverbs"?"gold":"blue"}>{plan.id==="proverbs"?"Recommended Starting Plan":"Self-Paced"}</span><span data-tone={kind==="prayer"?"plum":"neutral"}>{plan.order}</span></div><h4>{plan.title}</h4><p>{plan.description}</p><Link className="journey-inline" href={"/the-word/plans/"+plan.id}>View Plan Details →</Link><p><strong>{plan.days.length} {kind==="prayer"?"prayer":"reading"} days · {plan.id==="bible-in-one-year"?"52 weeks + 1 day":`${planWeeks(plan)} weeks`}</strong><br/>{rhythmLabel(plan)}</p>{personal?<Link className="button button-primary" href={"/the-word/my-journey?enrollment="+encodeURIComponent(personal.id)}>Continue My Journey →</Link>:authReady&&!user?<Link className="button button-primary" href={signIn}>Sign In to Start →</Link>:user&&choice==="individual:"+plan.id?form(plan):<button disabled={!authReady||enrollmentError} className="button button-primary" onClick={()=>{setChoice("individual:"+plan.id)}}>Choose My Start Date →</button>}{plan.id==="old-testament"?<Link className="journey-inline" href="/the-word/old-testament-journey">Preview Plan or Read Without an Account →</Link>:<button type="button" className="journey-inline" onClick={()=>setSchedule(schedule==="preview:"+plan.id?null:"preview:"+plan.id)}>{schedule==="preview:"+plan.id?"Hide":"Preview"} Week 1</button>}{schedule==="preview:"+plan.id&&<div className="journey-schedule"><ul>{plan.days.filter(d=>d.week===1).map(d=><li key={d.day}>Day {d.day}: {d.reading}</li>)}</ul><small>Complete each week to unlock the next in your enrolled journey.</small></div>}</div></article>
    })}</div></div>)}
    <p className="journey-muted">More topical prayer journeys are planned, including healing, favour, mercy, forgiveness, prosperity, direction and open doors.</p></div>}
  </section>;
}
