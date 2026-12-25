"use client";
import {useEffect,useRef,useState,type CSSProperties} from "react";
import {usePathname} from "next/navigation";
import Link from "next/link";
import {onIdTokenChanged} from "firebase/auth";
import {doc,runTransaction,serverTimestamp} from "firebase/firestore";
import {getFirebaseAuth,getFirebaseDb} from "../../lib/firebase/client";
import {PASS_LOGO_DATA} from "../pass-logo-data";

type Notice={id:string;groupId:string;programme:string;unit:string;role:"Reader"|"Team Leader"|"Batch Leader"|"Platoon Leader";createdAtMs:number};
function validNotice(value:unknown):value is Notice{
 if(!value||typeof value!=="object")return false;
 const n=value as Partial<Notice>;
 return typeof n.id==="string"&&n.id.length<=80&&typeof n.groupId==="string"&&
  typeof n.programme==="string"&&n.programme.length<=240&&typeof n.unit==="string"&&n.unit.length<=100&&
  ["Reader","Team Leader","Batch Leader","Platoon Leader"].includes(n.role||"")&&Number.isFinite(n.createdAtMs);
}
const colors=["#f8bf36","#ee5e73","#7bc34d","#64b9ec","#bb8af5","#f39343","#258967","#ed70bc"];
const pieces=Array.from({length:72},(_,i)=>({
  key:i,left:((i*37+11)%101)+"%",delay:((i*17)%21)/20+"s",duration:(2.6+((i*29)%24)/10)+"s",
  drift:((i*43)%181-90)+"px",spin:(450+(i%7)*140)*(i%2?1:-1)+"deg",
  color:colors[i%colors.length],size:(6+(i*11)%8)+"px"
}));
function teamName(name:string){return /^team\s/i.test(name)?name:"Team "+name;}
export default function AssignmentCelebration(){
 const pathname=usePathname();
 const [identity,setIdentity]=useState<{uid:string;name:string}|null>(null);
 const [notices,setNotices]=useState<Notice[]>([]);
 const activeUid=useRef("");
 const inFlight=useRef(false);
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  try{return onIdTokenChanged(getFirebaseAuth(),user=>{
   const next=user?.emailVerified?user.uid:"";
   if(activeUid.current!==next){setNotices([]);activeUid.current=next;}
   setIdentity(next?{uid:next,name:user?.displayName?.trim().split(/\s+/)[0]||""}:null);
  },()=>{activeUid.current="";setIdentity(null);setNotices([])})}catch{return}
 },[]);
 const uid=identity?.uid||"";
 useEffect(()=>{
  if(!uid||!pathname||pathname.startsWith("/admin")||pathname.startsWith("/account/sign-")||notices.length||inFlight.current)return;
  inFlight.current=true;
  // A transaction claims pending notices once, including across browsers and devices.
  // No account or leadership permissions are derived from these presentation-only records.
  const run=async()=>{
   try{
    const db=getFirebaseDb(),ref=doc(db,"users",uid,"privateSync","assignment-celebrations");
    const pending=await runTransaction(db,async tx=>{
     const snapshot=await tx.get(ref);
     if(!snapshot.exists())return [];
     const raw=snapshot.data().entries;
     if(!raw||typeof raw!=="object"||Array.isArray(raw))return [];
     const found=Object.values(raw).filter(validNotice).sort((a,b)=>a.createdAtMs-b.createdAtMs);
     if(!found.length)return [];
     tx.set(ref,{entries:{},updatedAt:serverTimestamp()});
     return found;
    });
    if(activeUid.current===uid&&pending.length)setNotices(pending);
   }catch{/* An offline or unavailable notice check must never block reading. */}
   finally{inFlight.current=false;}
  };
  void run();
 },[uid,pathname,notices.length]);
 useEffect(()=>{
  if(notices.length&&dialog.current&&!dialog.current.open)dialog.current.showModal();
 },[notices.length]);
 if(!notices.length)return null;
 const single=notices.length===1,first=notices[0],name=identity?.name;
 const heading=single?(first.role==="Reader"?"Welcome to "+teamName(first.unit)+"!":"Congratulations on your appointment!"):"Celebrate your new assignments!";
 const leadership=notices.some(n=>n.role!=="Reader");
 function close(){if(dialog.current?.open)dialog.current.close();else setNotices([]);}
 return <dialog ref={dialog} className="assignment-celebration" aria-labelledby="assignment-celebration-title" aria-describedby="assignment-celebration-description" onClose={()=>setNotices([])}>
  <div className="assignment-confetti" aria-hidden="true">
   {pieces.map(p=><i key={p.key} className="assignment-confetti-piece" style={{left:p.left,"--confetti-color":p.color,"--confetti-size":p.size,"--confetti-delay":p.delay,"--confetti-duration":p.duration,"--confetti-drift":p.drift,"--confetti-spin":p.spin} as CSSProperties}/>)}
  </div>
  <div className="assignment-celebration-body">
   <button type="button" className="assignment-celebration-close" aria-label="Close welcome notification" onClick={close}>×</button>
   <img className="assignment-celebration-logo" src={PASS_LOGO_DATA} alt="PASS Daily"/>
   <h2 id="assignment-celebration-title">{heading}</h2>
   <p id="assignment-celebration-description">{name?"Hi "+name+"! ":""}{single&&first.role==="Reader"?"We are delighted to have you walking this journey with your PASS Daily family.":single?"Thank you for your willingness to serve. May God give you wisdom, grace and strength as you encourage others.":"We celebrate the next steps in your PASS Daily journey."}</p>
   <div className="assignment-celebration-list">
    {notices.map(n=><div key={n.id} className="assignment-celebration-item"><strong>{n.role==="Reader"?teamName(n.unit):n.role+" · "+n.unit}</strong><span>{n.programme}</span></div>)}
   </div>
   <p className="assignment-celebration-blessing">Together, we grow in God’s Word — one day at a time.</p>
   <button type="button" className="button button-primary" onClick={close} autoFocus>Continue My Journey</button>
   {leadership&&<Link href="/leadership" className="journey-inline" onClick={close}>Open My Leadership →</Link>}
  </div>
 </dialog>;
}
