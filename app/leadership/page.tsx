"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {onIdTokenChanged,type User} from "firebase/auth";
import {collection,doc,query,where,getDocFromServer,getDocsFromServer,setDoc,serverTimestamp,type Firestore} from "firebase/firestore";
import {getFirebaseAuth,getFirebaseDb} from "../../lib/firebase/client";
import {getPlan} from "../the-word/journey-plans";
import {dateForDay,today,validDate,validZone} from "../../lib/reading-journeys";
import BrandFooter from "../components/brand-footer";
import {PASS_LOGO_DATA} from "../pass-logo-data";
type Unit={id:string;name:string;leaderUid:string;batchId?:string;platoonId?:string};
type Followup={status:"pending"|"contacted"|"resolved";nextDate:string};
type Reader={uid:string;name:string;email:string;team:string;done:number;followup?:Followup};
type Report={groupId:string;title:string;roles:string[];due:number;total:number;readers:Reader[];teams:Unit[]};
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
   const due=plan.days.filter(d=>dateForDay(g.startDate,d.day,plan.daysPerWeek)<=today(g.timeZone)).length;
   const readers=await Promise.all(entries.map(async a=>{
     const [e,m,f]=await Promise.all([getDocFromServer(doc(db,"users",a.uid,"enrollments","group-"+groupId)),getDocFromServer(doc(db,"groups",groupId,"members",a.uid)),getDocFromServer(doc(db,"groups",groupId,"followups",a.uid))]);
     const data=e.data(),profile=m.data(),follow=f.data();
     if(!data||data.planId!==plan.id||data.mode!=="group"||data.groupId!==groupId||!Number.isInteger(data.completedDays))throw Error("Invalid enrollment");
     return {uid:a.uid,team:a.team,name:typeof profile?.name==="string"?profile.name:"Reader "+a.uid.slice(0,8),email:typeof profile?.contactEmail==="string"?profile.contactEmail:"",done:data.completedDays,followup:follow?follow as Followup:undefined};
   }));
   const roles=[...myPlatoons.map(u=>"Platoon Leader · "+u.name),...myBatches.map(u=>"Batch Leader · "+u.name),...myTeams.map(u=>"Team Leader · "+u.name)];
   return {groupId,title:String(g.title||plan.title),roles,due,total:plan.days.length,readers,teams};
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
 useEffect(()=>{try{return onIdTokenChanged(getFirebaseAuth(),u=>{setReports([]);setSelected("");setUser(u?.emailVerified?u:null);setAuthReady(true);setRefresh(n=>n+1)},()=>{setReports([]);setUser(null);setAuthReady(true)})}catch{setAuthReady(true)}},[]);
 useEffect(()=>{
   setReports([]);setError("");if(!user)return;
   let live=true;setLoading(true);
   loadReports(user.uid).then(r=>{if(live){setReports(r);setSelected(id=>r.some(x=>x.groupId===id)?id:r[0]?.groupId||"");}}).catch(()=>{if(live)setError("Unable to load scoped leadership reports. Your appointment or access may have changed. Refresh or contact the director.")}).finally(()=>{if(live)setLoading(false)});
   return ()=>{live=false};
 },[user,refresh]);
 const report=reports.find(r=>r.groupId===selected);
 async function follow(reader:Reader,status:Followup["status"],nextDate:string){
   if(!report||busy)return;
   setBusy(true);setNotice("");
   try{
     await setDoc(doc(getFirebaseDb(),"groups",report.groupId,"followups",reader.uid),{status,nextDate,updatedAt:serverTimestamp()});
     setReports(old=>old.map(r=>r.groupId===report.groupId?{...r,readers:r.readers.map(x=>x.uid===reader.uid?{...x,followup:{status,nextDate}}:x)}:r));
     setNotice("Follow-up saved.");
   }catch{setNotice("Follow-up could not be saved. Refresh to verify your current access.");}finally{setBusy(false)}
 }
 const behind=report?.readers.filter(r=>r.done<report.due)||[];
 return <main className="account-page director-page"><header><Link href="/"><img src={PASS_LOGO_DATA} alt="PASS Daily"/></Link><Link href="/account">My Growth</Link></header><section className="director-shell"><p className="eyebrow">PASS DAILY · ACCOUNTABILITY</p><h1>My Leadership</h1><p>View and encourage readers assigned to your team, batch or platoon. Personal journeys and private reflections are excluded.</p>
 {!authReady?<p>Checking your account…</p>:!user?<Link className="button button-primary" href="/account/sign-in?next=%2Fleadership">Sign In</Link>:<>
 <button type="button" className="button button-primary" onClick={()=>{setNotice("");setRefresh(n=>n+1)}} disabled={loading||busy}>Refresh Report</button>
 {loading?<p role="status">Loading assigned readers…</p>:error?<p role="alert">{error}</p>:!reports.length?<div className="director-panel"><h2>No Leadership Appointment</h2><p>When the director appoints you to lead a group you have joined, your report will appear here. Ordinary reader accounts have no access to other readers.</p></div>:<>
 <div className="director-panel"><label>Programme<select value={selected} onChange={e=>setSelected(e.target.value)}>{reports.map(r=><option key={r.groupId} value={r.groupId}>{r.title}</option>)}</select></label>{report?.roles.map(role=><p key={role}><strong>{role}</strong></p>)}</div>
 {report&&<><div className="director-metrics">{[["Assigned Readers",report.readers.length],["Teams",report.teams.length],["Need Encouragement",behind.length],["Scheduled Days",report.due]].map(([name,count])=><div key={name}><strong>{count}</strong><span>{name}</span></div>)}</div>
 <section className="director-panel"><h2>Reader Progress</h2>{notice&&<p role="status">{notice}</p>}{!report.readers.length?<p>No readers assigned to your teams yet.</p>:<div className="director-table-scroll"><table className="director-table"><thead><tr><th>Reader</th><th>Team</th><th>Progress</th><th>Follow-Up</th></tr></thead><tbody>{report.readers.map(r=><tr key={r.uid}><td><strong>{r.name}</strong>{r.email&&<a href={"mailto:"+encodeURIComponent(r.email)+"?subject="+encodeURIComponent("PASS Daily reading check-in")}>Email Reader</a>}</td><td>{r.team}</td><td><strong>{r.done}/{report.total} days</strong><progress value={r.done} max={report.total}/><small>{r.done<report.due?(report.due-r.done)+" day(s) behind":report.due===0?"Not Started":"On Track"}</small></td><td><select aria-label={"Follow-up for "+r.name} value={r.followup?.status||""} disabled={busy} onChange={e=>void follow(r,e.target.value as Followup["status"],r.followup?.nextDate||"")}><option value="" disabled>Not Scheduled</option><option value="pending">Pending</option><option value="contacted">Contacted</option><option value="resolved">Resolved</option></select><label>Next Check-In<input type="date" value={r.followup?.nextDate||""} disabled={busy} onChange={e=>void follow(r,r.followup?.status||"pending",e.target.value)}/></label></td></tr>)}</tbody></table></div>}<p className="director-note">Reports are fetched from the server when opened or refreshed. Follow-ups remain manual.</p></section></>}
 </>}
 </>}</section><BrandFooter/></main>;
}
