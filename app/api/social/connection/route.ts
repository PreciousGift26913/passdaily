import {NextRequest} from "next/server";
import {FieldValue} from "firebase-admin/firestore";
import {memberIdentity,memberResponse,memberFailure,MemberError} from "../../../../lib/member-admin-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=30;

type Channel={id:string;name:string;displayName:string|null;descriptor:string;service:string;externalLink:string|null;isDisconnected:boolean;isLocked:boolean;isQueuePaused:boolean;organization:string};
type BufferChannel=Omit<Channel,"organization">;
async function bufferQuery<T>(query:string,variables?:Record<string,unknown>):Promise<T>{
  const key=process.env.BUFFER_API_KEY;
  if(!key||process.env.VERCEL_ENV!=="production")throw new MemberError(503,"Buffer is not configured for the live site.");
  let response:Response;
  try{response=await fetch("https://api.buffer.com",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({query,variables}),cache:"no-store",signal:AbortSignal.timeout(8000)})}
  catch{throw new MemberError(502,"Buffer could not be reached. Try again later.")}
  const result=await response.json().catch(()=>null);
  if(!response.ok||!result?.data||result.errors?.length)throw new MemberError(502,"Buffer did not accept the connection check. Verify the API key, its account-read permission and expiry.");
  return result.data as T;
}
async function channels():Promise<Channel[]>{
  const account=await bufferQuery<{account:{organizations:{id:string;name:string}[]}}>("query { account { organizations { id name } } }");
  const orgs=account.account?.organizations;
  if(!Array.isArray(orgs)||orgs.length>20)throw new MemberError(502,"Buffer organization access could not be verified.");
  const results=await Promise.all(orgs.map(async org=>{
    const data=await bufferQuery<{channels:BufferChannel[]}>("query Channels($input: ChannelsInput!) { channels(input: $input) { id name displayName descriptor service externalLink isDisconnected isLocked isQueuePaused } }",{input:{organizationId:org.id}});
    return data.channels.filter(c=>c.service==="instagram"||c.service==="facebook").map(c=>({...c,organization:org.name}));
  }));
  return results.flat();
}
const instagram=(c:Channel)=>c.service==="instagram"&&c.name.replace(/^@/,"").toLowerCase()==="pass.daily";
const facebook=(c:Channel)=>c.service==="facebook"&&/page/i.test(c.descriptor);
const ready=(c:Channel)=>!c.isDisconnected&&!c.isLocked;
const settingsPath="socialPublishing/settings";

export async function GET(req:NextRequest){
  try{
    const {db}=await memberIdentity(req,true);
    const configured=process.env.VERCEL_ENV==="production"&&!!process.env.BUFFER_API_KEY;
    const saved=(await db.doc(settingsPath).get()).data();
    const list=configured&&req.nextUrl.searchParams.get("check")==="1"?await channels():null;
    return memberResponse({configured,channels:list,selection:saved?{instagramId:saved.instagramId||"",facebookId:saved.facebookId||""}:null,automation:saved?.enabled===true});
  }catch(error){return memberFailure(error)}
}
export async function POST(req:NextRequest){
  try{
    const {db,identity}=await memberIdentity(req,true);
    const body=await req.json().catch(()=>null);
    if(!body||typeof body.instagramId!=="string"||typeof body.facebookId!=="string"||body.instagramId.length>200||body.facebookId.length>200||body.confirmed!==true)throw new MemberError(400,"Select and confirm both PASS Daily channels.");
    const list=await channels();
    const ig=list.find(c=>c.id===body.instagramId&&instagram(c)&&ready(c));
    const fb=list.find(c=>c.id===body.facebookId&&facebook(c)&&ready(c));
    if(!ig||!fb)throw new MemberError(400,"Choose the connected @pass.daily professional account and the correct Facebook Page.");
    const unchanged=await db.runTransaction(async tx=>{
      const ref=db.doc(settingsPath),old=(await tx.get(ref)).data();
      if(old?.instagramId===ig.id&&old?.facebookId===fb.id)return true;
      tx.set(ref,{instagramId:ig.id,facebookId:fb.id,instagramName:ig.name,facebookName:fb.displayName||fb.name,enabled:false,draftTested:false,updatedAt:FieldValue.serverTimestamp(),updatedBy:identity.uid});
      return false;
    });
    return memberResponse({message:unchanged?"Both channels are already saved. Publishing settings were preserved.":"Both channels saved. Automatic publishing is paused until the new destinations are tested.",selection:{instagramId:ig.id,facebookId:fb.id}});
  }catch(error){return memberFailure(error)}
}
