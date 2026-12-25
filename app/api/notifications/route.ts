import {NextRequest} from "next/server";
import {memberIdentity,memberResponse,memberFailure,MemberError} from "../../../lib/member-admin-server";
import {listNotices,markNotices} from "../../../lib/notification-centre";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=30;
export async function GET(req:NextRequest){
 try{
  if(process.env.VERCEL_ENV!=="production")throw new MemberError(503,"Notifications are available on the live site.");
  const {db,identity}=await memberIdentity(req);
  const notices=await listNotices(db,identity.uid);
  return memberResponse({notices,unread:notices.filter(n=>!n.read).length});
 }catch(error){return memberFailure(error)}
}
export async function POST(req:NextRequest){
 try{
  if(process.env.VERCEL_ENV!=="production")throw new MemberError(503,"Notifications are available on the live site.");
  const {db,identity}=await memberIdentity(req);
  const raw=await req.text();if(raw.length>15000)throw new MemberError(400,"Invalid notification request.");
  let body;try{body=JSON.parse(raw)}catch{throw new MemberError(400,"Invalid notification request.")}
  if(!Array.isArray(body?.ids)||body.ids.length<1||body.ids.length>160||!body.ids.every((id:unknown)=>typeof id==="string"&&/^[a-f0-9]{64}$/.test(id)))throw new MemberError(400,"Invalid notifications.");
  await markNotices(db,identity.uid,Array.from(new Set<string>(body.ids)));
  return memberResponse({ok:true});
 }catch(error){return memberFailure(error)}
}
