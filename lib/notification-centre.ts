import "server-only";
import {createHash} from "node:crypto";
import {FieldValue,type Firestore} from "firebase-admin/firestore";
import {getPlan} from "../app/the-word/journey-plans";
import {dateForDay,dateInZone,validDate,validZone} from "./reading-journeys";
import {inviteableGroup,validId} from "./member-admin-server";

export type NoticeKind="invitation"|"assignment"|"leadership"|"encouragement"|"catch-up"|"community";
export type Notice={id:string;kind:NoticeKind;title:string;message:string;href:string;action:string;priority:number;read:boolean};
const key=(value:string)=>createHash("sha256").update(value).digest("hex");
const timestamp=(value:unknown)=>value&&typeof value==="object"&&"toMillis" in value&&typeof value.toMillis==="function"?Number(value.toMillis())||0:0;
const label=(value:unknown,fallback:string)=>typeof value==="string"&&value.trim()?value.trim().slice(0,150):fallback;
const teamName=(value:string)=>/^team\s/i.test(value)?value:"Team "+value;
const stateRef=(db:Firestore,uid:string)=>db.doc("users/"+uid+"/notificationState/centre");
export async function listNotices(db:Firestore,uid:string,now=new Date()):Promise<Notice[]>{
 const [enrollments,invites,state]=await Promise.all([
  db.collection("users/"+uid+"/enrollments").limit(40).get(),
  db.collection("memberInvitations/"+uid+"/groups").where("status","==","pending").limit(40).get(),
  stateRef(db,uid).get()
 ]);
 const stored=state.data()?.read;
 const read=stored&&typeof stored==="object"&&!Array.isArray(stored)?stored:{};
 const rows:Notice[]=[];
 function add(id:string,kind:NoticeKind,title:string,message:string,href:string,action:string,priority:number){
  const hashed=key(id);
  rows.push({id:hashed,kind,title,message,href,action,priority,read:typeof read[hashed]==="number"});
 }
 const enrolled=new Set(enrollments.docs.map(d=>d.id));
 await Promise.all(invites.docs.filter(d=>validId(d.id)&&!enrolled.has("group-"+d.id)).map(async d=>{
  const group=inviteableGroup((await db.doc("groups/"+d.id).get()).data());
  if(group)add("invite:"+d.id+":"+timestamp(d.data().createdAt),"invitation","You're invited to a group journey",group.title+" — review the invitation in My Growth.","/account#group-invitations","Review invitation",10);
 }));
 await Promise.all(enrollments.docs.map(async d=>{
  const e=d.data(),plan=getPlan(e.planId);
  if(!plan||!validDate(e.startDate)||!validZone(e.timeZone)||!Number.isInteger(e.completedDays)||e.completedDays<0)return;
  const completed=Math.min(e.completedDays,plan.days.length),local=dateInZone(now,e.timeZone);
  const groupId=e.mode==="group"&&validId(e.groupId)?e.groupId:null;
  let programme=plan.title;
  if(groupId){
   const base="groups/"+groupId;
   const [g,assignment,...roleQueries]=await Promise.all([
    db.doc(base).get(),db.doc(base+"/assignments/"+uid).get(),
    ...(["teams","batches","platoons"] as const).map(unit=>db.collection(base+"/"+unit).where("leaderUid","==",uid).limit(12).get())
   ]);
   const group=g.data();
   if(!group||group.published!==true||group.planId!==plan.id)return;
   programme=label(group.title,programme);
   const a=assignment.data(),teamId=a?.teamId;
   if(validId(teamId)){
    const t=await db.doc(base+"/teams/"+teamId).get();
    if(t.exists){
     const name=teamName(label(t.data()?.name,"Your team"));
     add("assignment:"+groupId+":"+teamId+":"+timestamp(a?.updatedAt),"assignment","Welcome to "+name,programme+" · Your team is here to encourage you.","/account","View My Growth",8);
     if(process.env.COMMUNITY_ENABLED==="true"){
      const roomKey=key(groupId+"\0"+teamId);
      const [activity,seen]=await Promise.all([t.ref.collection("communityState").doc("activity").get(),db.doc("users/"+uid+"/communityRead/"+roomKey).get()]);
      const last=timestamp(activity.data()?.lastAt);
      if(last>timestamp(seen.data()?.lastSeenAt))add("community:"+groupId+":"+teamId+":"+last,"community","New team activity",name+" has a new update in your private room.","/community","Open Community",6);
     }
    }
   }
   const roles=["Team Leader","Batch Leader","Platoon Leader"];
   roleQueries.forEach((q,i)=>q.docs.forEach(unit=>add("role:"+groupId+":"+roles[i]+":"+unit.id+":"+timestamp(unit.data().updatedAt),"leadership","Your "+roles[i].toLowerCase()+" appointment",label(unit.data().name,"Leadership unit")+" · "+programme+". Thank you for serving.","/leadership","My Leadership",9)));
  }
  if(completed>=plan.days.length||local<e.startDate)return;
  const overdue=plan.days.filter(day=>dateForDay(e.startDate,day.day,plan.daysPerWeek)<local).length;
  const due=plan.days.filter(day=>dateForDay(e.startDate,day.day,plan.daysPerWeek)<=local).length;
  const late=Math.max(0,overdue-completed),href="/the-word/my-journey?enrollment="+encodeURIComponent(d.id);
  const progress=plan.kind==="prayer"?"prayer":"reading";
  // One stable notice per threshold during a given period of incomplete progress.
  if(late>=7)add("reminder:"+d.id+":"+completed+":7","encouragement","A fresh start is always possible",programme+" · "+late+" "+progress+" days overdue. Take one step today; you do not have to catch up all at once.",href,"Continue journey",7);
  else if(late>=2)add("reminder:"+d.id+":"+completed+":2","encouragement","Let's keep growing",programme+" · "+late+" "+progress+" days overdue. Every step counts.",href,"Continue journey",5);
  if(plan.daysPerWeek===6&&due>completed&&due>0&&local<=dateForDay(e.startDate,plan.days.length,plan.daysPerWeek)&&dateForDay(e.startDate,due,6)<local){
   add("catchup:"+d.id+":"+local,"catch-up","Make the most of your catch-up day",programme+" · Take time to return to outstanding "+progress+" at a comfortable pace.",href,"Continue journey",4);
  }
 }));
 return rows.sort((a,b)=>Number(a.read)-Number(b.read)||b.priority-a.priority||a.title.localeCompare(b.title)).slice(0,160);
}
export async function markNotices(db:Firestore,uid:string,ids:string[]){
 const ref=stateRef(db,uid);
 await db.runTransaction(async tx=>{
  const snap=await tx.get(ref),old=snap.data()?.read;
  const entries:Record<string,number>={};
  if(old&&typeof old==="object"&&!Array.isArray(old))for(const [id,t] of Object.entries(old))if(/^[a-f0-9]{64}$/.test(id)&&typeof t==="number"&&Number.isFinite(t))entries[id]=t;
  const now=Date.now();
  ids.forEach(id=>{entries[id]=now});
  const limited=Object.fromEntries(Object.entries(entries).sort((a,b)=>b[1]-a[1]).slice(0,400));
  tx.set(ref,{read:limited,updatedAt:FieldValue.serverTimestamp()});
 });
}
