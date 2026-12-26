import {NextRequest,NextResponse} from "next/server";
import {timingSafeEqual} from "node:crypto";
import {memberServices} from "../../../../lib/member-admin-server";
import {runSocialPublishing} from "../../../../lib/social-publishing-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=120;
function reply(value:unknown,status=200){return NextResponse.json(value,{status,headers:{"Cache-Control":"no-store"}})}
export async function GET(req:NextRequest){
 const secret=process.env.CRON_SECRET;
 if(!secret||secret.length<32)return reply({error:"Unauthorized"},401);
 const actual=Buffer.from(req.headers.get("authorization")||""),expected=Buffer.from("Bearer "+secret);
 if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return reply({error:"Unauthorized"},401);
 if(process.env.VERCEL_ENV!=="production"||!process.env.BUFFER_API_KEY)return reply({status:"disabled"});
 try{
   const {db}=memberServices();
   if((await db.doc("socialPublishing/settings").get()).data()?.enabled!==true)return reply({status:"paused"});
   return reply(await runSocialPublishing(db,"auto"));
 }catch{return reply({error:"Social publishing run could not be completed. Check the leadership dashboard."},500)}
}
