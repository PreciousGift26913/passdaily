"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { getFirebaseAuth } from "../../lib/firebase/client";
import { lessons } from "./lessons";
import styles from "./discipleship.module.css";

type Progress = { completed: number; dates: string[] };
const empty: Progress = { completed: 0, dates: [] };
const prefix = "passdaily:discipleship:foundations:v1:";
function readProgress(key: string): Progress {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "null");
    if (!data || !Number.isInteger(data.completed) || data.completed < 0 || data.completed > lessons.length) return empty;
    return { completed: data.completed, dates: Array.isArray(data.dates) ? data.dates.filter((d: unknown) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)).slice(0,lessons.length) : [] };
  } catch { return empty; }
}
function localDate(date:Date) {
  return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");
}
function streak(dates:string[]) {
  const unique = new Set(dates);
  const day = new Date();
  if (!unique.has(localDate(day))) day.setDate(day.getDate()-1);
  let count=0;
  while(unique.has(localDate(day))) { count++; day.setDate(day.getDate()-1); }
  return count;
}

export default function DiscipleshipCourse() {
  const [storageKey,setStorageKey] = useState("");
  const [progress,setProgress] = useState<Progress>(empty);
  const [active,setActive] = useState(0);
  const [answers,setAnswers] = useState<Record<number,number>>({});
  const [flash,setFlash] = useState(false);
  const [practice,setPractice] = useState(false);
  const [message,setMessage] = useState("");
  const [saved,setSaved] = useState(true);
  const [name,setName] = useState("");
  useEffect(() => {
    function load(key:string,firstName:string) {
      const restored=readProgress(key);
      setStorageKey(key);setProgress(restored);setActive(Math.min(restored.completed,lessons.length-1));
      setAnswers({});setFlash(false);setPractice(false);setMessage("");setSaved(true);setName(firstName);
    }
    try {
      return onAuthStateChanged(getFirebaseAuth(),user=>{
        load(prefix+(user?.emailVerified?user.uid:"guest"),user?.emailVerified?user.displayName?.trim().split(/\s+/)[0]||"":"");
      },()=>load(prefix+"guest",""));
    } catch { load(prefix+"guest",""); }
  },[]);
  const lesson=lessons[active];
  const complete=progress.completed===lessons.length;
  const reviewed=active<progress.completed;
  const passed=lesson.questions.every((q,index)=>answers[index]===q.correct);
  function selectLesson(index:number, scroll=false) {
    if(index>progress.completed || index<0 || index>=lessons.length)return;
    setActive(index);setAnswers({});setFlash(false);setPractice(false);setMessage("");
    if(scroll)requestAnimationFrame(()=>document.getElementById("current-lesson")?.scrollIntoView({behavior:"smooth",block:"start"}));
  }
  function finish(){
    if(!storageKey || !passed || !practice || active!==progress.completed)return;
    const next={completed:active+1,dates:Array.from(new Set([...progress.dates,localDate(new Date())]))};
    setProgress(next);
    try {localStorage.setItem(storageKey,JSON.stringify(next));setSaved(true);} catch {setSaved(false);}
    setMessage(next.completed===lessons.length?"You completed the Foundations course. Keep growing, one faithful step at a time.":"Lesson complete. Your next lesson is unlocked.");
  }
  return <section id="foundation-course" className={styles.course}>
    <div className={styles.intro}>
      <div><p className={styles.kicker}>SELF-PACED DISCIPLESHIP</p><h2>{name?"Hi "+name+". ":""}Foundations of Following Jesus</h2><p>Begin with the Gospel and build a foundation for a lifelong walk with Christ. Scripture, reflection, practice and a short knowledge check guide each lesson.</p></div>
      <a href="/the-word#journeys" className={styles.secondary}>Explore Bible Reading Plans →</a>
    </div>
    {!storageKey?<p role="status">Preparing your course…</p>:<>
      <div className={styles.progressPanel}>
        <div><span>Course Progress</span><strong>{progress.completed}/{lessons.length} Lessons</strong><progress aria-label="Course progress" max={lessons.length} value={progress.completed}/></div>
        <div className={styles.stat}><span>Completion</span><strong>{Math.round(progress.completed/lessons.length*100)}%</strong></div>
        <div className={styles.stat}><span>Lesson Streak</span><strong>{streak(progress.dates)} {streak(progress.dates)===1?"Day":"Days"}</strong></div>
      </div>
      <p className={styles.storageNote}>{saved?"Progress is saved in this browser for your current account or guest session. It does not sync across devices yet.":"Browser storage is unavailable. Your progress is only available until you leave this page."}</p>
      {complete&&<div className={styles.congrats}><strong>Foundations Complete</strong><p>Well done! Revisit any lesson as often as you wish. Continue growing through Scripture, prayer and fellowship.</p><a href="/the-word#journeys">Choose a Reading Journey →</a></div>}
      <div className={styles.layout}>
        <aside className={styles.map}>
          <h3>Your Journey Map</h3>
          <p>Finish each lesson to unlock the next.</p>
          <ol>{lessons.map((item,index)=>{const locked=index>progress.completed;const done=index<progress.completed;return <li key={item.title}><button type="button" disabled={locked} aria-current={active===index?"step":undefined} className={active===index?styles.selected:""} onClick={()=>selectLesson(index,true)}><span className={done?styles.doneIcon:styles.step}>{done?"✓":index+1}</span><span><strong>{item.title}</strong><small>{done?"Complete":locked?"Locked":active===index?"Current Lesson":"Ready"}</small></span></button></li>})}</ol>
        </aside>
        <article className={styles.lesson} id="current-lesson">
          <p className={styles.kicker}>LESSON {active+1} OF {lessons.length}{reviewed?" · COMPLETE":""}</p>
          <h2>{lesson.title}</h2><p className={styles.theme}>{lesson.theme}</p>
          <p className={styles.anchor}>{lesson.anchor}</p>
          <div className={styles.reading}><h3>Read the Word</h3><ul>{lesson.refs.map(ref=><li key={ref}>{ref}</li>)}</ul><a href="/the-word#reader" target="_blank" rel="noreferrer">Open Bible Reader in a New Tab ↗</a></div>
          <div className={styles.truth}><h3>Key Truth</h3><p>{lesson.truth}</p></div>
          <section className={styles.flashcard}><div><h3>Remember the Truth</h3><p>{flash?lesson.card[1]:lesson.card[0]}</p></div><button type="button" onClick={()=>setFlash(v=>!v)} className={styles.secondary} aria-expanded={flash}>{flash?"Show Question":"Reveal Answer"}</button></section>
          <section className={styles.practice}><h3>Put It into Practice</h3><p>{lesson.practice}</p><h3>Pray</h3><p>{lesson.prayer}</p></section>
          <section className={styles.quiz}><h3>Check Your Understanding</h3><p>Choose an answer. You can try again until you understand the lesson.</p>
            {lesson.questions.map((question,index)=><fieldset key={active+":"+index}><legend>{question.q}</legend>{question.options.map((option,i)=><label key={option} className={answers[index]===i?i===question.correct?styles.correct:styles.retry:""}><input type="radio" name={"quiz-"+active+"-"+index} checked={answers[index]===i} onChange={()=>setAnswers(prev=>({...prev,[index]:i}))}/>{option}</label>)}{answers[index]!==undefined&&<p role="status" className={styles.feedback}>{answers[index]===question.correct?"Correct. "+question.why:"Not quite. Review the Scripture and try again."}</p>}</fieldset>)}
          </section>
          {!reviewed&&<label className={styles.confirm}><input type="checkbox" checked={practice} onChange={e=>setPractice(e.target.checked)}/> I have read the passages, reflected and completed the practical response.</label>}
          <div className={styles.actions}>{reviewed?<>{active<lessons.length-1&&<button className="button button-primary" type="button" onClick={()=>selectLesson(active+1,true)}>Continue to Next Lesson →</button>}{active===lessons.length-1&&<a className="button button-primary" href="/the-word#journeys">Continue Growing →</a>}</>:<button className="button button-primary" type="button" disabled={!passed||!practice} onClick={finish}>Complete Lesson →</button>}{active>0&&<button type="button" className={styles.secondary} onClick={()=>selectLesson(active-1,true)}>← Previous Lesson</button>}</div>
          {message&&<p className={styles.feedback} role="status">{message}</p>}
        </article>
      </div>
    </>}
  </section>;
}
