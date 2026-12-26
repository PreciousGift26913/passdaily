"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {onIdTokenChanged,type User} from "firebase/auth";
import {collection,doc,query,where,getDocFromServer,getDocsFromServer,onSnapshot,setDoc,serverTimestamp,type Firestore} from "firebase/firestore";
import {getFirebaseAuth,getFirebaseDb} from "../../lib/firebase/client";
import {getPlan} from "../the-word/journey-plans";
import {dateForDay,validDate,validZone,readingPace,dateInZone} from "../../lib/reading-journeys";
import BrandFooter from "../components/brand-footer";
import {PASS_LOGO_DATA} from "../pass-logo-data";
type Unit={id:string;name:string;leaderUid:string;batchId?:string;platoonId?:string};
type Followup={status:"pending"|"contacted"|"resolved";nextDate:string};
type Reader={uid:string;name:string;email:string;profileSaved:boolean;team:string;done:number|null;followup?:Followup};
type Report={groupId:string;title:string;roles:string[];planId:string;startDate:string;timeZone:string;daysPerWeek:6|7;total:number;readers:Reader[];teams:Unit[]};
async function loadUnits(db:Firestore,g:string,type:"teams"|"batches"|"platoons",field:string,value:string):Promise<Unit[]>{
 const s=await getDocsFromServer(query(collection(db,"groups",g,type),where(field,"==",value)));
 return s.docs.map(d=>({...d.data(),id:d.id}) as Unit);
}
function distinct(units:Unit[]){return Array.from(new Map(units.map(u=>[u.id,u])).values())}
async function loadReports(uid:string):Promise<Report[]>{
 const db=getFirebaseDb(),mine=await getDocsFromServer(collection(db,"users",uid,"enrollments"));
 const groupIds=Array.from(new Set(mine.docs.map(d=>d.data()).filter(d=>d.mode==="group"&&typeof d.groupId==="string").map(d=>d.groupId as string)));
 const results=await Promise.all(groupIds.map(async (groupId):Promise<Report|null>=>{
   const [myTeams,myBatches,myPlatoons]=await Promise.all([loadUnits(db,groupId,"teams","leaderUid",uid),loadUnits(db,groupId,"batches","leaderUid",uid),loadUnits(db,groupId,"platoons","leaderUid",uid)]);
   if(!myTeams.length&&!myBatches.length&&!myPlatoons.length)return null;
   const g=(await getDocFromServer(doc(db,"groups",groupId))).data(),plan=getPlan(g?.planId);
   if(!g||!plan||!validDate(g.startDate)||!validZone(g.timeZone))throw Error("Invalid group schedule");
   const batches=distinct([...myBatches,...(await Promise.all(myPlatoons.map(p=>loadUnits(db,groupId,"batches","platoonId",p.id)))).flat()]);
   const teams=distinct([...myTeams,...(await Promise.all(batches.map(b=>loadUnits(db,groupId,"teams","batchId",b.id)))).flat()]);
   const entries=(await Promise.all(teams.map(async team=>{
     const a=await getDocsFromServer(query(collection(db,"groups",groupId,"assignments"),where("teamId","==",team.id)));
     return a.docs.map(d=>({uid:d.id,team:team.name}));
   }))).flat();
   const readers=await Promise.all(entries.map(async a=>{
     const [e,m,f]=await Promise.allSettled([getDocFromServer(doc(db,"users",a.uid,"enrollments","group-"+groupId)),getDocFromServer(doc(db,"groups",groupId,"members",a.uid)),getDocFromServer(doc(db,"groups",groupId,"followups",a.uid))]);
     const data=e.status==="fulfilled"?e.value.data():undefined,profile=m.status==="fulfilled"?m.value.data():undefined,follow=f.status==="fulfilled"?f.value.data():undefined;
     const done=data&&data.planId===plan.id&&data.mode==="group"&&data.groupId===groupId&&Number.isInteger(data.completedDays)&&data.completedDays>=0&&data.completedDays<=plan.days.length?data.completedDays as number:null;
     return {uid:a.uid,team:a.team,profileSaved:!!profile,name:typeof profile?.name==="string"?profile.name:"Reader "+a.uid.slice(0,8),email:typeof profile?.contactEmail==="string"?profile.contactEmail:"",done,followup:follow?follow as Followup:undefined};
   }));
   const roles=[...myPlatoons.map(u=>"Platoon Leader · "+u.name),...myBatches.map(u=>"Batch Leader · "+u.name),...myTeams.map(u=>"Team Leader · "+u.name)];
   return {groupId,title:String(g.title||plan.title),roles,planId:plan.id,startDate:g.startDate,timeZone:g.timeZone,daysPerWeek:plan.daysPerWeek,total:plan.days.length,readers,teams};
 }));
 return results.filter((r):r is Report=>r!==null);
}
export default function LeadershipPage(){
 const [user,setUser]=useState<User|null>(null);
 const [authReady,setAuthReady]=useState(false);
 const [reports,setReports]=useState<Report[]>([]);
 const [selected,setSelected]=useState("");
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [refresh,setRefresh]=useState(0);
 const [busy,setBusy]=useState(false);
 const [filter,setFilter]=useState("all");
 const [teamFilter,setTeamFilter]=useState("");
 const [search,setSearch]=useState("");
 useEffect(()=>{try{return onIdTokenChanged(getFirebaseAuth(),u=>{setReports([]);setSelected("");setUser(u?.emailVerified?u:null);setAuthReady(true);setRefresh(n=>n+1)},()=>{setReports([]);setUser(null);setAuthReady(true)})}catch{setAuthReady(true)}},[]);
 useEffect(()=>{
   setReports([]);setError("");if(!user)return;
   let live=true;setLoading(true);
   loadReports(user.uid).then(r=>{if(live){setReports(r);setSelected(id=>r.some(x=>x.groupId===id)?id:r[0]?.groupId||"");}}).catch(()=>{if(live)setError("Unable to load scoped leadership reports. Your appointment or access may have changed. Refresh or contact the director.")}).finally(()=>{if(live)setLoading(false)});
   return ()=>{live=false};
 },[user,refresh]);
 const [clock,setClock]=useState(()=>new Date());
 useEffect(()=>{const tick=()=>{if(document.visibilityState==="visible")setClock(new Date())};const timer=window.setInterval(tick,60000);window.addEventListener("focus",tick);document.addEventListener("visibilitychange",tick);return()=>{window.clearInterval(timer);window.removeEventListener("focus",tick);document.removeEventListener("visibilitychange",tick)}},[]);
 const currentReport=reports.find(r=>r.groupId===selected);
 const date=currentReport?dateInZone(clock,currentReport.timeZone):"";
 const report=currentReport?{...currentReport,due:Array.from({length:currentReport.total},(_,i)=>dateForDay(currentReport.startDate,i+1,currentReport.daysPerWeek)).filter(d=>d<=date).length,overdue:Array.from({length:currentReport.total},(_,i)=>dateForDay(currentReport.startDate,i+1,currentReport.daysPerWeek)).filter(d=>d<date).length}:undefined;
 const readerIds=report?.readers.map(r=>r.uid).sort().join(",")||"";
 const [liveError,setLiveError]=useState(false);
 useEffect(()=>{
   setLiveError(false);
   if(!user||!selected||!readerIds)return;
   let active=true;
   const db=getFirebaseDb();
   const stops=readerIds.split(",").map(uid=>onSnapshot(doc(db,"users",uid,"enrollments","group-"+selected),{includeMetadataChanges:true},snap=>{
     const data=snap.data();
     if(!active||snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
     setReports(old=>old.map(r=>r.groupId===selected?{...r,readers:r.readers.map(person=>person.uid===uid?{...person,done:data&&data.planId===r.planId&&data.mode==="group"&&data.groupId===selected&&Number.isInteger(data.completedDays)&&data.completedDays>=0&&data.completedDays<=r.total?data.completedDays as number:null}:person)}:r));
   },()=>{if(active){setLiveError(true);setReports(old=>old.map(r=>r.groupId===selected?{...r,readers:r.readers.map(person=>person.uid===uid?{...person,done:null}:person)}:r))}}));
   return()=>{active=false;stops.forEach(stop=>stop())};
 },[user,selected,readerIds,refresh]);
 async function follow(reader:Reader,status:Followup["status"],nextDate:string){
   if(!report||busy)return;
   setBusy(true);setNotice("");
   try{
     await setDoc(doc(getFirebaseDb(),"groups",report.groupId,"followups",reader.uid),{status,nextDate,updatedAt:serverTimestamp()});
     setReports(old=>old.map(r=>r.groupId===report.groupId?{...r,readers:r.readers.map(x=>x.uid===reader.uid?{...x,followup:{status,nextDate}}:x)}:r));
     setNotice("Follow-up saved.");
   }catch{setNotice("Follow-up could not be saved. Refresh to verify your current access.");}finally{setBusy(false)}
 }
 const pace=(r:Reader)=>r.done===null?{late:0,ahead:0,status:"Progress unavailable",category:"unavailable"}:readingPace(r.done,report?.due||0,report?.overdue||0,report?.total||1);
 const behind=report?.readers.filter(r=>pace(r).late>0)||[];
 const visibleReaders=(report?.readers||[]).filter(r=>(!teamFilter||r.team===teamFilter)&&r.name.toLowerCase().includes(search.trim().toLowerCase())&&(filter==="all"||(filter==="behind"&&pace(r).late>0)||(filter==="ahead"&&pace(r).ahead>0)||filter===pace(r).category||(filter==="pending"&&r.followup?.status==="pending"))).sort((a,b)=>pace(b).late-pace(a).late||a.name.localeCompare(b.name));
 return <main className="account-page director-page"><header><Link href="/"><img src={PASS_LOGO_DATA} alt="PASS Daily"/></Link><Link href="/account">My Growth</Link></header><section className="director-shell"><p className="eyebrow">PASS DAILY · ACCOUNTABILITY</p><h1>My Leadership</h1><p>View and encourage readers assigned to your team, batch or platoon. Personal journeys and private reflections are excluded.</p>
 {!authReady?<p>Checking your account…</p>:!user?<Link className="button button-primary" href="/account/sign-in?next=%2Fleadership">Sign In</Link>:<>
 <button type="button" className="button button-primary" onClick={()=>{setNotice("");setRefresh(n=>n+1)}} disabled={loading||busy}>Refresh Report</button>
 {loading?<p role="status">Loading assigned readers…</p>:error?<p role="alert">{error}</p>:!reports.length?<div className="director-panel"><h2>No Leadership Appointment</h2><p>When the director appoints you to lead a group you have joined, your report will appear here. Ordinary reader accounts have no access to other readers.</p></div>:<>
 <div className="director-panel"><label>Programme<select value={selected} onChange={e=>{setSelected(e.target.value);setTeamFilter("");setFilter("all");setSearch("")}}>{reports.map(r=><option key={r.groupId} value={r.groupId}>{r.title}</option>)}</select></label>{report?.roles.map(role=><p key={role}><strong>{role}</strong></p>)}</div>
 {report&&<><div className="director-metrics">{[["Assigned Readers",report.readers.length],["Teams",report.teams.length],["On Track",report.readers.filter(r=>pace(r).category==="ontrack"||pace(r).category==="complete").length],["Reading Ahead",report.readers.filter(r=>pace(r).ahead>0).length],["Today Pending",report.readers.filter(r=>pace(r).category==="today").length],["Need Encouragement",behind.length],["2–6 Days Overdue",report.readers.filter(r=>pace(r).category==="two").length],["7+ Days Overdue",report.readers.filter(r=>pace(r).category==="seven").length],["Progress Unavailable",report.readers.filter(r=>r.done===null).length],["Scheduled Days",report.due]].map(([name,count])=><div key={name}><strong>{count}</strong><span>{name}</span></div>)}</div>
 <section className="director-panel"><h2>Reader Progress</h2><p>Use these filters to identify readers who may benefit from a personal check-in. Progress is for encouragement, not competition.</p><div style={{display:"flex",flexWrap:"wrap",gap:12,marginBottom:16}}><label>Reader name<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search readers"/></label><label>Team<select value={teamFilter} onChange={e=>setTeamFilter(e.target.value)}><option value="">All teams</option>{Array.from(new Set(report.teams.map(t=>t.name))).map(name=><option key={name}>{name}</option>)}</select></label><label>Support needs<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All readers</option><option value="behind">All Overdue Readers</option><option value="two">2–6 Days Overdue</option><option value="seven">7+ Days Overdue</option><option value="ahead">Reading Ahead</option><option value="ontrack">On Track</option><option value="today">Today Pending</option><option value="complete">Completed</option><option value="unavailable">Progress Unavailable</option><option value="pending">Pending follow-up</option></select></label></div><p role="status">Showing {visibleReaders.length} of {report.readers.length} assigned readers.</p>{notice&&<p role="status">{notice}</p>}{!report.readers.length?<p>No readers assigned to your teams yet.</p>:<div className="director-table-scroll"><table className="director-table"><thead><tr><th>Reader</th><th>Team</th><th>Progress</th><th>Follow-Up</th></tr></thead><tbody>{visibleReaders.map(r=><tr key={r.uid}><td><strong>{r.name}</strong><small style={{display:"block"}}>{!r.profileSaved?"Name unavailable":r.email?"Email support permitted":"Do not contact by email"}</small>{r.email&&<a href={"mailto:"+encodeURIComponent(r.email)+"?subject="+encodeURIComponent("PASS Daily reading check-in")+"&body="+encodeURIComponent("Hello "+r.name+",\n\nI hope you are doing well. I wanted to check in on your Bible reading journey and see how we can support and encourage you. Please let me know if you need any help.\n\nGod bless you.")}>Email Reader</a>}</td><td>{r.team}</td><td><strong>{r.done===null?"Progress unavailable":r.done+"/"+report.total+" days"}</strong>{r.done===null?<small style={{display:"block"}}>Check enrollment or refresh the report.</small>:<><progress value={r.done} max={report.total}/><small style={{display:"block",fontWeight:700,color:pace(r).late?"#a14b23":"#267344"}}>{pace(r).status}</small><small style={{display:"block"}}>{Math.round(r.done/report.total*100)}% complete · Scheduled: {report.due}/{report.total}</small></>}</td><td><select aria-label={"Follow-up for "+r.name} value={r.followup?.status||""} disabled={busy} onChange={e=>void follow(r,e.target.value as Followup["status"],r.followup?.nextDate||"")}><option value="" disabled>Not Scheduled</option><option value="pending">Pending</option><option value="contacted">Contacted</option><option value="resolved">Resolved</option></select><label>Next Check-In<input type="date" value={r.followup?.nextDate||""} disabled={busy} onChange={e=>void follow(r,r.followup?.status||"pending",e.target.value)}/></label></td></tr>)}</tbody></table></div>}<p className="director-note">{liveError?"Live updates are unavailable for some readers. Refresh the report to check access.":"Reader progress updates as saved changes arrive. The scheduled day refreshes automatically. Refresh to reload team assignments."} Today’s reading is not overdue until the next day. Follow-ups remain manual.</p></section></>}
 </>}
 </>}</section><BrandFooter/></main>;
}
