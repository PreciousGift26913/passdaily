"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Ref = { id: string; label: string };
type Group = { key: string; verse: string; marker: string; text: string; refs: Ref[] };
type Token = { kind:"text"; text:string; verse?:string; italic?:boolean; smallCaps?:boolean; red?:boolean } | {kind:"number"; text:string; verse:string} | {kind:"marker"; group:Group};
type Verse = { parts:Token[]; groups:Group[] };
type Block = { style:string; parts:Token[]; heading?:string };
type Study = { blocks:Block[]; verses:Record<string,Verse> };
const headingStyles = /^(?:m?t\d*|s\d*|ms\d*|r|sr|d|sp|cl|cd)$/;
const versePattern = /^[A-Z0-9]{3}\.\d+\.\d+$/;
const refPattern = /^[A-Z0-9]{3}\.\d+\.\d+(?:-(?:[A-Z0-9]{3}\.\d+\.)?\d+)?$/;
const markerFor = (i:number) => i<26?String.fromCharCode(97+i):String(i+1);

function parsePassage(html:string, chapter:string):Study {
  const study:Study={blocks:[],verses:{}};
  if(typeof DOMParser==="undefined")return study;
  const doc=new DOMParser().parseFromString(html,"text/html");
  let verse="";
  const getVerse=(id:string)=>study.verses[id]??(study.verses[id]={parts:[],groups:[]});
  function walk(node:Node,block:Block,format:{italic?:boolean;smallCaps?:boolean;red?:boolean}={}){
    if(node.nodeType===3){
      const text=node.nodeValue||"";
      if(text){const token:Token={kind:"text",text,verse,...format};block.parts.push(token);if(verse)getVerse(verse).parts.push(token);}
      return;
    }
    if(node.nodeType!==1)return;
    const el=node as Element;
    if(/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|IMG|SVG|FORM|INPUT)$/i.test(el.tagName))return;
    if(el.classList.contains("v")){
      const raw=el.getAttribute("data-sid")||"";
      const num=el.getAttribute("data-number")||el.textContent||"";
      const m=raw.match(/^([A-Z0-9]{3})\s+(\d+):(\d+)/);
      const candidate=m?m[1]+"."+m[2]+"."+m[3]:chapter+"."+num.match(/^\d+/)?.[0];
      verse=versePattern.test(candidate)?candidate:"";
      if(verse){getVerse(verse);block.parts.push({kind:"number",text:num,verse});}
      return;
    }
    if(el.classList.contains("x")){
      const noteVerse=el.getAttribute("data-verse-id")||verse;
      if(!versePattern.test(noteVerse))return;
      const target=getVerse(noteVerse);
      const xt=el.querySelector(".xt");
      if(!xt)return;
      const refs=Array.from(xt.querySelectorAll("[id]")).map(n=>({id:n.getAttribute("id")||"",label:n.textContent?.trim()||""})).filter(r=>refPattern.test(r.id)&&r.label);
      const noteText=xt.textContent?.trim()||"";
      if(!noteText)return;
      const group:Group={key:noteVerse+"-"+target.groups.length,verse:noteVerse,marker:markerFor(target.groups.length),text:noteText,refs};
      target.groups.push(group);
      const token:Token={kind:"marker",group};block.parts.push(token);target.parts.push(token);
      return;
    }
    if(el.classList.contains("f")||el.classList.contains("fe"))return; // not a cross-reference
    if(el.tagName==="BR"){walk(doc.createTextNode("\n"),block,format);return;}
    const next={italic:format.italic||el.classList.contains("it")||el.tagName==="I"||el.tagName==="EM",smallCaps:format.smallCaps||el.classList.contains("sc"),red:format.red||el.classList.contains("wj")};
    for(const child of Array.from(el.childNodes))walk(child,block,next);
  }
  for(const child of Array.from(doc.body.childNodes)){
    const el=child.nodeType===1?child as Element:null;
    const style=el?.getAttribute("class")?.split(/\s+/)[0]||"p";
    if(el&&headingStyles.test(style)&&!el.querySelector(".v")){const heading=el.textContent?.trim();if(heading)study.blocks.push({style,parts:[],heading});continue;}
    const block:Block={style,parts:[]};
    if(el&&["P","DIV"].includes(el.tagName)){for(const node of Array.from(el.childNodes))walk(node,block);}
    else walk(child,block);
    if(block.parts.length)study.blocks.push(block);
  }
  return study;
}

function referenceRange(id:string){
  if(!refPattern.test(id))return null;
  const [start,end]=id.split("-");
  const [book,chapter,first]=start.split(".");
  const same=!end||!end.includes(".")||end.startsWith(book+"."+chapter+".");
  const n=end?end.split(".").pop()!:first;
  const last=same&&Number(n)>=Number(first)?Math.min(Number(n),200):Number(first);
  return {chapter:book+"."+chapter,first,last:String(last),partial:!same||Number(n)>200};
}

export default function NkjvStudyReader({html,chapter,bookTitle,editionId,version,copyright,onView}:{html:string;chapter:string;bookTitle:string;editionId:string;version:string;copyright?:string;onView:(token?:string)=>void}){
  const study=useMemo(()=>parsePassage(html,chapter),[html,chapter]);
  const [active,setActive]=useState<Group|null>(null);
  const [previews,setPreviews]=useState<Record<string,{text:string;copyright?:string}>>({});
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{setActive(null);setPreviews({});},[html,chapter,editionId]);
  useEffect(()=>{if(active&&!dialog.current?.open)dialog.current?.showModal();},[active]);
  const selected=active?study.verses[active.verse]:undefined;
  const markerStyle={display:"inline-flex",alignItems:"center",justifyContent:"center",verticalAlign:"super",fontSize:".72rem",fontWeight:700,color:"#326141",background:"#e5f1e6",border:"1px solid #c3dbc7",borderRadius:6,minWidth:21,minHeight:26,padding:"2px 5px",margin:"0 2px",cursor:"pointer"} as const;
  function renderParts(parts:Token[],inDialog=false){return parts.map((part,i)=>{
    if(part.kind==="number")return <sup key={i} data-pass-verse={part.verse.split(".").pop()} data-non-scripture="true" style={{color:"#52765b",fontWeight:700,margin:"0 4px"}}>{part.text}</sup>;
    if(part.kind==="marker")return <button key={i} type="button" aria-label={"Study reference "+part.group.marker+" for verse "+part.group.verse.split(".").pop()} aria-pressed={inDialog?active?.key===part.group.key:undefined} style={{...markerStyle,...(inDialog&&active?.key===part.group.key?{background:"#326141",color:"#fff"}:{})}} onClick={()=>setActive(part.group)}>{part.group.marker}</button>;
    return <span key={i} data-pass-verse={inDialog?undefined:part.verse?.split(".").pop()} style={{fontStyle:part.italic?"italic":undefined,fontVariant:part.smallCaps?"small-caps":undefined,color:part.red?"#a52b29":undefined}}>{part.text}</span>;
  });}
  async function preview(ref:Ref){
    const range=referenceRange(ref.id);if(!range)return;
    setPreviews(old=>({...old,[ref.id]:{text:"Loading Scripture…"}}));
    try{
      const params=new URLSearchParams({op:"passage",id:editionId,chapter:range.chapter,first:range.first,last:range.last});
      const response=await fetch("/api/bible?"+params,{cache:"no-store"});
      const data=await response.json();
      if(!response.ok||typeof data.content!=="string")throw Error();
      onView(data.fumsToken);
      setPreviews(old=>({...old,[ref.id]:{text:data.content+(range.partial?" (Preview begins at the first verse.)":""),copyright:data.copyright}}));
    }catch{setPreviews(old=>({...old,[ref.id]:{text:"Preview unavailable. Please try again later."}}));}
  }
  return <>
    <div className="pass-ao-content" style={{lineHeight:1.95,whiteSpace:"pre-wrap"}} aria-label={version+" Scripture"}>
      {study.blocks.map((block,i)=>block.heading?<h4 className="pass-ao-heading" key={i}>{block.heading}</h4>:<p className="pass-ao-verse" key={i} style={{display:"block",overflowWrap:"break-word",paddingLeft:/^q[2-9]/.test(block.style)?20:undefined}}>{renderParts(block.parts)}</p>)}
    </div>
    {active&&selected&&<dialog ref={dialog} onClose={()=>setActive(null)} onClick={event=>{if(event.target===event.currentTarget){const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.currentTarget.close();}}} aria-label={version+" phrase references"} style={{position:"fixed",inset:"auto 0 0",margin:"0 auto",width:"min(96%,680px)",maxHeight:"80vh",overflowY:"auto",border:"1px solid #c3dbc7",borderRadius:"18px 18px 0 0",padding:"clamp(16px,4vw,28px)",background:"#f9fcf8",color:"#213b2a",boxSizing:"border-box"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12}}><div><small style={{color:"#52765b",fontWeight:600}}>{version} · Scripture Study</small><h3 style={{margin:"4px 0"}}>{bookTitle} {active.verse.split(".").slice(1).join(":")}</h3></div><button type="button" onClick={()=>dialog.current?.close()}>Close</button></div>
      <p style={{lineHeight:1.95,fontSize:"1.08rem",padding:"12px 0",whiteSpace:"pre-wrap",borderBottom:"1px solid #d8e5d9"}}>{renderParts(selected.parts,true)}</p>
      {selected.groups.map(group=><section key={group.key} aria-label={"Reference group "+group.marker} style={{padding:"12px",margin:"8px 0",border:"1px solid "+(active.key===group.key?"#6b9871":"#d8e5d9"),borderRadius:10,background:active.key===group.key?"#edf6ed":"white"}}>
        <div style={{display:"flex",gap:10,alignItems:"baseline"}}><strong style={{color:"#326141"}}>{group.marker}</strong><p style={{margin:0,flex:1}}>{group.text}</p></div>
        {group.refs.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:10}}>{group.refs.map((ref,i)=><button type="button" key={ref.id+":"+i} onClick={()=>{setActive(group);void preview(ref);}} style={{padding:"8px 10px",border:"1px solid #b9d1bc",borderRadius:8,background:"white",color:"#326141"}}>{ref.label} · Read</button>)}</div>}
        {Array.from(new Map(group.refs.map(r=>[r.id,r])).values()).map(ref=>previews[ref.id]&&<div key={ref.id} style={{padding:"8px 0",borderTop:"1px solid #d8e5d9",marginTop:8}}><strong>{ref.label} ({version})</strong><p style={{whiteSpace:"pre-wrap"}}>{previews[ref.id].text}</p>{previews[ref.id].copyright&&<small>{previews[ref.id].copyright}</small>}</div>)}
      </section>)}
      <small>Publisher-supplied references via API.Bible. {copyright}</small>
    </dialog>}
  </>;
}
