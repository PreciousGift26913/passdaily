"use client";
import {useEffect} from "react";
export type InstallPrompt=Event&{prompt():Promise<void>;userChoice:Promise<{outcome:"accepted"|"dismissed"}>};
declare global{interface Window{passDailyInstallPrompt?:InstallPrompt}}
export default function PwaBootstrap(){
 useEffect(()=>{
  const capture=(event:Event)=>{event.preventDefault();window.passDailyInstallPrompt=event as InstallPrompt;window.dispatchEvent(new Event("passdaily-install-ready"))};
  const installed=()=>{delete window.passDailyInstallPrompt;window.dispatchEvent(new Event("passdaily-install-ready"))};
  window.addEventListener("beforeinstallprompt",capture);window.addEventListener("appinstalled",installed);
  if("serviceWorker" in navigator&&window.isSecureContext&&["www.passdaily.org","passdaily.org","passdaily.vercel.app"].includes(location.hostname)){
   const register=()=>navigator.serviceWorker.register("/sw.js",{scope:"/",updateViaCache:"none"}).catch(()=>{});
   if(document.readyState==="complete")void register();else window.addEventListener("load",register,{once:true});
   return()=>{window.removeEventListener("beforeinstallprompt",capture);window.removeEventListener("appinstalled",installed);window.removeEventListener("load",register)};
  }
  return()=>{window.removeEventListener("beforeinstallprompt",capture);window.removeEventListener("appinstalled",installed)};
 },[]);return null;
}
