import {NextRequest} from "next/server";
import {createHmac,randomUUID,timingSafeEqual} from "node:crypto";
import {FieldValue,type QueryDocumentSnapshot} from "firebase-admin/firestore";
import {memberIdentity,memberServices,memberResponse,memberFailure,MemberError,validUid} from "../../../../lib/member-admin-server";
import {today} from "../../../../lib/reading-journeys";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const count=(v:unknown)=>typeof v==="number"&&Number.isSafeInteger(v)?Math.max(0,v):0;
const text=(v:unknown)=>typeof v==="string"?v.trim():"";
const currentDate=()=>today("America/Toronto");
const guestCookie="passdaily_verse_guest";
function digest(value:string){
 const secret=process.env.FIREBASE_MEMBER_SERVICE_ACCOUNT;
 if(!secret)throw new MemberError(503,"Reactions are temporarily unavailable.");
 return createHmac("sha256",secret).update("passdaily-verse-v1:"+value).digest("hex");
}
function guestToken(req:NextRequest){
 const raw=req.cookies.get(guestCookie)?.value||"";
 const [id,signature]=raw.split(".");
 if(!id||!/^[0-9a-f-]{36}$/.test(id)||!signature||!/^[0-9a-f]{64}$/.test(signature))return null;
 const expected=digest(id);
 return timingSafeEqual(Buffer.from(signature,"hex"),Buffer.from(expected,"hex"))?id:null;
}
function reactionResponse(data:unknown,newGuest?:string){
 const res=memberResponse(data);
 res.headers.set("Vary","Authorization, Cookie");
 if(newGuest)res.cookies.set(guestCookie,newGuest+"."+digest(newGuest),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/api/daily-verse/engagement",maxAge:60*60*24*365});
 return res;
}
// Best-effort burst protection; the persistent per-visitor record prevents repeated taps.
const guestRequests=new Map<string,{until:number;count:number}>();
function throttleGuest(req:NextRequest){
 const ip=(req.headers.get("x-vercel-forwarded-for")||req.headers.get("x-forwarded-for")||"unknown").split(",")[0].trim();
 const key=digest("rate:"+ip),now=Date.now();
 for(const [k,v] of guestRequests)if(v.until<=now)guestRequests.delete(k);
 if(guestRequests.size>=2048&&!guestRequests.has(key))throw new MemberError(429,"Please try again shortly.");
 const bucket=guestRequests.get(key)||{until:now+60000,count:0};
 guestRequests.set(key,bucket);
 if(++bucket.count>30)throw new MemberError(429,"Please pause briefly.");
}


export async function GET(req:NextRequest){
 try{
  const {db}=memberServices();
  // Public GET exposes counts and published comment text only; identity is optional.
  const identity=req.headers.has("authorization")?(await memberIdentity(req)).identity:null;
  const existingGuest=guestToken(req),newGuest=!identity&&!existingGuest?randomUUID():undefined;
  const guest=existingGuest||newGuest;
  const date=currentDate();
  const root=db.doc("dailyVerseEngagement/"+date);
  const [summary,like,guestLike]=await Promise.all([root.get(),identity?root.collection("likes").doc(identity.uid).get():Promise.resolve(null),guest?root.collection("guestLikes").doc(guest).get():Promise.resolve(null)]);
  const result={date,likes:count(summary.data()?.likes),comments:count(summary.data()?.comments),liked:like?.data()?.active===true||guestLike?.data()?.active===true};
  if(req.nextUrl.searchParams.get("discussion")!=="1")return reactionResponse(result,newGuest);
  const [own,approved,director]=await Promise.all([identity?root.collection("comments").doc(identity.uid).get():Promise.resolve(null),root.collection("comments").where("status","==","approved").limit(100).get(),identity?db.doc("programLeadership/"+identity.uid).get():Promise.resolve(null)]);
  const moderator=director?.data()?.role==="director";
  const map=(d:QueryDocumentSnapshot)=>({id:moderator?d.id:undefined,body:text(d.data().body),own:d.id===identity?.uid});
  const ownData=own?.data();
  const pending=moderator?await root.collection("comments").where("status","==","pending").limit(30).get():null;
  return reactionResponse({...result,discussion:approved.docs.map(map),own:ownData?{status:ownData.status,body:text(ownData.body)}:null,moderator,pending:pending?.docs.map(map)||[]},newGuest);
 }catch(e){return memberFailure(e)}
}
export async function POST(req:NextRequest){
 try{
  if(req.headers.get("sec-fetch-site")==="cross-site"||(req.headers.get("origin")&&req.headers.get("origin")!==req.nextUrl.origin&&req.headers.get("origin")!=="https://"+req.headers.get("host")))throw new MemberError(403,"Invalid reaction origin.");
  const raw=await req.text();if(raw.length>4500)throw new MemberError(400,"Request is too large.");
  let b;try{b=JSON.parse(raw)}catch{throw new MemberError(400,"Invalid request.")}
  const date=currentDate();if(!b||b.date!==date)throw new MemberError(409,"The daily verse has changed. Refresh and try again.");
  const isLike=b.action==="like"&&typeof b.active==="boolean";
  const identity=req.headers.has("authorization")?(await memberIdentity(req)).identity:null;
  if(!identity&&!isLike)throw new MemberError(401,"Sign in to comment.");
  const guest=guestToken(req);
  if(!identity&&!guest)throw new MemberError(409,"Refresh the page to enable guest reactions.");
  if(!identity)throttleGuest(req);
  const {db}=memberServices();
  const root=db.doc("dailyVerseEngagement/"+date),uid=identity?.uid||"";
  const result=await db.runTransaction(async tx=>{
   const summary=(await tx.get(root)).data();
   let likes=count(summary?.likes),comments=count(summary?.comments);
   if(isLike){
    const memberRef=identity?root.collection("likes").doc(uid):null;
    const guestRef=guest?root.collection("guestLikes").doc(guest):null;
    const [memberPrevious,guestPrevious]=await Promise.all([memberRef?tx.get(memberRef):Promise.resolve(null),guestRef?tx.get(guestRef):Promise.resolve(null)]);
    const oldMember=memberPrevious?.data(),oldGuest=guestPrevious?.data();
    const activeCount=Number(oldMember?.active===true)+Number(oldGuest?.active===true);
    const previousActive=activeCount>0;
    // When a guest subsequently signs in, the same browser reaction is consolidated.
    if(previousActive!==b.active||activeCount>1||(memberRef&&oldGuest?.active===true)){
     if(Date.now()-Math.max(Number(oldMember?.lastMs||0),Number(oldGuest?.lastMs||0))<500)throw new MemberError(429,"Please pause briefly.");
     likes=Math.max(0,likes+Number(b.active)-activeCount);
     const target=memberRef||guestRef!;
     tx.set(target,{active:b.active,lastMs:Date.now(),updatedAt:FieldValue.serverTimestamp()});
     if(memberRef&&guestRef&&oldGuest?.active===true)tx.set(guestRef,{active:false,lastMs:Date.now(),updatedAt:FieldValue.serverTimestamp()});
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
  return reactionResponse(result);
 }catch(e){return memberFailure(e)}
}
