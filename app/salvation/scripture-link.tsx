"use client";
import {useEffect,useId,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {parsePassage,type ChapterSpan} from "../discipleship/scripture-reference";
import modal from "../discipleship/discipleship.module.css";
import styles from "./salvation.module.css";

type Group={label:string;text:string;copyright?:string;token?:string};
type Passage={version:"NKJV"|"KJV";groups:Group[]};
type Edition={id:string;abbreviation:string;title:string;attribution?:string};
let catalogue:{expires:number;promise:Promise<Edition|undefined>}|undefined;
const AO="https://bible.helloao.org/api/eng_kjv";
function getNKJV(){
 if(catalogue&&catalogue.expires>Date.now())return catalogue.promise;
 const promise=fetch("/api/bible?op=catalogue",{cache:"no-store"}).then(async r=>{
  if(!r.ok)throw Error("Translation catalogue unavailable");
  const p=await r.json() as {translations?:Edition[]};
  return p.translations?.find(e=>e.abbreviation.trim().toUpperCase()==="NKJV"||e.title.trim().toLowerCase()==="new king james version");
 }).catch(e=>{catalogue=undefined;throw e});
 catalogue={expires:Date.now()+15*60*1000,promise};return promise;
}
function label(span:ChapterSpan){return span.name+" "+span.chapter+(span.first?":"+span.first+(span.last&&span.last!==span.first?"–"+span.last:""):"");}
function reportView(token?:string){
 if(!token)return;
 const w=window as Window&{fumsData?:IArguments[];fums?:(...args:unknown[])=>void};
 w.fumsData=w.fumsData||[];
 w.fums=w.fums||function(){w.fumsData!.push(arguments)};
 if(!document.getElementById("pass-api-bible-fums")){
  const script=document.createElement("script");script.id="pass-api-bible-fums";script.src="https://pkg.api.bible/fumsV3.min.js";script.async=true;script.onerror=()=>script.remove();document.head.appendChild(script);
 }
 w.fums("trackView",token);
}
async function nkjv(span:ChapterSpan,edition:Edition,signal:AbortSignal):Promise<Group>{
 if((span.first===undefined)!==(span.last===undefined))throw Error("Select a complete verse range");
 const params=new URLSearchParams({op:"passage",id:edition.id,chapter:span.book+"."+span.chapter});
 if(span.first!==undefined&&span.last!==undefined){params.set("first",String(span.first));params.set("last",String(span.last));}
 const r=await fetch("/api/bible?"+params,{cache:"no-store",signal});
 const data=await r.json();
 if(!r.ok||typeof data.content!=="string"||!data.content.trim())throw Error("NKJV passage unavailable");
 return {label:data.reference||label(span),text:data.content,copyright:data.copyright||edition.attribution,token:data.fumsToken};
}
async function kjv(span:ChapterSpan,signal:AbortSignal):Promise<Group>{
 const r=await fetch(AO+"/"+span.book+"/"+span.chapter+".json",{signal});
 if(!r.ok)throw Error("KJV passage unavailable");
 const data=await r.json();
 const entries:{number:number;text:string}[]=(data.chapter?.content||[]).filter((v:any)=>v.type==="verse"&&Number.isInteger(v.number)).map((v:any)=>({number:v.number,text:(v.content||[]).map((part:any)=>typeof part==="string"?part:typeof part?.text==="string"?part.text:part?.lineBreak?" ":"").join("").trim()})).filter((v:{number:number;text:string})=>!!v.text);
 if((span.first&&!entries.some(v=>v.number===span.first))||(span.last&&!entries.some(v=>v.number===span.last)))throw Error("Verse unavailable");
 const verses=entries.filter(v=>(!span.first||v.number>=span.first)&&(!span.last||v.number<=span.last));
 if(!verses.length)throw Error("Passage unavailable");
 return {label:label(span),text:verses.map(v=>v.number+" "+v.text).join("\n\n")};
}
async function read(reference:string,signal:AbortSignal):Promise<Passage>{
 const spans=parsePassage(reference);if(!spans)throw Error("Invalid Scripture reference");
 try{
  const edition=await getNKJV();if(signal.aborted)throw Error("Request cancelled");
  if(edition){const groups=await Promise.all(spans.map(span=>nkjv(span,edition,signal)));return {version:"NKJV",groups};}
 }catch(e){if(signal.aborted)throw e;}
 return {version:"KJV",groups:await Promise.all(spans.map(span=>kjv(span,signal)))};
}
export function SalvationScripture({reference}:{reference:string}){
 const [open,setOpen]=useState(false),[passage,setPassage]=useState<Passage|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 const trigger=useRef<HTMLButtonElement>(null),dialog=useRef<HTMLDialogElement>(null);
 const titleId=useId();
 useEffect(()=>{
  if(!open)return;
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),18000);let mounted=true;setPassage(null);setError(false);
  void read(reference,controller.signal).then(p=>{if(mounted){setPassage(p);p.groups.forEach(g=>{try{reportView(g.token)}catch{/* Scripture remains readable if analytics is unavailable. */}});}},()=>{if(mounted)setError(true);}).finally(()=>clearTimeout(timeout));
  return()=>{mounted=false;clearTimeout(timeout);controller.abort();};
 },[open,reference,retry]);
 useEffect(()=>{const node=dialog.current;if(open&&node&&!node.open)node.showModal();return()=>{if(node?.open)node.close();};},[open]);
 return <><button ref={trigger} type="button" className={modal.scriptureRef} aria-haspopup="dialog" onClick={()=>setOpen(true)}>{reference}</button>
 {open&&createPortal(<dialog ref={dialog} className={modal.scriptureDialog} aria-labelledby={titleId} onClose={()=>{setOpen(false);trigger.current?.focus();}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}>
  <div className={modal.scriptureHeading}><div><p className={modal.kicker}>SCRIPTURE READER{passage?" · "+passage.version:""}</p><h2 id={titleId}>{reference}</h2></div><button type="button" autoFocus className={modal.secondary} onClick={()=>dialog.current?.close()} aria-label="Close Scripture and return to the Good News">Close ×</button></div>
  <div className={modal.scriptureBody} aria-live="polite">{error?<div role="alert"><p>This passage could not be loaded. Your place in the article is unchanged.</p><button type="button" className={modal.secondary} onClick={()=>setRetry(n=>n+1)}>Try Again</button></div>:!passage?<p role="status">Loading Scripture…</p>:<>{passage.version==="KJV"&&<p className={styles.scriptureHint}>NKJV is unavailable for this request; showing the King James Version instead.</p>}{passage.groups.map((g,i)=><div key={i}>{passage.groups.length>1&&<h3>{g.label}</h3>}<p style={{whiteSpace:"pre-wrap"}}>{g.text}</p></div>)}</>}</div>
  <div className={modal.scriptureFooter}><small>{passage?.version==="NKJV"?<>New King James Version · API.Bible<br/>{Array.from(new Set(passage.groups.map(g=>g.copyright).filter(Boolean))).join(" ")}</>:passage?.version==="KJV"?"King James Version · AO Lab":""}</small><button className={modal.secondary} type="button" onClick={()=>dialog.current?.close()}>Return to the Good News</button></div>
 </dialog>,document.body)}</>;
}
export function SalvationReferences({references}:{references:string[]}){
 return <p className={styles.ref}>{references.map((reference,i)=><span key={reference}>{i>0?" · ":""}<SalvationScripture reference={reference}/></span>)}</p>;
}
