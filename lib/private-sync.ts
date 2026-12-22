"use client";
import { useEffect, useRef, useState } from "react";
import { doc, onSnapshot, runTransaction, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebaseAuth, getFirebaseDb } from "./firebase/client";

type Items = Record<string,string>; // Empty string is a deletion marker.
type Pending = Record<string,{value:string;token:string}>;
type Status = "loading"|"synced"|"pending"|"local";
const clean = (value:unknown):Items => {
 if(!value||typeof value!=="object"||Array.isArray(value))return {};
 return Object.fromEntries(Object.entries(value).filter(([key,v])=>key.length<=200&&typeof v==="string"&&v.length<=6000)) as Items;
};
function read(key:string):unknown {try{return JSON.parse(localStorage.getItem(key)||"{}")}catch{return {}}}
function cache(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
function pending(key:string):Pending {
 const data=read(key);
 if(!data||typeof data!=="object"||Array.isArray(data))return {};
 return Object.fromEntries(Object.entries(data).filter(([k,v])=>k.length<=200&&v&&typeof v.value==="string"&&v.value.length<=6000&&typeof v.token==="string")) as Pending;
}
function overlay(base:Items,queue:Pending):Items{return {...base,...Object.fromEntries(Object.entries(queue).map(([k,v])=>[k,v.value]))}}
function currentUser(uid:string){const u=getFirebaseAuth().currentUser;return u?.uid===uid&&u.emailVerified}
export function usePrivateSync(uid:string,scope:string,legacy:()=>Items){
 const key=uid&&scope?"passdaily:private-sync:v1:"+uid+":"+scope:"";
 const refId=encodeURIComponent(scope);
 const legacyRef=useRef(legacy);legacyRef.current=legacy;
 const [state,setState]=useState<{key:string;items:Items;status:Status}>({key:"",items:{},status:"loading"});
 const active=useRef<{key:string;items:Items;queue:Pending}|null>(null);
 const flushRef=useRef<()=>void>(()=>{});
 useEffect(()=>{
   if(!key){active.current=null;return;}
   const cacheKey=key+":cache",queueKey=key+":pending";
   const old=clean(legacyRef.current());
   const initial={...old,...clean(read(cacheKey))};
   const session={key,items:initial,queue:pending(queueKey)};
   active.current=session;
   let alive=true,remoteReady=false,flushing=false,imported=false;
   const publish=(status:Status)=>{
     if(!alive)return;
     setState({key,items:overlay(session.items,session.queue),status});
   };
   publish("loading");
   let stop=()=>{};
   try{
     const db=getFirebaseDb(),ref=doc(db,"users",uid,"privateSync",refId);
     async function flush(){
       if(!alive||!remoteReady||flushing||!currentUser(uid))return;
       flushing=true;
       try{
         while(alive&&Object.keys(session.queue).length){
           const batch={...session.queue};
           await setDoc(ref,{entries:Object.fromEntries(Object.entries(batch).map(([k,v])=>[k,v.value])),updatedAt:serverTimestamp()},{merge:true});
           const latest=pending(queueKey);
           for(const [k,v] of Object.entries(batch)){
             session.items[k]=v.value;
             if(latest[k]?.token===v.token)delete latest[k];
             if(session.queue[k]?.token===v.token)delete session.queue[k];
           }
           cache(queueKey,latest);
           if(!alive)return;
           session.queue={...session.queue,...latest};
           cache(cacheKey,session.items);
           publish(Object.keys(session.queue).length?"pending":"synced");
         }
       }catch{publish("local")}
       finally{flushing=false}
     }
     flushRef.current=()=>{void flush()};
     stop=onSnapshot(ref,{includeMetadataChanges:true},snap=>{
       if(!alive)return;
       if(snap.metadata.fromCache||snap.metadata.hasPendingWrites){if(!remoteReady)publish(Object.keys(session.queue).length?"pending":"local");return;}
       const remote=clean(snap.data()?.entries);
       session.items=remote;
       const missing=Object.fromEntries(Object.entries(old).filter(([k])=>!Object.prototype.hasOwnProperty.call(remote,k)&&!session.queue[k]));
       if(!imported&&Object.keys(missing).length){
         imported=true;
         session.items={...missing,...remote};
         publish("pending");
         void runTransaction(db,async tx=>{
           if(!currentUser(uid))throw Error("Account changed");
           const existing=clean((await tx.get(ref)).data()?.entries);
           const add=Object.fromEntries(Object.entries(missing).filter(([k])=>!Object.prototype.hasOwnProperty.call(existing,k)));
           if(Object.keys(add).length)tx.set(ref,{entries:add,updatedAt:serverTimestamp()},{merge:true});
           return {...add,...existing};
         }).then(result=>{if(!alive)return;session.items=result;cache(cacheKey,result);remoteReady=true;publish(Object.keys(session.queue).length?"pending":"synced");void flush()}).catch(()=>{if(alive){imported=false;publish("local")}});
         return;
       }
       cache(cacheKey,remote);
       remoteReady=true;
       publish(Object.keys(session.queue).length?"pending":"synced");
       void flush();
     },()=>{remoteReady=false;publish("local")});
     const retry=()=>{void flush()};
     const otherTab=(event:StorageEvent)=>{if(event.key!==queueKey&&event.key!==cacheKey)return;session.queue=pending(queueKey);session.items={...old,...clean(read(cacheKey))};publish(Object.keys(session.queue).length?"pending":remoteReady?"synced":"local");};
     window.addEventListener("storage",otherTab);
     window.addEventListener("online",retry);window.addEventListener("focus",retry);
     return()=>{alive=false;stop();window.removeEventListener("online",retry);window.removeEventListener("focus",retry);window.removeEventListener("storage",otherTab);flushRef.current=()=>{}};
   }catch{publish("local");return()=>{alive=false;stop();flushRef.current=()=>{}}}
 },[key,uid,refId]);
 function write(changes:Items){
   const session=active.current;
   if(!session||session.key!==key||!key)return false;
   const next=clean(changes);
   if(!Object.keys(next).length)return false;
   session.queue={...session.queue,...pending(key+":pending")};
   for(const [k,value] of Object.entries(next))session.queue[k]={value,token:crypto.randomUUID()};
   const saved=cache(key+":pending",session.queue);
   setState({key,items:overlay(session.items,session.queue),status:"pending"});
   flushRef.current();
   return saved;
 }
 return {items:state.key===key?state.items:{},status:state.key===key?state.status:"loading" as Status,write};
}
