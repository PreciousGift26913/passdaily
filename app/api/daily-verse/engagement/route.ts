import {NextRequest} from "next/server";
import {FieldValue,type QueryDocumentSnapshot} from "firebase-admin/firestore";
import {memberIdentity,memberServices,memberResponse,memberFailure,MemberError,validUid} from "../../../../lib/member-admin-server";
import {today} from "../../../../lib/reading-journeys";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const count=(v:unknown)=>typeof v==="number"&&Number.isSafeInteger(v)?Math.max(0,v):0;
const text=(v:unknown)=>typeof v==="string"?v.trim():"";
const currentDate=()=>today("America/Toronto");

export async function GET(req:NextRequest){
 try{
  const {db}=memberServices();
  // Public GET exposes counts and published comment text only; identity is optional.
  const identity=req.headers.has("authorization")?(await memberIdentity(req)).identity:null;
  const date=currentDate();
  const root=db.doc("dailyVerseEngagement/"+date);
  const [summary,like]=await Promise.all([root.get(),identity?root.collection("likes").doc(identity.uid).get():Promise.resolve(null)]);
  const result={date,likes:count(summary.data()?.likes),comments:count(summary.data()?.comments),liked:like?.data()?.active===true};
  if(req.nextUrl.searchParams.get("discussion")!=="1")return memberResponse(result);
  const [own,approved,director]=await Promise.all([identity?root.collection("comments").doc(identity.uid).get():Promise.resolve(null),root.collection("comments").where("status","==","approved").limit(100).get(),identity?db.doc("programLeadership/"+identity.uid).get():Promise.resolve(null)]);
  const moderator=director?.data()?.role==="director";
  const map=(d:QueryDocumentSnapshot)=>({id:moderator?d.id:undefined,body:text(d.data().body),own:d.id===identity?.uid});
  const ownData=own?.data();
  const pending=moderator?await root.collection("comments").where("status","==","pending").limit(30).get():null;
  return memberResponse({...result,discussion:approved.docs.map(map),own:ownData?{status:ownData.status,body:text(ownData.body)}:null,moderator,pending:pending?.docs.map(map)||[]});
 }catch(e){return memberFailure(e)}
}
export async function POST(req:NextRequest){
 try{
  const {db,identity}=await memberIdentity(req);
  const raw=await req.text();if(raw.length>4500)throw new MemberError(400,"Request is too large.");
  let b;try{b=JSON.parse(raw)}catch{throw new MemberError(400,"Invalid request.")}
  const date=currentDate();if(!b||b.date!==date)throw new MemberError(409,"The daily verse has changed. Refresh and try again.");
  const root=db.doc("dailyVerseEngagement/"+date),uid=identity.uid;
  const result=await db.runTransaction(async tx=>{
   const summary=(await tx.get(root)).data();
   let likes=count(summary?.likes),comments=count(summary?.comments);
   if(b.action==="like"&&typeof b.active==="boolean"){
    const ref=root.collection("likes").doc(uid),previous=(await tx.get(ref)).data(),active=previous?.active===true;
    if(active!==b.active){
     if(Date.now()-Number(previous?.lastMs||0)<500)throw new MemberError(429,"Please pause briefly.");
     likes=Math.max(0,likes+(b.active?1:-1));
     tx.set(ref,{active:b.active,lastMs:Date.now(),updatedAt:FieldValue.serverTimestamp()});
     tx.set(root,{likes,comments},{merge:true});
    }
    return {date,likes,comments,liked:b.active};
   }
   if(b.action==="comment"||b.action==="withdraw"){
    const ref=root.collection("comments").doc(uid),previous=(await tx.get(ref)).data();
    if(b.action==="comment"){
     const body=text(b.body);if(!body||body.length>600)throw new MemberError(400,"Write a comment of up to 600 characters.");
     if(previous?.status==="approved"||previous?.status==="pending")throw new MemberError(409,"Withdraw your previous comment before submitting another.");
     if(Date.now()-Number(previous?.lastMs||0)<10000)throw new MemberError(429,"Please pause before submitting again.");
     // New comments are public immediately. Directors retain removal and legacy review controls.
     tx.set(ref,{body,status:"approved",lastMs:Date.now(),updatedAt:FieldValue.serverTimestamp()});
     comments++;tx.set(root,{likes,comments},{merge:true});
    }else if(previous?.status==="pending"||previous?.status==="approved"){
     if(previous.status==="approved")comments=Math.max(0,comments-1);
     tx.set(ref,{body:"",status:"withdrawn",lastMs:Date.now(),updatedAt:FieldValue.serverTimestamp()});
     tx.set(root,{likes,comments},{merge:true});
    }
    return {ok:true};
   }
   if(["approve","reject","remove"].includes(b.action)&&validUid(b.id)){
    const director=await tx.get(db.doc("programLeadership/"+uid));
    if(director.data()?.role!=="director")throw new MemberError(403,"Director access required.");
    const ref=root.collection("comments").doc(b.id),previous=(await tx.get(ref)).data();
    if(!previous)throw new MemberError(404,"Comment not found.");
    if(b.action==="approve"&&previous.status==="pending"){
     comments++;
     tx.update(ref,{status:"approved",updatedAt:FieldValue.serverTimestamp()});
    }else if(b.action==="reject"&&previous.status==="pending"){
     tx.update(ref,{body:"",status:"rejected",updatedAt:FieldValue.serverTimestamp()});
    }else if(b.action==="remove"&&previous.status==="approved"){
     comments=Math.max(0,comments-1);
     tx.update(ref,{body:"",status:"removed",updatedAt:FieldValue.serverTimestamp()});
    }
    tx.set(root,{likes,comments},{merge:true});
    return {ok:true};
   }
   throw new MemberError(400,"Invalid action.");
  });
  return memberResponse(result);
 }catch(e){return memberFailure(e)}
}
