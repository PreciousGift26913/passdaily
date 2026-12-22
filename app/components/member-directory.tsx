"use client";
import {useEffect,useState,useRef} from "react";
import type {User} from "firebase/auth";
type Member={uid:string;name:string;email:string;verified:boolean;disabled:boolean;created:string;lastSignIn:string;enrolled:boolean;invited:boolean};
type Group={id:string;title:string;published:boolean};
type Props={user:User;group?:Group;enrolledUids:string[];groupDataReady:boolean};
async function request(user:User,path:string,body?:unknown){
 const token=await user.getIdToken();
 const response=await fetch(path,{method:body?"POST":"GET",cache:"no-store",headers:{Authorization:"Bearer "+token,...(body?{"Content-Type":"application/json"}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const value=await response.json();
 if(!response.ok)throw Error(value.error||"Unable to load accounts.");
 return value;
}
function date(value:string){const d=new Date(value);return value&&Number.isFinite(d.getTime())?d.toLocaleDateString("en-CA"):"—";}
export default function MemberDirectory({user,group,enrolledUids,groupDataReady}:Props){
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
 useEffect(()=>{setPage([]);setNotice("");setLookup("");setEmail("");setFilter("all");if(opened)void load("","");return()=>{generation.current++;}},[user.uid,groupId,opened]);
 const joined=new Set(enrolledUids);
 const visible=members.filter(m=>filter==="all"||filter==="unverified"&&!m.verified||filter==="verified"&&m.verified&&!m.disabled||filter==="not-enrolled"&&groupDataReady&&!joined.has(m.uid)||filter==="not-in-programme"&&!m.enrolled||filter==="invited"&&m.invited&&!m.enrolled||filter==="enrolled"&&m.enrolled||filter==="disabled"&&m.disabled);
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
   <p>See registered accounts, including people who have not verified their email or joined a group. Only directors can access this directory. Individual reading progress is private.</p>
   {!opened?<button type="button" className="button button-primary" onClick={()=>setOpened(true)}>Open Member Directory</button>:<>
   <p>Selected programme: <strong>{group?.title||"Choose a programme below"}</strong>. Invitations can be accepted after verification, even if public registration has closed (while the programme remains active).</p>
   <form className="director-form" onSubmit={e=>{e.preventDefault();setLookup(email.trim());setPage([]);setFilter("all");void load("",email.trim())}}><label>Find by email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Enter full email address"/></label><button className="button button-primary" type="submit" disabled={loading||!!busy}>Find Account</button><button type="button" className="button" disabled={loading||!!busy} onClick={()=>{setEmail("");setLookup("");setPage([]);void load("","")}}>All Accounts</button></form>
   <div className="director-form"><label>Filter current page<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All accounts</option><option value="unverified">Awaiting verification</option><option value="verified">Verified accounts</option>{groupDataReady&&<option value="not-enrolled">No group enrollment</option>}<option value="not-in-programme">Not enrolled in selected programme</option><option value="invited">Invitation pending</option><option value="enrolled">Enrolled in selected programme</option><option value="disabled">Disabled accounts</option></select></label><button type="button" className="button" disabled={loading||!!busy} onClick={()=>void load(page[page.length-1]||"")}>Refresh Directory</button></div>
   {error&&<p role="alert">{error} Member management requires a separate secure Firebase service account; existing group reporting is unaffected.</p>}
   {notice&&<p role="status">{notice}</p>}
   {loading?<p role="status">Loading registered accounts…</p>:!error&&<><p>Showing {visible.length} of {members.length} accounts on this page. Filters apply to the current page. Use email search to find any account.</p>
   {visible.length===0?<p>No accounts match this view.</p>:<div className="director-table-scroll"><table className="director-table"><thead><tr><th>Member</th><th>Account status</th><th>Group registration</th><th>Programme action</th></tr></thead><tbody>{visible.map(m=><tr key={m.uid}><td><strong>{m.name||"Name not provided"}</strong><small style={{display:"block"}}>{m.email||"No email"}</small><small style={{display:"block"}}>Created: {date(m.created)}</small></td><td><strong>{m.disabled?"Disabled":m.verified?"Verified":"Awaiting verification"}</strong><small style={{display:"block"}}>Last sign-in: {date(m.lastSignIn)}</small></td><td><strong>{m.enrolled?"Enrolled in selected programme":m.invited?"Invitation pending":groupDataReady?(joined.has(m.uid)?"Enrolled in another group":"No group enrollment"):"Not enrolled in selected programme"}</strong></td><td>{m.enrolled?"Assign team in Reader Progress below":m.invited?<><button type="button" className="button" disabled={!!busy} onClick={()=>void copy(m)}>Copy Invitation Message</button><button className="text-link" type="button" disabled={!!busy} onClick={()=>void invite(m,"cancel")}>Cancel Invitation</button></>:<button type="button" className="button button-primary" disabled={!group?.published||!m.email||m.disabled||!!busy} onClick={()=>void invite(m,"invite")}>{busy===m.uid?"Saving…":"Invite to Programme"}</button>}</td></tr>)}</tbody></table></div>}
   {!lookup&&<div className="director-row"><button className="button" disabled={page.length===0||loading||!!busy} onClick={()=>{const prior=page.slice(0,-1);setPage(prior);void load(prior[prior.length-1]||"")}}>Previous Page</button><span>Page {page.length+1}</span><button className="button" disabled={!next||loading||!!busy} onClick={()=>{if(next){setPage(old=>[...old,next]);void load(next)}}}>Next Page</button></div>}</>}
   </>}
 </section>;
}
