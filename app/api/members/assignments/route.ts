import {NextRequest} from "next/server";
import {randomUUID} from "node:crypto";
import {FieldValue,type Firestore} from "firebase-admin/firestore";
import {memberIdentity,memberResponse,memberFailure,MemberError,validId,validUid} from "../../../../lib/member-admin-server";
import {brandedEmail} from "../../../../lib/branded-email";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=30;
type Appointment={uid:string;programme:string;unit:string;role:"Reader"|"Team Leader"|"Batch Leader"|"Platoon Leader"};
const roles={teams:"Team Leader",batches:"Batch Leader",platoons:"Platoon Leader"} as const;
async function reserveNotice(db:Firestore,uid:string){
 const date=new Date().toISOString().slice(0,10),global=db.doc("assignmentMailBudget/"+date),person=db.doc("assignmentMailRecipients/"+uid+"-"+date);
 return db.runTransaction(async tx=>{
  const [g,p]=await Promise.all([tx.get(global),tx.get(person)]);
  if((g.data()?.attempts||0)>=20||(p.data()?.attempts||0)>=3)return false;
  tx.set(global,{attempts:FieldValue.increment(1),updatedAt:FieldValue.serverTimestamp()},{merge:true});
  tx.set(person,{attempts:FieldValue.increment(1),updatedAt:FieldValue.serverTimestamp()},{merge:true});
  return true;
 });
}
export async function POST(req:NextRequest){
 try{
  if(process.env.VERCEL_ENV!=="production")throw new MemberError(503,"Assignment management is available on the live site.");
  const {auth,db,identity}=await memberIdentity(req,true);
  const body=await req.json().catch(()=>null);
  if(!body||!validId(body.groupId)||!["team","role"].includes(body.kind))throw new MemberError(400,"Invalid assignment.");
  const groupId=body.groupId as string,kind=body.kind as "team"|"role";
  const celebrationId=randomUUID();
  const uid=body.uid,unitId=body.unitId,unitType=body.unitType;
  if(kind==="team"&&(!validUid(uid)||(unitId!==""&&!validId(unitId))))throw new MemberError(400,"Invalid team assignment.");
  if(kind==="role"&&(!["teams","batches","platoons"].includes(unitType)||!validId(unitId)||(uid!==""&&!validUid(uid))))throw new MemberError(400,"Invalid leadership appointment.");
  const result=await db.runTransaction(async tx=>{
   const groupRef=db.doc("groups/"+groupId);
   const unitRef=unitId?db.doc("groups/"+groupId+"/"+(kind==="team"?"teams":unitType)+"/"+unitId):null;
   const target=kind==="team"?db.doc("groups/"+groupId+"/assignments/"+uid):unitRef!;
   const enrollment=uid?db.doc("users/"+uid+"/enrollments/group-"+groupId):null;
   const [role,group,old,unit,enrolled]=await Promise.all([
    tx.get(db.doc("programLeadership/"+identity.uid)),tx.get(groupRef),tx.get(target),
    unitRef?tx.get(unitRef):Promise.resolve(null),enrollment?tx.get(enrollment):Promise.resolve(null)
   ]);
   if(role.data()?.role!=="director")throw new MemberError(403,"Director access required.");
   const g=group.data(),u=unit?.data(),e=enrolled?.data();
   if(!g||typeof g.title!=="string")throw new MemberError(404,"Programme not found.");
   if(uid&&(!e||e.mode!=="group"||e.groupId!==groupId||e.planId!==g.planId))throw new MemberError(409,"The reader must be enrolled in this programme.");
   if(unitId&&(!u||typeof u.name!=="string"))throw new MemberError(404,"Team or leadership unit not found.");
   const previousUid=kind==="role"&&validUid(old.data()?.leaderUid)?old.data()!.leaderUid as string:"";
   if(kind==="team"&&(!unitId&&!old.exists||unitId&&old.data()?.teamId===unitId))return {changed:false,appointment:null};
   if(kind==="role"&&old.data()?.leaderUid===uid)return {changed:false,appointment:null};

   // Queue the one-time welcome in the same transaction as the authoritative assignment.
   // The reader can claim their own queued notices, but this data grants no permissions.
   const slot=kind==="team"?"team:"+groupId:"role:"+groupId+":"+unitType+":"+unitId;
   const noticeUids=Array.from(new Set([uid,previousUid].filter((v):v is string=>validUid(v))));
   const noticeRefs=noticeUids.map(person=>db.doc("users/"+person+"/privateSync/assignment-celebrations"));
   const notices=await Promise.all(noticeRefs.map(ref=>tx.get(ref)));
   const appointment=uid&&unitId?{uid,programme:g.title,unit:u!.name,role:kind==="team"?"Reader":roles[unitType as keyof typeof roles]} as Appointment:null;
   if(kind==="team"){
    if(!unitId)tx.delete(target);
    else tx.set(target,{teamId:unitId,teamName:u!.name,updatedAt:FieldValue.serverTimestamp()});
   }else tx.update(target,{leaderUid:uid,updatedAt:FieldValue.serverTimestamp()});

   for(let i=0;i<noticeRefs.length;i++){
    const current=notices[i].data()?.entries;
    const entries:Record<string,unknown>=current&&typeof current==="object"&&!Array.isArray(current)?{...current}:{};
    // Superseded or removed appointments must not produce a stale celebration.
    delete entries[slot];
    if(appointment&&noticeUids[i]===uid){
      entries[slot]={id:celebrationId,groupId,programme:appointment.programme,unit:appointment.unit,role:appointment.role,createdAtMs:Date.now()};
    }
    // Keep this small even if a reader has not visited for an extended period.
    const ordered=Object.entries(entries).sort((a,b)=>Number((b[1] as {createdAtMs?:number})?.createdAtMs||0)-Number((a[1] as {createdAtMs?:number})?.createdAtMs||0));
    if(notices[i].exists||appointment&&noticeUids[i]===uid)tx.set(noticeRefs[i],{entries:Object.fromEntries(ordered.slice(0,100)),updatedAt:FieldValue.serverTimestamp()});
   }
   return {changed:true,appointment};
  });
  if(!result.changed)return memberResponse({message:"No changes needed."});
  if(!result.appointment)return memberResponse({message:"Assignment updated. The reader dashboard reflects the change."});
  const a=result.appointment;
  // Assignment and dashboard update are durable even when the mail provider rejects delivery.
  try{
   const key=process.env.RESEND_API_KEY,from=process.env.REMINDER_FROM_EMAIL;
   if(!key||!from)return memberResponse({message:"Assignment saved. Email service is unavailable; the dashboard is updated."});
   const reader=await auth.getUser(a.uid);
   if(reader.disabled||!reader.emailVerified||!reader.email)return memberResponse({message:"Assignment saved. No verified email was available; the dashboard is updated."});
   if(!await reserveNotice(db,a.uid))return memberResponse({message:"Assignment saved. Email limit reached; the dashboard is updated."});
   const subject=a.role==="Reader"?"Welcome to your PASS Daily team":"Your PASS Daily leadership appointment";
   const email=brandedEmail({
    heading:subject,
    paragraphs:a.role==="Reader"?["We are delighted to welcome you to Team "+a.unit+" in "+a.programme+". You are not walking alone; your team is here to encourage and support you as you grow in God's Word.","You can find your team assignment in My Growth. May your journey be fruitful and full of grace."]:["You have been appointed as "+a.role+" for "+a.unit+" in "+a.programme+". Thank you for serving and encouraging others on their spiritual growth journey.","Your leadership dashboard is available from My Growth. Please connect with your programme director for guidance and next steps."],
    action:"journey"
   });
   const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":"passdaily-assignment-"+randomUUID()},body:JSON.stringify({from,to:[reader.email],subject:"PASS Daily | "+subject,...email}),signal:AbortSignal.timeout(8000)});
   if(!response.ok)return memberResponse({message:"Assignment saved. The email provider did not accept the notification; the dashboard is updated."});
   return memberResponse({message:"Assignment saved. Notification accepted for email delivery; the reader dashboard is updated."});
  }catch{return memberResponse({message:"Assignment saved. Email delivery could not be confirmed; the reader dashboard is updated."});}
 }catch(error){return memberFailure(error)}
}
