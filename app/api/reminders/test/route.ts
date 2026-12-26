import {brandedEmail} from "../../../../lib/branded-email";
import {NextRequest} from "next/server";
import {randomUUID} from "node:crypto";
import {cert,getApps,initializeApp} from "firebase-admin/app";
import {getAuth} from "firebase-admin/auth";
import {getFirestore,FieldPath,FieldValue} from "firebase-admin/firestore";
import {memberIdentity,memberResponse,MemberError,memberFailure} from "../../../../lib/member-admin-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=30;

// Director-only summary. No recipient identifiers, email contents or credentials.
export async function GET(req:NextRequest){
  try{
    const {db}=await memberIdentity(req,true);
    const enabled=process.env.VERCEL_ENV==="production"&&process.env.REMINDERS_ENABLED==="true";
    const configured=!!(process.env.RESEND_API_KEY&&process.env.REMINDER_FROM_EMAIL&&process.env.FIREBASE_REMINDER_SERVICE_ACCOUNT&&process.env.CRON_SECRET);
    const data=(await db.doc("reminderMaintenance/emailCursor").get()).data()?.lastRun;
    const count=(value:unknown)=>typeof value==="number"&&Number.isInteger(value)&&value>=0?value:0;
    const completedAt=typeof data?.completedAt?.toDate==="function"?data.completedAt.toDate().toISOString():null;
    return memberResponse({enabled,configured,lastRun:completedAt?{completedAt,checked:count(data.checked),attempted:count(data.attempted),accepted:count(data.accepted),failed:count(data.failed),limited:data.limited===true}:null});
  }catch(error){return memberFailure(error)}
}

export async function POST(req:NextRequest){
  try{
    const {identity}=await memberIdentity(req,true);
    if(process.env.VERCEL_ENV!=="production")return memberResponse({error:"Email tests are available only on the live site."},503);
    const key=process.env.RESEND_API_KEY,from=process.env.REMINDER_FROM_EMAIL,raw=process.env.FIREBASE_REMINDER_SERVICE_ACCOUNT;
    if(!key||!from||!raw)return memberResponse({error:"Email service configuration is incomplete."},503);
    let app;
    try{
      const credentials=JSON.parse(raw);
      if(credentials.project_id!==process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID)throw Error("Project mismatch");
      app=getApps().find(a=>a.name==="passdaily-reminders")||initializeApp({credential:cert(credentials)},"passdaily-reminders");
    }catch{return memberResponse({error:"Reminder service account configuration is invalid."},503)}
    const db=getFirestore(app),auth=getAuth(app);
    const reader=await auth.getUser(identity.uid);
    if(reader.disabled||!reader.emailVerified||!reader.email||reader.email!==identity.email)throw new MemberError(403,"Sign in again with a verified email address.");
    // Check that the reminder service identity can read the actual collection-group index.
    // No enrollment content is returned or changed by this test.
    await db.collectionGroup("enrollments").where("mode","==","group").orderBy(FieldPath.documentId()).limit(1).get();
    const now=Date.now(),day=new Date(now).toISOString().slice(0,10);
    const budget=db.doc("reminderTestBudget/"+day),result=db.doc("reminderTestResults/"+randomUUID());
    await db.runTransaction(async tx=>{
      const [b,role]=await Promise.all([tx.get(budget),tx.get(db.doc("programLeadership/"+identity.uid))]);
      if(role.data()?.role!=="director")throw new MemberError(403,"Director access required.");
      if((b.data()?.attempts||0)>=5)throw new MemberError(429,"The daily email test limit has been reached. Try tomorrow.");
      if(now-(b.data()?.lastAttemptMs||0)<60000)throw new MemberError(429,"Please wait at least one minute before another test.");
      tx.set(budget,{attempts:FieldValue.increment(1),lastAttemptMs:now,updatedAt:FieldValue.serverTimestamp()},{merge:true});
      tx.set(result,{directorUid:identity.uid,status:"reserved",createdAt:FieldValue.serverTimestamp()});
    });
    let response:Response;
    try{
      response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":"passdaily-test-"+result.id},body:JSON.stringify({from,to:[reader.email],subject:"PASS Daily | Email delivery test",...brandedEmail({heading:"Email delivery test",paragraphs:["This is a private PASS Daily email delivery test you requested in the Leadership Dashboard. No readers have received this message.","If you received it, our branded sender is reaching your inbox."],action:"home"})}),signal:AbortSignal.timeout(8000)});
    }catch{
      await result.set({status:"unknown",updatedAt:FieldValue.serverTimestamp()},{merge:true});
      return memberResponse({error:"The email provider did not confirm the request. Check your inbox and Resend logs before retrying."},502);
    }
    if(!response.ok){
      await result.set({status:"rejected",providerStatus:response.status,updatedAt:FieldValue.serverTimestamp()},{merge:true});
      return memberResponse({error:"Resend rejected the test (HTTP "+response.status+"). Check the sender domain, API key and Resend logs."},502);
    }
    await result.set({status:"accepted",updatedAt:FieldValue.serverTimestamp()},{merge:true});
    return memberResponse({status:"accepted",message:"Resend accepted your test email. Check your inbox and spam folder; acceptance is not proof of delivery."});
  }catch(error){return memberFailure(error)}
}
