import {NextRequest} from "next/server";
import {FieldValue} from "firebase-admin/firestore";
import {memberIdentity,memberResponse,memberFailure,MemberError} from "../../../lib/member-admin-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";

// Only an acknowledgement flag is stored. No answers, beliefs or prayer choices are collected.
export async function GET(req:NextRequest){
 try{if(req.nextUrl.searchParams.get("preview")==="1"){await memberIdentity(req,true);return memberResponse({preview:true});}const {db,identity}=await memberIdentity(req);const ref=db.doc("users/"+identity.uid+"/readingWelcome/faith-invitation-v1");return memberResponse({seen:(await ref.get()).exists});}catch(e){return memberFailure(e)}
}
export async function POST(req:NextRequest){
 try{const {db,identity}=await memberIdentity(req);if(process.env.VERCEL_ENV==="preview")throw new MemberError(403,"Preview cannot save reading welcome preferences.");const ref=db.doc("users/"+identity.uid+"/readingWelcome/faith-invitation-v1");await db.runTransaction(async tx=>{if(!(await tx.get(ref)).exists)tx.create(ref,{acknowledgedAt:FieldValue.serverTimestamp()});});return memberResponse({seen:true});}catch(e){return memberFailure(e)}
}
