"use client";
import {useEffect,useState} from "react";
import {collection,doc,onSnapshot,runTransaction,serverTimestamp,updateDoc} from "firebase/firestore";
import {saveAssignment} from "../../lib/assignment-client";
import {getFirebaseDb} from "../../lib/firebase/client";
type Person={uid:string;name:string};
type Team={id:string;name:string;code:string;leaderUid:string;batchId:string};
type Unit={id:string;name:string;leaderUid:string;platoonId?:string};
export default function HierarchyManager({groupId,people,teams}:{groupId:string;people:Person[];teams:Team[]}){
 const [platoons,setPlatoons]=useState<Unit[]>([]);
 const [batches,setBatches]=useState<Unit[]>([]);
 const [ready,setReady]=useState(0);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [busy,setBusy]=useState(false);
 const [platoonName,setPlatoonName]=useState("");
 const [batchName,setBatchName]=useState("");
 useEffect(()=>{
   setReady(0);setError("");setNotice("");setPlatoons([]);setBatches([]);
   const done=new Set<string>(),db=getFirebaseDb();
   const finish=(n:string)=>{done.add(n);setReady(done.size)};
   const fail=()=>setError("Hierarchy unavailable. Confirm the latest rules are published.");
   const a=onSnapshot(collection(db,"groups",groupId,"platoons"),s=>{setPlatoons(s.docs.map(d=>({...d.data(),id:d.id}) as Unit));finish("p")},fail);
   const b=onSnapshot(collection(db,"groups",groupId,"batches"),s=>{setBatches(s.docs.map(d=>({...d.data(),id:d.id}) as Unit));finish("b")},fail);
   return ()=>{a();b()};
 },[groupId]);
 async function action(fn:()=>Promise<unknown>,message:string){
   if(busy||ready!==2||error)return;
   setBusy(true);setNotice("");
   try{const result=await fn();setNotice(typeof result==="string"?result:message)}catch{setNotice("Could not save change. Check your access or connection.")}finally{setBusy(false)}
 }
 async function create(type:"platoons"|"batches",name:string){
   const id=name.trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
   if(!id)throw Error("Enter a valid name");
   const db=getFirebaseDb(),ref=doc(db,"groups",groupId,type,id);
   await runTransaction(db,async tx=>{if((await tx.get(ref)).exists())throw Error("Already exists");tx.set(ref,{name:name.trim(),leaderUid:"",...(type==="batches"?{platoonId:""}:{}),updatedAt:serverTimestamp()})});
 }
 function update(type:"platoons"|"batches"|"teams",id:string,field:"leaderUid"|"batchId"|"platoonId",value:string){
   if(field==="leaderUid"){void action(()=>saveAssignment({groupId,kind:"role",uid:value,unitId:id,unitType:type}),"Leadership appointment updated.");return;}
   void action(()=>updateDoc(doc(getFirebaseDb(),"groups",groupId,type,id),{[field]:value,updatedAt:serverTimestamp()}),"Hierarchy updated.");
 }
 function leaderSelect(type:"platoons"|"batches",u:Unit){
   return <label>{type==="platoons"?"Platoon Leader":"Batch Leader"}<select value={u.leaderUid} disabled={busy} onChange={e=>update(type,u.id,"leaderUid",e.target.value)}><option value="">Not Appointed</option>{people.map(p=><option key={p.uid} value={p.uid}>{p.name}</option>)}</select></label>;
 }
 return <section className="director-panel"><h2>Leadership Hierarchy</h2><p>Create units as the group grows. A batch normally contains 3–5 teams; a platoon contains 3–4 batches. Appointed leaders can open their own scoped dashboard from My Growth → My Leadership.</p>
 {error?<p role="alert">{error}</p>:ready!==2?<p>Loading hierarchy…</p>:<>
 {notice&&<p role="status" className="journey-alert">{notice}</p>}
 <form className="director-form" onSubmit={e=>{e.preventDefault();void action(async()=>{await create("platoons",platoonName);setPlatoonName("")},"Platoon created.")}}><label>Platoon Name<input value={platoonName} onChange={e=>setPlatoonName(e.target.value)} required maxLength={80} placeholder="Platoon 1"/></label><button className="button button-primary" disabled={busy}>Create Platoon</button></form>
 {platoons.length>0&&<div className="director-teams">{platoons.map(p=><div key={p.id}><strong>{p.name}</strong><span>{batches.filter(b=>b.platoonId===p.id).length} batches</span>{leaderSelect("platoons",p)}</div>)}</div>}
 <form className="director-form" onSubmit={e=>{e.preventDefault();void action(async()=>{await create("batches",batchName);setBatchName("")},"Batch created.")}}><label>Batch Name<input value={batchName} onChange={e=>setBatchName(e.target.value)} required maxLength={80} placeholder="Batch 1"/></label><button className="button button-primary" disabled={busy}>Create Batch</button></form>
 {batches.length>0&&<div className="director-teams">{batches.map(b=><div key={b.id}><strong>{b.name}</strong><span>{teams.filter(t=>t.batchId===b.id).length} teams</span>{leaderSelect("batches",b)}<label>Parent Platoon<select value={b.platoonId||""} disabled={busy} onChange={e=>update("batches",b.id,"platoonId",e.target.value)}><option value="">Unassigned</option>{platoons.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label></div>)}</div>}
 {teams.length>0&&<><h3>Team Placement</h3><div className="director-teams">{teams.map(t=><div key={t.id}><strong>{t.name}</strong><label>Parent Batch<select value={t.batchId||""} disabled={busy} onChange={e=>update("teams",t.id,"batchId",e.target.value)}><option value="">Direct to Director</option>{batches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label></div>)}</div></>}
 </>}
 </section>
}
