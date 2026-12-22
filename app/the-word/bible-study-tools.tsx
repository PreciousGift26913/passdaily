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

export default function BibleStudyTools({scope,reference,attribution,openText,children}:{scope:string;reference:string;attribution?:string;openText:boolean;children:ReactNode}){
  const content=useRef<HTMLDivElement>(null);
  const [account,setAccount]=useState<string|null>(null);
  const [cloudUid,setCloudUid]=useState("");
  const [marks,setMarks]=useState<Mark[]>([]);
  const [picked,setPicked]=useState<Anchor|null>(null);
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
    setPicked(null);setNote("");setEditing(false);setMessage("");
  },[storageKey]);
  useEffect(()=>{
    const root=content.current;
    if(!root)return;
    function select(){
      const selection=window.getSelection();
      if(!selection||selection.rangeCount===0||selection.isCollapsed)return;
      const anchor=anchorOf(root!,selection.getRangeAt(0));
      if(anchor){setPicked(anchor);setEditing(false);setNote("");setMessage("");}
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
    css.set("pass-study-selected",new H(...(range?[range]:[])));
    return ()=>{for(const color of Object.keys(colors))css.delete("pass-study-"+color);css.delete("pass-study-selected");};
  },[activeMarks,picked,children]);
  useEffect(()=>{if(!picked)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape"){setPicked(null);setEditing(false);window.getSelection()?.removeAllRanges();}};document.addEventListener("keydown",close);return()=>document.removeEventListener("keydown",close);},[picked]);
  function tapVerse(event:React.MouseEvent<HTMLDivElement>){
    if(!content.current||!(event.target instanceof Element)||event.target.closest("a,button"))return;
    if(window.getSelection()?.toString().trim())return;
    const verse=event.target.closest(".pass-ao-verse, .verse[data-usfm], .verse");
    if(!verse||!content.current.contains(verse))return;
    const range=document.createRange();range.selectNodeContents(verse);
    const anchor=anchorOf(content.current,range);
    if(!anchor)return;
    // A second tap on the selected verse dismisses the study tools without saving.
    if(picked&&picked.signature===anchor.signature&&picked.start===anchor.start&&picked.end===anchor.end){
      setPicked(null);setEditing(false);setNote("");setMessage("");
      window.getSelection()?.removeAllRanges();
      return;
    }
    setPicked(anchor);setEditing(false);setNote("");setMessage("");
  }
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
    if(!picked)return;
    const previous=activeMarks.find(m=>m.start===picked.start&&m.end===picked.end&&m.signature===picked.signature);
    if(!previous&&activeMarks.length>=200){setMessage("This passage has reached its saved study item limit. Remove an item first.");return;}
    const item:Mark={...picked,...previous,id:previous?.id||crypto.randomUUID(),...change};
    if(persist([...activeMarks.filter(m=>m.id!==item.id),item])){setMessage(change.note?"Note saved.":"Highlight saved.");setEditing(false);setPicked(null);setNote("");window.getSelection()?.removeAllRanges();}
  }
  const selected=content.current&&picked?rangeOf(content.current,picked)?.toString().trim()||"":"";
  async function copy(text:boolean){
    try{
      if(text&&(!openText||!selected)){setMessage("Select Scripture in an open edition first.");return;}
      const value=text?selected+"\n— "+reference+(attribution?"\n"+attribution:""):reference+"\n"+window.location.origin+"/bible?ref="+encodeURIComponent(reference.replace(/ \([^)]*\)$/,""));
      await navigator.clipboard.writeText(value);setMessage(text?"Scripture copied.":"Passage reference copied.");setPicked(null);setEditing(false);window.getSelection()?.removeAllRanges();
    }catch{setMessage("Clipboard access is unavailable. You can select and copy the reference manually.");}
  }
  return <section aria-label="Bible study">
    <style>{Object.entries(colors).map(([name,color])=>`::highlight(pass-study-${name}){background-color:${color};color:#13271d}`).join("")+"::highlight(pass-study-selected){text-decoration:underline 2px #2f855a}"}</style>
    {picked&&<div role="region" aria-label="Selected Scripture actions" style={{position:"fixed",bottom:"max(16px, env(safe-area-inset-bottom))",left:"50%",transform:"translateX(-50%)",width:"min(92vw, 560px)",maxHeight:"65vh",overflowY:"auto",zIndex:1000,border:"1px solid #c8d9cb",borderRadius:16,padding:14,background:"#f5faf6",color:"#213b2a",boxShadow:"0 8px 32px #0003"}}>
      <strong>Selected Scripture</strong>
      <p style={{margin:"6px 0",fontSize:14}}>Tap a verse to select it, and tap it again to dismiss these tools. You can also select Scripture text directly.</p>
      <small>{cloudUid?"Private to your account. "+(sync.status==="synced"?"Study items synced.":sync.status==="loading"?"Connecting…":sync.status==="pending"?"Changes pending sync.":"Cloud sync unavailable; changes stay on this browser."):"Saved privately on this browser. Sign in with a verified account to synchronize new study items."}</small>
      {!supported&&<p style={{fontSize:13}}>Your browser does not support inline highlighting. Highlights and notes remain available in the saved items list.</p>}
      <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:10}}>
        <button type="button" onClick={()=>void copy(false)}>Copy Reference</button>
        <button type="button" disabled={!selected||!openText} onClick={()=>void copy(true)}>Copy Text</button>
        <button type="button" disabled={!picked||!savingReady} onClick={()=>{setEditing(true);setNote(activeMarks.find(m=>m.start===picked?.start&&m.end===picked?.end&&m.signature===picked?.signature)?.note||"")}}>Add Note</button>
        <button type="button" disabled={!picked} onClick={()=>{setPicked(null);setEditing(false);window.getSelection()?.removeAllRanges();}}>Clear Selection</button>
      </div>
      {!openText&&<small>Text copying is enabled for open editions; use Copy Reference for other translations.</small>}
      {picked&&<div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",marginTop:10}}><span>Highlight:</span>{(Object.keys(colors) as Color[]).map(color=><button key={color} type="button" disabled={!savingReady} aria-label={"Highlight "+color} title={"Highlight "+color} onClick={()=>save({color})} style={{minHeight:40,minWidth:40,border:"1px solid #789080",borderRadius:8,background:colors[color],color:"#13271d"}}>{color[0].toUpperCase()+color.slice(1)}</button>)}</div>}
      {editing&&picked&&<form onSubmit={e=>{e.preventDefault();if(note.trim())save({note:note.trim()});}}><label>My reflection<textarea required maxLength={2000} rows={3} value={note} onChange={e=>setNote(e.target.value)} style={{display:"block",width:"100%",margin:"8px 0"}}/></label><button type="submit" disabled={!note.trim()}>Save Note</button></form>}
    </div>}
    <div ref={content} onClick={tapVerse}>{children}</div>
    <div style={{marginTop:12}}>
      {cloudUid&&activeMarks.length>0&&<small role="status">{sync.status==="synced"?"Study items synced privately to your account.":sync.status==="loading"?"Connecting to your account…":sync.status==="pending"?"Study items pending sync.":"Study items available locally; cloud sync unavailable."}</small>}
      {message&&<p role="status" style={{fontSize:14,margin:"8px 0 0"}}>{message}</p>}
      {activeMarks.length>0&&<details style={{marginTop:12}}><summary>{activeMarks.length} saved study item{activeMarks.length===1?"":"s"} in this passage</summary><ul style={{paddingLeft:20}}>{activeMarks.map(m=><li key={m.id} style={{marginTop:10}}>{m.color&&<span style={{background:colors[m.color],padding:"2px 6px",color:"#13271d"}}>{m.color} highlight</span>}{m.note&&<p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{m.note}</p>}<button type="button" onClick={()=>{setPicked(m);setNote(m.note||"");setEditing(true);}}>Edit Note / Select</button>{" "}<button type="button" onClick={()=>{if(persist(activeMarks.filter(x=>x.id!==m.id))){setPicked(null);setEditing(false);setMessage("Study item removed.");}}}>Remove</button></li>)}</ul></details>}
    </div>
  </section>;
}
