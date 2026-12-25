"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {collection,doc,onSnapshot,query,where,type Unsubscribe} from "firebase/firestore";
import {getFirebaseDb} from "../../lib/firebase/client";
type Role={id:string;name:string;label:string};
const units=[["teams","Team Leader"],["batches","Batch Leader"],["platoons","Platoon Leader"]] as const;
export default function ReaderAssignment({uid,groupId}:{uid:string;groupId:string}){
 const [team,setTeam]=useState("");
 const [roles,setRoles]=useState<Record<string,Role[]>>({});
 const [ready,setReady]=useState(false);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
  setTeam("");setRoles({});setReady(false);setFailed(false);
  let active=true;const stops:Unsubscribe[]=[];
  const fail=()=>{if(active)setFailed(true)};
  try{
   const db=getFirebaseDb();
   stops.push(onSnapshot(doc(db,"groups",groupId,"assignments",uid),s=>{if(active){setTeam(typeof s.data()?.teamName==="string"?s.data()!.teamName:"");setReady(true)}},fail));
   for(const [type,label] of units){
    stops.push(onSnapshot(query(collection(db,"groups",groupId,type),where("leaderUid","==",uid)),s=>{
        if(active)setRoles(old=>({...old,[type]:s.docs.flatMap(d=>typeof d.data().name==="string"?[{id:d.id,name:d.data().name,label}]:[])}));
    },fail));
   }
  }catch{fail()}
  return()=>{active=false;stops.forEach(stop=>stop())};
 },[uid,groupId]);
 const appointments=Object.values(roles).flat();
 return <section aria-label="My team and leadership appointments" style={{margin:"14px 0",padding:"12px 14px",border:"1px solid #d8e6d3",borderRadius:10,background:"#f4f8f1",color:"#244c32"}}>
    <strong>My Team and Role</strong>
    {team?<p role="status" style={{margin:"7px 0"}}>Welcome to Team <strong>{team}</strong>! We are glad to have you growing with us.</p>:ready?<p style={{margin:"7px 0"}}>Your team assignment is pending.</p>:<p style={{margin:"7px 0"}}>Checking your team assignment…</p>}
    {appointments.map(role=><p key={role.label+role.id} style={{margin:"7px 0"}}><strong>{role.label} · {role.name}</strong></p>)}
    {!!appointments.length&&<Link className="journey-inline" href="/leadership">Open My Leadership Dashboard →</Link>}
    {failed&&<small>Some assignment information is temporarily unavailable. Refresh to check again.</small>}
 </section>;
}
