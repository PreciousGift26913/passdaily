"use client";
import {useEffect,useRef,useState} from "react";
type Row={number:number;text:string};
function DeviceNarration({bookId,bookTitle,chapter,first,last}:{bookId:string;bookTitle:string;chapter:number;first?:number;last?:number}){
 const [rows,setRows]=useState<Row[]>([]),[loading,setLoading]=useState(false),[status,setStatus]=useState(""),[state,setState]=useState<"idle"|"playing"|"paused">("idle"),[index,setIndex]=useState(0),[rate,setRate]=useState(1);
 const [voices,setVoices]=useState<SpeechSynthesisVoice[]>([]),[voiceId,setVoiceId]=useState("");
 useEffect(()=>{
  if(!("speechSynthesis" in window))return;
  const engine=window.speechSynthesis;
  function refresh(){
   const available=engine.getVoices().filter(v=>/^en(?:-|_|$)/i.test(v.lang)).sort((a,b)=>voiceScore(b)-voiceScore(a)||a.name.localeCompare(b.name));
   setVoices(available);setVoiceId(current=>{let saved="";try{saved=localStorage.getItem("passdaily:audio-voice")||""}catch{};return available.some(v=>v.voiceURI===current)?current:available.some(v=>v.voiceURI===saved)?saved:available.find(v=>v.localService)?.voiceURI||""});
  }
  refresh();engine.addEventListener("voiceschanged",refresh);return()=>engine.removeEventListener("voiceschanged",refresh);
 },[]);
 const run=useRef(0),controller=useRef<AbortController|null>(null),spoken=useRef<SpeechSynthesisUtterance|null>(null);
 function stop(){run.current++;if(typeof window!=="undefined"&&"speechSynthesis" in window&&spoken.current)window.speechSynthesis.cancel();spoken.current=null;setState("idle");}
 useEffect(()=>()=>{run.current++;controller.current?.abort();if(spoken.current&&"speechSynthesis" in window)window.speechSynthesis.cancel()},[]);
 async function load(){if(rows.length||loading)return;if(!("speechSynthesis" in window)){setStatus("Read-aloud is not supported by this browser.");return}setLoading(true);setStatus("");controller.current?.abort();const ac=new AbortController();controller.current=ac;
  try{const response=await fetch("https://bible.helloao.org/api/eng_kjv/"+encodeURIComponent(bookId)+"/"+chapter+".json",{signal:ac.signal});if(!response.ok)throw Error();const data=await response.json();const content=Array.isArray(data.chapter?.content)?data.chapter.content:[];const list:Row[]=content.filter((v:any)=>v.type==="verse"&&Number.isInteger(v.number)&&(!first||v.number>=first)&&(!last||v.number<=last)).map((v:any)=>({number:v.number,text:(Array.isArray(v.content)?v.content:[]).map((p:any)=>typeof p==="string"?p:typeof p?.text==="string"?p.text:"").join("").trim()})).filter((v:Row)=>v.text);if(!list.length)throw Error();if(!ac.signal.aborted){setRows(list);setIndex(0);setStatus("Ready to listen.");}}
  catch{if(!ac.signal.aborted)setStatus("KJV narration is temporarily unavailable. Try again.");}finally{if(!ac.signal.aborted)setLoading(false)}
 }
 function play(start=0){
  if(!rows.length||!("speechSynthesis" in window))return;
  stop();const token=run.current;setState("playing");setStatus("");
  const speak=(i:number)=>{if(run.current!==token)return;if(i>=rows.length){spoken.current=null;setState("idle");setIndex(0);setStatus("Passage finished.");return;}setIndex(i);const utterance=new SpeechSynthesisUtterance(rows[i].text);utterance.lang="en-US";utterance.rate=rate;const voices=window.speechSynthesis.getVoices();const chosen=voices.find(v=>v.voiceURI===voiceId)||voices.filter(v=>v.localService&&/^en(?:-|_|$)/i.test(v.lang)).sort((a,b)=>voiceScore(b)-voiceScore(a))[0];if(chosen){utterance.voice=chosen;utterance.lang=chosen.lang;}utterance.pitch=1;utterance.onend=()=>{if(run.current===token)speak(i+1)};utterance.onerror=()=>{if(run.current===token){spoken.current=null;setState("idle");setStatus("Playback interrupted. You can resume from this verse.");}};spoken.current=utterance;window.speechSynthesis.speak(utterance);};
  speak(start);
 }
 useEffect(()=>{void load()},[]);
 return <div className="audio-controls"><p>{bookTitle} {chapter}{first?":"+first+(last&&last!==first?"–"+last:""):""} · King James Version. Choose an available English voice. Enhanced voices vary by device; voices marked online may use your device’s speech service.</p>{loading?<p role="status">Preparing Scripture…</p>:rows.length?<><label style={{minWidth:0,maxWidth:"100%"}}>Reader voice<select value={voiceId} disabled={state!=="idle"} onChange={e=>{setVoiceId(e.target.value);try{localStorage.setItem("passdaily:audio-voice",e.target.value)}catch{}}}><option value="">Device default</option>{voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name} · {v.lang}{v.localService?"":" · online"}{/premium|enhanced|natural|neural/i.test(v.name)?" · enhanced":""}</option>)}</select></label><label>Speed<select value={rate} disabled={state!=="idle"} onChange={e=>setRate(Number(e.target.value))}><option value={.8}>0.8×</option><option value={1}>1×</option><option value={1.2}>1.2×</option><option value={1.4}>1.4×</option></select></label><label>Verse<select value={index} disabled={state!=="idle"} onChange={e=>setIndex(Number(e.target.value))}>{rows.map((r,i)=><option value={i} key={r.number}>{r.number}</option>)}</select></label><div className="audio-buttons">{state==="playing"?<button className="button button-primary" type="button" onClick={()=>{window.speechSynthesis.pause();setState("paused")}}>Pause</button>:state==="paused"?<button className="button button-primary" type="button" onClick={()=>{window.speechSynthesis.resume();setState("playing")}}>Resume</button>:<button className="button button-primary" type="button" onClick={()=>play(index)}>Play</button>}<button className="button" type="button" disabled={state==="idle"} onClick={stop}>Stop</button></div><progress max={rows.length} value={index+1} aria-label="Current verse"/><small>Verse {rows[index]?.number} of this passage</small></>:<button type="button" className="journey-inline" onClick={()=>void load()}>Try Again</button>}<p role="status">{status}</p><small>Scripture: <a href="https://bible.helloao.org/" target="_blank" rel="noreferrer">AO Lab Free Use Bible API</a>. Read-aloud does not automatically complete your reading plan.</small></div>;
}

type Recording={id:string;stable_id:string;title:string;dramatized:boolean;copyright?:string|null;coverage?:string};
type Timing={passage_id:string;start_ms:number;end_ms:number};
type ChapterAudio={passage_id:string;duration_ms:number;playback_sources:{url:string;format:string}[];timings:Timing[]|null};
const YV_AUDIO="https://api.youversion.com/v1/audio-bibles";
function voiceScore(v:SpeechSynthesisVoice){
 return (v.localService?100:0)+(/premium|enhanced|natural|neural/i.test(v.name)?80:0)+(/en[-_]ca/i.test(v.lang)?5:0)+(v.default?2:0);
}
function exactBounds(timings:Timing[]|null,book:string,chapter:number,first?:number,last?:number):[number,number]|null{
 if(!first||!timings?.length)return null;
 const wantedLast=last||first;if(wantedLast<first||wantedLast-first>200)return null;const wanted=new Set(Array.from({length:wantedLast-first+1},(_,i)=>first+i));
 const selected:Timing[]=[];
 for(const t of timings){
  const verses:number[]=[];let valid=true;
  for(const segment of t.passage_id.split("+")){
   const match=segment.match(/^([A-Z0-9]{3})\.(\d+)\.(\d+)(?:-(\d+))?$/);
   if(!match||match[1]!==book||Number(match[2])!==chapter){valid=false;break}
   const a=Number(match[3]),b=Number(match[4]||match[3]);if(b<a||b-a>200){valid=false;break}
   for(let n=a;n<=b;n++)verses.push(n);
  }
  if(!valid||!verses.some(v=>wanted.has(v)))continue;
  if(!Number.isFinite(t.start_ms)||!Number.isFinite(t.end_ms)||t.start_ms<0||t.end_ms<=t.start_ms)return null;
  if(verses.some(v=>v<first||v>wantedLast))return null;
  for(const v of verses)wanted.delete(v);selected.push(t);
 }
 if(wanted.size||!selected.length)return null;
 return [selected[0].start_ms/1000,selected[selected.length-1].end_ms/1000];
}
function RecordedNarration({bibleId,version,bookId,bookTitle,chapter,first,last,onDevice}:{bibleId:number;version:string;bookId:string;bookTitle:string;chapter:number;first?:number;last?:number;onDevice:()=>void}){
 const appKey=process.env.NEXT_PUBLIC_YVP_APP_KEY;
 const [recordings,setRecordings]=useState<Recording[]>([]),[selection,setSelection]=useState(""),[chapterAudio,setChapterAudio]=useState<ChapterAudio|null>(null),[loading,setLoading]=useState(true),[chapterLoading,setChapterLoading]=useState(false),[status,setStatus]=useState(""),[retry,setRetry]=useState(0),[speed,setSpeed]=useState(1),[current,setCurrent]=useState(0),[allowFull,setAllowFull]=useState(false);
 const player=useRef<HTMLAudioElement|null>(null);
 useEffect(()=>{
  const ac=new AbortController();setLoading(true);setStatus("");setRecordings([]);setSelection("");
  if(!appKey){setLoading(false);setStatus("Recorded audio is not configured yet.");return}
  (async()=>{
   try{
    const list:Recording[]=[];let next:string|null=null;
    for(let page=0;page<5;page++){
     const p=new URLSearchParams({bible_id:String(bibleId),page_size:"50"});if(next)p.set("page_token",next);
     const res=await fetch(YV_AUDIO+"?"+p,{headers:{"X-YVP-App-Key":appKey},signal:ac.signal,cache:"no-store"});
     if(res.status===204)break;if(!res.ok)throw Error("catalogue");
     const body=await res.json();if(!Array.isArray(body.data))throw Error("catalogue");
     list.push(...body.data.filter((r:Recording)=>r&&!r.dramatized&&typeof r.id==="string"&&typeof r.title==="string"));next=body.next_page_token||null;if(!next)break;
    }
    if(ac.signal.aborted)return;
    const ordered=Array.from(new Map(list.map(r=>[r.stable_id||r.id,r])).values());
    setRecordings(ordered);setSelection(ordered[0]?.id||"");
    if(!ordered.length)setStatus("No single-reader recordings are currently available for this translation through PASS Daily’s YouVersion access.");
   }catch{if(!ac.signal.aborted)setStatus("Recorded audio is temporarily unavailable. Try again or use device read-aloud.")}
   finally{if(!ac.signal.aborted)setLoading(false)}
  })();
  return()=>ac.abort();
 },[appKey,bibleId,retry]);
 useEffect(()=>{
  if(!appKey||!selection)return;
  const ac=new AbortController();setChapterAudio(null);setAllowFull(false);setCurrent(0);setChapterLoading(true);setStatus("");
  (async()=>{
   try{
    const res=await fetch(YV_AUDIO+"/"+encodeURIComponent(selection)+"/books/"+encodeURIComponent(bookId)+"/chapters/"+chapter,{headers:{"X-YVP-App-Key":appKey},signal:ac.signal,cache:"no-store"});
    if(res.status===404){if(!ac.signal.aborted)setStatus("This reader has no recording for this chapter. Choose another reader or use device read-aloud.");return}
    if(!res.ok)throw Error("chapter");
    const data=await res.json() as ChapterAudio;if(!Array.isArray(data.playback_sources)||!data.playback_sources.some(s=>s.format==="mp3"&&typeof s.url==="string"&&s.url.startsWith("https://")))throw Error("audio");
    if(!ac.signal.aborted)setChapterAudio(data);
   }catch{if(!ac.signal.aborted)setStatus("The recording could not be loaded. Try again or use device read-aloud.")}
   finally{if(!ac.signal.aborted)setChapterLoading(false)}
  })();
  return()=>ac.abort();
 },[appKey,selection,bookId,chapter,retry]);
 const selected=recordings.find(r=>r.id===selection);
 const bounds=chapterAudio?exactBounds(chapterAudio.timings,bookId,chapter,first,last):null;
 const source=chapterAudio?.playback_sources.find(s=>s.format==="mp3"&&s.url.startsWith("https://"))?.url;
 const timing=chapterAudio?.timings?.find(t=>t.start_ms<=current*1000&&t.end_ms>current*1000);
 const playable=!!source&&(!first||!!bounds||allowFull);
 function enforce(a:HTMLAudioElement){
  if(bounds&&!allowFull){
   if(a.currentTime<bounds[0])a.currentTime=bounds[0];
   if(a.currentTime>=bounds[1]){a.pause();a.currentTime=bounds[0];}
  }setCurrent(a.currentTime);
 }
 return <div className="audio-controls">
 <p><strong>{bookTitle} {chapter}{first?":"+first+(last&&last!==first?"–"+last:""):""}</strong> · {version} recorded narration</p>
 {loading?<p role="status">Finding available Bible readers…</p>:recordings.length>0&&<label style={{maxWidth:"100%",minWidth:0}}>Narrator / recording<select value={selection} onChange={e=>{player.current?.pause();setSelection(e.target.value)}}>{recordings.map(r=><option key={r.id} value={r.id}>{r.title}</option>)}</select></label>}
 {chapterLoading&&<p role="status">Preparing recording…</p>}
 {chapterAudio&&first&&!bounds&&!allowFull&&<><p>This recording does not have exact timing for the selected verses. You can listen to the full chapter or use device read-aloud for the selected passage.</p><button type="button" className="button button-primary" onClick={()=>setAllowFull(true)}>Listen to Full Chapter</button></>}
 {playable&&<><label>Speed<select value={speed} onChange={e=>{const value=Number(e.target.value);setSpeed(value);if(player.current)player.current.playbackRate=value}}>{[.75,1,1.25,1.5,2].map(n=><option value={n} key={n}>{n}×</option>)}</select></label><audio key={selection+":"+bookId+":"+chapter} ref={player} controls preload="metadata" src={source} style={{width:"100%"}} onLoadedMetadata={e=>{e.currentTarget.playbackRate=speed;if(bounds&&!allowFull)e.currentTarget.currentTime=bounds[0]}} onPlay={e=>enforce(e.currentTarget)} onSeeking={e=>enforce(e.currentTarget)} onTimeUpdate={e=>enforce(e.currentTarget)} onError={()=>setStatus("Streaming was interrupted. Retry the recording or use device read-aloud.")}/>{timing&&<small>Now reading {timing.passage_id.replace("."+chapter+"."," "+chapter+":")}</small>}</>}
 {status&&<p role="status">{status}</p>}
 {status&&<button type="button" className="journey-inline" onClick={()=>setRetry(n=>n+1)}>Retry Recorded Audio</button>}
 <button type="button" className="journey-inline" onClick={onDevice}>Use KJV Device Read-Aloud</button>
 {selected?.copyright&&<small>{selected.copyright}</small>}<small>Audio provided through <a href="https://www.bible.com/" target="_blank" rel="noreferrer">YouVersion Platform</a>. Audio streams only when opened; listening does not automatically complete your reading plan.</small>
 </div>;
}
type AudioProps={bookId:string;bookTitle:string;chapter:number;first?:number;last?:number;bibleId?:number;version?:string;initiallyOpen?:boolean};
export default function KjvAudio({bibleId=1,version="KJV",initiallyOpen=false,...passage}:AudioProps){
 const [open,setOpen]=useState(initiallyOpen),[mode,setMode]=useState<"recorded"|"device">("recorded");
 return <section className="audio-reader"><div className="audio-reader-heading"><div><strong>Listen to the Bible</strong><small>{version} · Recorded readers &amp; KJV device voices</small></div>{!initiallyOpen&&<button type="button" className="journey-inline" onClick={()=>setOpen(v=>!v)}>{open?"Close Audio":"Open Audio"}</button>}</div>
 {open&&<><div className="audio-buttons" style={{marginTop:12}}><button type="button" aria-pressed={mode==="recorded"} className={"button "+(mode==="recorded"?"button-primary":"")} onClick={()=>setMode("recorded")}>Recorded Readers</button><button type="button" aria-pressed={mode==="device"} className={"button "+(mode==="device"?"button-primary":"")} onClick={()=>setMode("device")}>Device Voices</button></div>
 {mode==="recorded"?<RecordedNarration {...passage} bibleId={bibleId} version={version} onDevice={()=>setMode("device")}/>:<DeviceNarration {...passage}/>}</>}
 </section>;
}
