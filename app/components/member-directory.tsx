"use client";
import {useEffect,useState,useRef} from "react";
import type {User} from "firebase/auth";
import {journeyPlans,getPlan} from "../the-word/journey-plans";
import {today,validDate,validZone} from "../../lib/reading-journeys";
type Member={uid:string;name:string;email:string;verified:boolean;disabled:boolean;created:string;lastSignIn:string;enrolled:boolean;invited:boolean;individualPlans:string[];hasGroup:boolean};
type Group={id:string;title:string;published:boolean;startDate:string};
type Props={user:User;group?:Group;groups:Group[]};
async function request(user:User,path:string,body?:unknown){
 const token=await user.getIdToken();
 const response=await fetch(path,{method:body?"POST":"GET",cache:"no-store",headers:{Authorization:"Bearer "+token,...(body?{"Content-Type":"application/json"}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const value=await response.json();
 if(!response.ok)throw Error(value.error||"Unable to load accounts.");
 return value;
}
function date(value:string){const d=new Date(value);return value&&Number.isFinite(d.getTime())?d.toLocaleDateString("en-CA"):"—";}
export default function MemberDirectory({user,group,groups}:Props){
 const [members,setMembers]=useState<Member[]>([]);
 const [next,setNext]=useState<string|null>(null);
 const [page,setPage]=useState<string[]>([]);
 const [email,setEmail]=useState("");
 const [lookup,setLookup]=useState("");
 const [filter,setFilter]=useState("all");
 const [opened,setOpened]=useState(false);
 const [loading,setLoading]=useState(false);
 const [busy,setBusy]=useState("");
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [enrollMember,setEnrollMember]=useState<Member|null>(null);
 const [mode,setMode]=useState<"individual"|"group">("individual");
 const [planId,setPlanId]=useState(journeyPlans[0]?.id||"");
 const [targetGroup,setTargetGroup]=useState("");
 const [timeZone,setTimeZone]=useState("America/Toronto");
 const [startDate,setStartDate]=useState(()=>today("America/Toronto"));
 const [name,setName]=useState("");
 const [confirmed,setConfirmed]=useState(false);
 const generation=useRef(0);
 const groupId=group?.id||"";
 async function load(cursor="",search=lookup){
   const current=++generation.current;setLoading(true);setError("");setMembers([]);setNext(null);
   const params=new URLSearchParams();
   if(groupId)params.set("group",groupId);
   if(cursor)params.set("cursor",cursor);
   if(search)params.set("email",search);
   try{const r=await request(user,"/api/members/directory?"+params);if(current===generation.current){setMembers(r.members);setNext(r.next);}}
   catch(e){if(current===generation.current)setError(e instanceof Error?e.message:"Unable to load accounts.");}
   finally{if(current===generation.current)setLoading(false);}
 }
 useEffect(()=>{setPage([]);setNotice("");setLookup("");setEmail("");setFilter("all");setEnrollMember(null);if(opened)void load("","");return()=>{generation.current++;}},[user.uid,groupId,opened]);
 const visible=members.filter(m=>filter==="all"||filter==="unverified"&&!m.verified||filter==="verified"&&m.verified&&!m.disabled||filter==="not-enrolled"&&!m.hasGroup||filter==="individual"&&m.individualPlans.length>0||filter==="no-plan"&&!m.hasGroup&&!m.individualPlans.length||filter==="not-in-programme"&&!m.enrolled||filter==="invited"&&m.invited&&!m.enrolled||filter==="enrolled"&&m.enrolled||filter==="disabled"&&m.disabled);
 function openEnrollment(m:Member){
   setEnrollMember(m);setMode("individual");setPlanId(journeyPlans.find(p=>!m.individualPlans.includes(p.id))?.id||"");setTargetGroup(group?.published?group.id:groups.find(g=>g.published)?.id||"");setTimeZone("America/Toronto");setStartDate(today("America/Toronto"));setName(m.name||"");setConfirmed(false);setNotice("");
   window.setTimeout(()=>document.getElementById("manual-enrollment")?.scrollIntoView({block:"nearest"}),0);
 }
 async function saveEnrollment(){
   if(!enrollMember||!confirmed||busy)return;
   const m=enrollMember;setBusy(m.uid);setNotice("");setError("");
   try{
     await request(user,"/api/members/enrollments",mode==="group"?{uid:m.uid,mode,groupId:targetGroup,name,confirmed}:{uid:m.uid,mode,planId,startDate,timeZone,confirmed});
     setEnrollMember(null);setNotice("Enrollment saved. The journey is now available in the member’s My Growth account. No email was sent.");
     await load(page[page.length-1]||"",lookup);
   }catch(e){setNotice(e instanceof Error?e.message:"Enrollment could not be saved.");}
   finally{setBusy("");}
 }
 async function invite(m:Member,action:"invite"|"cancel"){
   if(!group||!group.published||busy)return;
   setBusy(m.uid);setNotice("");setError("");
   try{
     await request(user,"/api/members/directory",{action,uid:m.uid,groupId});
     setMembers(old=>old.map(x=>x.uid===m.uid?{...x,invited:action==="invite"}:x));
     setNotice(action==="invite"?"Invitation saved. The member can accept it after signing in and verifying their email. No email was sent.":"Invitation cancelled.");
   }catch(e){setNotice(e instanceof Error?e.message:"Invitation could not be saved.");}
   finally{setBusy("");}
 }
 async function copy(m:Member){
   const text="Hello "+(m.name||"")+"! You are invited to join "+(group?.title||"PASS Daily")+". Sign in or verify your account at https://passdaily.vercel.app/account and accept your group invitation in My Growth. We look forward to reading with you.";
   try{await navigator.clipboard.writeText(text);setNotice("Invitation message copied. Share it with the member using your preferred contact method.");}catch{setNotice("Copy unavailable. Ask the member to sign in at https://passdaily.vercel.app/account and accept their invitation.");}
 }
 return <section className="director-panel" id="member-directory">
   <h2>Member Management</h2>
   <p>See all registered accounts, including people who have not joined any programme. View individual plan membership and group registration, or enroll a member with their agreement. Individual reading progress and private reflections remain private.</p>
   {!opened?<button type="button" className="button button-primary" onClick={()=>setOpened(true)}>Open Member Directory</button>:<>
   <p>Selected group programme: <strong>{group?.title||"No group selected"}</strong>. Individual plan enrollment is available independently of group registration. Invitations can be accepted after verification, even if public registration has closed (while the programme remains active).</p>
   <form className="director-form" onSubmit={e=>{e.preventDefault();setLookup(email.trim());setPage([]);setFilter("all");void load("",email.trim())}}><label>Find by email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Enter full email address"/></label><button className="button button-primary" type="submit" disabled={loading||!!busy}>Find Account</button><button type="button" className="button" disabled={loading||!!busy} onClick={()=>{setEmail("");setLookup("");setPage([]);void load("","")}}>All Accounts</button></form>
   <div className="director-form"><label>Filter current page<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All accounts</option><option value="unverified">Awaiting verification</option><option value="verified">Verified accounts</option><option value="not-enrolled">No group enrollment</option><option value="individual">Enrolled in an individual plan</option><option value="no-plan">No reading plan enrollment</option><option value="not-in-programme">Not enrolled in selected programme</option><option value="invited">Invitation pending</option><option value="enrolled">Enrolled in selected programme</option><option value="disabled">Disabled accounts</option></select></label><button type="button" className="button" disabled={loading||!!busy} onClick={()=>void load(page[page.length-1]||"")}>Refresh Directory</button></div>
   {error&&<p role="alert">{error} Member management requires a separate secure Firebase service account; existing group reporting is unaffected.</p>}
   {notice&&<p role="status">{notice}</p>}
   {enrollMember&&<section id="manual-enrollment" className="director-panel" style={{border:"2px solid #80a98b",margin:"16px 0",scrollMarginTop:16}}>
     <div className="director-row"><h3>Enroll {enrollMember.name||enrollMember.email||"Member"}</h3><button type="button" className="text-link" onClick={()=>setEnrollMember(null)} disabled={!!busy}>Cancel</button></div>
     <form className="director-form" onSubmit={e=>{e.preventDefault();void saveEnrollment()}}>
       <label>Enrollment type<select value={mode} onChange={e=>{setMode(e.target.value as "individual"|"group");setConfirmed(false)}}><option value="individual">Individual reading plan</option><option value="group">Existing group programme</option></select></label>
       {mode==="individual"?<>
         <label>Reading plan<select required value={planId} onChange={e=>{setPlanId(e.target.value);setConfirmed(false)}}><option value="">Choose a plan</option>{journeyPlans.map(p=><option key={p.id} value={p.id} disabled={enrollMember.individualPlans.includes(p.id)}>{p.title}{enrollMember.individualPlans.includes(p.id)?" (Already enrolled)":""}</option>)}</select></label>
         <label>Start date<input type="date" required value={startDate} min={validZone(timeZone)?today(timeZone):undefined} onChange={e=>{setStartDate(e.target.value);setConfirmed(false)}}/></label>
         <label>Member’s time zone<input required maxLength={80} value={timeZone} onChange={e=>{setTimeZone(e.target.value);setConfirmed(false)}} placeholder="America/Toronto"/></label>
       </>:<>
         <label>Group programme<select required value={targetGroup} onChange={e=>{setTargetGroup(e.target.value);setConfirmed(false)}}><option value="">Choose a published group</option>{groups.filter(g=>g.published).map(g=><option key={g.id} value={g.id}>{g.title} · {g.startDate}</option>)}</select></label>
         <label>Member’s accountability name<input required maxLength={80} value={name} onChange={e=>{setName(e.target.value);setConfirmed(false)}}/></label>
         <p>The group’s existing start date and schedule will apply. Authorized group leaders can view group reading progress.</p>
       </>}
       <label style={{display:"flex",alignItems:"flex-start",gap:8,width:"100%"}}><input type="checkbox" required checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} style={{width:"auto",minWidth:0,marginTop:4}}/><span>I confirm that this member has agreed to join this {mode==="group"?"group and share their group reading progress with authorized leaders":"individual reading plan"}.</span></label>
       <p>Enrollment does not send an email, enable email encouragement, or overwrite existing progress.</p>
       <button type="submit" className="button button-primary" disabled={!!busy||!confirmed||(mode==="group"?(!targetGroup||!name.trim()):(!planId||enrollMember.individualPlans.includes(planId)||!validDate(startDate)||!validZone(timeZone)||startDate<today(timeZone)))}>{busy?"Saving…":"Confirm Enrollment"}</button>
     </form>
   </section>}
   {loading?<p role="status">Loading registered accounts…</p>:!error&&<><p>Showing {visible.length} of {members.length} accounts on this page. Filters apply to the current page. Use email search to find any account.</p>
   {visible.length===0?<p>No accounts match this view.</p>:<div className="director-table-scroll"><table className="director-table"><thead><tr><th>Member</th><th>Account status</th><th>Individual reading plans</th><th>Group registration</th><th>Enrollment actions</th></tr></thead><tbody>{visible.map(m=><tr key={m.uid}><td><strong>{m.name||"Name not provided"}</strong><small style={{display:"block"}}>{m.email||"No email"}</small><small style={{display:"block"}}>Created: {date(m.created)}</small></td><td><strong>{m.disabled?"Disabled":m.verified?"Verified":"Awaiting verification"}</strong><small style={{display:"block"}}>Last sign-in: {date(m.lastSignIn)}</small></td><td>{m.individualPlans.length?<ul style={{paddingLeft:18,margin:0}}>{m.individualPlans.map(id=><li key={id}>{getPlan(id)?.title||id}</li>)}</ul>:<span>None</span>}</td><td><strong>{m.enrolled?"Enrolled in selected programme":m.invited?"Invitation pending":m.hasGroup?"Enrolled in another group":"No group enrollment"}</strong></td><td><button type="button" className="button button-primary" disabled={!m.verified||m.disabled||!!busy} onClick={()=>openEnrollment(m)}>Enroll Member</button><div style={{marginTop:8}}>{m.enrolled?"Assign team in Reader Progress below":m.invited?<><button type="button" className="button" disabled={!!busy} onClick={()=>void copy(m)}>Copy Invitation Message</button><button className="text-link" type="button" disabled={!!busy} onClick={()=>void invite(m,"cancel")}>Cancel Invitation</button></>:<button type="button" className="button button-primary" disabled={!group?.published||!m.email||m.disabled||!!busy} onClick={()=>void invite(m,"invite")}>{busy===m.uid?"Saving…" :"Invite to Programme"}</button>}</div></td></tr>)}</tbody></table></div>}
   {!lookup&&<div className="director-row"><button className="button" disabled={page.length===0||loading||!!busy} onClick={()=>{const prior=page.slice(0,-1);setPage(prior);void load(prior[prior.length-1]||"")}}>Previous Page</button><span>Page {page.length+1}</span><button className="button" disabled={!next||loading||!!busy} onClick={()=>{if(next){setPage(old=>[...old,next]);void load(next)}}}>Next Page</button></div>}</>}
   </>}
 </section>;
}
