"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {onIdTokenChanged} from "firebase/auth";
import {getFirebaseAuth} from "../../../lib/firebase/client";
import {ReadingWelcomeDialog} from "../../components/reading-welcome";
export default function WelcomePreview(){
 const [access,setAccess]=useState<"checking"|"allowed"|"denied"|"signedout">("checking");
 const [open,setOpen]=useState(false),[answer,setAnswer]=useState<"yes"|"no"|null>(null);
 function replay(){setAnswer(null);setOpen(true);}
 useEffect(()=>{let generation=0;let stop:undefined|(()=>void);try{stop=onIdTokenChanged(getFirebaseAuth(),u=>{const id=++generation;setOpen(false);if(!u?.emailVerified){setAccess("signedout");return;}setAccess("checking");void u.getIdToken().then(token=>fetch("/api/reading-welcome?preview=1",{headers:{Authorization:"Bearer "+token},cache:"no-store"})).then(r=>{if(id!==generation)return;if(!r.ok){setAccess("denied");return;}setAccess("allowed");replay();}).catch(()=>{if(id===generation)setAccess("denied")});},()=>setAccess("denied"));}catch{setAccess("denied")}return()=>{generation++;stop?.()};},[]);
 return <main className="account-page"><header><Link href="/admin">← Leadership Dashboard</Link><Link href="/account">My Growth</Link></header><section className="account-card"><h1>Salvation Invitation Preview</h1>{access==="checking"?<p role="status">Checking director access…</p>:access==="allowed"?<><p>Review the exact invitation that readers see. You can replay the Yes and No responses as often as you like. This preview does not change any account preferences.</p><div className="account-links"><button className="button button-primary" type="button" onClick={replay}>Replay Invitation</button><Link href="/salvation">View the Good News Page →</Link></div><ReadingWelcomeDialog open={open} answer={answer} setAnswer={setAnswer} saving={false} finish={()=>setOpen(false)}/></>:<><p>{access==="signedout"?"Sign in with your verified director account to preview the invitation.":"Director access is required to preview the invitation."}</p><Link className="button button-primary" href="/account/sign-in?next=%2Fadmin%2Freading-welcome">Sign In</Link></>}</section></main>;
}
