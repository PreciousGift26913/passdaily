import "server-only";
import {getApp} from "firebase-admin/app";
import {getMessaging} from "firebase-admin/messaging";
import {FieldPath,FieldValue,type DocumentData} from "firebase-admin/firestore";
import {memberServices,validId} from "./member-admin-server";
import {getPlan} from "../app/the-word/journey-plans";
import {dateForDay,dateInZone,validDate,validZone} from "./reading-journeys";
import {chooseReminder,recordReminder,type ReminderState} from "./reminder-policy";
const DAY=86400000;
function schedule(e:DocumentData|undefined,g:DocumentData|undefined,now:Date){
 if(!e||!g||g.published!==true||e.mode!=="group"||e.planId!==g.planId||e.startDate!==g.startDate||e.timeZone!==g.timeZone||!validDate(e.startDate)||!validZone(e.timeZone))return null;
 const plan=getPlan(e.planId);if(!plan||!Number.isInteger(e.completedDays)||e.completedDays<0||e.completedDays>=plan.days.length)return null;
 const date=dateInZone(now,e.timeZone),end=dateForDay(e.startDate,plan.days.length,plan.daysPerWeek);
 if(date<e.startDate||Date.parse(date)-Date.parse(end)>7*DAY)return null;
 const behind=Math.max(0,plan.days.filter(d=>dateForDay(e.startDate,d.day,plan.daysPerWeek)<date).length-e.completedDays);
 const catchUp=plan.daysPerWeek===6&&(Date.parse(date)-Date.parse(e.startDate))/DAY%7===6&&Date.parse(date)<=Date.parse(end)+DAY;
 return {date,behind,catchUp};
}
export async function deliverPushReminders(){
 if(process.env.VERCEL_ENV!=="production"||process.env.PUSH_ENABLED!=="true"||!process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY)return {status:"disabled"};
 const start=Date.now(),now=new Date(),day=now.toISOString().slice(0,10);let attempted=0,sent=0,failed=0,checked=0;
 try{
  const {db,auth}=memberServices(),messaging=getMessaging(getApp("passdaily-members")),cursorRef=db.doc("pushMaintenance/cursor"),budgetRef=db.doc("pushDailyBudget/"+day);
  const cursor=(await cursorRef.get()).data()?.id;
  const base=db.collection("pushDevices").orderBy(FieldPath.documentId()).limit(30);
  let page=await (typeof cursor==="string"&&/^[a-f0-9]{64}$/.test(cursor)?base.startAfter(cursor):base).get();if(page.empty&&cursor)page=await base.get();
  let last="";
  for(const device of page.docs){
   if(Date.now()-start>12000||attempted>=15)break;last=device.id;checked++;
   const d=device.data();if(d.active!==true||typeof d.uid!=="string"||d.uid.includes("/")||typeof d.token!=="string")continue;
   if(Date.now()-Number(d.lastAttemptMs||0)<48*60*60*1000)continue;
   try{
    const user=await auth.getUser(d.uid);if(user.disabled||!user.emailVerified)continue;
    const enrolled=await db.collection("users/"+d.uid+"/enrollments").where("mode","==","group").limit(12).get();
    for(const e of enrolled.docs){
     const id=e.data().groupId;if(!validId(id))continue;
     const group=db.doc("groups/"+id);const initial=schedule(e.data(),(await group.get()).data(),now);if(!initial)continue;
     const result=await db.runTransaction(async tx=>{
      const [current,latest,g,budget]=await Promise.all([tx.get(device.ref),tx.get(e.ref),tx.get(group),tx.get(budgetRef)]);
      const push=current.data(),s=schedule(latest.data(),g.data(),now);if(!push||push.uid!==d.uid||push.active!==true||push.token!==d.token||!s)return false;
      const milestones=push.milestones&&typeof push.milestones==="object"&&!Array.isArray(push.milestones)?push.milestones:{};
      const old:ReminderState=milestones[id]||{};
      if(!s.behind){if(milestones[id]){delete milestones[id];tx.update(device.ref,{milestones})}return false;}
      const reason=chooseReminder({...s,state:old,lastAttemptMs:Number(push.lastAttemptMs)||0,nowMs:now.getTime()});
      if(!reason||Number(budget.data()?.count||0)>=30)return false;
      milestones[id]=recordReminder(old,reason,s.date);
      tx.update(device.ref,{milestones:Object.fromEntries(Object.entries(milestones).slice(-40)),lastAttemptMs:now.getTime()});
      tx.set(budgetRef,{count:FieldValue.increment(1),updatedAt:FieldValue.serverTimestamp()},{merge:true});return true;
     });
     if(!result)continue;attempted++;
     try{await messaging.send({token:d.token,data:{kind:"passdaily-reminder"},webpush:{headers:{TTL:"3600",Urgency:"normal"}}});sent++}
     catch(error){failed++;const code=(error as {code?:string})?.code;if(code==="messaging/registration-token-not-registered"||code==="messaging/invalid-registration-token"){await db.runTransaction(async tx=>{const current=await tx.get(device.ref);if(current.data()?.uid===d.uid&&current.data()?.token===d.token)tx.delete(device.ref)})}}
     break;
    }
   }catch{failed++}
  }
  if(last)await cursorRef.set({id:last,updatedAt:FieldValue.serverTimestamp()});
  return {status:"complete",checked,attempted,sent,failed};
 }catch{return {status:"unavailable",checked,attempted,sent,failed}}
}
