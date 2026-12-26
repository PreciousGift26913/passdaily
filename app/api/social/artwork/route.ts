import {NextRequest,NextResponse} from "next/server";
import {memberIdentity,memberFailure} from "../../../../lib/member-admin-server";
import {socialDate,socialCard} from "../../../../lib/social-card";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=30;
export async function GET(req:NextRequest){
 try{
  await memberIdentity(req,true);
  const jpeg=await socialCard(socialDate());
  return new NextResponse(new Uint8Array(jpeg).buffer,{headers:{"Content-Type":"image/jpeg","Cache-Control":"private, no-store","Vary":"Authorization"}});
 }catch(error){return memberFailure(error)}
}
