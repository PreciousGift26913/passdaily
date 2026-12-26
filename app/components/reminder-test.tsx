"use client";
import {useCallback,useEffect,useState} from "react";
import type {User} from "firebase/auth";
type RunStatus={enabled:boolean;configured:boolean;lastRun:{completedAt:string;checked:number;attempted:number;accepted:number;failed:number;limited:boolean}|null};
export default function ReminderTest({user}:{user:User}){
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [status,setStatus]=useState<RunStatus|null>(null);
  const [statusBusy,setStatusBusy]=useState(false);
  const [statusError,setStatusError]=useState("");
  const loadStatus=useCallback(async(signal?:AbortSignal)=>{
    setStatusBusy(true);setStatusError("");
    try{
      const token=await user.getIdToken();
      const r=await fetch("/api/reminders/test",{headers:{Authorization:"Bearer "+token},cache:"no-store",signal});
      const data=await r.json();
      if(!r.ok)throw Error("Reminder status unavailable");
      if(!signal?.aborted)setStatus(data as RunStatus);
    }catch{if(!signal?.aborted){setStatus(null);setStatusError("Reminder status could not load. Refresh to try again.")}}
    finally{if(!signal?.aborted)setStatusBusy(false)}
  },[user]);
  useEffect(()=>{const controller=new AbortController();void loadStatus(controller.signal);return()=>controller.abort()},[loadStatus]);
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
  return <section className="director-panel"><h2>Email Delivery</h2><h3>Automated Reading Reminders</h3>{statusBusy&&!status?<p role="status">Checking reminder service…</p>:statusError?<p role="status">{statusError}</p>:status&&<><p><strong>{!status.configured?"Configuration incomplete":status.enabled?"Enabled":"Disabled"}</strong></p>{status.lastRun?<><p>Last completed scan: {new Date(status.lastRun.completedAt).toLocaleString("en-CA")}</p><p>{status.lastRun.checked} enrollments checked · {status.lastRun.attempted} sends attempted · {status.lastRun.accepted} accepted by Resend · {status.lastRun.failed} processing or sending failures.</p>{status.lastRun.limited&&<p>The scan reached its processing limit and will resume on the next scheduled run.</p>}<small>Provider acceptance does not confirm inbox delivery.</small></>:<p>No automated run summary has been recorded yet. Check again after the next scheduled scan.</p>}</>}<p><button type="button" className="journey-inline" disabled={statusBusy} onClick={()=>void loadStatus()}>Refresh Reminder Status</button></p><h3>Email Delivery Test</h3><p>Test the verified PASS Daily sender without contacting readers or changing their reminder preferences.</p><p>Test recipient: <strong>{user.email}</strong> (your verified account only).</p><button type="button" className="button button-primary" disabled={busy||!user.emailVerified||!user.email} onClick={()=>void test()}>{busy?"Testing…":"Send Test Email to Me"}</button>{message&&<p role="status">{message}</p>}</section>;
}
