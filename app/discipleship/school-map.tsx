"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { getFirebaseAuth } from "../../lib/firebase/client";
import { schoolLevels, SCHOOL_PROGRESS_EVENT, localCompletion } from "./school-config";
import { publishedCourses } from "./published-courses";
import styles from "./discipleship.module.css";
import JourneyPhoto from "../components/journey-photography";

export default function SchoolMap(){
  const [counts,setCounts]=useState<number[]>(publishedCourses.map(()=>0));
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    let id="guest";
    const update=()=>{setCounts(publishedCourses.map(course=>localCompletion(course.prefix,id,course.lessons.length)));setReady(true)};
    let stop:undefined|(()=>void);
    try{stop=onAuthStateChanged(getFirebaseAuth(),u=>{id=u?.emailVerified?u.uid:"guest";update();},update);}catch{update();}
    window.addEventListener(SCHOOL_PROGRESS_EVENT,update);
    window.addEventListener("storage",update);
    return()=>{stop?.();window.removeEventListener(SCHOOL_PROGRESS_EVENT,update);window.removeEventListener("storage",update);};
  },[]);
  return <section className={styles.school} id="school-levels">
    <div className={styles.intro}><div><h2>School of Discipleship</h2><p>A progressive journey from salvation to spiritual maturity and making disciples. Take the courses in order, or explore published topics freely in the Doctrine Library.</p></div><a className={styles.secondary} href="/discipleship/doctrine">Explore Doctrine Library →</a></div>
    <div className={styles.schoolGrid}>{schoolLevels.map((level,i)=>{const available=level.sessions!==null;const n=counts[i]||0;const completed=ready&&available&&n===level.sessions;const locked=ready&&available&&publishedCourses.slice(0,i).some((course,j)=>counts[j]!==course.lessons.length);
    return <article key={level.id} className={styles.schoolCard}><JourneyPhoto id={level.id} type="course" className={styles.schoolPhoto}/><div className={styles.schoolTop}><span className={styles.levelNumber}>Level {i+1}</span><span className={completed?styles.statusDone:available&&!locked?styles.statusReady:styles.statusPlanned}>{!available?"In Development":!ready?"Published":completed?"Complete":locked?"Complete Earlier Levels First":"Available"}</span></div><h3>{level.title}</h3><p className={styles.schoolGoal}>{level.goal}</p><p>{level.topics}</p>{available&&<div className={styles.schoolProgress}><progress max={level.sessions!} value={n} aria-label={level.title+" progress"}/><small>{n}/{level.sessions} sessions complete</small></div>}{level.href&&<a className={styles.schoolLink} href={level.href}>{locked?"Preview Course Outline":completed?"Review Course":n>0?"Continue Course":"Open Course"} →</a>}</article>})}</div>
    <p className={styles.storageNote}>Levels 1–{publishedCourses.length} are published; the other levels are curriculum plans, not yet available for enrollment. The course sequence is stored in this browser for the current account or guest profile.</p>
  </section>;
}
