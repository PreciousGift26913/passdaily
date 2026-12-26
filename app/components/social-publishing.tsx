"use client";
import {useEffect,useState} from "react";
import type {User} from "firebase/auth";
import SocialPublishingControls from "./social-publishing-controls";
type Channel={id:string;name:string;displayName:string|null;descriptor:string;service:string;organization:string;externalLink:string|null;isDisconnected:boolean;isLocked:boolean;isQueuePaused:boolean};
type Selection={instagramId:string;facebookId:string};
type Status={configured:boolean;channels:Channel[]|null;selection:Selection|null;automation:boolean};
const empty={instagramId:"",facebookId:""};
const eligible=(c:Channel)=>!c.isDisconnected&&!c.isLocked;
export default function SocialPublishing({user}:{user:User}){
 const [revision,setRevision]=useState(0);
 const [status,setStatus]=useState<Status|null>(null),[channels,setChannels]=useState<Channel[]>([]),[selection,setSelection]=useState<Selection>(empty),[busy,setBusy]=useState(false),[confirmed,setConfirmed]=useState(false),[message,setMessage]=useState("");
 async function request(check=false,save=false,signal?:AbortSignal){
   setBusy(true);setMessage("");
   try{
    const headers:Record<string,string>={Authorization:"Bearer "+await user.getIdToken()};
    if(save)headers["Content-Type"]="application/json";
    const r=await fetch("/api/social/connection"+(check?"?check=1":""),{method:save?"POST":"GET",headers,body:save?JSON.stringify({...selection,confirmed}):undefined,cache:"no-store",signal});
    const data=await r.json();
    if(!r.ok)throw Error(data.error||"Unable to check Buffer.");
    if(signal?.aborted)return;
    if(save){setStatus(old=>old?{...old,selection:data.selection}:old);setConfirmed(false);setMessage(data.message);setRevision(n=>n+1);}
    else{setStatus(data);if(data.channels){setChannels(data.channels);setConfirmed(false)}setSelection(data.selection||empty);}
   }catch(e){if(!signal?.aborted)setMessage(e instanceof Error?e.message:"Unable to connect.")}
   finally{if(!signal?.aborted)setBusy(false)}
 }
 useEffect(()=>{const c=new AbortController();void request(false,false,c.signal);return()=>c.abort()},[user]);
 const ig=channels.filter(c=>c.service==="instagram"&&c.name.replace(/^@/,"").toLowerCase()==="pass.daily");
 const fb=channels.filter(c=>c.service==="facebook"&&/page/i.test(c.descriptor));
 const label=(c:Channel)=>[c.displayName||c.name,c.name!==c.displayName?c.name:"",c.organization,c.externalLink||"",c.isDisconnected?"Disconnected":c.isLocked?"Locked":c.isQueuePaused?"Queue paused":"Connected"].filter(Boolean).join(" · ");
 const valid=ig.some(c=>c.id===selection.instagramId&&eligible(c))&&fb.some(c=>c.id===selection.facebookId&&eligible(c));
 return <section className="director-panel social-publishing-panel"><h2>Daily Verse Social Publishing</h2><p>Connect the official PASS Daily accounts through Buffer. Confirm the correct destination accounts before preparing artwork and publishing.</p>
 <p><strong>{status?status.configured?"API key configured":"API key not configured":busy?"Checking configuration…":"Configuration unavailable"}</strong></p>
 {status?.selection&&<p>Destination accounts saved. Check the connections again to review or change them.</p>}
 <button className="button button-light" type="button" disabled={busy||!status?.configured} onClick={()=>void request(true)}>Check Buffer Connections</button>
 {status?.channels&&<div style={{marginTop:16}}>
 <label htmlFor="social-ig">Instagram</label><select id="social-ig" value={selection.instagramId} disabled={busy} onChange={e=>{setSelection(s=>({...s,instagramId:e.target.value}));setConfirmed(false)}}><option value="">Select @pass.daily</option>{ig.map(c=><option key={c.id} value={c.id} disabled={!eligible(c)}>{label(c)}</option>)}</select>
 {!ig.length&&<p>No matching @pass.daily Instagram account found. Check Buffer channel access.</p>}
 <label htmlFor="social-fb">Facebook Page</label><select id="social-fb" value={selection.facebookId} disabled={busy} onChange={e=>{setSelection(s=>({...s,facebookId:e.target.value}));setConfirmed(false)}}><option value="">Select the PASS Daily Page</option>{fb.map(c=><option key={c.id} value={c.id} disabled={!eligible(c)}>{label(c)}</option>)}</select>
 {!fb.length&&<p>No connected Facebook Pages found.</p>}
 <p><label><input type="checkbox" checked={confirmed} disabled={busy||!valid} onChange={e=>setConfirmed(e.target.checked)}/> I confirm that both selected accounts are the official PASS Daily accounts.</label></p>
 <button type="button" className="button button-primary" disabled={busy||!valid||!confirmed} onClick={()=>void request(false,true)}>Save Publishing Destinations</button>
 </div>}
 {message&&<p role="status">{message}</p>}
 {status?.selection&&<SocialPublishingControls key={status.selection.instagramId+":"+status.selection.facebookId+":"+revision} user={user}/>}
 </section>
}
