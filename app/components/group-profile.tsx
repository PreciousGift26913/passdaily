"use client";
import {useEffect,useState} from "react";
import {doc,onSnapshot,setDoc,serverTimestamp} from "firebase/firestore";
import type {User} from "firebase/auth";
import {getFirebaseDb} from "../../lib/firebase/client";

export default function GroupProfile({user,groupId}:{user:User;groupId:string}){
 const [name,setName]=useState(user.displayName||"");
 const [contact,setContact]=useState(false);
 const [team,setTeam]=useState("");
 const [saved,setSaved]=useState(false);
 const [editing,setEditing]=useState(false);
 const [ready,setReady]=useState(false);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 useEffect(()=>{
   setReady(false);setSaved(false);setEditing(false);setTeam("");setMessage("");setName(user.displayName||"");setContact(false);
   const db=getFirebaseDb();
   const a=onSnapshot(doc(db,"groups",groupId,"members",user.uid),s=>{
      if(s.exists()){const d=s.data();setName(typeof d.name==="string"?d.name:"");setContact(!!d.contactEmail);setSaved(true);}
      else{setSaved(false);}setReady(true);
   },()=>{setReady(false);setMessage("Group profile unavailable.");});
   const b=onSnapshot(doc(db,"groups",groupId,"assignments",user.uid),s=>setTeam(s.data()?.teamName||""),()=>setTeam(""));
   return ()=>{a();b()};
 },[user.uid,user.displayName,groupId]);
 async function save(){
   if(!name.trim()||busy)return;
   setBusy(true);setMessage("");
   try{await setDoc(doc(getFirebaseDb(),"groups",groupId,"members",user.uid),{name:name.trim(),contactEmail:contact?user.email||"":"",updatedAt:serverTimestamp()});setEditing(false);setMessage("Accountability profile saved.");}
   catch{setMessage("Could not save your group profile. Please try again.");}finally{setBusy(false);}
 }
 return <div className="group-account-profile"><p><strong>Team:</strong> {team||"Assignment pending"}</p>
 {ready&&(!saved||editing)?<form onSubmit={e=>{e.preventDefault();void save()}} className="journey-enroll-form"><label>Your name for group accountability<input required maxLength={80} value={name} onChange={e=>setName(e.target.value)} autoComplete="name"/></label><p>Your name and group progress are available to authorized accountability leadership. Personal reflections remain private.</p><label className="journey-consent"><input type="checkbox" checked={contact} onChange={e=>setContact(e.target.checked)}/> I agree to be contacted by email for group reading support (optional).</label><button type="submit" className="button button-primary" disabled={busy}>{busy?"Saving…":"Save group profile"}</button>{saved&&<button type="button" className="journey-inline" onClick={()=>setEditing(false)}>Cancel</button>}</form>:ready&&<p><button className="journey-inline" type="button" onClick={()=>setEditing(true)}>Edit group name and contact preference</button></p>}{message&&<p role="status">{message}</p>}</div>
}
