"use client";
import {useEffect,useState} from "react";
import type {User} from "firebase/auth";
import {displayDate} from "../../lib/reading-journeys";
type Invitation={groupId:string;title:string;startDate:string;total:number};
export default function MemberInvitations({user}:{user:User}){
 const [invitations,setInvitations]=useState<Invitation[]>([]);
 const [names,setNames]=useState<Record<string,string>>({});
 const [busy,setBusy]=useState("");
 const [message,setMessage]=useState("");
 useEffect(()=>{
   let active=true;
   void user.getIdToken().then(token=>fetch("/api/members/invitations",{headers:{Authorization:"Bearer "+token},cache:"no-store"})).then(async r=>{if(r.ok&&active){const data=await r.json();if(active)setInvitations(data.invitations||[])}}).catch(()=>{});
   return()=>{active=false};
 },[user.uid]);
 async function respond(i:Invitation,action:"accept"|"decline",reminders=false){
   if(busy)return;
   const name=(names[i.groupId]??user.displayName??"").trim();
   if(action==="accept"&&!name){setMessage("Please enter your name before joining.");return}
   setBusy(i.groupId);setMessage("");
   try{
     const token=await user.getIdToken();
     const r=await fetch("/api/members/invitations",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({groupId:i.groupId,action,name,emailReminders:reminders})});
     const data=await r.json();if(!r.ok)throw Error(data.error||"Unable to respond.");
     setInvitations(old=>old.filter(v=>v.groupId!==i.groupId));setMessage(action==="accept"?"You have joined the programme. Your reading journey is available below.":"Invitation declined.");
   }catch(e){setMessage(e instanceof Error?e.message:"Unable to respond to invitation.");}
   finally{setBusy("");}
 }
 if(!invitations.length&&!message)return null;
 return <section id="group-invitations" className="growth-invitations" style={{scrollMarginTop:100}}><details className="growth-menu"><summary>Group Reading Invitations ({invitations.length})</summary><div className="growth-menu-body">
 {invitations.map(i=><article key={i.groupId} className="journey-enrollment" style={{display:"block",margin:"12px 0"}}><h3>{i.title}</h3><p>Starts {displayDate(i.startDate)} · {i.total} reading days</p><p>By accepting, you agree to the group schedule and to share your group reading progress with authorized leaders. Personal reflections remain private. Occasional email encouragement is included when you select Join & Receive Encouragement; you can join without it or turn it off in My Growth. Essential assignment emails are separate. Personal email support remains optional.</p><form className="account-form" onSubmit={e=>{e.preventDefault();void respond(i,"accept",(e.nativeEvent as SubmitEvent).submitter?.getAttribute("value")==="on")}}><label>Your name for group accountability<input value={names[i.groupId]??user.displayName??""} onChange={e=>setNames(old=>({...old,[i.groupId]:e.target.value}))} required maxLength={80} autoComplete="name"/></label><button type="submit" value="on" className="button button-primary" disabled={!!busy}>{busy===i.groupId?"Saving…":"Join & Receive Encouragement"}</button><button type="submit" value="off" className="text-link" disabled={!!busy}>Join Without Email Encouragement</button><button type="button" className="text-link" disabled={!!busy} onClick={()=>void respond(i,"decline")}>Decline</button></form></article>)}
 </div></details>{message&&<p role="status">{message}</p>}</section>;
}
