import {NextRequest} from "next/server";
import {createHash} from "node:crypto";
import {FieldValue} from "firebase-admin/firestore";
import {memberIdentity,memberResponse,memberFailure,MemberError} from "../../../lib/member-admin-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const available=()=>process.env.VERCEL_ENV==="production"&&process.env.PUSH_ENABLED==="true"&&!!process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
export async function GET(req:NextRequest){
 try{const {db,identity}=await memberIdentity(req);const id=req.nextUrl.searchParams.get("device");const active=id&&/^[a-f0-9]{64}$/.test(id)?(await db.doc("pushDevices/"+id).get()).data():null;return memberResponse({available:available(),enabled:active?.uid===identity.uid&&active?.active===true})}catch(e){return memberFailure(e)}
}
export async function POST(req:NextRequest){
 try{const {db,identity}=await memberIdentity(req);if(process.env.VERCEL_ENV!=="production")throw new MemberError(503,"Device settings are available on the live site.");
  const raw=await req.text();if(raw.length>4096)throw new MemberError(400,"Invalid device request.");
  const b=JSON.parse(raw);if(b?.action==="disable"){
   if(typeof b.id!=="string"||!/^[a-f0-9]{64}$/.test(b.id))throw new MemberError(400,"Invalid device.");
   const ref=db.doc("pushDevices/"+b.id);await db.runTransaction(async tx=>{const d=await tx.get(ref);if(d.data()?.uid===identity.uid)tx.delete(ref)});return memberResponse({ok:true});
  }
  if(!available())throw new MemberError(503,"Mobile reminders are not open yet.");
  if(b?.action!=="enable"||typeof b.token!=="string"||b.token.length<30||b.token.length>2048||!/^[A-Za-z0-9_:\-.]+$/.test(b.token))throw new MemberError(400,"Invalid push registration.");
  const id=createHash("sha256").update(b.token).digest("hex"),ref=db.doc("pushDevices/"+id),limitRef=db.doc("pushRegistrationLimits/"+identity.uid);
  await db.runTransaction(async tx=>{const [prior,limit]=await Promise.all([tx.get(ref),tx.get(limitRef)]);const now=Date.now(),day=new Date(now).toISOString().slice(0,10),data=limit.data();const count=data?.day===day?Number(data.count)||0:0;if(count>=5)throw new MemberError(429,"Please try registering this device tomorrow.");tx.set(limitRef,{day,count:count+1,updatedAt:FieldValue.serverTimestamp()});if(prior.data()?.uid===identity.uid)tx.set(ref,{active:true,token:b.token,uid:identity.uid,updatedAt:FieldValue.serverTimestamp()},{merge:true});else tx.set(ref,{active:true,token:b.token,uid:identity.uid,updatedAt:FieldValue.serverTimestamp(),lastAttemptMs:0,milestones:{}});});
  return memberResponse({ok:true,id});
 }catch(e){return memberFailure(e)}
}
