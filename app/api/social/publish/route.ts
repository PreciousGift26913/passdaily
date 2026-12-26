import {NextRequest} from "next/server";
import {memberIdentity,memberResponse,memberFailure,MemberError} from "../../../../lib/member-admin-server";
import {changeAutomation,readSocialStatus,runSocialPublishing,recoverDraft} from "../../../../lib/social-publishing-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=120;
export async function GET(req:NextRequest){
 try{const {db}=await memberIdentity(req,true);return memberResponse(await readSocialStatus(db,req.nextUrl.searchParams.get("refresh")==="1"))}catch(error){return memberFailure(error)}
}
export async function POST(req:NextRequest){
 try{
   const {db}=await memberIdentity(req,true);
   const body=await req.json().catch(()=>null);
   if(!body||body.confirmed!==true)throw new MemberError(400,"Confirm the requested action.");
   if(body.action==="enable"||body.action==="pause")await changeAutomation(db,body.action==="enable");
   else if(body.action==="recover-facebook"||body.action==="recover-instagram")await recoverDraft(db,body.action==="recover-facebook"?"facebook":"instagram");
   else if(body.action==="draft"||body.action==="publish")await runSocialPublishing(db,body.action);
   else throw new MemberError(400,"Unknown publishing action.");
   return memberResponse(await readSocialStatus(db));
 }catch(error){return memberFailure(error)}
}
