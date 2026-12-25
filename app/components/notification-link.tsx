"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import type {User} from "firebase/auth";
export default function NotificationLink({user}:{user:User}){
 const [unread,setUnread]=useState<number|null>(null);
 useEffect(()=>{
  const abort=new AbortController();
  user.getIdToken().then(token=>fetch("/api/notifications",{headers:{Authorization:"Bearer "+token},cache:"no-store",signal:abort.signal})).then(async r=>{
   if(r.ok){const data=await r.json();if(!abort.signal.aborted&&typeof data.unread==="number")setUnread(data.unread)}
  }).catch(()=>{});
  return()=>abort.abort();
 },[user.uid]);
 return <Link href="/notifications" className="notifications-nav" aria-label={unread===null?"Notifications":unread+" unread notifications"}><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg> Notifications {unread!==null&&unread>0&&<span className="notifications-count">{unread>99?"99+":unread}</span>}</Link>;
}
