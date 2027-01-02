"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {onIdTokenChanged,type User} from "firebase/auth";
import {collection,collectionGroup,doc,onSnapshot,query,where,setDoc,deleteDoc,runTransaction,serverTimestamp,type Unsubscribe} from "firebase/firestore";
import {getFirebaseAuth,getFirebaseDb} from "../../lib/firebase/client";
import {getPlan} from "../the-word/journey-plans";
import {dateForDay,dateInZone,validDate,validZone,readingPace,type Enrollment} from "../../lib/reading-journeys";
import BrandFooter from "../components/brand-footer";
import MemberDirectory from "../components/member-directory";
import {saveAssignment} from "../../lib/assignment-client";
import ReminderTest from "../components/reminder-test";
import SocialPublishing from "../components/social-publishing";
import HierarchyManager from "../components/hierarchy-manager";
import ProgrammeManager,{type ManagedGroup} from "../components/programme-manager";
import {PASS_LOGO_DATA} from "../pass-logo-data";

type Group=ManagedGroup;
type Participant=Enrollment&{uid:string};
type Team={id:string;name:string;code:string;leaderUid:string;batchId:string};
type Profile={name:string;contactEmail:string};
type Assignment={teamId:string;teamName:string};
type Followup={status:"pending"|"contacted"|"resolved";nextDate:string};
const starterTeams=["Wisdom","Calvary","Favour","Goshen","Marvelous"];
function escCell(value:unknown){
  let s=String(value??"");if(/^\s*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;
  return '"'+s.replace(/"/g,'""')+'"';
}
export default function AdminPage(){
 const [user,setUser]=useState<User|null>(null);
 const [access,setAccess]=useState<"checking"|"denied"|"director">("checking");
 const [groups,setGroups]=useState<Group[]>([]);
 const [groupId,setGroupId]=useState("");
 const [all,setAll]=useState<Participant[]>([]);
 const [teams,setTeams]=useState<Team[]>([]);
 const [profiles,setProfiles]=useState<Record<string,Profile>>({});
 const [assignments,setAssignments]=useState<Record<string,Assignment>>({});
 const [followups,setFollowups]=useState<Record<string,Followup>>({});
 const [loaded,setLoaded]=useState(false);
 const [groupLoaded,setGroupLoaded]=useState(false);
 const [dataError,setDataError]=useState("");
 const [groupError,setGroupError]=useState("");
 const [detailError,setDetailError]=useState("");
 const [detailReady,setDetailReady]=useState(0);
 const [indexUrl,setIndexUrl]=useState("");
 const [notice,setNotice]=useState("");
 const [busy,setBusy]=useState(false);
 const [teamName,setTeamName]=useState("");
 const [teamCode,setTeamCode]=useState("");
 const [filter,setFilter]=useState<"all"|"behind"|"two"|"seven"|"ahead"|"ontrack"|"today"|"complete"|"unassigned">("all");
 const [search,setSearch]=useState("");
 useEffect(()=>{
   let stopRole:Unsubscribe|undefined;
   try{
     const stopAuth=onIdTokenChanged(getFirebaseAuth(),u=>{
       stopRole?.();setUser(u?.emailVerified?u:null);setAccess("checking");
       if(!u?.emailVerified){setAccess("denied");return;}
       stopRole=onSnapshot(doc(getFirebaseDb(),"programLeadership",u.uid),s=>{
         setAccess(s.data()?.role==="director"?"director":"denied");
       },()=>setAccess("denied"));
     },()=>setAccess("denied"));
     return ()=>{stopRole?.();stopAuth()};
   }catch{setAccess("denied");}
 },[]);
 useEffect(()=>{
   setGroups([]);setAll([]);setGroupId("");setLoaded(false);setGroupLoaded(false);setDataError("");setGroupError("");setIndexUrl("");
   if(access!=="director"||!user)return;
   const db=getFirebaseDb();
   const a=onSnapshot(collection(db,"groups"),s=>{
     const g=s.docs.flatMap(d=>{const v=d.data();return getPlan(v.planId)&&typeof v.title==="string"&&validDate(v.startDate)&&validZone(v.timeZone)?[{id:d.id,title:v.title,planId:v.planId,startDate:v.startDate,timeZone:v.timeZone,published:v.published===true,registrationOpen:v.registrationOpen===true,orientationDate:typeof v.orientationDate==="string"?v.orientationDate:undefined,registrationOpensAt:typeof v.registrationOpensAt?.toDate==="function"?v.registrationOpensAt:undefined,registrationClosesAt:typeof v.registrationClosesAt?.toDate==="function"?v.registrationClosesAt:undefined}]:[]}).sort((a,b)=>b.startDate.localeCompare(a.startDate));
     setGroups(g);setGroupId(current=>g.some(x=>x.id===current)?current:g[0]?.id||"");setGroupLoaded(true);setGroupError("");
   },()=>{setGroupLoaded(false);setGroupError("Could not load programmes.")});
   const b=onSnapshot(query(collectionGroup(db,"enrollments"),where("mode","==","group")),s=>{
     setAll(s.docs.flatMap(d=>{const v=d.data(),path=d.ref.path.split("/");return path.length===4&&path[0]==="users"&&path[2]==="enrollments"&&v.mode==="group"&&typeof v.groupId==="string"&&getPlan(v.planId)&&Number.isInteger(v.completedDays)?[{...v,id:d.id,uid:path[1]} as Participant]:[]}));
     setLoaded(true);setDataError("");setIndexUrl("");
   },err=>{setLoaded(false);setAll([]);setDataError(err.code==="failed-precondition"?"Firestore requires a collection-group index for this report.":"Group reporting could not load. Check access and connection.");const url=err.message.match(/https:\/\/console\.firebase\.google\.com\/[^\s)]+/)?.[0];setIndexUrl(url||"");});
   return ()=>{a();b()};
 },[access,user?.uid]);
 useEffect(()=>{
   setTeams([]);setProfiles({});setAssignments({});setFollowups({});setDetailError("");setDetailReady(0);setNotice("");
   if(access!=="director"||!groupId)return;
   const db=getFirebaseDb();const seen=new Set<string>();
   const mark=(name:string)=>{seen.add(name);setDetailReady(seen.size)};
   const fail=()=>setDetailError("Some group details could not load. Changes and exports are disabled until the data is available.");
   const a=onSnapshot(collection(db,"groups",groupId,"teams"),s=>{setTeams(s.docs.map(d=>({...d.data(),id:d.id}) as Team));mark("teams")},fail);
   const b=onSnapshot(collection(db,"groups",groupId,"members"),s=>{setProfiles(Object.fromEntries(s.docs.map(d=>[d.id,d.data() as Profile])));mark("members")},fail);
   const c=onSnapshot(collection(db,"groups",groupId,"assignments"),s=>{setAssignments(Object.fromEntries(s.docs.map(d=>[d.id,d.data() as Assignment])));mark("assignments")},fail);
   const d=onSnapshot(collection(db,"groups",groupId,"followups"),s=>{setFollowups(Object.fromEntries(s.docs.map(d=>[d.id,d.data() as Followup])));mark("followups")},fail);
   return ()=>{a();b();c();d()};
 },[access,groupId]);
 const group=groups.find(g=>g.id===groupId);
 const plan=getPlan(group?.planId);
 const [clock,setClock]=useState(()=>new Date());
 useEffect(()=>{const tick=()=>{if(document.visibilityState==="visible")setClock(new Date())};const timer=window.setInterval(tick,60000);window.addEventListener("focus",tick);document.addEventListener("visibilitychange",tick);return()=>{window.clearInterval(timer);window.removeEventListener("focus",tick);document.removeEventListener("visibilitychange",tick)}},[]);
 const reportDate=group?dateInZone(clock,group.timeZone):"";
 const due=group&&plan?plan.days.filter(d=>dateForDay(group.startDate,d.day,plan.daysPerWeek)<=reportDate).length:0;
 const people=all.filter(p=>p.groupId===groupId&&p.planId===group?.planId);
 const overdue=group&&plan?plan.days.filter(d=>dateForDay(group.startDate,d.day,plan.daysPerWeek)<reportDate).length:0;
 const pace=(p:Participant)=>readingPace(p.completedDays,due,overdue,plan?.days.length||1);
 const behind=people.filter(p=>pace(p).late>0);
 const ahead=people.filter(p=>pace(p).ahead>0);
 const unassigned=people.filter(p=>!assignments[p.uid]);
 const visible=people.filter(p=>(filter==="all"||filter==="behind"&&pace(p).late>0||filter==="unassigned"&&!assignments[p.uid]||(filter==="ahead"&&pace(p).ahead>0)||filter===pace(p).category)&&(profiles[p.uid]?.name||p.uid).toLowerCase().includes(search.toLowerCase())).sort((a,b)=>pace(b).late-pace(a).late||(profiles[a.uid]?.name||a.uid).localeCompare(profiles[b.uid]?.name||b.uid));
 const ready=!!group&&loaded&&groupLoaded&&detailReady===4&&!dataError&&!groupError&&!detailError;
 const label=(uid:string)=>profiles[uid]?.name||"Reader "+uid.slice(0,8);
 async function action(work:()=>Promise<unknown>,message:string){
   if(!ready||busy)return;
   setBusy(true);setNotice("");
   try{const result=await work();setNotice(typeof result==="string"?result:message)}catch{setNotice("Change could not be saved. Check your connection and access.");}finally{setBusy(false)}
 }
 async function createTeam(name:string,code:string){
   const id=name.trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
   if(!id)throw Error("Enter a team name");
   const db=getFirebaseDb(),ref=doc(db,"groups",groupId,"teams",id);
   await runTransaction(db,async tx=>{if(!(await tx.get(ref)).exists())tx.set(ref,{name:name.trim(),code:code.trim(),leaderUid:"",batchId:"",updatedAt:serverTimestamp()})});
 }
 function assign(uid:string,id:string){
   void action(()=>saveAssignment({groupId,kind:"team",uid,unitId:id}),"Team assignment saved.");
 }
 function leader(team:Team,uid:string){
   void action(()=>saveAssignment({groupId,kind:"role",uid,unitId:team.id,unitType:"teams"}),"Team leadership updated.");
 }
 function followup(uid:string,status:Followup["status"],date:string){
   void action(()=>setDoc(doc(getFirebaseDb(),"groups",groupId,"followups",uid),{status,nextDate:date,updatedAt:serverTimestamp()}),"Follow-up saved.");
 }
 function exportCsv(){
   if(!ready||!plan)return;
   const rows=[["Reader","Team","Completed Days","Scheduled Days","Overdue Reading Days","Reading Days Ahead","Reading Status","Follow-up","Next Check-In"],...visible.map(p=>[label(p.uid),assignments[p.uid]?.teamName||"Unassigned",p.completedDays,due,pace(p).late,pace(p).ahead,pace(p).status,followups[p.uid]?.status||"",followups[p.uid]?.nextDate||""])];
   const url=URL.createObjectURL(new Blob(["\uFEFF"+rows.map(r=>r.map(escCell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}));
   const a=document.createElement("a");a.href=url;a.download="pass-daily-"+groupId+"-report.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 return <main className="account-page director-page"><header><Link href="/" aria-label="PASS Daily home"><img src={PASS_LOGO_DATA} alt="PASS Daily"/></Link><Link href="/account">My Growth</Link></header>
  <section className="director-shell"><p className="eyebrow">PASS DAILY · ACCOUNTABILITY</p><h1>Leadership Dashboard</h1>
  {access==="checking"?<p>Checking your access…</p>:access!=="director"?<div className="director-panel"><h2>Director Access Required</h2><p>This workspace is reserved for authorized PASS Daily programme directors.</p>{!user&&<Link className="button button-primary" href="/account/sign-in?next=%2Fadmin">Sign In</Link>}<Link href="/account">Return to My Growth</Link></div>:<>
   <p>Encourage consistency, support readers and manage group teams. Private individual progress and God-shots are not included.</p><p><a className="button button-primary" href="#member-directory">Registered Accounts &amp; Enrollments →</a></p><div className="director-panel"><h2>Discipleship Content Management</h2><p>Review, edit and approve lessons privately while the public programme is paused.</p><Link className="button button-primary" href="/admin/discipleship">Open Discipleship Review Centre →</Link></div>
   {groupError&&<p role="alert">{groupError}</p>}{dataError&&<p role="alert">{dataError} {indexUrl&&<a href={indexUrl} target="_blank" rel="noreferrer">Create Required Index</a>}</p>}{detailError&&<p role="alert">{detailError}</p>}
   {user&&<ReminderTest key={user.uid} user={user}/>}
   {user&&<SocialPublishing key={"social-"+user.uid} user={user}/>}
   <div className="director-panel"><h2>Salvation Invitation</h2><p>Replay the reader welcome popup without changing any saved account preference.</p><Link className="button button-light" href="/admin/reading-welcome">Preview Invitation →</Link></div><ProgrammeManager groups={groups} onSelect={setGroupId}/><div className="director-panel"><label htmlFor="admin-group">Selected Programme</label><select id="admin-group" value={groupId} disabled={!groupLoaded||busy} onChange={e=>setGroupId(e.target.value)}>{!groups.length&&<option value="">No Programmes</option>}{groups.map(g=><option key={g.id} value={g.id}>{g.title} · {g.startDate}{g.published?"":" (Draft)"}</option>)}</select>{group&&plan&&<p>{due}/{plan.days.length} scheduled days · {group.timeZone}</p>}</div>
   {user&&<MemberDirectory key={user.uid+":"+groupId} user={user} group={group} groups={groups}/>}
   {group&&<>{!ready?(dataError||groupError||detailError?<div className="director-panel"><h2>Reporting Unavailable</h2><p>{indexUrl?"Finish creating the required Firestore index. When it is enabled, refresh to load the report.":"Resolve the reporting error above, then try again."}</p><button type="button" className="button button-primary" onClick={()=>window.location.reload()}>Refresh Report</button></div>:<p role="status">Loading group reporting…</p>):<>
    <div className="director-metrics">{[["Registered Readers",people.length],["On Track",people.filter(p=>pace(p).category==="ontrack"||pace(p).category==="complete").length],["Reading Ahead",ahead.length],["Today Pending",people.filter(p=>pace(p).category==="today").length],["Need Encouragement",behind.length],["2–6 Days Overdue",people.filter(p=>pace(p).category==="two").length],["7+ Days Overdue",people.filter(p=>pace(p).category==="seven").length],["Unassigned",unassigned.length]].map(([name,n])=><div key={name}><strong>{n}</strong><span>{name}</span></div>)}</div>
    {notice&&<p role="status" className="journey-alert">{notice}</p>}
    <section className="director-panel"><h2>Teams</h2><p>Assign readers and appoint team leaders. Leaders see only the readers assigned to their hierarchy.</p>
      <form className="director-form" onSubmit={e=>{e.preventDefault();void action(async()=>{await createTeam(teamName,teamCode);setTeamName("");setTeamCode("")},"Team created (existing teams are preserved).")}}><label>Team Name<input value={teamName} onChange={e=>setTeamName(e.target.value)} required maxLength={80} placeholder="Wisdom"/></label><label>Team Code (Optional)<input value={teamCode} onChange={e=>setTeamCode(e.target.value)} maxLength={40}/></label><button className="button button-primary" disabled={busy}>Create Team</button></form>
      <button type="button" className="journey-inline" disabled={busy} onClick={()=>void action(async()=>{for(const name of starterTeams)await createTeam(name,"")},"Starter teams ready. Readers have not been assigned automatically.")}>Add Standard PASS Daily Teams</button>
      {teams.length===0?<p>No teams yet.</p>:<div className="director-teams">{teams.map(t=><div key={t.id}><strong>{t.name} {t.code&&" · "+t.code}</strong><span>{people.filter(p=>assignments[p.uid]?.teamId===t.id).length} members</span><label>Team Leader<select value={t.leaderUid} disabled={busy} onChange={e=>leader(t,e.target.value)}><option value="">Not Appointed</option>{people.map(p=><option key={p.uid} value={p.uid}>{label(p.uid)}</option>)}</select></label></div>)}</div>}
    </section>
    <HierarchyManager key={groupId} groupId={groupId} people={people.map(p=>({uid:p.uid,name:label(p.uid)}))} teams={teams}/><section className="director-panel"><div className="director-row"><h2>Reader Progress</h2><button className="button button-primary" onClick={exportCsv} disabled={!visible.length||busy}>Export CSV</button></div><div className="director-form"><label>Find Reader<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Name"/></label><label>Filter<select value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option value="all">All Readers</option><option value="behind">All Overdue Readers</option><option value="two">2–6 Days Overdue</option><option value="seven">7+ Days Overdue</option><option value="ahead">Reading Ahead</option><option value="ontrack">On Track</option><option value="today">Today Pending</option><option value="complete">Completed</option><option value="unassigned">Unassigned</option></select></label></div>
     {visible.length===0?<p>{people.length?"No readers match this filter.":"No group registrations yet."}</p>:<div className="director-table-scroll"><table className="director-table"><thead><tr><th>Reader</th><th>Team</th><th>Progress</th><th>Follow-Up</th></tr></thead><tbody>{visible.map(p=>{const progress=pace(p),f=followups[p.uid],profile=profiles[p.uid];return <tr key={p.uid}><td><strong>{label(p.uid)}</strong><small style={{display:"block"}}>{!profile?"Name not shared yet":profile.contactEmail?"Email support permitted":"Do not contact by email"}</small>{profile?.contactEmail&&<a href={"mailto:"+encodeURIComponent(profile.contactEmail)+"?subject="+encodeURIComponent("PASS Daily reading check-in")}>Email Reader</a>}</td><td><select aria-label={"Team for "+label(p.uid)} value={assignments[p.uid]?.teamId||""} disabled={busy} onChange={e=>assign(p.uid,e.target.value)}><option value="">Unassigned</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></td><td><strong>{p.completedDays}/{plan?.days.length} days</strong><progress max={plan?.days.length||1} value={p.completedDays}/><small style={{display:"block",fontWeight:700,color:progress.late?"#a14b23":"#267344"}}>{progress.status}</small><small style={{display:"block"}}>{Math.round(p.completedDays/(plan?.days.length||1)*100)}% complete · Scheduled: {due}/{plan?.days.length}</small></td><td><select aria-label={"Follow-up status for "+label(p.uid)} value={f?.status||""} disabled={busy} onChange={e=>followup(p.uid,e.target.value as Followup["status"],f?.nextDate||"")}><option value="" disabled>Not Scheduled</option><option value="pending">Pending</option><option value="contacted">Contacted</option><option value="resolved">Resolved</option></select><label>Next Check-In<input type="date" value={f?.nextDate||""} disabled={busy} onChange={e=>followup(p.uid,f?.status||"pending",e.target.value)}/></label></td></tr>})}</tbody></table></div>}
     <p className="director-note">Today’s scheduled reading is not overdue until the next day. Catch-up days do not add a new assignment. These reporting filters do not send email.</p>
    </section></>}</>}
  </>}
  </section><BrandFooter/></main>
}
