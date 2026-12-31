"use client";
import { useState } from "react";
import { ScriptureRef, ScriptureText } from "../../discipleship/scripture-preview";
import JourneyPhoto from "../../components/journey-photography";
import type { FormationLesson } from "../../discipleship/formation";
import css from "./experience.module.css";

function makeCheckpoints(lesson:FormationLesson): {title:string;kind:string;index?:number}[] { return [
 { title:"Begin the journey", kind:"start" },
 ...lesson.teach.map(([title], index)=>({title,kind:"teach",index})),
 {title:"Explore a real-life decision",kind:"scenario"},
 {title:"Study, reflect and practise",kind:"practice"},
 {title:"Check your understanding",kind:"quiz"},
 {title:"Carry it into your day",kind:"finish"}
]; }
const concepts=[
 {title:"The Creator",detail:"God exists independently of creation. All life depends on Him.",reference:"Acts 17:24–28"},
 {title:"His Creation",detail:"Humanity receives dignity and purpose from God, not from personal achievement.",reference:"Genesis 1:26–31"},
 {title:"Our Response",detail:"We respond in gratitude, worship, stewardship and respect for others.",reference:"Revelation 4:11"}
];
function makeResponseChoices(lesson:FormationLesson){return [
 {text:"Tell them to stop feeling sorry for themselves and try harder.",right:false,feedback:"That may overlook their loss and imply that dignity depends on performance. Consider the distinction between worth and employment."},
 {text:"Listen, affirm their God-given dignity, and offer practical support.",right:true,feedback:lesson.scenario[1]},
 {text:"Promise them that God will replace their job immediately if they have faith.",right:false,feedback:"Scripture gives grounds for hope and care, not a guarantee of an immediate change in circumstances."}
]; }

export default function LearningExperience({lesson,onAdopt}:{lesson:FormationLesson;onAdopt:()=>void}){
 const checkpoints=makeCheckpoints(lesson),responseChoices=makeResponseChoices(lesson);
 const [step,setStep]=useState(0),[concept,setConcept]=useState<number|null>(null),[choice,setChoice]=useState<number|null>(null);
 const [studied,setStudied]=useState<number[]>([]),[memory,setMemory]=useState(false),[answers,setAnswers]=useState<Record<number,number>>({}),[question,setQuestion]=useState(0);
 const [practices,setPractices]=useState<number[]>([]),[reflection,setReflection]=useState("");
 const item=checkpoints[step], total=checkpoints.length-1;
 const score=lesson.quiz.filter((q,i)=>answers[i]===q[2]).length;
 const q=lesson.quiz[question];
 const canNext=item.kind==="scenario"?choice!==null&&responseChoices[choice].right:item.kind==="quiz"?score===lesson.quiz.length:true;
 function move(next:number){setStep(Math.max(0,Math.min(total,next)));requestAnimationFrame(()=>document.getElementById("experience-heading")?.focus());}
 function toggle(list:number[],value:number){return list.includes(value)?list.filter(i=>i!==value):[...list,value];}
 return <section className={css.experience} aria-label="Private learner experience pilot">
  <div className={css.previewBar}><span>Director preview · Prototype only</span><button type="button" onClick={onAdopt}>Copy expanded lesson to editor</button></div>
  <div className={css.hero}><JourneyPhoto id="foundations" type="course" className={css.heroPhoto}/><div className={css.heroCopy}><span>Foundations of Faith · The Gospel and Salvation</span><h2>Created to Know God</h2><p>Discover your origin, purpose and identity through Scripture.</p></div></div>
  <div className={css.tracker}><div><strong>Session 1</strong><span>{step===total?"Review complete":`Step ${step+1} of ${checkpoints.length}`}</span></div><progress value={step} max={total} aria-label="Preview lesson progress"/><nav aria-label="Lesson checkpoints" className={css.dots}>{checkpoints.map((c,i)=><button key={c.title} aria-label={c.title} aria-current={i===step?"step":undefined} className={i===step?css.current:i<step?css.visited:""} onClick={()=>move(i)} title={c.title}>{i<step?"✓":i+1}</button>)}</nav></div>
  <div key={step} className={css.scene}>
   <h3 id="experience-heading" tabIndex={-1}>{item.title}</h3>
   {item.kind==="start"&&<><p className={css.lead}>What gives a human life its value? Is it our wealth, achievements, abilities, or something we received before any of these?</p><p>In this session, we will explore creation, the image of God, fellowship with the Creator and how Jesus reveals the Father. Take your time with the Scriptures; this journey is about transformation, not rushing to finish.</p><div className={css.objectives}><strong>By the end, you should be able to:</strong><ul><li>Distinguish God the Creator from His creation.</li><li>Explain human dignity and our responsibility before God.</li><li>Describe how Jesus makes the Father known.</li><li>Connect these truths to daily worship and relationships.</li></ul></div><p>Start with <ScriptureRef reference="Genesis 1:26–31"/>.</p></>}
   {item.kind==="teach"&&item.index!==undefined&&<><div className={css.text}>{lesson.teach[item.index][1].split("\n\n").map((p,i)=><p key={i}><ScriptureText text={p}/></p>)}</div>{item.index===0&&<div className={css.diagram}><h4>Explore the relationship</h4><div className={css.concepts}>{concepts.map((c,i)=><button type="button" key={c.title} aria-expanded={concept===i} onClick={()=>setConcept(concept===i?null:i)}><strong>{c.title}</strong><small>{concept===i?"Close explanation":"Tap to explore"}</small></button>)}</div>{concept!==null&&<div className={css.feedback}><strong>{concepts[concept].title}</strong><p>{concepts[concept].detail}</p><ScriptureRef reference={concepts[concept].reference}/></div>}</div>}{item.index===1&&<div className={css.insight}><strong>Identity comes before achievement.</strong><p>Our God-given dignity is not a reward for being successful.</p></div>}{item.index===4&&<div className={css.insight}><strong>Creation and adoption are not the same.</strong><p>Explore <ScriptureRef reference="Genesis 1:26–27"/> alongside <ScriptureRef reference="John 1:12–13"/>.</p></div>}</>}
   {item.kind==="scenario"&&<><JourneyPhoto id="disciples" type="course" className={css.scenePhoto}/><p className={css.lead}>{lesson.scenario[0]}</p><div className={css.choices}>{responseChoices.map((r,i)=><button type="button" key={r.text} className={choice===i?r.right?css.correct:css.retry:""} aria-pressed={choice===i} onClick={()=>setChoice(i)}>{r.text}</button>)}</div>{choice!==null&&<div className={css.feedback} role="status"><strong>{responseChoices[choice].right?"A thoughtful response":"Consider another response"}</strong><p>{responseChoices[choice].feedback}</p></div>}</>}
   {item.kind==="practice"&&<><h4>Guided study</h4>{lesson.study.map(([ref,prompt],i)=><label className={css.check} key={ref}><input type="checkbox" checked={studied.includes(i)} onChange={()=>setStudied(toggle(studied,i))}/><span><strong><ScriptureRef reference={ref}/></strong><span>{prompt}</span></span></label>)}<h4>Memory practice</h4><button type="button" className={css.flash} onClick={()=>setMemory(!memory)} aria-expanded={memory}>{memory?<><strong>Recall and apply</strong><span>Explain why God is worthy of worship. Then read the passage again and compare your answer.</span></>:<><strong>{lesson.memory}</strong><span>Tap to reveal your memory challenge</span></>}</button>{memory&&<p><ScriptureRef reference={lesson.memory}/></p>}<h4>Put it into practice</h4>{lesson.practice.map((p,i)=><label className={css.check} key={p}><input type="checkbox" checked={practices.includes(i)} onChange={()=>setPractices(toggle(practices,i))}/><span>{p}</span></label>)}<label className={css.reflection}><strong>Optional reflection</strong><span>{lesson.reflect[0]}</span><textarea value={reflection} onChange={e=>setReflection(e.target.value)} rows={3} maxLength={1000} placeholder="Write an observation for this preview…"/></label><p className={css.note}>Preview reflections and checkmarks are temporary and are not saved. Real-life exercises may take more time than this demonstration.</p></>}
   {item.kind==="quiz"&&<><div className={css.quizHeader}><span>Question {question+1} of {lesson.quiz.length}</span><span>{score} correct</span></div><p className={css.lead}>{q[0]}</p><div className={css.choices}>{q[1].map((option,i)=><button type="button" key={option} aria-pressed={answers[question]===i} className={answers[question]===i?i===q[2]?css.correct:css.retry:""} onClick={()=>setAnswers({...answers,[question]:i})}>{option}</button>)}</div>{answers[question]!==undefined&&<div className={css.feedback} role="status"><strong>{answers[question]===q[2]?"Correct":"Revisit the Scripture and try again"}</strong><p><ScriptureText text={q[3]}/></p></div>}<div className={css.quizNav}><button type="button" disabled={question===0} onClick={()=>setQuestion(question-1)}>Previous question</button><button type="button" disabled={question===lesson.quiz.length-1||answers[question]!==q[2]} onClick={()=>setQuestion(question+1)}>Next question</button></div></>}
   {item.kind==="finish"&&<div className={css.finish}><span className={css.seal} aria-hidden="true">✓</span><h4>{score===lesson.quiz.length?"Knowledge check complete":"Your next step"}</h4><p>Let the truth take root in your everyday life. This preview is a learning milestone, not a measure of salvation or spiritual maturity.</p><div className={css.feedback}><strong>Respond in prayer</strong><p>{lesson.prayer}</p></div><p>Next lesson: Sin, the Cross and Grace</p><button type="button" onClick={()=>move(0)}>Revisit the journey</button></div>}
   <div className={css.actions}><button type="button" onClick={()=>move(step-1)} disabled={step===0}>← Back</button>{step<total&&<button type="button" className={css.primary} onClick={()=>move(step+1)} disabled={!canNext}>{step===0?"Begin study":"Continue"} →</button>}</div>
  </div>
  <p className={css.note}>This is a private design and content proposal. No learner accounts, editorial approvals or public lessons are changed by testing it.</p>
 </section>;
}
