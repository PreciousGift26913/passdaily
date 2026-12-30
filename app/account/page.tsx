"use client";

import { DISCIPLESHIP_ENABLED } from "../../lib/feature-flags";

import Link from "next/link";
import JourneyHub from "../the-word/journey-hub";
import ConnectedSignIn from "./connected-sign-in";
import MemberInvitations from "../components/member-invitations";
import NotificationLink from "../components/notification-link";
import PushSettings,{disableDevicePush} from "../components/push-settings";
import BrandFooter from "../components/brand-footer";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut, updateProfile, type User } from "firebase/auth";
import { doc,onSnapshot } from "firebase/firestore";
import { getFirebaseAuth,getFirebaseDb } from "../../lib/firebase/client";
import { PASS_LOGO_DATA } from "../pass-logo-data";

export default function AccountPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [newName,setNewName]=useState("");
  const [nameMessage,setNameMessage]=useState("");
  const [savingName,setSavingName]=useState(false);
  const [firstName,setFirstName]=useState("");
  const [director,setDirector]=useState(false);
  useEffect(()=>{setDirector(false);if(!user)return;try{return onSnapshot(doc(getFirebaseDb(),"programLeadership",user.uid),s=>setDirector(s.data()?.role==="director"),()=>setDirector(false));}catch{}},[user?.uid]);

  useEffect(() => {
    try {
      return onAuthStateChanged(getFirebaseAuth(), (currentUser) => {
        setUser(currentUser && currentUser.emailVerified ? currentUser : null);
        setFirstName(currentUser?.emailVerified?currentUser.displayName?.trim().split(/\s+/)[0]||"":"");
        setLoading(false);
      });
    } catch {
      setLoading(false);
    }
  }, []);

  async function saveName(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!user||!newName.trim()||savingName)return;
    setSavingName(true);setNameMessage("");
    try{await updateProfile(user,{displayName:newName.trim()});await user.getIdToken(true);setFirstName(newName.trim().split(/\s+/)[0]);setNameMessage("Your name has been saved.");}
    catch{setNameMessage("Your name could not be saved. Please try again.");}
    finally{setSavingName(false);}
  }
  async function handleSignOut() {
    if(user)await disableDevicePush(user).catch(()=>{});
    await signOut(getFirebaseAuth());
    window.location.href = "/";
  }

  return (
    <main className="account-page">
      <header><Link href="/"><img src={PASS_LOGO_DATA} alt="PASS Daily" /></Link><Link href="/the-word">The Word</Link></header>
      <section className="account-card">
        <p className="eyebrow">MY GROWTH</p>
        {loading ? <><h1>Opening Your Journey.</h1><p>Please wait while we check your sign-in.</p></> :
          user ? <><h1>{firstName?`Hi ${firstName}`:"Welcome"}.</h1><p>Choose a reading journey, view your enrollments and continue your progress.</p>{!firstName&&<form className="account-form" onSubmit={saveName}><label htmlFor="profile-name">What Should We Call You?<input id="profile-name" value={newName} onChange={e=>setNewName(e.target.value)} required maxLength={80} autoComplete="given-name"/></label><button className="button button-primary" disabled={savingName} type="submit">{savingName?"Saving…":"Save My Name"}</button></form>}{nameMessage&&<p role="status" className="account-message">{nameMessage}</p>}<div className="account-links"><NotificationLink key={user.uid} user={user}/><Link href="/daily-verse">Daily Verse →</Link><Link href="/install">Install PASS Daily →</Link><Link href="/lexicon">Bible Lexicon →</Link><Link href="/the-word#journeys">Explore Reading Journeys →</Link><Link href="/bible">Open the Bible Reader →</Link>{DISCIPLESHIP_ENABLED && <Link href="/discipleship">Continue Discipleship →</Link>}{director&&<><Link href="/admin">Leadership Dashboard →</Link><Link href="/admin/discipleship">Discipleship Review Centre →</Link><Link href="/admin/reading-welcome">Preview Salvation Invitation →</Link></>}<Link href="/leadership">My Leadership →</Link>{process.env.NEXT_PUBLIC_COMMUNITY_ENABLED==="true"&&<Link href="/community">My Community →</Link>}<button className="text-link" type="button" onClick={handleSignOut}>Sign Out</button></div><ConnectedSignIn key={user.uid} user={user}/><PushSettings key={"push-"+user.uid} user={user}/></> :
          <><h1>Your Journey, in One Place.</h1><p>Sign in to keep account-backed reading progress together across your devices.</p><div className="account-links"><Link href="/account/sign-in">Sign In</Link><Link href="/account/sign-up">Create a Free Account</Link><Link href="/the-word/old-testament-journey">Continue Reading Without an Account →</Link></div></>}
      </section>
      {user && <MemberInvitations key={user.uid} user={user}/>}
      {user && <JourneyHub compact />}
      <BrandFooter />
    </main>
  );
}
