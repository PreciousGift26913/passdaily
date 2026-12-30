"use client";
import {useEffect,useId,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import Link from "next/link";
import {onIdTokenChanged,type User} from "firebase/auth";
import {getFirebaseAuth} from "../../lib/firebase/client";
import styles from "./reading-welcome.module.css";

const routeIsPlan=(path:string)=>/^\/the-word\/(plans\/[^/]+|my-journey|old-testament-journey)\/?$/.test(path);
const keyFor=(uid:string)=>"passdaily:reading-welcome:v1:"+uid;
const checked=new Set<string>();
function seenLocally(uid:string){try{return localStorage.getItem(keyFor(uid))==="yes";}catch{return false;}}
async function request(u:User,method:"GET"|"POST"){
 const response=await fetch("/api/reading-welcome",{method,headers:{Authorization:"Bearer "+await u.getIdToken()},cache:"no-store"});
 if(!response.ok)throw Error("Welcome check unavailable");
 return await response.json() as {seen:boolean};
}
export default function ReadingWelcome(){
 const pathname=usePathname();
 const [user,setUser]=useState<User|null>(null),[trigger,setTrigger]=useState(0),[open,setOpen]=useState(false),[answer,setAnswer]=useState<"yes"|"no"|null>(null),[saving,setSaving]=useState(false);
 const checking=useRef(false);
 const active=useRef<string|null>(null);
 const pending=useRef(false);
 useEffect(()=>{
  try{return onIdTokenChanged(getFirebaseAuth(),u=>{const verified=u?.emailVerified?u:null;const next=verified?.uid||null;if(active.current!==next){setOpen(false);setAnswer(null);checking.current=false;}active.current=next;setUser(verified);});}catch{}
 },[]);
 useEffect(()=>{
  const detect=(e:MouseEvent)=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;const el=e.target instanceof Element?e.target.closest("[data-reading-welcome]"):null;if(el){pending.current=true;setTrigger(v=>v+1);}};
  document.addEventListener("click",detect);
  return()=>{document.removeEventListener("click",detect);};
 },[]);
 useEffect(()=>{
  if(!user||(!routeIsPlan(pathname||"")&&!pending.current)||open||checking.current||checked.has(user.uid))return;
  const u=user;pending.current=false;checking.current=true;
  const already=seenLocally(u.uid);
  void request(u,"GET").then(async result=>{
   if(active.current!==u.uid)return;
   if(result.seen){checked.add(u.uid);try{localStorage.setItem(keyFor(u.uid),"yes");}catch{};return;}
   if(already){try{await request(u,"POST");checked.add(u.uid);}catch{}return;}
   setAnswer(null);setOpen(true);
  }).catch(()=>{}).finally(()=>{if(active.current===u.uid)checking.current=false;});
 },[user,pathname,trigger,open]);
 async function finish(){
  if(!user||saving)return;setSaving(true);
  const u=user;try{await request(u,"POST");if(active.current===u.uid){checked.add(u.uid);try{localStorage.setItem(keyFor(u.uid),"yes");}catch{};setOpen(false);}}catch{if(active.current===u.uid){checked.add(u.uid);try{localStorage.setItem(keyFor(u.uid),"yes");}catch{};setOpen(false);}}finally{setSaving(false);}
 }
 return <ReadingWelcomeDialog open={open} answer={answer} setAnswer={setAnswer} saving={saving} finish={finish}/>;
}
export function ReadingWelcomeDialog({open,answer,setAnswer,saving,finish}:{open:boolean;answer:"yes"|"no"|null;setAnswer:(value:"yes"|"no"|null)=>void;saving:boolean;finish:()=>void|Promise<void>}){
 const dialog=useRef<HTMLDialogElement>(null);
 const headingId=useId();
 useEffect(()=>{const d=dialog.current;if(open&&d&&!d.open)d.showModal();else if(!open&&d?.open)d.close();},[open]);
 return <dialog ref={dialog} className={styles.dialog} aria-labelledby={headingId} onCancel={e=>{e.preventDefault();void finish()}}>
  <div className={answer===null?styles.topPlain:styles.top}>{open&&answer!==null&&<img className={styles.bannerPhoto} src="/salvation-media/invitation.webp" width={1000} height={333} alt="A wooden cross on a peaceful hillside at sunrise" decoding="async"/>}<button type="button" className={styles.close} aria-label="Dismiss invitation and continue reading" disabled={saving} onClick={()=>void finish()}>×</button></div>
  {answer===null?<><p className={styles.kicker}>A MOMENT OF REFLECTION</p><h2 id={headingId}>Before You Begin Your Journey</h2><p>As you prepare to plant a spiritual seed through God's Word, take a moment to consider your relationship with Jesus Christ.</p>
  <div className={styles.questionPhoto}>{open&&<img src="/salvation-media/invitation.webp" width={1000} height={333} alt="" decoding="async"/>}<ul className={styles.questions}><li>Have you submitted yourself to the righteousness of God?</li><li>Have you given your life to Jesus Christ?</li><li>Have you been washed in the blood of the Lamb?</li></ul></div>
  <p className={styles.references}>Romans 10:3–4 · Romans 10:9–13 · Revelation 7:14</p><p className={styles.privacy}>Your response is for personal reflection and is not recorded.</p>
  <div className={styles.choices}><button type="button" className="button button-primary" onClick={()=>setAnswer("yes")}>Yes</button><button type="button" className={styles.secondary} onClick={()=>setAnswer("no")}>No</button></div>
  <button type="button" className={styles.skip} disabled={saving} onClick={()=>void finish()}>Prefer not to answer — continue reading</button></>:answer==="yes"?<>
  <p className={styles.kicker}>REJOICE IN THE LORD</p><h2 id={headingId}>Congratulations!</h2><p>What a joy to know Jesus Christ as Lord and Saviour. May you continue to grow in the grace and knowledge of our Lord as you plant a spiritual seed daily through His Word.</p><p className={styles.references}>2 Peter 3:18</p>
  <div className={styles.actions}><button type="button" className="button button-primary" disabled={saving} onClick={()=>void finish()}>{saving?"Continuing…":"Continue to My Reading Plan →"}</button></div></>:<>
  <p className={styles.kicker}>AN INVITATION TO SALVATION</p><h2 id={headingId}>Why Not Settle That First?</h2><p>God loves you, and He invites you into a personal relationship with Jesus Christ. Salvation is a gift of grace, received through repentance and faith in Him.</p>
  <blockquote className={styles.jesusInvitation}><strong>Jesus Invites You</strong><p>“Come unto me, all ye that labour and are heavy laden, and I will give you rest.”</p><cite>Matthew 11:28 (KJV) · Read Matthew 11:28–30</cite></blockquote><div className={styles.prayer}><strong>Take a moment to read Romans 10:9–13.</strong><p>Discover what it means to confess Jesus as Lord, believe in His resurrection, and call upon His name.</p></div><p>We encourage you to join a Bible-based church and participate in its discipleship programme. If one is not available to you, we look forward to welcoming you to the PASS Daily School of Discipleship when it relaunches.</p>
  <div className={styles.actions}><Link href="/salvation" target="_blank" rel="noopener noreferrer" className="button button-primary" onClick={()=>void finish()}>Read the Salvation Note ↗</Link><button type="button" className={styles.secondary} disabled={saving} onClick={()=>void finish()}>{saving?"Continuing…":"Continue to My Reading Plan"}</button></div><p className={styles.privacy}>You are welcome to read Scripture at any stage of your journey.</p></>}
 </dialog>;
}
