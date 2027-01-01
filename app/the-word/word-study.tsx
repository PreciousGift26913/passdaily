"use client";

import { useEffect, useRef, useState } from "react";

const API="https://bible.helloao.org/api/d";
type Word={pos:number;language:"hebrew"|"aramaic"|"greek";text:string;transliteration:string|null;parsing:string|null;parsingFull:string|null;strongs:string|null;gloss:string|null};
type Verse={verse:number;words:Word[]};
type Sense={id:string;language:string;lemma:string;transliteration:string|null;partOfSpeech:string|null;gloss:string|null;definition:string};
type Entry={id:string;language:string;senses:Sense[]};

function strongsId(value:string){
  const m=value.trim().toUpperCase().match(/^([HG])\s*(\d{1,5})$/);
  if(!m||Number(m[2])<1)return null;
  return m[1]+String(Number(m[2])).padStart(4,"0");
}
function normalize(value:string){return value.normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05c7]/g,"").toLowerCase().trim();}
const languageLabel=(value:string)=>value==="hebrew"?"Hebrew":value==="aramaic"?"Aramaic":value==="greek"?"Greek":value;
const direction=(value:string)=>value==="hebrew"||value==="aramaic"?"rtl":"ltr";

export default function WordStudy({bookId,bookTitle,chapter,firstVerse,initiallyOpen=false}:{bookId:string;bookTitle:string;chapter:number;firstVerse?:number;initiallyOpen?:boolean}){
  const [open,setOpen]=useState(initiallyOpen);
  const [verses,setVerses]=useState<Verse[]>([]);
  const [verse,setVerse]=useState(firstVerse||1);
  const [filter,setFilter]=useState("");
  const [loading,setLoading]=useState(false);
  const [chapterError,setChapterError]=useState("");
  const [retry,setRetry]=useState(0);
  const [query,setQuery]=useState("");
  const [entry,setEntry]=useState<Entry|null>(null);
  const [word,setWord]=useState<Word|null>(null);
  const [looking,setLooking]=useState(false);
  const [lookupError,setLookupError]=useState("");
  const lookupAbort=useRef<AbortController|null>(null);

  useEffect(()=>()=>lookupAbort.current?.abort(),[]);
  useEffect(()=>{
    if(!open)return;
    const controller=new AbortController();
    setLoading(true);setChapterError("");setVerses([]);
    async function load(){
      try{
        if(!/^[A-Z0-9]{3}$/.test(bookId)||!Number.isInteger(chapter)||chapter<1)throw Error("Original-language study is not available for this book.");
        const response=await fetch(API+"/bsb-interlinear/"+bookId+"/"+chapter+".json",{signal:controller.signal});
        if(response.status===404)throw Error("Original-language study is not available for this chapter.");
        if(!response.ok)throw Error("Word study is temporarily unavailable. Try again.");
        const json=await response.json();
        const rows:Verse[]=Array.isArray(json.chapter?.content)?json.chapter.content.filter((v:Verse)=>Number.isInteger(v.verse)&&Array.isArray(v.words)):[];
        if(controller.signal.aborted)return;
        if(!rows.length)throw Error("No original-language words were returned for this chapter.");
        setVerses(rows);
        setVerse(v=>rows.some(row=>row.verse===v)?v:rows[0].verse);
      }catch(err){if(!controller.signal.aborted)setChapterError(err instanceof Error?err.message:"Word study is temporarily unavailable.");}
      finally{if(!controller.signal.aborted)setLoading(false);}
    }
    void load();return ()=>controller.abort();
  },[open,bookId,chapter,retry]);
  useEffect(()=>{if(firstVerse&&verses.some(v=>v.verse===firstVerse))setVerse(firstVerse);},[firstVerse,verses]);

  async function lookup(value:string,selected?:Word){
    const id=strongsId(value);
    lookupAbort.current?.abort();
    setEntry(null);setWord(selected||null);setLookupError("");setLooking(false);
    if(!id){setLookupError("Enter a Strong’s number, such as H430 or G3056.");return;}
    const controller=new AbortController();lookupAbort.current=controller;
    setQuery(id);setLooking(true);
    try{
      const response=await fetch(API+"/stepbible-lexicon/lexicon/"+id+".json",{signal:controller.signal});
      if(response.status===404)throw Error("No lexicon entry exists for "+id+".");
      if(!response.ok)throw Error("The lexicon is temporarily unavailable. Try again.");
      const json=await response.json();
      if(controller.signal.aborted)return;
      if(!json.entry||!Array.isArray(json.entry.senses)||!json.entry.senses.length)throw Error("No definitions were returned for "+id+".");
      setEntry(json.entry);
    }catch(err){if(!controller.signal.aborted)setLookupError(err instanceof Error?err.message:"Unable to load this definition.");}
    finally{if(!controller.signal.aborted)setLooking(false);}
  }

  const words=verses.find(v=>v.verse===verse)?.words||[];
  const term=normalize(filter);
  const results=words.filter(w=>!term||[w.text,w.transliteration,w.gloss,w.strongs].some(s=>typeof s==="string"&&normalize(s).includes(term)));
  return <section className="pass-study">
    <div className="pass-study-heading">
      <div><h3>Word Study</h3><p>Explore Hebrew, Aramaic and Greek words with English meanings. <a className="journey-inline" href="/lexicon">Open Bible Lexicon →</a></p></div>
      {!initiallyOpen&&<button type="button" className="pass-study-toggle" aria-expanded={open} aria-controls="pass-study-content" onClick={()=>setOpen(v=>!v)}>{open?"Close Word Study":"Open Word Study"}</button>}
    </div>
    {open&&<div id="pass-study-content" className="pass-study-content">
      <form className="pass-study-lookup" onSubmit={e=>{e.preventDefault();void lookup(query)}}>
        <label htmlFor="pass-strongs">Search by Strong’s Number</label>
        <div className="pass-study-search"><input id="pass-strongs" value={query} maxLength={8} placeholder="H430 or G3056" onChange={e=>setQuery(e.target.value)}/><button type="submit" disabled={!query.trim()||looking}>Look Up</button></div>
      </form>
      <div className="pass-study-chapter">
        <h4>Study {bookTitle} {chapter}</h4>
        <p>Original-text word order; English glosses are from the Berean interlinear, not necessarily the wording in your selected Bible translation.</p>
        {loading?<p role="status">Loading chapter words…</p>:chapterError?<p role="alert">{chapterError} <button className="pass-study-link" type="button" onClick={()=>setRetry(v=>v+1)}>Try Again</button></p>:verses.length>0&&<>
          <div className="pass-study-fields"><label>Verse<select value={verse} onChange={e=>{setVerse(Number(e.target.value));setFilter("");}}>{verses.map(v=><option key={v.verse} value={v.verse}>{v.verse}</option>)}</select></label>
          <label>Find a Word in This Verse<input type="search" value={filter} maxLength={80} placeholder="English, Hebrew, Greek…" onChange={e=>setFilter(e.target.value)}/></label></div>
          <div className="pass-study-words">{results.map((w,i)=><button type="button" key={w.pos+"-"+i} title={w.parsingFull||w.parsing||undefined} disabled={!w.strongs||!strongsId(w.strongs)} onClick={()=>w.strongs&&void lookup(w.strongs,w)} className={word===w?"is-active":""}><strong dir={direction(w.language)}>{w.text}</strong><span>{w.transliteration||"—"}</span><span>{w.gloss||"No English gloss"}</span><small>{w.strongs||"No Strong’s number"}</small></button>)}</div>
          {!results.length&&<p>No words match this filter.</p>}
        </>}
      </div>
      <div className="pass-study-definition" aria-live="polite" aria-busy={looking}>
        {looking&&<p>Loading definition…</p>}{lookupError&&<p role="alert">{lookupError}</p>}
        {entry&&<><h4>{entry.id} · {languageLabel(entry.language)} Lexicon</h4>{word&&<p className="pass-study-context">Selected word: <b dir={direction(word.language)}>{word.text}</b> · {word.gloss||"No English gloss"}{word.parsingFull||word.parsing?" · "+(word.parsingFull||word.parsing):""}</p>}
          {entry.senses.map((sense,i)=><article key={sense.id+"-"+i}><h5><span dir={direction(sense.language)}>{sense.lemma}</span>{sense.transliteration&&<small>{sense.transliteration}</small>}</h5><p><strong>{sense.gloss||"Definition"}</strong>{sense.partOfSpeech&&" · "+sense.partOfSpeech}</p>{sense.definition&&<p className="pass-study-meaning">{sense.definition}</p>}</article>)}
          <p className="pass-study-context">A word can have several meanings. Read the verse in context before applying a definition.</p>
        </>}
      </div>
      <div className="pass-study-credit"><p>Lexicon: <a href="https://www.stepbible.org/" target="_blank" rel="noreferrer">STEP Bible</a> / Tyndale House, Cambridge — TBESH and TBESG, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. <a href="https://github.com/STEPBible/STEPBible-Data" target="_blank" rel="noreferrer">Source data</a>. Formatted by AO Lab for its Free Use Bible API; PASS Daily displays the definitions without rewriting them.</p><p>Interlinear: <a href="https://berean.bible/" target="_blank" rel="noreferrer">Berean Bible</a> public-domain tables, via <a href="https://bible.helloao.org/" target="_blank" rel="noreferrer">AO Lab</a>.</p></div>
    </div>}
  </section>;
}
