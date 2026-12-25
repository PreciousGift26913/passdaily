import {NextRequest} from "next/server";
import {randomUUID} from "node:crypto";
import {FieldValue} from "firebase-admin/firestore";
import {memberIdentity,memberResponse,memberFailure,MemberError,validId} from "../../../lib/member-admin-server";
import {communityEnabled,requireRoom,listCommunityRooms,roomRefs,serializeMessage,isCategory,isModerator,checkText,cleanText,allowWrite,activity,timestampMs,fromMillis} from "../../../lib/community-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=30;
const unavailable=()=>memberResponse({error:"PASS Daily Community is not open yet."},404);
const fail=(error:unknown)=>error instanceof MemberError?memberFailure(error):memberResponse({error:"Community is temporarily unavailable. Please try again."},500);
export async function GET(req:NextRequest){
 if(!communityEnabled())return unavailable();
 try{
  const {db,identity}=await memberIdentity(req);
  const {searchParams}=req.nextUrl,groupId=searchParams.get("groupId"),teamId=searchParams.get("teamId");
  if(!groupId&&!teamId)return memberResponse({rooms:await listCommunityRooms(db,identity.uid,identity.name)});
  if(!validId(groupId)||!validId(teamId))throw new MemberError(400,"Invalid team room.");
  const access=await requireRoom(db,identity.uid,groupId,teamId,identity.name);
  const refs=roomRefs(db,identity.uid,groupId,teamId),moderator=isModerator(access.role);
  const parent=searchParams.get("postId"),cursor=searchParams.get("cursor");
  if(parent!==null&&!validId(parent)||cursor!==null&&!validId(cursor))throw new MemberError(400,"Invalid discussion.");
  let collection=refs.posts;
  if(parent){
   const post=await refs.posts.doc(parent).get();
   if(post.data()?.status!=="visible")throw new MemberError(404,"Discussion is no longer available.");
   collection=post.ref.collection("replies");
  }
  const base=collection.orderBy("createdAt","desc");
  const anchor=cursor?await collection.doc(cursor).get():null;
  if(cursor&&!anchor?.exists)throw new MemberError(400,"Invalid page.");
  const snapshot=await (anchor?base.startAfter(anchor):base).limit(30).get();
  const messages=snapshot.docs.flatMap(s=>{
   const item=serializeMessage(s,identity.uid,moderator);
   return item?[{...item,reportCount:moderator?Math.max(0,Number(s.data().reportCount)||0):0}]:[];
  });
  const meta=(await refs.meta.get()).data();
  return memberResponse({room:access,messages,nextCursor:snapshot.size===30?snapshot.docs.at(-1)?.id||null:null,activityAt:timestampMs(meta?.lastAt)});
 }catch(error){return fail(error)}
}
export async function POST(req:NextRequest){
 if(!communityEnabled())return unavailable();
 try{
  const {db,identity}=await memberIdentity(req);
  const raw=await req.text();
  if(raw.length>10000)throw new MemberError(400,"Request is too large.");
  let body;try{body=JSON.parse(raw)}catch{throw new MemberError(400,"Invalid request.")}
  if(!body||!validId(body.groupId)||!validId(body.teamId)||!["post","reply","seen","remove-post","remove-reply","report-post","report-reply"].includes(body.action))throw new MemberError(400,"Invalid community request.");
  const groupId=body.groupId as string,teamId=body.teamId as string,action=body.action as string,uid=identity.uid;
  const refs=roomRefs(db,uid,groupId,teamId),now=Date.now(),newId=randomUUID();
  const result=await db.runTransaction(async tx=>{
   const access=await requireRoom(db,uid,groupId,teamId,identity.name,tx);
   const moderator=isModerator(access.role);
   if(action==="seen"){
    const [meta,seen]=await Promise.all([tx.get(refs.meta),tx.get(refs.seen)]);
    const last=timestampMs(meta.data()?.lastAt),requested=Number(body.activityAt);
    const mark=Number.isFinite(requested)?Math.max(0,Math.min(last,requested)):0;
    if(mark>timestampMs(seen.data()?.lastSeenAt))tx.set(refs.seen,{lastSeenAt:fromMillis(mark),updatedAt:FieldValue.serverTimestamp()});
    return {ok:true};
   }
   if(action==="post"){
    if(!isCategory(body.category))throw new MemberError(400,"Choose a valid post category.");
    if((body.category==="announcement"||body.category==="meeting")&&!moderator)throw new MemberError(403,"Only appointed leaders may publish announcements or meetings.");
    const text=checkText(body.body,2000,"Message"),heading=cleanText(body.title,120);
    if(heading.length>120)throw new MemberError(400,"Title is too long.");
    const meetingAt=body.category==="meeting"?Number(body.meetingAt):null;
    if(body.category==="meeting"&&(!heading||meetingAt===null||!Number.isFinite(meetingAt)||meetingAt<now-86400000||meetingAt>now+366*86400000))throw new MemberError(400,"Enter a meeting title and valid date and time.");
    const writeBudget=await allowWrite(tx,db,uid,now);
    writeBudget();
    tx.create(refs.posts.doc(newId),{category:body.category,title:heading,body:text,author:access.name,authorUid:uid,authorRole:access.role,createdAt:FieldValue.serverTimestamp(),status:"visible",meetingAt,replyCount:0,reportCount:0});
    tx.set(refs.meta,activity(body.category),{merge:true});
    return {ok:true,id:newId};
   }
   if(!validId(body.postId))throw new MemberError(400,"Invalid discussion.");
   const postRef=refs.posts.doc(body.postId),post=await tx.get(postRef),p=post.data();
   if(!p||p.status!=="visible")throw new MemberError(404,"Discussion is no longer available.");
   if(action==="reply"){
    const text=checkText(body.body,1200,"Reply"),writeBudget=await allowWrite(tx,db,uid,now);
    writeBudget();
    tx.create(postRef.collection("replies").doc(newId),{category:"discussion",title:"",body:text,author:access.name,authorUid:uid,authorRole:access.role,createdAt:FieldValue.serverTimestamp(),status:"visible",replyCount:0,reportCount:0});
    tx.update(postRef,{replyCount:FieldValue.increment(1)});
    tx.set(refs.meta,activity("reply"),{merge:true});
    return {ok:true,id:newId};
   }
   const replyAction=action.endsWith("-reply");
   if(replyAction&&!validId(body.replyId))throw new MemberError(400,"Invalid reply.");
   const target=replyAction?postRef.collection("replies").doc(body.replyId):postRef;
   const snap=replyAction?await tx.get(target):post;
   const data=snap.data();
   if(!data||data.status!=="visible")throw new MemberError(404,"Message is no longer available.");
   if(action.startsWith("report-")){
    const report=target.collection("reports").doc(uid),existing=await tx.get(report);
    if(existing.exists)return {ok:true,message:"Already reported."};
    const writeBudget=await allowWrite(tx,db,uid,now);writeBudget();
    tx.create(report,{createdAt:FieldValue.serverTimestamp()});
    tx.update(target,{reportCount:FieldValue.increment(1)});
    return {ok:true,message:"Reported to your team leadership."};
   }
   if(!moderator&&data.authorUid!==uid)throw new MemberError(403,"You may only remove your own messages.");
   tx.update(target,{status:"removed",body:"",title:"",removedAt:FieldValue.serverTimestamp(),removedBy:uid});
   if(replyAction)tx.update(postRef,{replyCount:FieldValue.increment(-1)});
   return {ok:true};
  });
  return memberResponse(result);
 }catch(error){return fail(error)}
}
