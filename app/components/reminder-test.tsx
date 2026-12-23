"use client";
import {useState} from "react";
import type {User} from "firebase/auth";
export default function ReminderTest({user}:{user:User}){
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function test(){
    if(busy)return;
    setBusy(true);setMessage("");
    try{
      const token=await user.getIdToken();
      const r=await fetch("/api/reminders/test",{method:"POST",headers:{Authorization:"Bearer "+token},cache:"no-store"});
      const data=await r.json();
      setMessage(r.ok?data.message:data.error||"The email test could not complete.");
    }catch{setMessage("Unable to complete the test. Check your connection and email provider logs before retrying.")}
    finally{setBusy(false)}
  }
  return <section className="director-panel"><h2>Email Delivery Test</h2><p>Test the verified PASS Daily sender without contacting readers or changing their reminder preferences.</p><p>Test recipient: <strong>{user.email}</strong> (your verified account only).</p><button type="button" className="button button-primary" disabled={busy||!user.emailVerified||!user.email} onClick={()=>void test()}>{busy?"Testing…":"Send Test Email to Me"}</button>{message&&<p role="status">{message}</p>}</section>;
}
