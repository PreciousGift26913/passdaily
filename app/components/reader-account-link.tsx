"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { onIdTokenChanged, type User } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import { getPlan } from "../the-word/journey-plans";
import { getFirebaseAuth, getFirebaseDb } from "../../lib/firebase/client";

export default function ReaderAccountLink({className="",guestLabel="My Growth"}:{className?:string;guestLabel?:string}){
  const [reader,setReader]=useState<{uid:string;firstName:string}|null>(null);
  const [loading,setLoading]=useState(true);
  const [progress,setProgress]=useState<{done:number;total:number;title:string}|null>(null);
  useEffect(()=>{
    function sync(user:User|null){
      setReader(user?.emailVerified?{uid:user.uid,firstName:user.displayName?.trim().split(/\s+/)[0]||""}:null);
      setLoading(false);
    }
    try{return onIdTokenChanged(getFirebaseAuth(),sync,()=>{setReader(null);setLoading(false)})}catch{setLoading(false)}
  },[]);
  const uid=reader?.uid;
  useEffect(()=>{
    setProgress(null);if(!uid)return;
    try{return onSnapshot(collection(getFirebaseDb(),"users",uid,"enrollments"),s=>{
      const records=s.docs.map(d=>d.data()).filter(d=>!!getPlan(d.planId)&&Number.isInteger(d.completedDays));
      const record=records.find(d=>d.completedDays<getPlan(d.planId)!.days.length)||records[0];
      const plan=getPlan(record?.planId);
      setProgress(record&&plan?{done:record.completedDays,total:plan.days.length,title:plan.title}:null);
    },()=>setProgress(null))}catch{}
  },[uid]);
  const label=reader?(reader.firstName?"Hi "+reader.firstName:"My Growth"):loading?"My Growth":guestLabel;
  return <Link className={"reader-account-link "+className} href={reader||guestLabel!=="Sign in"?"/account":"/account/sign-in"} aria-label={reader?label+" — open My Growth":label}><span className="reader-greeting">{label}</span>{reader&&progress!==null&&<small className="nav-reading-progress" title={progress.title}>{progress.done}/{progress.total} days</small>}</Link>;
}
