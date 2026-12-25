"use client";
import {useEffect,useState} from "react";
import type {User} from "firebase/auth";
import {getFirebaseApp} from "../../lib/firebase/client";
const storageKey=(uid:string)=>"passdaily:push-device:"+uid;
function deviceId(uid:string){try{return localStorage.getItem(storageKey(uid))||""}catch{return ""}}
async function api(user:User,body?:Record<string,unknown>){const id=deviceId(user.uid),r=await fetch("/api/push"+(body?"":"?device="+encodeURIComponent(id)),{method:body?"POST":"GET",headers:{Authorization:"Bearer "+await user.getIdToken(),...(body?{"Content-Type":"application/json"}:{})},body:body?JSON.stringify(body):undefined,cache:"no-store"});const d=await r.json();if(!r.ok)throw Error(d.error||"Device setting could not be updated.");return d}
export async function disableDevicePush(user:User){const id=deviceId(user.uid);if(!id)return;await api(user,{action:"disable",id});try{localStorage.removeItem(storageKey(user.uid))}catch{};try{const m=await import("firebase/messaging");if(await m.isSupported())await m.deleteToken(m.getMessaging(getFirebaseApp()))}catch{}}
export default function PushSettings({user}:{user:User}){
 const [enabled,setEnabled]=useState(false),[available,setAvailable]=useState(false),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 useEffect(()=>{let active=true;api(user).then(d=>{if(active){setAvailable(d.available===true);setEnabled(d.enabled===true);setReady(true)}}).catch(()=>{if(active){setReady(true);setMessage("Device settings are temporarily unavailable.")}});return()=>{active=false}},[user.uid]);
 async function enable(){if(!available||busy)return;setBusy(true);setMessage("");try{
  if(!("Notification" in window)||!("serviceWorker" in navigator))throw Error("This browser does not support mobile reminders. On iPhone, install PASS Daily on the Home Screen first.");
  if(Notification.permission!=="granted"&&await Notification.requestPermission()!=="granted")throw Error("Notification permission was not granted.");
  const m=await import("firebase/messaging");if(!await m.isSupported())throw Error("This browser does not support mobile messaging.");
  const reg=await navigator.serviceWorker.register("/sw.js",{scope:"/"});await navigator.serviceWorker.ready;
  const key=process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;if(!key)throw Error("Mobile reminders are not configured yet.");
  const token=await m.getToken(m.getMessaging(getFirebaseApp()),{vapidKey:key,serviceWorkerRegistration:reg});if(!token)throw Error("Could not register this device.");
  const data=await api(user,{action:"enable",token});try{localStorage.setItem(storageKey(user.uid),data.id)}catch{await api(user,{action:"disable",id:data.id});throw Error("Please allow local storage to manage device preferences.")}setEnabled(true);setMessage("Reading reminders are enabled on this device.");
 }catch(e){setMessage(e instanceof Error?e.message:"Unable to enable reminders.")}finally{setBusy(false)}}
 async function disable(){setBusy(true);setMessage("");try{await disableDevicePush(user);setEnabled(false);setMessage("Mobile reminders are off on this device.")}catch{setMessage("Could not turn off reminders. Try again or revoke notification permission in your browser.")}finally{setBusy(false)}}
 return <section className="push-settings"><h3>Mobile Reading Reminders</h3><p>Optional device notifications for group reading encouragement at two or seven overdue reading days and scheduled catch-up days. No daily broadcast or private information on the lock screen.</p>{!ready?<p>Checking device settings…</p>:enabled?<button className="button" type="button" disabled={busy} onClick={()=>void disable()}>Turn Off on This Device</button>:available?<button className="button button-primary" type="button" disabled={busy} onClick={()=>void enable()}>Enable on This Device</button>:<p className="community-muted">Mobile reminders are prepared but not yet activated.</p>}<p role="status">{message}</p></section>;
}
