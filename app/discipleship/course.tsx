"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { getFirebaseAuth } from "../../lib/firebase/client";
import { lessons as foundationLessons, modules as foundationModules, LESSONS_PER_MODULE, type FormationLesson } from "./formation";
import { knowingGodLessons, knowingGodModules } from "./knowing-god-data";
import { FOUNDATIONS_PREFIX, KNOWING_GOD_PREFIX, SCHOOL_PROGRESS_EVENT, localCompletion } from "./school-config";
import styles from "./discipleship.module.css";

type Section = "study" | "practice" | "review";
type Draft = { reads: number[]; practices: number[]; answers: Record<number,number>; reflection: boolean; milestone: boolean; notes: string };
type Progress = { completed: number; dates: string[]; drafts: Record<string,Draft> };

const legacyPrefix = "passdaily:discipleship:foundations:v1:";
const freshDraft=():Draft=>({reads:[],practices:[],answers:{},reflection:false,milestone:false,notes:""});
const freshProgress=():Progress=>({completed:0,dates:[],drafts:{}});
const sectionNames: {id:Section;label:string}[]=[{id:"study",label:"Study the Word"},{id:"practice",label:"Put It into Practice"},{id:"review",label:"Review and Complete"}];
function readProgress(key:string, lessons:FormationLesson[]):Progress {
  try {
    const p=JSON.parse(localStorage.getItem(key)||"null");
    if(!p||!Number.isInteger(p.completed)||p.completed<0||p.completed>lessons.length)return freshProgress();
    const drafts:Record<string,Draft>={};
    for(let i=0;i<lessons.length;i++){
      const value=p.drafts?.[i];if(!value||typeof value!=="object")continue;
      const l=lessons[i];
      const indexes=(a:unknown,n:number)=>Array.isArray(a)?Array.from(new Set(a.filter((v):v is number=>Number.isInteger(v)&&v>=0&&v<n))):[];
      const answers:Record<number,number>={};
      l.quiz.forEach((q,j)=>{const a=value.answers?.[j];if(Number.isInteger(a)&&a>=0&&a<q[1].length)answers[j]=a;});
      drafts[i]={reads:indexes(value.reads,l.study.length),practices:indexes(value.practices,l.practice.length),answers,reflection:value.reflection===true,milestone:value.milestone===true,notes:typeof value.notes==="string"?value.notes.slice(0,2000):""};
    }
    return {completed:p.completed, dates:Array.isArray(p.dates)?Array.from(new Set<string>(p.dates.filter((d:unknown):d is string=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)))).slice(0,lessons.length):[],drafts};
  } catch{return freshProgress();}
}
function localDate(date:Date){return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");}
function streak(dates:string[]){const days=new Set(dates),d=new Date();if(!days.has(localDate(d)))d.setDate(d.getDate()-1);let count=0;while(days.has(localDate(d))){count++;d.setDate(d.getDate()-1);}return count;}
function toggle(items:number[],i:number){return items.includes(i)?items.filter(x=>x!==i):[...items,i];}
function countLegacy(key:string){try{const n=JSON.parse(localStorage.getItem(legacyPrefix+key)||"null")?.completed;return Number.isInteger(n)&&n>=0&&n<=8?n:0;}catch{return 0;}}

export default function DiscipleshipCourse({course="foundations"}:{course?:"foundations"|"knowing-god"}){
  const isFoundation=course==="foundations";
  const lessons=isFoundation?foundationLessons:knowingGodLessons;
  const modules=isFoundation?foundationModules:knowingGodModules;
  const prefix=isFoundation?FOUNDATIONS_PREFIX:KNOWING_GOD_PREFIX;
  const courseTitle=isFoundation?"Foundations of Following Jesus":"Knowing God";
  const [prerequisite,setPrerequisite]=useState(false);
  const [storageKey,setStorageKey]=useState("");
  const [progress,setProgress]=useState<Progress>(freshProgress);
  const [active,setActive]=useState(0);
  const [openModule,setOpenModule]=useState(0);
  const [section,setSection]=useState<Section>("study");
  const [showScenario,setShowScenario]=useState(false);
  const [showMemory,setShowMemory]=useState(false);
  const [message,setMessage]=useState("");
  const [saved,setSaved]=useState(true);
  const [name,setName]=useState("");
  const [legacy,setLegacy]=useState(0);
  useEffect(()=>{
    function load(id:string,firstName:string){
      const key=prefix+id,p=readProgress(key,lessons),index=Math.min(p.completed,lessons.length-1);
      setPrerequisite(isFoundation||localCompletion(FOUNDATIONS_PREFIX,id,foundationLessons.length)===foundationLessons.length);
      setStorageKey(key);setProgress(p);setActive(index);setOpenModule(Math.floor(index/LESSONS_PER_MODULE));setSection("study");setShowScenario(false);setShowMemory(false);setMessage("");setSaved(true);setName(firstName);setLegacy(isFoundation?countLegacy(id):0);
    }
    try{return onAuthStateChanged(getFirebaseAuth(),u=>load(u?.emailVerified?u.uid:"guest",u?.emailVerified?u.displayName?.trim().split(/\s+/)[0]||"":""),()=>load("guest",""));}catch{load("guest","");}
  },[isFoundation,prefix,lessons]);
  const lesson=lessons[active],moduleIndex=Math.floor(active/LESSONS_PER_MODULE),module=modules[moduleIndex];
  const draft=progress.drafts[active]||freshDraft(),reviewed=active<progress.completed,complete=progress.completed===lessons.length;
  const lastInModule=(active+1)%LESSONS_PER_MODULE===0;
  const studyDone=draft.reads.length===lesson.study.length;
  const practiceDone=draft.practices.length===lesson.practice.length&&draft.reflection;
  const passed=lesson.quiz.every((q,i)=>draft.answers[i]===q[2]);
  const canFinish=studyDone&&practiceDone&&passed&&(!lastInModule||draft.milestone);
  const answeredCorrectly=lesson.quiz.filter((q,i)=>draft.answers[i]===q[2]).length;
  const nextSection=sectionNames[sectionNames.findIndex(s=>s.id===section)+1];
  const days=streak(progress.dates);
  function persist(next:Progress){if(!prerequisite)return;setProgress(next);if(!storageKey)return;try{localStorage.setItem(storageKey,JSON.stringify(next));setSaved(true);window.dispatchEvent(new Event(SCHOOL_PROGRESS_EVENT));}catch{setSaved(false);}}
  function updateDraft(patch:Partial<Draft>){if(!storageKey)return;persist({...progress,drafts:{...progress.drafts,[active]:{...draft,...patch}}});}
  function scrollLesson(){requestAnimationFrame(()=>document.getElementById("current-lesson")?.scrollIntoView({behavior:"auto",block:"start"}));}
  function selectLesson(index:number){
    if(index<0||index>=lessons.length||index>progress.completed)return;
    setActive(index);setOpenModule(Math.floor(index/LESSONS_PER_MODULE));setSection("study");setShowMemory(false);setShowScenario(false);setMessage("");scrollLesson();
  }
  function changeSection(id:Section){setSection(id);setMessage("");scrollLesson();}
  function finish(){
    if(!storageKey||!prerequisite||!canFinish||active!==progress.completed)return;
    const next={...progress,completed:active+1,dates:Array.from(new Set([...progress.dates,localDate(new Date())]))};
    persist(next);setMessage(next.completed===lessons.length?"You completed the learning journey. Continue practising these virtues in your daily walk with Christ.":lastInModule?"Module complete. Your next module is unlocked.":"Study session complete. Your next lesson is unlocked.");
  }
  return <section id={isFoundation?"foundation-course":"knowing-god-course"} className={styles.course}>
  <div className={styles.intro}><div><p className={styles.kicker}>SELF-PACED DISCIPLESHIP</p><h2>{name?"Hi "+name+". ":""}{courseTitle}</h2><p>{isFoundation?"Learn the truth, practise it in daily life and keep growing into Christlike character. Eight modules guide you through Scripture, prayer, spiritual formation and making disciples.":"Study the doctrine of God in depth: his revelation, eternal nature, attributes, character, Trinity, fatherhood and the fear of the Lord. Allow what you learn to shape worship and obedience."}</p></div><a href="/the-word#journeys" className={styles.secondary}>Explore Bible Reading Plans →</a></div>
  <div className={styles.rhythm}><div><strong>{modules.length} Modules · {lessons.length} Study Sessions</strong><p>Suggested rhythm: three sessions per week for {modules.length} weeks, with time between sessions to practise what you learn. Go at a sustainable pace; there is no deadline.</p></div><div><strong>How You Grow</strong><p>Read and study the passages. Reflect honestly. Carry out the practical exercises. Review your understanding and revisit what you need to learn.</p></div></div>
  {!storageKey?<p role="status">Preparing your course…</p>:!prerequisite?<div className={styles.goal}><h3>Complete Foundations to Unlock Level 2</h3><p>This is a progressive course. Complete the 24 Foundations sessions in the same account or guest profile and browser to unlock Knowing God. Progress does not sync across devices yet.</p><h4>Course Outline</h4><ol>{modules.map(m=><li key={m.title}><strong>{m.title}</strong><p>{m.goal}</p></li>)}</ol><div className={styles.actions}><a className="button button-primary" href="/discipleship#foundation-course">Continue Foundations →</a><a className={styles.secondary} href="/discipleship/doctrine?level=knowing-god">Explore the Doctrine Library →</a></div><p>You can study all published doctrine references without completing the progressive course.</p></div>:<>
  <div className={styles.progressPanel}>
  <div><span>Course Progress</span><strong>{progress.completed}/{lessons.length} Sessions</strong><progress aria-label="Course progress" max={lessons.length} value={progress.completed}/></div><div className={styles.stat}><span>Modules Complete</span><strong>{Math.floor(progress.completed/LESSONS_PER_MODULE)}/{modules.length}</strong></div><div className={styles.stat}><span>Study Streak</span><strong>{days} {days===1?"Day":"Days"}</strong></div></div>
  <p className={styles.storageNote}>{saved?"Progress and optional study notes are saved in this browser for your current account or guest profile. They do not sync across devices. Avoid sensitive details on shared devices.":"Browser storage is unavailable; changes may not survive leaving the page."} Course completion tracks learning, not salvation or spiritual maturity.</p>
  {legacy>0&&<p className={styles.feedback}>Your earlier orientation progress ({legacy}/8 lessons) remains saved separately. This deeper curriculum starts from the beginning so no new study is skipped.</p>}
  {complete&&<div className={styles.congrats}><strong>Formation Course Complete</strong><p>This is a milestone, not the end of discipleship. Keep living out the Word through prayer, fellowship, service and continued study.</p><a href={isFoundation?"/discipleship/knowing-god":"/discipleship#school-levels"}>{isFoundation?"Continue to Level 2: Knowing God →":"Return to the School of Discipleship →"}</a></div>}
  <div className={styles.layout}><aside className={styles.map}><h3>Your Formation Journey</h3>
    <div className={styles.moduleList}>{modules.map((m,i)=>{const start=i*LESSONS_PER_MODULE,end=start+LESSONS_PER_MODULE,done=Math.min(LESSONS_PER_MODULE,Math.max(0,progress.completed-start)),locked=progress.completed<start,expanded=openModule===i;return <div key={m.title} className={styles.moduleCard}><button type="button" className={expanded?styles.selected:""} aria-expanded={expanded} onClick={()=>setOpenModule(expanded?-1:i)}><span className={done===LESSONS_PER_MODULE?styles.doneIcon:styles.step}>{done===LESSONS_PER_MODULE?"✓":i+1}</span><span><strong>{m.title}</strong><small>{locked?"Locked":done===LESSONS_PER_MODULE?"Complete":done+"/3 Sessions"} · {m.virtue}</small></span><span aria-hidden="true">{expanded?"−":"+"}</span></button>{expanded&&<ol className={styles.moduleSessions}>{lessons.slice(start,end).map((l,j)=>{const idx=start+j;return <li key={l.title}><button type="button" disabled={idx>progress.completed} aria-current={idx===active?"step":undefined} className={idx===active?styles.selected:""} onClick={()=>selectLesson(idx)}><span className={idx<progress.completed?styles.doneIcon:styles.step}>{idx<progress.completed?"✓":j+1}</span><span><strong>{l.title}</strong><small>{idx<progress.completed?"Complete":idx>progress.completed?"Locked":idx===active?"Current Session":"Ready to Study"}</small></span></button></li>})}</ol>}</div>})}</div>
  </aside><article id="current-lesson" className={styles.lesson}>
  <p className={styles.kicker}>MODULE {moduleIndex+1} · SESSION {active%LESSONS_PER_MODULE+1} OF 3{reviewed?" · COMPLETE":""}</p>
  <h2>{lesson.title}</h2><p className={styles.theme}>{module.title} · Virtue: {lesson.virtue}</p><div className={styles.goal}><strong>Module Goal</strong><p>{module.goal}</p></div>
  <nav aria-label="Lesson sections" className={styles.tabs}>{sectionNames.map((s,i)=><button type="button" key={s.id} aria-current={section===s.id?"step":undefined} className={section===s.id?styles.activeTab:""} onClick={()=>changeSection(s.id)}><span>{i+1}. {s.label}</span>{(s.id==="study"?studyDone:s.id==="practice"?practiceDone:passed&&(!lastInModule||draft.milestone))&&<small>✓</small>}</button>)}</nav>
  {section==="study"&&<>
    <section className={styles.reading}><h3>Bible Study Passages</h3><ul>{lesson.refs.map(ref=><li key={ref}>{ref}</li>)}</ul><a href="/the-word#reader" target="_blank" rel="noreferrer">Open Bible Reader in a New Tab ↗</a><p>Read the passages in context; take your time and refer to them throughout the session.</p></section>
    <section className={styles.teaching}><h3>Understanding the Word</h3>{lesson.teach.map(([heading,content])=><div key={heading}><h4>{heading}</h4><p>{content}</p></div>)}</section>
    <section className={styles.guide}><h3>Guided Study</h3><p>Answer each question in your own words in a notebook before marking it studied. Look for what the text actually says rather than what you expect it to say.</p>{lesson.study.map(([ref,question],i)=><label className={styles.studyCard} key={ref+":"+i}><input type="checkbox" checked={draft.reads.includes(i)} onChange={()=>updateDraft({reads:toggle(draft.reads,i)})}/><span><strong>{ref}</strong><span>{question}</span></span></label>)}</section>
    <section className={styles.flashcard}><div><h3>Carry the Word with You</h3><p>{showMemory?"Read the verse in context, explain it in your own words, then repeat it without looking. Return to it during your day.":lesson.memory}</p></div><button type="button" className={styles.secondary} onClick={()=>setShowMemory(v=>!v)}>{showMemory?"Show Reference":"Memory Practice"}</button></section>
  </>}
  {section==="practice"&&<>
    <section className={styles.scenario}><h3>From Scripture to Real Life</h3><p>{lesson.scenario[0]}</p><button type="button" className={styles.secondary} aria-expanded={showScenario} onClick={()=>setShowScenario(v=>!v)}>{showScenario?"Hide Suggested Response":"Reveal Suggested Response"}</button>{showScenario&&<div className={styles.feedback}>{lesson.scenario[1]}</div>}</section>
    <section className={styles.guide}><h3>Practise the Virtue</h3><p>Do these things outside the course before marking them complete. Take additional time if needed; the aim is to practise, not race through the material.</p>{lesson.practice.map((item,i)=><label className={styles.studyCard} key={item}><input type="checkbox" checked={draft.practices.includes(i)} onChange={()=>updateDraft({practices:toggle(draft.practices,i)})}/><span>{item}</span></label>)}</section>
    <section className={styles.guide}><h3>Reflect and Respond</h3><ol>{lesson.reflect.map(q=><li key={q}>{q}</li>)}</ol><label className={styles.studyCard}><input type="checkbox" checked={draft.reflection} onChange={()=>updateDraft({reflection:!draft.reflection})}/><span>I have reflected honestly on these questions and identified a next step.</span></label></section>
    <section className={styles.truth}><h3>Respond in Prayer</h3><p>{lesson.prayer}</p><p>Use the suggested prayer as a starting point, then bring your own response to God.</p></section>
  </>}
  {section==="review"&&<>
    <section className={styles.quiz}><h3>Check Your Understanding</h3><p>Use Scripture to explain your choices. Correct answers check comprehension, not the condition of your heart. Revisit a passage whenever an answer is unclear.</p>
    {lesson.quiz.map(([q,options,correct,why],i)=><fieldset key={active+":"+i}><legend>{q}</legend>{options.map((v,j)=><label key={v} className={draft.answers[i]===j?j===correct?styles.correct:styles.retry:""}><input type="radio" name={"quiz-"+active+"-"+i} checked={draft.answers[i]===j} onChange={()=>updateDraft({answers:{...draft.answers,[i]:j}})}/>{v}</label>)}{draft.answers[i]!==undefined&&<p role="status" className={styles.feedback}>{draft.answers[i]===correct?"Correct. "+why:"Review the passages and try again. "+why}</p>}</fieldset>)}</section>
    {lastInModule&&<section className={styles.goal}><h3>Module Formation Review</h3><p>{module.review}</p><label className={styles.studyCard}><input type="checkbox" checked={draft.milestone} onChange={()=>updateDraft({milestone:!draft.milestone})}/><span>I have completed this module's formation review, including the practical next step.</span></label></section>}
    <div className={styles.checklist}><h3>Session Completion</h3><button type="button" className={styles.secondary} onClick={()=>changeSection("study")}>{studyDone?"✓":"○"} Guided Study ({draft.reads.length}/{lesson.study.length})</button><button type="button" className={styles.secondary} onClick={()=>changeSection("practice")}>{practiceDone?"✓":"○"} Practice and Reflection</button><p>{passed?"✓":"○"} Knowledge Check ({answeredCorrectly}/{lesson.quiz.length})</p>{lastInModule&&<p>{draft.milestone?"✓":"○"} Module Formation Review</p>}</div>
    {!reviewed&&!canFinish&&<p className={styles.storageNote}>Finish each step above before completing the session. You can return later; your checklist and answers are saved in this browser.</p>}
  </>}
  <details className={styles.notebook}><summary>Optional Study Notes</summary><p>Use this for non-sensitive observations and application ideas. Notes stay on this device, not in a cloud account. Keep confidential reflections in your own secure notebook.</p><label htmlFor="formation-notes">My Study Notes</label><textarea id="formation-notes" rows={4} maxLength={2000} value={draft.notes} onChange={e=>updateDraft({notes:e.target.value})} placeholder="What does the passage teach? What will I practise?"/><button type="button" className={styles.secondary} disabled={!draft.notes} onClick={()=>updateDraft({notes:""})}>Clear Notes for This Session</button></details>
  <div className={styles.actions}>{nextSection?<button type="button" className="button button-primary" onClick={()=>changeSection(nextSection.id)}>Continue to {nextSection.label} →</button>:reviewed?active<lessons.length-1?<button className="button button-primary" type="button" onClick={()=>selectLesson(active+1)}>Continue to Next Session →</button>:<a className="button button-primary" href={isFoundation?"/discipleship/knowing-god":"/discipleship#school-levels"}>{isFoundation?"Continue to Knowing God →":"Return to School →"}</a>:<button type="button" className="button button-primary" disabled={!canFinish} onClick={finish}>Complete Study Session →</button>}
  {section!=="study"&&<button type="button" className={styles.secondary} onClick={()=>changeSection(section==="review"?"practice":"study")}>← Previous Section</button>}{section==="study"&&active>0&&<button type="button" className={styles.secondary} onClick={()=>selectLesson(active-1)}>← Previous Session</button>}</div>
  {message&&<p role="status" className={styles.feedback}>{message}</p>}</article></div></>}
  </section>;
}
