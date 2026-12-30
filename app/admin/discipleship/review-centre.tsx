"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {onIdTokenChanged,type User} from "firebase/auth";
import {getFirebaseAuth} from "../../../lib/firebase/client";
import type {FormationLesson} from "../../discipleship/formation";
import styles from "../../discipleship/discipleship.module.css";
import {ScriptureRef,ScriptureText} from "../../discipleship/scripture-preview";
import ui from "./review.module.css";

type Status="draft"|"review"|"approved";
type Version={revision:number;status:Status;updatedAt:string|null};
type Summary={id:string;course:string;courseTitle:string;module:string;number:number;title:string;status:Status;sourceChanged:boolean};
type Detail=Omit<Summary,"title">&{lesson:FormationLesson;moduleGoal:string;moduleReview:string;sourceHash:string;notes:string;revision:number;updatedAt:string|null};
const labels:Record<Status,string>={draft:"Draft",review:"Under review",approved:"Approved"};
async function request<T>(user:User,query="",body?:unknown):Promise<T>{
 const r=await fetch("/api/admin/discipleship-review"+query,{method:body?"POST":"GET",headers:{Authorization:"Bearer "+await user.getIdToken(),...(body?{"Content-Type":"application/json"}:{})},body:body?JSON.stringify(body):undefined,cache:"no-store"});
 const data=await r.json();if(!r.ok)throw Error(data.error||"Request failed.");return data as T;
}
function Field({label,value,onChange,multi=false}:{label:string;value:string;onChange:(v:string)=>void;multi?:boolean}){
 return <label className={ui.field}>{label}{multi?<textarea rows={4} value={value} onChange={e=>onChange(e.target.value)}/>:<input value={value} onChange={e=>onChange(e.target.value)}/>}</label>;
}
function Preview({detail}:{detail:Detail}){
 const l=detail.lesson;
 return <article className={styles.lesson}><p className={styles.kicker}>{detail.courseTitle} · Session {detail.number}</p><h2>{l.title}</h2><p className={styles.theme}>{detail.module} · Virtue: {l.virtue}</p><div className={styles.goal}><strong>Module Goal</strong><p>{detail.moduleGoal}</p></div>
 <div className={styles.reading}><h3>Bible Study Passages</h3><ul>{l.refs.map((r,i)=><li key={i}><ScriptureRef reference={r}/></li>)}</ul></div>
 <div className={styles.teaching}><h3>Understanding the Word</h3>{l.teach.map(([h,t],i)=><div key={i}><h4>{h}</h4><p><ScriptureText text={t}/></p></div>)}</div>
 <div className={styles.guide}><h3>Guided Study</h3>{l.study.map(([r,q],i)=><div className={styles.goal} key={i}><strong><ScriptureRef reference={r}/></strong><p><ScriptureText text={q}/></p></div>)}</div>
 <div className={styles.flashcard}><div><h3>Memory Passage</h3><ScriptureRef reference={l.memory}/></div></div>
 <div className={styles.scenario}><h3>From Scripture to Real Life</h3><p><ScriptureText text={l.scenario[0]}/></p><details><summary>Suggested response</summary><p><ScriptureText text={l.scenario[1]}/></p></details></div>
 <div className={styles.guide}><h3>Practise the Virtue</h3><ol>{l.practice.map((q,i)=><li key={i}>{q}</li>)}</ol><h3>Reflect and Respond</h3><ol>{l.reflect.map((q,i)=><li key={i}><ScriptureText text={q}/></li>)}</ol></div>
 <div className={styles.truth}><h3>Respond in Prayer</h3><p>{l.prayer}</p></div>
 <div className={styles.guide}><h3>Review Your Understanding</h3>{l.quiz.map(([question,options,answer,feedback],i)=><div className={styles.goal} key={i}><strong>{i+1}. {question}</strong><ol>{options.map((v,j)=><li key={j}>{v}{j===answer?" ✓":""}</li>)}</ol><p>{feedback}</p></div>)}</div><div className={styles.goal}><strong>Module Milestone</strong><p>{detail.moduleReview}</p></div>
 </article>;
}
function Editor({lesson,change}:{lesson:FormationLesson;change:(l:FormationLesson)=>void}){
 function set<K extends keyof FormationLesson>(key:K,value:FormationLesson[K]){change({...lesson,[key]:value});}
 function list(key:"refs"|"practice"|"reflect",heading:string){return <details className={ui.group}><summary>{heading}</summary>{lesson[key].map((v,i)=><Field key={i} label={heading+" "+(i+1)} value={v} multi={key!=="refs"} onChange={text=>set(key,lesson[key].map((old,j)=>i===j?text:old))}/>)}</details>}
 function pair(key:"teach"|"study",heading:string){return <details className={ui.group} open={key==="teach"?true:undefined}><summary>{heading}</summary>{lesson[key].map(([a,b],i)=><div key={i} className={ui.item}><Field label={key==="teach"?"Heading":"Scripture"} value={a} onChange={v=>set(key,lesson[key].map((old,j)=>i===j?[v,b]:old))}/><Field label={key==="teach"?"Teaching":"Question"} value={b} multi onChange={v=>set(key,lesson[key].map((old,j)=>i===j?[a,v]:old))}/></div>)}</details>}
 return <div className={ui.editor}><Field label="Lesson title" value={lesson.title} onChange={v=>set("title",v)}/><Field label="Virtue" value={lesson.virtue} onChange={v=>set("virtue",v)}/>{list("refs","Bible passage")}{pair("teach","Teaching")}{pair("study","Guided study")}
 <details className={ui.group}><summary>Real-life scenario</summary><Field label="Scenario" value={lesson.scenario[0]} multi onChange={v=>set("scenario",[v,lesson.scenario[1]])}/><Field label="Suggested response" value={lesson.scenario[1]} multi onChange={v=>set("scenario",[lesson.scenario[0],v])}/></details>
 {list("practice","Practical exercise")}{list("reflect","Reflection question")}
 <details className={ui.group}><summary>Prayer and memory passage</summary><Field label="Prayer" value={lesson.prayer} multi onChange={v=>set("prayer",v)}/><Field label="Memory passage" value={lesson.memory} onChange={v=>set("memory",v)}/></details>
 <details className={ui.group}><summary>Quiz and feedback</summary>{lesson.quiz.map((q,i)=><div key={i} className={ui.item}><Field label={"Question "+(i+1)} value={q[0]} multi onChange={v=>set("quiz",lesson.quiz.map((old,j)=>i===j?[v,q[1],q[2],q[3]]:old))}/>{q[1].map((a,k)=><Field key={k} label={"Option "+(k+1)} value={a} onChange={v=>set("quiz",lesson.quiz.map((old,j)=>i===j?[q[0],q[1].map((opt,n)=>k===n?v:opt),q[2],q[3]]:old))}/>)}
 <label className={ui.field}>Correct option<select value={q[2]} onChange={e=>set("quiz",lesson.quiz.map((old,j)=>i===j?[q[0],q[1],Number(e.target.value),q[3]]:old))}>{q[1].map((_,k)=><option key={k} value={k}>Option {k+1}</option>)}</select></label><Field label="Answer explanation" value={q[3]} multi onChange={v=>set("quiz",lesson.quiz.map((old,j)=>i===j?[q[0],q[1],q[2],v]:old))}/></div>)}</details>
 </div>;
}
export default function ReviewCentre(){
 const [user,setUser]=useState<User|null>(null),[access,setAccess]=useState("checking"),[rows,setRows]=useState<Summary[]>([]),[detail,setDetail]=useState<Detail|null>(null);
 const [versions,setVersions]=useState<Version[]>([]);
 const [course,setCourse]=useState("all"),[status,setStatus]=useState("all"),[query,setQuery]=useState(""),[tab,setTab]=useState("preview"),[dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 useEffect(()=>{let generation=0;try{return onIdTokenChanged(getFirebaseAuth(),u=>{const n=++generation;setUser(u?.emailVerified?u:null);setRows([]);setDetail(null);setDirty(false);setMessage("");if(!u?.emailVerified){setAccess("signedout");return;}setAccess("checking");void request<{lessons:Summary[]}>(u).then(data=>{if(n===generation){setRows(data.lessons);setAccess("allowed");}}).catch(e=>{if(n===generation){setMessage(e.message);setAccess("denied");}});},()=>setAccess("denied"));}catch{setAccess("denied");}},[]);
 useEffect(()=>{if(!dirty)return;const handler=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};window.addEventListener("beforeunload",handler);return()=>window.removeEventListener("beforeunload",handler);},[dirty]);
 async function open(id:string){if(!user||busy||(dirty&&!window.confirm("Discard unsaved changes?")))return;setBusy(true);setMessage("");try{setDetail(await request<Detail>(user,"?id="+encodeURIComponent(id)));setVersions([]);setDirty(false);setTab("preview");}catch(e){setMessage(e instanceof Error?e.message:"Unable to open lesson.");}finally{setBusy(false)}}
 function update(patch:Partial<Detail>){setDetail(d=>d?{...d,...patch}:d);setDirty(true);}
 async function save(){if(!user||!detail||busy)return;setBusy(true);setMessage("");try{const next=await request<Detail>(user,"",{id:detail.id,lesson:detail.lesson,status:detail.status,notes:detail.notes,revision:detail.revision,sourceHash:detail.sourceHash});setDetail(next);setRows(list=>list.map(row=>row.id===next.id?{...row,title:next.lesson.title,status:next.status,sourceChanged:next.sourceChanged}:row));setDirty(false);setMessage("Review saved privately.");}catch(e){setMessage(e instanceof Error?e.message:"Save failed.");}finally{setBusy(false)}}
 async function history(){if(!user||!detail||busy)return;setBusy(true);setMessage("");try{const data=await request<{versions:Version[]}>(user,"?id="+encodeURIComponent(detail.id)+"&history=1");setVersions(data.versions);setTab("history");}catch(e){setMessage(e instanceof Error?e.message:"Could not load history.");}finally{setBusy(false)}}
 async function restore(version:number){if(!user||!detail||busy||!window.confirm("Restore this version into the editor? It will remain private and must be reviewed again."))return;setBusy(true);setMessage("");try{const data=await request<{lesson:FormationLesson;notes:string}>(user,"?id="+encodeURIComponent(detail.id)+"&version="+version);update({lesson:data.lesson,status:"draft"});setTab("edit");setMessage("Version restored into the editor. Save to create a new revision; the existing saved version is preserved.");}catch(e){setMessage(e instanceof Error?e.message:"Restore failed.");}finally{setBusy(false)}}
 const approved=rows.filter(r=>r.status==="approved").length;
 async function exportApproved(){if(!user||busy||dirty||!rows.length||approved!==rows.length)return;setBusy(true);setMessage("");try{const data=await request(user,"?export=1");const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="passdaily-approved-discipleship.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setMessage("Approved release candidate exported. The public programme remains closed.");}catch(e){setMessage(e instanceof Error?e.message:"Export failed.");}finally{setBusy(false)}}
 const courses=Array.from(new Map(rows.map(r=>[r.course,r.courseTitle])));
 const visible=rows.filter(r=>(course==="all"||course===r.course)&&(status==="all"||status===r.status)&&[r.title,r.module,r.courseTitle].join(" ").toLowerCase().includes(query.toLowerCase()));
 return <main className={ui.shell}><header className={ui.header}><Link href="/admin">← Leadership Dashboard</Link><Link href="/">PASS Daily</Link></header><h1>Discipleship Review Centre</h1>
 {access==="checking"?<p role="status">Checking director access…</p>:access!=="allowed"?<section className={ui.panel}><h2>Director access required</h2><p>{message||"Sign in using your verified PASS Daily director account."}</p><Link className="button button-primary" href="/account/sign-in?next=%2Fadmin%2Fdiscipleship">Sign In</Link></section>:<>
 <div className={ui.banner}><strong>Private editorial workspace</strong><p>Public access remains paused. Changes here are drafts, not published lessons. Review approval does not reopen the programme.</p></div>
 <div className={ui.metrics}><div><small>Lessons</small><strong>{rows.length}</strong></div><div><small>Under review</small><strong>{rows.filter(r=>r.status==="review").length}</strong></div><div><small>Approved</small><strong>{approved} / {rows.length}</strong></div></div>
 <progress aria-label="Curriculum approval progress" className={ui.progress} max={rows.length||1} value={approved}/><button className="button button-light" disabled={busy||dirty||approved!==rows.length||!rows.length} onClick={()=>void exportApproved()}>Export Approved Curriculum</button>
 {message&&<p role="status" className={ui.notice}>{message}</p>}
 <div className={ui.layout}><aside className={ui.panel}><h2>Lesson Library</h2><label className={ui.field}>Search<input type="search" placeholder="Lesson or topic" value={query} onChange={e=>setQuery(e.target.value)}/></label><label className={ui.field}>Course<select value={course} onChange={e=>setCourse(e.target.value)}><option value="all">All courses</option>{courses.map(([id,title])=><option value={id} key={id}>{title}</option>)}</select></label><label className={ui.field}>Review status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All statuses</option>{Object.entries(labels).map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></label>
 <p>{visible.length} lessons</p><div className={ui.list}>{visible.map(r=><button disabled={busy} className={detail?.id===r.id?ui.selected:""} aria-current={detail?.id===r.id?true:undefined} key={r.id} onClick={()=>void open(r.id)}><strong>{r.number}. {r.title}</strong><small>{r.courseTitle}</small><span className={ui[r.status]}>{labels[r.status]}</span></button>)}</div></aside>
 <section className={ui.panel}>{!detail?<><h2>Select a lesson</h2><p>Choose any lesson, without completing earlier courses. Review, edit and approve individual lessons.</p></>:<>
 <div className={ui.toolbar}><button aria-pressed={tab==="preview"} onClick={()=>setTab("preview")}>Lesson Preview</button><button aria-pressed={tab==="edit"} onClick={()=>setTab("edit")}>Edit Lesson</button><button aria-pressed={tab==="history"} disabled={busy} onClick={()=>void history()}>Version History</button></div>
 <fieldset disabled={busy} className={ui.controls}><label className={ui.field}>Editorial status<select value={detail.status} onChange={e=>update({status:e.target.value as Status})}>{Object.entries(labels).map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></label><Field label="Private review notes" value={detail.notes} multi onChange={v=>update({notes:v})}/><button className="button button-primary" disabled={!dirty||busy} onClick={()=>void save()}>{busy?"Saving…":"Save Review"}</button><small>{dirty?"Unsaved changes":detail.updatedAt?"Saved review":"Original curriculum — no review saved yet"}</small>{detail.sourceChanged&&<p role="alert">The original source changed. Review your saved version again before approving.</p>}</fieldset>
 {tab==="preview"?<Preview detail={detail}/>:tab==="history"?<section><h3>Saved Versions</h3><p>Current revision: {detail.revision}. Restore previous lesson content as a new draft; review notes stay unchanged.</p>{versions.map(v=><div key={v.revision} className={ui.item}><p><strong>{v.revision===0?"Original curriculum":"Revision "+v.revision}</strong> · {labels[v.status]}{v.updatedAt?" · "+new Date(v.updatedAt).toLocaleString():""}</p><button className="button button-light" disabled={busy} onClick={()=>void restore(v.revision)}>Restore to Editor</button></div>)}</section>:<fieldset disabled={busy} className={ui.controls}><Editor lesson={detail.lesson} change={lesson=>update({lesson,status:detail.status==="approved"?"review":detail.status})}/><button className="button button-primary" disabled={!dirty||busy} onClick={()=>void save()}>Save Lesson</button></fieldset>}
 </>}</section></div></>}
 </main>;
}
