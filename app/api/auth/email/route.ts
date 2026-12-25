import {after,NextRequest,NextResponse} from "next/server";
import {createHmac,randomUUID} from "node:crypto";
import {isIP} from "node:net";
import {cert,getApps,initializeApp} from "firebase-admin/app";
import {getAuth,type UserRecord} from "firebase-admin/auth";
import {getAppCheck} from "firebase-admin/app-check";
import {getFirestore,FieldValue,Timestamp,type Firestore} from "firebase-admin/firestore";
import {brandedEmail} from "../../../../lib/branded-email";

export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=30;
const origins=new Set(["https://www.passdaily.org","https://passdaily.org","https://passdaily.vercel.app"]);
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store","Vary":"Authorization"}});
const DAY=86400000;
type Kind="verify"|"reset";
type Phase="config"|"auth-app"|"counter-app"|"verify-token"|"lookup"|"request-limit"|"send-limit"|"generate-link"|"check-link"|"render"|"provider";
class DeliveryError extends Error{
  constructor(public phase:Phase, public category:string){super("Account email delivery failed");}
}
function errorCategory(error:unknown){
  if(error instanceof DeliveryError)return error.category;
  if(typeof error==="object"&&error&&"code" in error){
    const code=error.code;
    if(typeof code==="number"&&Number.isInteger(code)&&code>=0&&code<=16)return "grpc-"+code;
    if(typeof code==="string"&&/^auth\/[a-z0-9-]{1,60}$/.test(code))return code;
  }
  return error instanceof SyntaxError?"invalid-json":error instanceof TypeError?"type-error":"other";
}
async function step<T>(phase:Phase,fn:()=>T|Promise<T>):Promise<T>{
  try{return await fn();}catch(error){if(error instanceof DeliveryError)throw error;throw new DeliveryError(phase,errorCategory(error));}
}
function report(error:unknown,phase:Phase){
  console.error("PASS Daily auth mail request failed",JSON.stringify({phase:error instanceof DeliveryError?error.phase:phase,category:errorCategory(error)}));
}
function appFrom(name:string,raw:string|undefined){
  if(!raw)throw Error("Service configuration missing");
  const account=JSON.parse(raw);
  if(account.project_id!==process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID)throw new DeliveryError(name==="passdaily-auth-mail"?"auth-app":"counter-app","project-mismatch");
  return getApps().find(a=>a.name===name)||initializeApp({credential:cert(account),projectId:account.project_id},name);
}
const normalEmail=(value:unknown)=>typeof value==="string"&&value.trim().length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())?value.trim().toLowerCase():"";
function id(secret:string,kind:string,raw:string){
  return createHmac("sha256",secret).update(kind+"\0"+raw).digest("hex");
}
// Persist reservations before any lookup or send; no recipient emails or IPs are stored.
async function reserveRequest(db:Firestore,secret:string,email:string,ip:string,now:number){
  const day=new Date(now).toISOString().slice(0,10);
  const refs=[db.doc("authMailLimits/request-"+day),db.doc("authMailLimits/ip-"+id(secret,"ip",ip)+"-"+day),db.doc("authMailLimits/recipient-"+id(secret,"email",email))];
  return db.runTransaction(async tx=>{
    const [all,network,recipient]=await Promise.all(refs.map(ref=>tx.get(ref)));
    const rc=recipient.data(), count=rc?.day===day?Number(rc.count||0):0;
    if(Number(all.data()?.count||0)>=200||Number(network.data()?.count||0)>=20||count>=3||now-Number(rc?.lastAttemptMs||0)<60000)return false;
    const expiresAt=Timestamp.fromMillis(now+3*DAY);
    tx.set(refs[0],{count:FieldValue.increment(1),expiresAt},{merge:true});
    tx.set(refs[1],{count:FieldValue.increment(1),expiresAt},{merge:true});
    tx.set(refs[2],{day,count:count+1,lastAttemptMs:now,expiresAt},{merge:true});
    return true;
  });
}
async function reserveSend(db:Firestore,now:number){
  const day=new Date(now).toISOString().slice(0,10),ref=db.doc("authMailLimits/send-"+day);
  return db.runTransaction(async tx=>{
    const snap=await tx.get(ref);
    if(Number(snap.data()?.count||0)>=40)return false;
    tx.set(ref,{count:FieldValue.increment(1),expiresAt:Timestamp.fromMillis(now+3*DAY)},{merge:true});
    return true;
  });
}
function checkedLink(link:string,kind:Kind){
  const u=new URL(link);
  const project=process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if(u.protocol!=="https:"||u.username||u.password)throw new DeliveryError("check-link","invalid-protocol");
  if(u.host!==project+".firebaseapp.com"&&u.host!==project+".web.app")throw new DeliveryError("check-link","unexpected-host");
  if(u.pathname!=="/__/auth/action")throw new DeliveryError("check-link","unexpected-path");
  if(u.searchParams.get("mode")!==(kind==="verify"?"verifyEmail":"resetPassword"))throw new DeliveryError("check-link","unexpected-mode");
  if(!u.searchParams.get("oobCode"))throw new DeliveryError("check-link","missing-action-code");
  return link;
}
async function deliver(db:Firestore,auth:ReturnType<typeof getAuth>,user:UserRecord,kind:Kind,key:string,from:string){
  if(user.disabled||!user.email||(kind==="verify"?user.emailVerified:!user.providerData.some(p=>p.providerId==="password")))return "ineligible";
  if(!await step("send-limit",()=>reserveSend(db,Date.now())))return "limited";
  // Firebase generates and validates the single-use code. Never return it to the client.
  const destination=user.email;
  const rawLink=await step("generate-link",()=>kind==="verify"?auth.generateEmailVerificationLink(destination):auth.generatePasswordResetLink(destination));
  const link=await step("check-link",()=>checkedLink(rawLink,kind));
  const verification=kind==="verify";
  const email=await step("render",()=>brandedEmail({
    heading:verification?"Verify your email":"Reset your password",
    paragraphs:verification?["Thank you for joining PASS Daily. Please verify your email address to activate your account and continue your spiritual growth journey.","If you did not create this account, you can safely ignore this message."]:["A password reset was requested for your PASS Daily account. Use the secure link below to choose a new password.","If you did not request a password reset, you can ignore this message. Your password will remain unchanged."],
    action:kind,securityLink:link
  }));
  const response=await step("provider",()=>fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":"passdaily-auth-"+randomUUID()},body:JSON.stringify({from,to:[user.email],subject:verification?"PASS Daily | Verify your email":"PASS Daily | Reset your password",...email}),signal:AbortSignal.timeout(8000)}));
  if(!response.ok)throw new DeliveryError("provider","http-"+response.status);
  return "accepted";
}
export async function POST(req:NextRequest){
  // Remain on the native Firebase flow unless the owner has explicitly enabled this service.
  if(process.env.VERCEL_ENV!=="production"||process.env.AUTH_MAIL_ENABLED!=="true")return reply({status:"native"});
  try{
    if(!origins.has(req.headers.get("origin")||""))return reply({error:"Request not allowed."},403);
    if(!req.headers.get("content-type")?.includes("application/json"))return reply({error:"Invalid request."},400);
    const raw=await req.text();
    if(raw.length>1024)return reply({error:"Invalid request."},400);
    let body:unknown;try{body=JSON.parse(raw)}catch{return reply({error:"Invalid request."},400)}
    if(!body||typeof body!=="object"||!("kind" in body)||(body.kind!=="verify"&&body.kind!=="reset"))return reply({error:"Invalid request."},400);
    const kind=body.kind as Kind;
    if(kind==="reset"&&process.env.AUTH_MAIL_RESET_ENABLED!=="true")return reply({status:"native"});
    const key=process.env.RESEND_API_KEY,from=process.env.REMINDER_FROM_EMAIL,secret=process.env.AUTH_MAIL_RATE_SECRET;
    if(!key||!from||!secret||secret.length<32)throw new DeliveryError("config","missing-setting");
    const app=await step("auth-app",()=>appFrom("passdaily-auth-mail",process.env.FIREBASE_AUTH_MAIL_SERVICE_ACCOUNT)),auth=getAuth(app);
    const db=await step("counter-app",()=>getFirestore(appFrom("passdaily-reminders",process.env.FIREBASE_REMINDER_SERVICE_ACCOUNT)));
    const ip=req.headers.get("x-vercel-forwarded-for")||"";
    if(!isIP(ip))return reply({error:"Request not allowed."},403);
    if(kind==="verify"){
      const header=req.headers.get("authorization")||"";
      if(!header.startsWith("Bearer ")||header.length>10000)return reply({error:"Sign in again to continue."},401);
      const token=await auth.verifyIdToken(header.slice(7),true).catch(error=>{report(error,"verify-token");return null;});
      if(!token)return reply({error:"Sign in again to continue."},401);
      const user=await step("lookup",()=>auth.getUser(token.uid));
      const email=normalEmail(user.email);
      if(user.disabled||!email||normalEmail(token.email)!==email)return reply({error:"Sign in again to continue."},403);
      if(user.emailVerified)return reply({status:"verified"});
      if(!await step("request-limit",()=>reserveRequest(db,secret,email,ip,Date.now())))return reply({error:"Please wait before requesting another email."},429);
      const result=await deliver(db,auth,user,kind,key,from);
      if(result!=="accepted")return reply({error:"Please wait before requesting another email."},429);
      return reply({status:"accepted"});
    }
    // The unauthenticated reset flow is never enabled without App Check.
    const appToken=req.headers.get("x-firebase-appcheck")||"";
    if(!appToken||appToken.length>10000)return reply({error:"Could not verify this request. Refresh and try again."},403);
    const claims=await getAppCheck(app).verifyToken(appToken).catch(()=>null);
    if(!claims||claims.appId!==process.env.NEXT_PUBLIC_FIREBASE_APP_ID)return reply({error:"Could not verify this request. Refresh and try again."},403);
    const email=normalEmail("email" in body?body.email:null);
    if(!email)return reply({error:"Enter a valid email address."},400);
    // Return the same response whether or not the account exists, is disabled or uses a social provider.
    // All user-specific lookups and sends occur after the response to avoid leaking account existence through timing.
    if(await step("request-limit",()=>reserveRequest(db,secret,email,ip,Date.now()))){
      after(async()=>{
        try{const user=await auth.getUserByEmail(email);await deliver(db,auth,user,"reset",key,from);}
        catch(error){if(!(typeof error==="object"&&error&&"code" in error&&error.code==="auth/user-not-found"))report(error,"lookup");}
      });
    }
    return reply({status:"requested"});
  }catch(error){
    // Never log emails, credentials, action codes or provider response bodies.
    report(error,"config");
    return reply({error:"Email delivery is temporarily unavailable. Please try again later."},503);
  }
}
