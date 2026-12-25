"use client";
import {useEffect,useRef,useState,useCallback} from "react";
import Link from "next/link";
import {onIdTokenChanged,type User} from "firebase/auth";
import {getFirebaseAuth} from "../../lib/firebase/client";
import {PASS_LOGO_DATA} from "../pass-logo-data";
import BrandFooter from "../components/brand-footer";
import type {Notice,NoticeKind} from "../../lib/notification-centre";

const labels:Record<NoticeKind,string>={invitation:"Invitation",assignment:"Team assignment",leadership:"Leadership",encouragement:"Encouragement","catch-up":"Catch-up day",community:"Community"};
const icons:Record<NoticeKind,string>={invitation:"✉",assignment:"✦",leadership:"✦",encouragement:"♡","catch-up":"↻",community:"▤"};
async function request(user:User,ids?:string[],signal?:AbortSignal){
 const headers:Record<string,string>={Authorization:"Bearer "+await user.getIdToken()};
 if(ids)headers["Content-Type"]="application/json";
 const response=await fetch("/api/notifications",{method:ids?"POST":"GET",headers,body:ids?JSON.stringify({ids}):undefined,cache:"no-store",signal});
 const data=await response.json().catch(()=>null);
 if(!response.ok||!data)throw Error("Notifications could not be loaded. Please try again.");
 return data;
}
function NotificationInbox({user}:{user:User}){
 const [notices,setNotices]=useState<Notice[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[busy,setBusy]=useState(false),[filter,setFilter]=useState<"all"|"unread">("all");
 const active=useRef(true),abort=useRef<AbortController|null>(null);
 const load=useCallback(async()=>{
  abort.current?.abort();
  const controller=new AbortController();abort.current=controller;setLoading(true);setError("");
  try{const data=await request(user,undefined,controller.signal);if(active.current&&!controller.signal.aborted)setNotices(Array.isArray(data.notices)?data.notices:[])}
  catch{if(active.current&&!controller.signal.aborted)setError("Notifications could not be loaded. Please try again.")}
  finally{if(active.current&&!controller.signal.aborted)setLoading(false)}
 },[user]);
 useEffect(()=>{active.current=true;void load();return()=>{active.current=false;abort.current?.abort()}},[load]);
 const unread=notices.filter(n=>!n.read),shown=filter==="unread"?unread:notices;
 async function mark(ids:string[]){
  if(busy||!ids.length)return;setBusy(true);setError("");
  try{await request(user,ids);if(active.current)setNotices(old=>old.map(n=>ids.includes(n.id)?{...n,read:true}:n))}
  catch{if(active.current)setError("Could not mark notifications as read. Please try again.")}
  finally{if(active.current)setBusy(false)}
 }
 return <>
  <div className="notifications-tools"><div role="group" aria-label="Filter notifications" className="notifications-filters"><button type="button" aria-pressed={filter==="all"} onClick={()=>setFilter("all")}>All</button><button type="button" aria-pressed={filter==="unread"} onClick={()=>setFilter("unread")}>Unread ({unread.length})</button></div><div className="notifications-actions"><button type="button" className="journey-inline" disabled={busy||loading||!unread.length} onClick={()=>void mark(unread.map(n=>n.id))}>Mark All as Read</button><button type="button" className="journey-inline" disabled={loading||busy} onClick={()=>void load()}>Refresh</button></div></div>
  {error&&<p role="alert" className="notifications-error">{error}</p>}
  {loading?<p role="status">Checking your notifications…</p>:shown.length===0?<div className="notifications-empty"><span aria-hidden="true">✓</span><h2>{filter==="unread"?"You're all caught up":"You're all caught up"}</h2><p>{filter==="unread"?"There are no unread notifications.":"New assignments, invitations, team updates and occasional reading encouragement will appear here."}</p><Link className="button button-primary" href="/account">Return to My Growth</Link></div>:<div className="notifications-list">{shown.map(n=><article className={"notification-item"+(n.read?"":" notification-unread")} key={n.id}><div aria-hidden="true" className={"notification-icon notification-"+n.kind}>{icons[n.kind]}</div><div className="notification-content"><div className="notification-label"><span>{labels[n.kind]}</span>{!n.read&&<span className="notification-dot" aria-label="Unread"/>}</div><h2>{n.title}</h2><p>{n.message}</p><div className="notification-links"><Link href={n.href} className="journey-inline">{n.action} →</Link>{!n.read&&<button type="button" className="journey-inline" disabled={busy} onClick={()=>void mark([n.id])}>Mark as Read</button>}</div></div></article>)}</div>}
 </>;
}
export default function NotificationsClient(){
 const [user,setUser]=useState<User|null>(null),[ready,setReady]=useState(false);
 useEffect(()=>{try{return onIdTokenChanged(getFirebaseAuth(),u=>{setUser(u?.emailVerified?u:null);setReady(true)},()=>{setUser(null);setReady(true)})}catch{setReady(true)}},[]);
 return <main className="account-page notifications-page"><header><Link href="/"><img src={PASS_LOGO_DATA} alt="PASS Daily"/></Link><Link href="/account">My Growth</Link></header><section className="notifications-shell"><div className="notifications-heading"><p className="eyebrow">MY GROWTH</p><h1>Notifications</h1><p>Stay connected to your reading journey and team.</p></div>{!ready?<p>Checking your account…</p>:!user?<div className="notifications-empty"><h2>Sign In to View Notifications</h2><p>Your notifications are private to your account.</p><Link className="button button-primary" href="/account/sign-in?next=%2Fnotifications">Sign In</Link></div>:<NotificationInbox key={user.uid} user={user}/>}</section><BrandFooter/></main>;
}
