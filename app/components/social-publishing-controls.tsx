"use client";
import {useEffect,useState,useRef} from "react";
import type {User} from "firebase/auth";
type Status={date:string;configured:boolean;selected:boolean;enabled:boolean;tested:boolean;caption:string;lastIssue:string;history:{platform:string;status:string;providerStatus:string;message:string;recoverable:boolean}[]};
const labels:Record<string,string>={not_started:"Not started",draft_created:"Draft created",accepted:"Accepted by Buffer",upload_failed:"Artwork upload failed",uploading:"Uploading artwork",submitting:"Submission in progress or uncertain",review_required:"Check in Buffer before retrying"};
export default function SocialPublishingControls({user}:{user:User}){
 const [status,setStatus]=useState<Status|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[reviewed,setReviewed]=useState(false),[preview,setPreview]=useState(""),[previewBusy,setPreviewBusy]=useState(false);
 const previewRef=useRef("");
 useEffect(()=>()=>{if(previewRef.current)URL.revokeObjectURL(previewRef.current)},[]);
 async function request(action?:string,refresh=false,signal?:AbortSignal){
  setBusy(true);setMessage("");
  try{
   const headers:Record<string,string>={Authorization:"Bearer "+await user.getIdToken()};
   if(action)headers["Content-Type"]="application/json";
   const r=await fetch("/api/social/publish"+(refresh?"?refresh=1":""),{method:action?"POST":"GET",headers,body:action?JSON.stringify({action,confirmed:true}):undefined,signal,cache:"no-store"});
   const data=await r.json();
   if(!r.ok)throw Error(data.error||"Publishing controls are unavailable.");
   if(!signal?.aborted){setStatus(data);if(action==="enable")setMessage("Automatic publishing enabled.");else if(action==="pause")setMessage("Future automated posts paused.");else if(action==="draft")setMessage("Draft test completed. Review the channel results below and open Buffer.");else if(action==="publish")setMessage("Publishing attempt completed. Check the results below.");else if(action?.startsWith("recover-"))setMessage("Recovery check completed. Review the updated channel status.")}
  }catch(e){if(!signal?.aborted)setMessage(e instanceof Error?e.message:"Unable to complete the request.")}
  finally{if(!signal?.aborted)setBusy(false)}
 }
 useEffect(()=>{const c=new AbortController();void request(undefined,false,c.signal);return()=>c.abort()},[user]);
 async function artwork(){
  setPreviewBusy(true);setMessage("");
  try{
   const r=await fetch("/api/social/artwork",{headers:{Authorization:"Bearer "+await user.getIdToken()},cache:"no-store"});
   if(!r.ok||!r.headers.get("content-type")?.startsWith("image/"))throw Error("Artwork could not be generated.");
   const url=URL.createObjectURL(await r.blob());
   if(previewRef.current)URL.revokeObjectURL(previewRef.current);
   previewRef.current=url;setPreview(url);
  }catch(e){setMessage(e instanceof Error?e.message:"Artwork unavailable.")}
  finally{setPreviewBusy(false)}
 }
 const possible=status?.history.some(p=>["not_started","upload_failed"].includes(p.status))===true;
 return <div style={{borderTop:"1px solid #dce7dc",paddingTop:18,marginTop:18}}>
 <h3>Publishing Controls</h3>
 {status&&<><p><strong>{status.enabled?"Automatic publishing enabled":"Automatic publishing paused"}</strong> · {status.date} (Toronto)</p>
 <p>Daily run: 13:00 UTC (8 AM in Toronto in winter, 9 AM in summer; actual delivery time may vary).</p>
 <div style={{display:"flex",gap:10,flexWrap:"wrap"}}><button type="button" className="button button-light" disabled={previewBusy} onClick={()=>void artwork()}>{previewBusy?"Preparing…":preview?"Refresh Artwork":"Preview Today's Artwork"}</button><button type="button" className="button button-light" disabled={busy} onClick={()=>void request(undefined,true)}>Refresh Publishing Status</button></div>
 {preview&&<figure style={{margin:"16px 0"}}><img src={preview} alt="Today's PASS Daily scripture artwork" width={480} height={480} style={{display:"block",width:"100%",maxWidth:480,height:"auto",borderRadius:12}}/><figcaption style={{whiteSpace:"pre-wrap",maxWidth:560}}>{status.caption}</figcaption></figure>}
 <div style={{margin:"16px 0"}}>{status.history.map(p=><p key={p.platform}><strong>{p.platform==="instagram"?"Instagram":"Facebook"}:</strong> {labels[p.status]||p.status}{p.providerStatus?" · Buffer: "+p.providerStatus:""}{p.message?" — "+p.message:""} {p.recoverable&&!status.enabled&&<button type="button" className="journey-inline" disabled={busy} onClick={()=>{if(window.confirm("Confirm that you checked this channel in Buffer. PASS Daily will check all visible post statuses before making at most one private draft retry."))void request("recover-"+p.platform)}}>Check and Recover {p.platform==="facebook"?"Facebook":"Instagram"} Draft</button>}</p>)}</div>
 {status.lastIssue&&<p>{status.lastIssue}</p>}
 <p className="community-muted">Buffer acceptance is not proof of public delivery. A draft or an uncertain submission blocks another post to that platform for the same day. Publish today's existing draft from Buffer rather than creating a duplicate.</p>
 <p><button type="button" className="button button-primary" disabled={busy||!status.configured||!status.selected||status.enabled||!possible} onClick={()=>{if(window.confirm("Create today's image posts as private Buffer drafts? Nothing will be publicly published."))void request("draft")}}>Create Test Drafts</button></p>
 <p><button type="button" className="button button-light" disabled={busy||!status.tested||!possible} onClick={()=>{if(window.confirm("Publish today's verse now to the saved PASS Daily accounts? Existing daily posts will be skipped."))void request("publish")}}>Publish Today's Verse</button></p>
 {!status.enabled&&status.tested&&<><p><label><input type="checkbox" checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/> I reviewed both test drafts in Buffer and approve daily publishing.</label></p><button type="button" className="button button-primary" disabled={busy||!reviewed} onClick={()=>void request("enable")}>Enable Daily Publishing</button></>}
 {status.enabled&&<button type="button" className="button button-light" disabled={busy} onClick={()=>void request("pause")}>Pause Daily Publishing</button>}
 <p><a className="journey-inline" href="https://publish.buffer.com/" target="_blank" rel="noreferrer">Open Buffer ↗</a></p></>}
 {busy&&!status&&<p role="status">Loading publishing controls…</p>}
 {message&&<p role="status">{message}</p>}
 </div>
}
