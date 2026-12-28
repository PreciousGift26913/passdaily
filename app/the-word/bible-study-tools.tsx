"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { getFirebaseAuth } from "../../lib/firebase/client";
import {usePrivateSync} from "../../lib/private-sync";

const colors = { yellow: "#ffe28a", green: "#b7e4bc", blue: "#b8dcff", pink: "#f7bdcf" };
type Color = keyof typeof colors;
type Anchor = { start:number; end:number; signature:string };
type Mark = Anchor & { id:string; color?:Color; note?:string };
type Registry = { set(name:string,highlight:unknown):void; delete(name:string):void };
function registry() { return (globalThis.CSS as unknown as {highlights?:Registry}|undefined)?.highlights; }
function highlightConstructor() { return (globalThis as unknown as {Highlight?:new (...ranges:Range[])=>unknown}).Highlight; }
function signature(text:string) { let hash=2166136261; for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619); return text.length+":"+ (hash>>>0).toString(36); }
function anchorOf(root:HTMLElement, range:Range):Anchor|null {
  if(!root.contains(range.startContainer)||!root.contains(range.endContainer)||range.collapsed)return null;
  const prefix=document.createRange();prefix.selectNodeContents(root);
  prefix.setEnd(range.startContainer,range.startOffset); const start=prefix.toString().length;
  prefix.setEnd(range.endContainer,range.endOffset); const end=prefix.toString().length;
  return end>start?{start,end,signature:signature(root.textContent||"")}:null;
}
function rangeOf(root:HTMLElement,anchor:Anchor):Range|null {
  const text=root.textContent||"";
  if(anchor.signature!==signature(text)||anchor.start<0||anchor.end>text.length||anchor.end<=anchor.start)return null;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  let total=0,start:Text|null=null,end:Text|null=null,startOffset=0,endOffset=0,node:Node|null;
  while((node=walker.nextNode())){
    const n=node as Text, length=n.length;
    if(!start&&anchor.start<total+length){start=n;startOffset=anchor.start-total;}
    if(start&&anchor.end<=total+length){end=n;endOffset=anchor.end-total;break;}
    total+=length;
  }
  if(!start||!end)return null;
  const r=document.createRange();r.setStart(start,startOffset);r.setEnd(end,endOffset);return r;
}
function readMarks(key:string):Mark[]{
  try {
    const data:unknown=JSON.parse(localStorage.getItem(key)||"[]");
    return Array.isArray(data)?data.filter((m):m is Mark=>!!m&&typeof m.id==="string"&&Number.isInteger(m.start)&&Number.isInteger(m.end)&&typeof m.signature==="string"&&(!m.color||Object.prototype.hasOwnProperty.call(colors,m.color))&&(!m.note||typeof m.note==="string")).slice(0,200):[];
  }catch{return [];}
}

const verseSelector="[data-pass-verse], .verse[data-usfm], .verse";
const excluded="button, [data-non-scripture], .label, .verse-number, .note, .footnote, .f, .x, [aria-hidden='true'], sup";
function verseNumber(el:Element):number|null{
 const explicit=el.getAttribute("data-pass-verse");
 if(explicit&&/^\d+$/.test(explicit))return Number(explicit);
 const usfm=el.getAttribute("data-usfm")||"";
 const match=usfm.match(/(?:[A-Za-z0-9]{3}[.\s]\d+[.:])(\d+)/);
 if(match)return Number(match[1]);
 const label=el.querySelector(".label,.verse-number,sup")?.textContent?.trim()||"";
 return /^\d+$/.test(label)?Number(label):null;
}
function verseElements(root:HTMLElement,n:number){
 return Array.from(root.querySelectorAll(verseSelector)).filter(el=>verseNumber(el)===n&&!el.closest("dialog")&&!(el.parentElement?.closest(verseSelector)&&verseNumber(el.parentElement.closest(verseSelector)!)===n));
}
function cleanFragment(fragment:DocumentFragment|Element,trim=true){
 fragment.querySelectorAll(excluded).forEach(el=>el.remove());
 fragment.querySelectorAll("br").forEach(el=>el.replaceWith(document.createTextNode(" ")));
 const result=(fragment.textContent||"").replace(/\s+/g," ").replace(/¶\s*/g,"");
 return trim?result.trim():result;
}
function textForVerse(root:HTMLElement,n:number){
 const elements=verseElements(root,n);
 return elements.map(el=>{
  if(el.matches(excluded))return "";
  const exact=el.querySelector("[data-scripture-text]");
  return cleanFragment((exact||el).cloneNode(true) as Element,false);
 }).filter(Boolean).join(elements.every(el=>el.hasAttribute("data-pass-verse"))?"":" ").replace(/\s+/g," ").trim();
}
function rangesForVerse(root:HTMLElement,n:number){
 return verseElements(root,n).filter(el=>!el.matches(excluded)).map(el=>{const r=document.createRange();r.selectNodeContents(el);return r});
}
function formatVerseNumbers(numbers:number[]){
 const ranges:string[]=[];
 for(let i=0;i<numbers.length;i++){const first=numbers[i];let last=first;while(i+1<numbers.length&&numbers[i+1]===last+1)last=numbers[++i];ranges.push(first===last?String(first):first+"–"+last)}
 return ranges.join(", ");
}
const MAX_COPY_VERSES=10;
export default function BibleStudyTools({scope,reference,attribution,chapterReference,version,children}:{scope:string;reference:string;attribution?:string;chapterReference:string;version:string;children:ReactNode}){
  const content=useRef<HTMLDivElement>(null);
  const [account,setAccount]=useState<string|null>(null);
  const [cloudUid,setCloudUid]=useState("");
  const [marks,setMarks]=useState<Mark[]>([]);
  const [picked,setPicked]=useState<Anchor|null>(null);
  const [pickedVerses,setPickedVerses]=useState<number[]>([]);
  const [manualCopy,setManualCopy]=useState("");
  const [copyToast,setCopyToast]=useState("");
  const [note,setNote]=useState("");
  const [editing,setEditing]=useState(false);
  const [message,setMessage]=useState("");
  const [supported,setSupported]=useState(false);
  const [loadedKey,setLoadedKey]=useState("");
  const storageKey=account===null?"":"passdaily:study:v1:"+account+":"+scope;
  const sync=usePrivateSync(cloudUid,cloudUid?"study:"+scope:"",()=>Object.fromEntries(readMarks(storageKey).map(m=>[m.id,JSON.stringify(m)])));
  const cloudMarks=Object.entries(sync.items).flatMap(([id,value])=>{
    if(!value)return [];
    try{const m=JSON.parse(value) as Mark;return m&&m.id===id&&Number.isInteger(m.start)&&Number.isInteger(m.end)&&m.start>=0&&m.end>m.start&&typeof m.signature==="string"&&(!m.color||Object.prototype.hasOwnProperty.call(colors,m.color))&&(!m.note||typeof m.note==="string")?[m]:[];}catch{return [];}
  }).slice(0,200);
  const activeMarks=cloudUid?cloudMarks:storageKey===loadedKey?marks:[];
  const savingReady=!!storageKey&&loadedKey===storageKey&&(!cloudUid||sync.status!=="loading");
  useEffect(()=>{
    setSupported(!!registry()&&!!highlightConstructor());
    try{return onAuthStateChanged(getFirebaseAuth(),u=>{setAccount(u?.uid||"guest");setCloudUid(u?.emailVerified?u.uid:"")},()=>{setAccount("guest");setCloudUid("")});}
    catch{setAccount("guest");}
  },[]);
  useEffect(()=>{
    setMarks(storageKey?readMarks(storageKey):[]);setLoadedKey(storageKey);
    setPicked(null);setPickedVerses([]);setManualCopy("");setNote("");setEditing(false);setMessage("");
  },[storageKey]);
  useEffect(()=>{
    const root=content.current;
    if(!root)return;
    function select(){
      const selection=window.getSelection();
      if(!selection||selection.rangeCount===0||selection.isCollapsed)return;
      const anchor=anchorOf(root!,selection.getRangeAt(0));
      if(anchor){setPicked(anchor);setPickedVerses([]);setManualCopy("");setEditing(false);setNote("");setMessage("");}
    }
    document.addEventListener("selectionchange",select);
    return ()=>document.removeEventListener("selectionchange",select);
  },[]);
  useEffect(()=>{
    const root=content.current,css=registry(),H=highlightConstructor();
    if(!root||!css||!H)return;
    for(const color of Object.keys(colors) as Color[]){
      const ranges=activeMarks.filter(m=>m.color===color).map(m=>rangeOf(root,m)).filter((r):r is Range=>!!r);
      css.set("pass-study-"+color,new H(...ranges));
    }
    const range=picked&&rangeOf(root,picked);
    const selectedRanges=pickedVerses.length?pickedVerses.flatMap(n=>rangesForVerse(root,n)):(range?[range]:[]);
    css.set("pass-study-selected",new H(...selectedRanges));
    return ()=>{for(const color of Object.keys(colors))css.delete("pass-study-"+color);css.delete("pass-study-selected");};
  },[activeMarks,picked,pickedVerses,children]);
  useEffect(()=>{
    const root=content.current;if(!root)return;
    const elements=pickedVerses.flatMap(n=>verseElements(root,n));
    for(const el of elements)el.setAttribute("data-pass-selected","true");
    return ()=>elements.forEach(el=>el.removeAttribute("data-pass-selected"));
  },[pickedVerses,children]);
  useEffect(()=>{if(!picked)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape"){setPicked(null);setPickedVerses([]);setManualCopy("");setEditing(false);window.getSelection()?.removeAllRanges();}};document.addEventListener("keydown",close);return()=>document.removeEventListener("keydown",close);},[picked]);
  function tapVerse(event:React.MouseEvent<HTMLDivElement>){
    const root=content.current;
    if(!root||!(event.target instanceof Element)||event.target.closest("a,button,dialog"))return;
    if(window.getSelection()?.toString().trim())return;
    const verse=event.target.closest(verseSelector);
    if(!verse||!root.contains(verse))return;
    const number=verseNumber(verse);
    if(number===null)return;
    const next=pickedVerses.includes(number)?pickedVerses.filter(n=>n!==number):[...pickedVerses,number].sort((a,b)=>a-b);
    if(next.length>MAX_COPY_VERSES){setMessage("Select up to "+MAX_COPY_VERSES+" verses at a time.");return;}
    const ranges=next.flatMap(n=>rangesForVerse(root,n));
    let anchor:Anchor|null=null;
    if(ranges.length){
      const range=document.createRange();
      range.setStart(ranges[0].startContainer,ranges[0].startOffset);
      const last=ranges[ranges.length-1];range.setEnd(last.endContainer,last.endOffset);
      anchor=anchorOf(root,range);
    }
    setPicked(anchor);setPickedVerses(next);setEditing(false);setNote("");setManualCopy("");setMessage("");
  }
  function clearSelection(){
    setPicked(null);setPickedVerses([]);setManualCopy("");setEditing(false);setNote("");window.getSelection()?.removeAllRanges();
  }
  useEffect(()=>{if(!copyToast)return;const time=window.setTimeout(()=>setCopyToast(""),2600);return()=>window.clearTimeout(time)},[copyToast]);
  function persist(next:Mark[]){
    if(!savingReady){setMessage("Please wait while your study space loads.");return false;}
    if(cloudUid){
      const changes:Record<string,string>={};
      for(const old of activeMarks)if(!next.some(m=>m.id===old.id))changes[old.id]="";
      for(const item of next)if(!activeMarks.some(m=>m.id===item.id&&JSON.stringify(m)===JSON.stringify(item)))changes[item.id]=JSON.stringify(item);
      if(!Object.keys(changes).length)return true;
      if(sync.write(changes))return true;
      setMessage("Unable to store your change locally. Check the sync status before leaving.");return false;
    }
    try{localStorage.setItem(storageKey,JSON.stringify(next));setMarks(next);return true;}
    catch{setMessage("Your browser could not save this study item. Check your storage settings.");return false;}
  }
  function save(change:{color?:Color;note?:string}){
    if(!picked||!contiguous)return;
    const previous=activeMarks.find(m=>m.start===picked.start&&m.end===picked.end&&m.signature===picked.signature);
    if(!previous&&activeMarks.length>=200){setMessage("This passage has reached its saved study item limit. Remove an item first.");return;}
    const item:Mark={...picked,...previous,id:previous?.id||crypto.randomUUID(),...change};
    if(persist([...activeMarks.filter(m=>m.id!==item.id),item])){setMessage(change.note?"Note saved.":"Highlight saved.");clearSelection();}
  }
  const root=content.current;
  const nativeRange=root&&picked?rangeOf(root,picked):null;
  const nativeNumbers=root&&nativeRange&&!pickedVerses.length?Array.from(new Set(Array.from(root.querySelectorAll(verseSelector)).filter(el=>!el.closest("dialog")&&nativeRange.intersectsNode(el)).map(verseNumber).filter((n):n is number=>n!==null))).sort((a,b)=>a-b):[];
  const numbers=pickedVerses.length?pickedVerses:nativeNumbers;
  const selected=root&&pickedVerses.length?pickedVerses.map(n=>textForVerse(root,n)).filter(Boolean).join("\n"):nativeRange?cleanFragment(nativeRange.cloneContents()):"";
  const selectedReference=numbers.length?chapterReference+":"+formatVerseNumbers(numbers)+" ("+version+")":reference;
  const contiguous=!pickedVerses.length||pickedVerses.every((n,i)=>i===0||n===pickedVerses[i-1]+1);
  const allowedCopy=!!selected&&numbers.length<=MAX_COPY_VERSES&&selected.length<=6000;
  async function copy(withText:boolean){
    if(withText&&!allowedCopy){setMessage("Select up to "+MAX_COPY_VERSES+" verses to copy.");return;}
    const value=withText?selected+"\n— "+selectedReference+(attribution?"\n"+attribution:""):selectedReference;
    try{
      // Start clipboard access directly in the tap handler, including iOS Safari.
      if(!navigator.clipboard?.writeText)throw Error("Clipboard unavailable");
      await navigator.clipboard.writeText(value);
      setCopyToast(withText?"Scripture copied. Ready to paste.":"Reference copied.");setMessage("");clearSelection();
    }catch{
      setManualCopy(value);
      setMessage("Select and copy the displayed text if your browser blocks clipboard access.");
    }
  }
  return <section aria-label="Bible study">
    <style>{Object.entries(colors).map(([name,color])=>`::highlight(pass-study-${name}){background-color:${color};color:#13271d}`).join("")+"::highlight(pass-study-selected){text-decoration:underline 2px #2f855a} [data-pass-selected=true]{text-decoration:underline 2px #2f855a;text-underline-offset:3px}"}</style>
    {copyToast&&<div role="status" style={{position:"fixed",bottom:"max(20px, env(safe-area-inset-bottom))",left:"50%",transform:"translateX(-50%)",zIndex:1001,background:"#244d32",color:"white",borderRadius:12,padding:"12px 18px",boxShadow:"0 4px 18px #0003",textAlign:"center",maxWidth:"90vw"}}>{copyToast}</div>}
    {picked&&<div role="region" aria-label="Selected Scripture actions" style={{position:"fixed",bottom:"max(16px, env(safe-area-inset-bottom))",left:"50%",transform:"translateX(-50%)",width:"min(92vw, 560px)",maxHeight:"65vh",overflowY:"auto",zIndex:1000,border:"1px solid #c8d9cb",borderRadius:16,padding:14,background:"#f5faf6",color:"#213b2a",boxShadow:"0 8px 32px #0003"}}>
      <strong>{selectedReference}</strong>
      <p style={{margin:"6px 0",fontSize:14}}>Tap more verses to add them. Tap a selected verse again to remove it.</p>
      <small>{cloudUid?"Private to your account. "+(sync.status==="synced"?"Study items synced.":sync.status==="loading"?"Connecting…":sync.status==="pending"?"Changes pending sync.":"Cloud sync unavailable; changes stay on this browser."):"Saved privately on this browser. Sign in with a verified account to synchronize new study items."}</small>
      {!supported&&<p style={{fontSize:13}}>Your browser does not support inline highlighting. Highlights and notes remain available in the saved items list.</p>}
      <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:10}}>
        <button type="button" className="button button-primary" disabled={!allowedCopy} onClick={()=>void copy(true)}>Copy Scripture</button>
        <button type="button" onClick={()=>void copy(false)}>Copy Reference</button>
        <button type="button" disabled={!picked||!savingReady||!contiguous} onClick={()=>{setEditing(true);setNote(activeMarks.find(m=>m.start===picked?.start&&m.end===picked?.end&&m.signature===picked?.signature)?.note||"")}}>Add Note</button>
        <button type="button" disabled={!picked} onClick={clearSelection}>Clear Selection</button>
      </div>
      {!allowedCopy&&<small>Select up to 10 verses at a time to copy.</small>}
      {!contiguous&&<small>For notes or highlights, select consecutive verses.</small>}
      {manualCopy&&<textarea aria-label="Scripture to copy manually" readOnly value={manualCopy} rows={5} onFocus={event=>event.currentTarget.select()} style={{width:"100%",marginTop:10}}/>}
      {message&&<p role="status" style={{fontSize:13,margin:"8px 0"}}>{message}</p>}
      {picked&&<div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",marginTop:10}}><span>Highlight:</span>{(Object.keys(colors) as Color[]).map(color=><button key={color} type="button" disabled={!savingReady||!contiguous} aria-label={"Highlight "+color} title={"Highlight "+color} onClick={()=>save({color})} style={{minHeight:40,minWidth:40,border:"1px solid #789080",borderRadius:8,background:colors[color],color:"#13271d"}}>{color[0].toUpperCase()+color.slice(1)}</button>)}</div>}
      {editing&&picked&&<form onSubmit={e=>{e.preventDefault();if(note.trim())save({note:note.trim()});}}><label>My reflection<textarea required maxLength={2000} rows={3} value={note} onChange={e=>setNote(e.target.value)} style={{display:"block",width:"100%",margin:"8px 0"}}/></label><button type="submit" disabled={!note.trim()}>Save Note</button></form>}
    </div>}
    <div ref={content} onClick={tapVerse}>{children}</div>
    <div style={{marginTop:12}}>
      {cloudUid&&activeMarks.length>0&&<small role="status">{sync.status==="synced"?"Study items synced privately to your account.":sync.status==="loading"?"Connecting to your account…":sync.status==="pending"?"Study items pending sync.":"Study items available locally; cloud sync unavailable."}</small>}
      {message&&<p role="status" style={{fontSize:14,margin:"8px 0 0"}}>{message}</p>}
      {activeMarks.length>0&&<details style={{marginTop:12}}><summary>{activeMarks.length} saved study item{activeMarks.length===1?"":"s"} in this passage</summary><ul style={{paddingLeft:20}}>{activeMarks.map(m=><li key={m.id} style={{marginTop:10}}>{m.color&&<span style={{background:colors[m.color],padding:"2px 6px",color:"#13271d"}}>{m.color} highlight</span>}{m.note&&<p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{m.note}</p>}<button type="button" onClick={()=>{setPickedVerses([]);setPicked(m);setNote(m.note||"");setEditing(true);}}>Edit Note / Select</button>{" "}<button type="button" onClick={()=>{if(persist(activeMarks.filter(x=>x.id!==m.id))){clearSelection();setMessage("Study item removed.");}}}>Remove</button></li>)}</ul></details>}
    </div>
  </section>;
}
