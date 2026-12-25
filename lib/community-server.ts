import "server-only";
import {FieldValue,Timestamp,type Firestore,type DocumentReference,type Transaction,type DocumentSnapshot} from "firebase-admin/firestore";
import {createHash} from "node:crypto";
import {MemberError,validId} from "./member-admin-server";

export type CommunityRole="Reader"|"Team Leader"|"Batch Leader"|"Platoon Leader"|"Director";
export type CommunityCategory="discussion"|"god-shot"|"prayer"|"announcement"|"meeting";
const categories=new Set<CommunityCategory>(["discussion","god-shot","prayer","announcement","meeting"]);
export const communityEnabled=()=>process.env.COMMUNITY_ENABLED==="true"&&process.env.VERCEL_ENV==="production";
export const isCategory=(v:unknown):v is CommunityCategory=>typeof v==="string"&&categories.has(v as CommunityCategory);
export const isModerator=(role:CommunityRole)=>role!=="Reader";
export const timestampMs=(v:unknown)=>v&&typeof v==="object"&&"toMillis" in v&&typeof v.toMillis==="function"?Number(v.toMillis()):0;
const title=(value:unknown,fallback:string)=>typeof value==="string"&&value.trim()?value.trim().slice(0,160):fallback;
const roomKey=(groupId:string,teamId:string)=>createHash("sha256").update(groupId+"\0"+teamId).digest("hex");
export const roomRefs=(db:Firestore,uid:string,groupId:string,teamId:string)=>{
 const team=db.doc("groups/"+groupId+"/teams/"+teamId);
 return {team,posts:team.collection("communityPosts"),meta:team.collection("communityState").doc("activity"),seen:db.doc("users/"+uid+"/communityRead/"+roomKey(groupId,teamId))};
};
export type RoomAccess={groupId:string;teamId:string;programme:string;team:string;role:CommunityRole;name:string};
export async function requireRoom(db:Firestore,uid:string,groupId:string,teamId:string,displayName:unknown,tx?:Transaction):Promise<RoomAccess>{
 if(!validId(groupId)||!validId(teamId))throw new MemberError(400,"Invalid team room.");
 const read=(ref:DocumentReference)=>tx?tx.get(ref):ref.get();
 const base="groups/"+groupId,refs=roomRefs(db,uid,groupId,teamId);
 const [group,team,director,enrollment,assignment,profile]=await Promise.all([
  read(db.doc(base)),read(refs.team),read(db.doc("programLeadership/"+uid)),read(db.doc("users/"+uid+"/enrollments/group-"+groupId)),read(db.doc(base+"/assignments/"+uid)),read(db.doc(base+"/members/"+uid))
 ]);
 const g=group.data(),t=team.data(),e=enrollment.data();
 if(!g||g.published!==true||!t)throw new MemberError(404,"Team room is unavailable.");
 let role:CommunityRole|null=null;
 if(director.data()?.role==="director")role="Director";
 else{
  if(!e||e.mode!=="group"||e.groupId!==groupId||e.planId!==g.planId)throw new MemberError(403,"This team room is private.");
  if(t.leaderUid===uid)role="Team Leader";
  if(validId(t.batchId)){
   const b=(await read(db.doc(base+"/batches/"+t.batchId))).data();
   if(b?.leaderUid===uid)role="Batch Leader";
   if(validId(b?.platoonId)){
    const p=(await read(db.doc(base+"/platoons/"+b!.platoonId))).data();
    if(p?.leaderUid===uid)role="Platoon Leader";
   }
  }
  if(!role&&assignment.data()?.teamId===teamId)role="Reader";
 }
 if(!role)throw new MemberError(403,"This team room is private.");
 return {groupId,teamId,programme:title(g.title,"Group journey"),team:title(t.name,"Team"),role,name:title(profile.data()?.name,title(displayName,"PASS Daily reader"))};
}
export async function listCommunityRooms(db:Firestore,uid:string,displayName:unknown){
 const director=(await db.doc("programLeadership/"+uid).get()).data()?.role==="director";
 const ids=director?(await db.collection("groups").where("published","==",true).limit(50).get()).docs.map(d=>d.id):
 (await db.collection("users/"+uid+"/enrollments").where("mode","==","group").limit(40).get()).docs.map(d=>d.data().groupId);
 const groups=Array.from(new Set(ids.filter(validId)));
 const results=await Promise.all(groups.map(async groupId=>{
  const base="groups/"+groupId,teamIds=new Set<string>();
  const g=(await db.doc(base).get()).data();if(!g||g.published!==true)return [];
  if(director){for(const t of (await db.collection(base+"/teams").limit(120).get()).docs)teamIds.add(t.id)}
  else{
   const [assignment,ownTeams,ownBatches,ownPlatoons]=await Promise.all([
    db.doc(base+"/assignments/"+uid).get(),db.collection(base+"/teams").where("leaderUid","==",uid).limit(60).get(),
    db.collection(base+"/batches").where("leaderUid","==",uid).limit(40).get(),
    db.collection(base+"/platoons").where("leaderUid","==",uid).limit(20).get()
   ]);
   if(validId(assignment.data()?.teamId))teamIds.add(assignment.data()!.teamId);
   ownTeams.docs.forEach(d=>teamIds.add(d.id));
   const batchIds=new Set(ownBatches.docs.map(d=>d.id));
   const childBatches=await Promise.all(ownPlatoons.docs.map(p=>db.collection(base+"/batches").where("platoonId","==",p.id).limit(40).get()));
   childBatches.forEach(s=>s.docs.forEach(d=>batchIds.add(d.id)));
   const childTeams=await Promise.all(Array.from(batchIds).slice(0,60).map(batch=>db.collection(base+"/teams").where("batchId","==",batch).limit(60).get()));
   childTeams.forEach(s=>s.docs.forEach(d=>teamIds.add(d.id)));
  }
  return Array.from(teamIds).filter(validId).slice(0,120).map(teamId=>({groupId,teamId}));
 }));
 // Limit directory reads; the first phase targets modest group sizes.
 const scoped=results.flat().slice(0,120);
 const rooms=await Promise.all(scoped.map(async ({groupId,teamId})=>{
  try{
   const access=await requireRoom(db,uid,groupId,teamId,displayName);
   const refs=roomRefs(db,uid,groupId,teamId);
   const [meta,seen]=await Promise.all([refs.meta.get(),refs.seen.get()]);
   const lastActivity=timestampMs(meta.data()?.lastAt),lastSeen=timestampMs(seen.data()?.lastSeenAt);
   return {...access,unread:lastActivity>lastSeen,lastActivity,lastKind:meta.data()?.lastKind||""};
  }catch(error){if(error instanceof MemberError&&[403,404].includes(error.status))return null;throw error}
 }));
 return rooms.filter(r=>r!==null).sort((a,b)=>Number(b!.unread)-Number(a!.unread)||b!.lastActivity-a!.lastActivity||a!.team.localeCompare(b!.team));
}
export function serializeMessage(snap:DocumentSnapshot,uid:string,moderator:boolean){
 const d=snap.data();
 if(!d||d.status!=="visible")return null;
 return {id:snap.id,category:isCategory(d.category)?d.category:"discussion",title:title(d.title,""),body:typeof d.body==="string"?d.body.slice(0,2000):"",author:title(d.author,"PASS Daily reader"),authorRole:title(d.authorRole,"Reader"),createdAt:timestampMs(d.createdAt),meetingAt:typeof d.meetingAt==="number"?d.meetingAt:null,replyCount:Math.max(0,Number(d.replyCount)||0),canRemove:moderator||d.authorUid===uid};
}
export function cleanText(value:unknown,max:number){
 return typeof value==="string"?value.trim().slice(0,max+1):"";
}
export function checkText(value:unknown,max:number,label:string){
 const text=cleanText(value,max);
 if(!text||text.length>max)throw new MemberError(400,label+" must be between 1 and "+max+" characters.");
 return text;
}
export async function allowWrite(tx:Transaction,db:Firestore,uid:string,now=Date.now()){
 const ref=db.doc("communityRateLimits/"+uid),d=(await tx.get(ref)).data();
 const day=new Date(now).toISOString().slice(0,10),hour=Math.floor(now/3600000);
 const daily=d?.day===day?Number(d.daily||0):0,hourly=d?.hour===hour?Number(d.hourly||0):0;
 if(daily>=60||hourly>=20||now-Number(d?.lastMs||0)<1500)throw new MemberError(429,"Please pause before posting again.");
 return ()=>tx.set(ref,{day,hour,daily:daily+1,hourly:hourly+1,lastMs:now,updatedAt:FieldValue.serverTimestamp()});
}
export const activity=(kind:string)=>({lastAt:FieldValue.serverTimestamp(),lastKind:kind});
export const fromMillis=(n:number)=>Timestamp.fromMillis(n);
