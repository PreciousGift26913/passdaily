"use client";
import {sendEmailVerification,sendPasswordResetEmail,type User,type Auth} from "firebase/auth";
import {getFirebaseApp} from "./firebase/client";
import type {AppCheck} from "firebase/app-check";

let appCheck:AppCheck|undefined;
async function secureRequest(kind:"verify"|"reset",email?:string,user?:User){
  const headers:Record<string,string>={"Content-Type":"application/json"};
  if(user)headers.Authorization="Bearer "+await user.getIdToken();
  if(kind==="reset"){
    const key=process.env.NEXT_PUBLIC_AUTH_MAIL_APP_CHECK_KEY;
    if(!key)return "native";
    try{
      const sdk=await import("firebase/app-check");
      appCheck=appCheck||sdk.initializeAppCheck(getFirebaseApp(),{provider:new sdk.ReCaptchaEnterpriseProvider(key),isTokenAutoRefreshEnabled:false});
      headers["X-Firebase-AppCheck"]=(await sdk.getToken(appCheck)).token;
    }catch{throw {code:"auth-mail/attestation"};}
  }
  const response=await fetch("/api/auth/email",{method:"POST",headers,body:JSON.stringify({kind,...(kind==="reset"?{email}:{} )}),cache:"no-store"});
  const result=await response.json().catch(()=>null);
  if(response.ok&&result?.status==="native")return "native";
  if(response.status===429)throw {code:"auth/too-many-requests"};
  if(!response.ok)throw {code:"auth-mail/unavailable"};
  if(result?.status!=="accepted"&&result?.status!=="requested"&&result?.status!=="verified")throw {code:"auth-mail/unavailable"};
  return result.status as "accepted"|"requested"|"verified";
}
export async function requestAccountVerification(user:User){
  const result=await secureRequest("verify",undefined,user);
  if(result==="native")await sendEmailVerification(user);
  return result;
}
export async function requestAccountReset(auth:Auth,email:string){
  const result=await secureRequest("reset",email);
  if(result==="native")await sendPasswordResetEmail(auth,email);
}
