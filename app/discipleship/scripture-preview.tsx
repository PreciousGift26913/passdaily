"use client";
import { useEffect,useId,useRef,useState,type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { parsePassage,splitReferences,type ChapterSpan } from "./scripture-reference";
import styles from "./discipleship.module.css";

type Verse={number:number;text:string};
type Reading={label:string;verses:Verse[]};
const cache=new Map<string,Promise<Verse[]>>();
const AO="https://bible.helloao.org/api/eng_kjv";
function chapterText(span:ChapterSpan):Promise<Verse[]>{
  const key=span.book+"/"+span.chapter;
  const hit=cache.get(key);if(hit)return hit;
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10000);
  const promise=fetch(AO+"/"+key+".json",{signal:controller.signal}).then(async response=>{
    if(!response.ok)throw new Error("Passage unavailable");
    const data=await response.json();
    const verses:Verse[]=(data.chapter?.content||[]).filter((v:any)=>v.type==="verse"&&Number.isInteger(v.number)).map((v:any)=>({number:v.number,text:(v.content||[]).map((part:any)=>typeof part==="string"?part:typeof part?.text==="string"?part.text:part?.lineBreak?" ":"").join("").trim()})).filter((v:Verse)=>v.text);
    if(!verses.length)throw new Error("Passage unavailable");
    return verses;
  }).finally(()=>clearTimeout(timer)).catch(error=>{cache.delete(key);throw error;});
  if(cache.size>=80){const oldest=cache.keys().next().value;if(oldest)cache.delete(oldest);}
  cache.set(key,promise);return promise;
}
async function read(reference:string):Promise<Reading[]>{
  const spans=parsePassage(reference);if(!spans)throw new Error("Reference not supported");
  return Promise.all(spans.map(async span=>{
    const all=await chapterText(span);
    if((span.first&&!all.some(v=>v.number===span.first))||(span.last&&!all.some(v=>v.number===span.last)))throw new Error("Verse unavailable");
    const verses=all.filter(v=>(!span.first||v.number>=span.first)&&(!span.last||v.number<=span.last));
    if(!verses.length)throw new Error("Passage unavailable");
    const label=span.name+" "+span.chapter+(span.first||span.last?":"+String(span.first||verses[0].number)+(span.last===span.first?"":"–"+String(span.last||verses[verses.length-1].number)):"");
    return {label,verses};
  }));
}
export function ScriptureRef({reference}:{reference:string}){
  const parsed=parsePassage(reference);
  const [open,setOpen]=useState(false),[hover,setHover]=useState(false),[position,setPosition]=useState({left:0,top:0}),[reading,setReading]=useState<Reading[]|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0);
  const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const titleId=useId();
  function clearHover(){if(timer.current)clearTimeout(timer.current);timer.current=null;setHover(false);}
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
  useEffect(()=>{
    if(!open&&!hover)return;
    let active=true;setReading(null);setError(false);
    read(reference).then(value=>{if(active)setReading(value);},()=>{if(active)setError(true);});
    return()=>{active=false;};
  },[open,hover,reference,retry]);
  useEffect(()=>{const node=dialog.current;if(open&&node&&!node.open){node.showModal();}return()=>{if(node?.open)node.close();};},[open]);
  useEffect(()=>{if(!hover)return;const hide=()=>setHover(false);window.addEventListener("scroll",hide,true);window.addEventListener("resize",hide);return()=>{window.removeEventListener("scroll",hide,true);window.removeEventListener("resize",hide);};},[hover]);
  if(!parsed)return <>{reference}</>;
  const first=reading?.flatMap(group=>group.verses).slice(0,3);
  function startHover(e:PointerEvent<HTMLButtonElement>){
    if(e.pointerType!=="mouse"||open||!window.matchMedia("(hover: hover) and (pointer: fine)").matches)return;
    if(timer.current)clearTimeout(timer.current);
    timer.current=setTimeout(()=>{const rect=trigger.current?.getBoundingClientRect();if(!rect)return;setPosition({left:Math.max(12,Math.min(rect.left,window.innerWidth-372)),top:rect.bottom+300<window.innerHeight?rect.bottom+8:Math.max(12,rect.top-292)});setHover(true);},400);
  }
  return <>
    <button ref={trigger} type="button" className={styles.scriptureRef} aria-haspopup="dialog" onPointerEnter={startHover} onPointerLeave={clearHover} onBlur={clearHover} onClick={e=>{e.preventDefault();e.stopPropagation();clearHover();setOpen(true);}}>{reference}</button>
    {hover&&!open&&createPortal(<div className={styles.scriptureTooltip} style={{left:position.left,top:position.top}} aria-hidden="true"><strong>{reference} · KJV</strong>{error?<p>Preview unavailable. Click to retry.</p>:!reading?<p>Loading Scripture…</p>:<><p>{first?.map((v,i)=><span key={i}><sup>{v.number}</sup> {v.text} </span>)}</p><small>Click to read the full passage.</small></>}</div>,document.body)}
    {open&&createPortal(<dialog ref={dialog} className={styles.scriptureDialog} aria-labelledby={titleId} onClose={()=>{setOpen(false);trigger.current?.focus();}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}>
      <div className={styles.scriptureHeading}><div><p className={styles.kicker}>SCRIPTURE READER · KJV</p><h2 id={titleId}>{reference}</h2></div><button autoFocus type="button" className={styles.secondary} aria-label="Close Scripture and return to study" onClick={()=>dialog.current?.close()}>Close ×</button></div>
      <div className={styles.scriptureBody} aria-live="polite">
        {error?<div role="alert"><p>The Scripture source could not load this passage. Your study remains unchanged.</p><button type="button" className={styles.secondary} onClick={()=>setRetry(v=>v+1)}>Try Again</button></div>:!reading?<p role="status">Loading the passage…</p>:reading.map((group,i)=><section key={i}><h3>{group.label}</h3>{group.verses.map(v=><p key={v.number}><sup>{v.number}</sup> {v.text}</p>)}</section>)}
      </div>
      <div className={styles.scriptureFooter}><small>King James Version · <a href="https://bible.helloao.org/" target="_blank" rel="noreferrer">Open Bible source (AO Lab)</a></small><button type="button" className={styles.secondary} onClick={()=>dialog.current?.close()}>Return to Study</button></div>
    </dialog>,document.body)}
  </>;
}
export function ScriptureText({text}:{text:string}){
  return <>{splitReferences(text).map((part,i)=>part.reference?<ScriptureRef key={i} reference={part.text}/>:part.text)}</>;
}
