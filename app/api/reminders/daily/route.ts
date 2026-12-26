import {deliverPushReminders} from "../../../../lib/push-reminders";
import {brandedEmail} from "../../../../lib/branded-email";
import { NextRequest,NextResponse } from "next/server";
import { createHash,timingSafeEqual } from "node:crypto";
import { cert,getApps,initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore,FieldValue,FieldPath,type DocumentData,type QueryDocumentSnapshot } from "firebase-admin/firestore";
import { dateForDay,dateInZone,validDate,validZone } from "../../../../lib/reading-journeys";
import { getPlan } from "../../../the-word/journey-plans";
import { chooseReminder,recordReminder,type ReminderReason,type ReminderState } from "../../../../lib/reminder-policy";

export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=60;
const DAY=86400000;
function reply(data:unknown,status=200){return NextResponse.json(data,{status,headers:{"Cache-Control":"no-store"}});}
function authorized(req:NextRequest){
  const secret=process.env.CRON_SECRET;
  if(!secret||secret.length<32)return false;
  const expected=Buffer.from("Bearer "+secret),actual=Buffer.from(req.headers.get("authorization")||"");
  return actual.length===expected.length&&timingSafeEqual(actual,expected);
}
function admin(){
  const raw=process.env.FIREBASE_REMINDER_SERVICE_ACCOUNT;
  if(!raw)throw new Error("Missing service account");
  const account=JSON.parse(raw);
  if(account.project_id!==process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID)throw new Error("Unexpected Firebase project");
  const app=getApps().find(a=>a.name==="passdaily-reminders")||initializeApp({credential:cert(account)},"passdaily-reminders");
  return {db:getFirestore(app),auth:getAuth(app)};
}
function schedule(data:DocumentData,group:DocumentData|undefined,now:Date){
  if(!group||group.published!==true||data.mode!=="group"||data.planId!==group.planId||
    data.startDate!==group.startDate||data.timeZone!==group.timeZone||!validDate(group.startDate)||!validZone(group.timeZone))return null;
  const plan=getPlan(group.planId);
  if(!plan||!Number.isInteger(data.completedDays)||data.completedDays<0||data.completedDays>plan.days.length)return null;
  const date=dateInZone(now,group.timeZone),end=dateForDay(group.startDate,plan.days.length,plan.daysPerWeek);
  if(date<group.startDate||Date.parse(date)-Date.parse(end)>7*DAY)return null;
  const due=plan.days.filter(d=>dateForDay(group.startDate,d.day,plan.daysPerWeek)<date).length;
  // Match the actual plan rhythm; for Monday starts, every seventh day is Sunday.
  const catchUp=plan.daysPerWeek===6&&date<=new Date(Date.parse(end)+DAY).toISOString().slice(0,10)&&
    (Date.parse(date)-Date.parse(group.startDate))/DAY%7===6;
  return {date,behind:Math.max(0,due-data.completedDays),catchUp,title:typeof group.title==="string"?group.title.slice(0,120):plan.title};
}
function email(reason:ReminderReason,title:string,behind:number){
  const intro=reason==="seven-days"?"We noticed that you may need a little extra support with your reading journey. Please reach out to your team leader if you would like help getting back on track.":reason==="two-days"?"You are a little behind the planned reading schedule. Take a moment to pick up where you left off. Small steps make a difference.":"Today is your scheduled catch-up day. Use it to revisit any unfinished readings at your own pace.";
  return brandedEmail({heading:reason==="catch-up"?"A little catch-up time":"Your reading journey",paragraphs:[intro],journey:{title,behind},encouragement:"Remember: this is about growth, not competition. God bless you.",action:"journey",preferences:true});
}
async function emailReminders(req:NextRequest){
  if(!authorized(req))return reply({error:"Unauthorized"},401);
  if(process.env.VERCEL_ENV!=="production"||process.env.REMINDERS_ENABLED!=="true")return reply({status:"disabled"});
  const mailKey=process.env.RESEND_API_KEY,from=process.env.REMINDER_FROM_EMAIL;
  if(!mailKey||!from||!process.env.FIREBASE_REMINDER_SERVICE_ACCOUNT)return reply({error:"Not configured"},503);
  const now=new Date(),nowMs=now.getTime(),runDay=dateInZone(now,"UTC");
  const started=Date.now();let attempted=0,sent=0,failed=0,checked=0,limited=false;
  try{
    const {db,auth}=admin();
    // Use the existing collection-group mode index, not a new composite index.
    const base=db.collectionGroup("enrollments").where("mode","==","group").orderBy(FieldPath.documentId()).limit(100);
    // Resume after the last scanned enrollment when the runtime or sending budget
    // interrupts a run. Smaller programmes still receive a complete daily scan.
    const cursorRef=db.doc("reminderMaintenance/emailCursor");
    let previousPath:unknown;
    try{previousPath=(await cursorRef.get()).data()?.path}catch{/* fall back to a complete scan if the cursor is unavailable */}
    let resumePath=typeof previousPath==="string"&&previousPath.length<=1500&&/^(?:[^/]+\/[^/]+\/)*enrollments\/[^/]+$/.test(previousPath)?previousPath:"";
    let cursor:QueryDocumentSnapshot|undefined,reachedEnd=false;
    const groups=new Map<string,DocumentData|undefined>();
    while(Date.now()-started<42000&&checked<1000){
      const page=await (cursor?base.startAfter(cursor):resumePath?base.startAfter(db.doc(resumePath)):base).get();
      if(page.empty){
        if(!cursor&&resumePath){resumePath="";continue;}
        reachedEnd=true;break;
      }
      for(const entry of page.docs){
        if(Date.now()-started>=42000||checked>=1000||attempted>=30){limited=true;break;}
        cursor=entry;checked++;
        const p=entry.ref.path.split("/"), initial=entry.data();
        if(p.length!==4||p[0]!=="users"||p[2]!=="enrollments"||typeof initial.groupId!=="string"||!(/^[A-Za-z0-9_-]{1,120}$/).test(initial.groupId)||p[3]!=="group-"+initial.groupId)continue;
        if(initial.emailReminders!==true)continue;
        const uid=p[1],groupRef=db.doc("groups/"+initial.groupId);
        const stateId=createHash("sha256").update(entry.ref.path).digest("hex");
        const stateRef=db.doc("reminderDeliveries/"+stateId),recipientRef=db.doc("reminderRecipients/"+uid),budgetRef=db.doc("reminderDailyBudget/"+runDay);
        try{
          if(!groups.has(initial.groupId))groups.set(initial.groupId,(await groupRef.get()).data());
          const first=schedule(initial,groups.get(initial.groupId),now);
          if(!first)continue;
          if(first.behind===0){
            await db.runTransaction(async tx=>{const [current,group,previous]=await Promise.all([tx.get(entry.ref),tx.get(groupRef),tx.get(stateRef)]);const data=current.data(),fresh=data&&schedule(data,group.data(),now);if(previous.exists&&fresh?.behind===0)tx.delete(stateRef);});
            continue;
          }
          const [previous,recipient]=await Promise.all([stateRef.get(),recipientRef.get()]);
          const reason=chooseReminder({...first,state:previous.data()||{},lastAttemptMs:recipient.data()?.lastAttemptMs||0,nowMs});
          if(!reason)continue;
          const user=await auth.getUser(uid);
          if(user.disabled||!user.emailVerified||!user.email)continue;
          const reservation=await db.runTransaction(async tx=>{
            const [current,group,old,global,budget]=await Promise.all([tx.get(entry.ref),tx.get(groupRef),tx.get(stateRef),tx.get(recipientRef),tx.get(budgetRef)]);
            const data=current.data(),s=data&&schedule(data,group.data(),now);
            if(!s||data?.emailReminders!==true)return null;
            const state:ReminderState=old.data()||{};
            const reason=chooseReminder({...s,state,lastAttemptMs:global.data()?.lastAttemptMs||0,nowMs});
            if(!reason)return null;
            if((budget.data()?.attempts||0)>=30)return null;
            // Reserve before sending: overlapping jobs and ambiguous provider timeouts
            // cannot send the same milestone twice. Failed attempts are not retried automatically.
            tx.set(stateRef,{...recordReminder(state,reason,s.date),lastAttemptMs:nowMs,lastReason:reason,status:"reserved",updatedAt:FieldValue.serverTimestamp()});
            tx.set(recipientRef,{lastAttemptMs:nowMs,updatedAt:FieldValue.serverTimestamp()});
            tx.set(budgetRef,{attempts:FieldValue.increment(1),updatedAt:FieldValue.serverTimestamp()},{merge:true});
            return {...s,reason};
          });
          if(!reservation)continue;
          attempted++;
          let delivered=false,providerStatus:number|null=null;
          try{
            const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+mailKey,"Content-Type":"application/json","Idempotency-Key":"passdaily-"+stateId+"-"+reservation.date+"-"+reservation.reason},body:JSON.stringify({from,to:[user.email],subject:reservation.reason==="catch-up"?"PASS Daily | A little catch-up time":"PASS Daily | Your reading journey",...email(reservation.reason,reservation.title,reservation.behind)}),signal:AbortSignal.timeout(7000)});
            providerStatus=response.status;delivered=response.ok;
          }catch{/* delivery outcome may be ambiguous; never retry automatically */}
          await stateRef.set({status:delivered?"accepted":"failed",providerStatus,updatedAt:FieldValue.serverTimestamp()},{merge:true});
          if(delivered)sent++;else failed++;
        }catch{failed++;}
      }
      if(limited)break;
      if(page.size<100){reachedEnd=true;break;}
    }
    limited=!reachedEnd&&(limited||checked>=1000||Date.now()-started>=42000);
    let cursorSaved=true;
    try{await cursorRef.set({path:reachedEnd?"":cursor?.ref.path||resumePath,updatedAt:FieldValue.serverTimestamp(),lastRun:{checked,attempted,accepted:sent,failed,limited,completedAt:FieldValue.serverTimestamp()}});}
    catch{cursorSaved=false;}
    const summary={status:"complete",checked,attempted,sent,failed,limited,cursorSaved};
    console.info("PASS Daily reminder run",JSON.stringify({...summary,accepted:sent}));
    return reply(summary);
  }catch{console.error("PASS Daily reminder run failed",JSON.stringify({checked,attempted,accepted:sent,failed}));return reply({error:"Reminder check could not complete",checked,attempted,sent,failed},500);}
}

export async function GET(req:NextRequest){
 if(!authorized(req))return reply({error:"Unauthorized"},401);
 if(process.env.PUSH_ENABLED!=="true"||process.env.VERCEL_ENV!=="production")return emailReminders(req);
 const [email,push]=await Promise.all([emailReminders(req),deliverPushReminders()]);
 return reply({email:await email.json(),push},email.status);
}
