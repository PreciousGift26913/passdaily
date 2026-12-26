import "server-only";
import {FieldValue,type Firestore} from "firebase-admin/firestore";
import {MemberError} from "./member-admin-server";
import {socialCard,socialCaption,socialDate} from "./social-card";

const settingsPath="socialPublishing/settings";
const dayPath=(date:string,platform:string)=>"socialPublishingHistory/"+date+"-"+platform;
type Platform="instagram"|"facebook";
const platforms=["instagram","facebook"] as const;
type Mode="draft"|"publish"|"auto";
type Channel={id:string;name:string;service:string;descriptor:string;organizationId:string;isDisconnected:boolean;isLocked:boolean;isQueuePaused:boolean};
type Post={id:string;status:string;externalLink?:string|null};
type History={status:string;postId?:string;providerStatus?:string;message?:string;attempts?:number;mode?:string;channelId?:string};

function apiKey(){
 const key=process.env.BUFFER_API_KEY;
 if(!key||process.env.VERCEL_ENV!=="production")throw new MemberError(503,"Buffer publishing is not configured for the live site.");
 return key;
}
async function gql<T>(query:string,variables:Record<string,unknown>):Promise<T>{
 const key=apiKey();
 const response=await fetch("https://api.buffer.com",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({query,variables}),cache:"no-store",signal:AbortSignal.timeout(10000)});
 const json=await response.json().catch(()=>null);
 if(!response.ok||!json?.data||json.errors?.length)throw Error("Buffer API request could not be confirmed.");
 return json.data as T;
}
async function getChannel(id:string,platform:Platform){
 const {channel:c}=await gql<{channel:Channel}>("query Channel($input: ChannelInput!) { channel(input: $input) { id name service descriptor organizationId isDisconnected isLocked isQueuePaused } }",{input:{id}});
 if(!c||c.id!==id||c.service!==platform||!c.organizationId||c.isDisconnected||c.isLocked||c.isQueuePaused||(platform==="instagram"&&c.name.replace(/^@/,"").toLowerCase()!=="pass.daily")||(platform==="facebook"&&!/page/i.test(c.descriptor)))throw new MemberError(409,"The saved "+platform+" channel is disconnected, paused or no longer valid. Review the publishing destinations.");
 return c;
}
async function upload(image:Buffer,organizationId:string,date:string){
 const b64=(value:string)=>Buffer.from(value).toString("base64");
 const response=await fetch("https://uploads.buffer.com/uploads",{method:"POST",headers:{
 Authorization:"Bearer "+apiKey(),"Tus-Resumable":"1.0.0","Content-Type":"application/offset+octet-stream",
 "Upload-Length":String(image.length),"Upload-Metadata":"filename "+b64("PASS-Daily-"+date+".jpg")+",organizationId "+b64(organizationId)
 },body:new Uint8Array(image).buffer,cache:"no-store",signal:AbortSignal.timeout(15000)});
 if(response.status===403)throw new MemberError(403,"Buffer needs Assets Write permission. Update the production API key.");
 const asset=await response.json().catch(()=>null);
 if(response.status!==201||asset?.status!=="ready"||typeof asset.id!=="string")throw Error("Buffer did not confirm the artwork upload.");
 return asset.id as string;
}
async function createPost(channel:Channel,asset:string,date:string,mode:Mode):Promise<Post>{
 const input={channelId:channel.id,text:socialCaption(date),schedulingType:"automatic",mode:mode==="draft"?"addToQueue":"shareNow",saveToDraft:mode==="draft",needsApproval:false,aiAssisted:true,assets:[{image:{id:asset}}],...(channel.service==="instagram"?{metadata:{instagram:{type:"post",shouldShareToFeed:true,isAiGenerated:true}}}:{})};
 const data=await gql<{createPost:{__typename:string;post?:Post}}>("mutation Publish($input: CreatePostInput!) { createPost(input: $input) { __typename ... on PostActionSuccess { post { id status } } } }",{input});
 if(data.createPost?.__typename!=="PostActionSuccess"||!data.createPost.post?.id)throw Error("Buffer did not confirm the post. Review Buffer before retrying.");
 return data.createPost.post;
}
export async function readSocialStatus(db:Firestore,refresh=false){
 const date=socialDate();
 const [s,last,...rows]=await Promise.all([db.doc(settingsPath).get(),db.doc("socialPublishing/lastRun").get(),...platforms.map(p=>db.doc(dayPath(date,p)).get())]);
 const settings=s.data();
 const history=await Promise.all(rows.map(async(row,i)=>{
   const h=row.data() as History|undefined;
   let providerStatus=h?.providerStatus||"";
   if(refresh&&h?.postId){
     try{
       const {post}=await gql<{post:Post}>("query Post($input: PostInput!) { post(input: $input) { id status } }",{input:{id:h.postId}});
       if(post?.id===h.postId&&typeof post.status==="string"){providerStatus=post.status;await row.ref.set({providerStatus,checkedAt:FieldValue.serverTimestamp()},{merge:true})}
     }catch{/* Keep previous status; never report delivery on failed query. */}
   }
   return {platform:platforms[i],status:h?.status||"not_started",providerStatus,message:h?.message||""};
 }));
 return {date,lastIssue:last.data()?.date===date?String(last.data()?.message||""):"",configured:!!process.env.BUFFER_API_KEY&&process.env.VERCEL_ENV==="production",selected:!!settings?.instagramId&&!!settings?.facebookId,enabled:settings?.enabled===true,tested:settings?.draftTested===true,history,caption:socialCaption(date)};
}
export async function changeAutomation(db:Firestore,enabled:boolean){
 if(enabled)apiKey();
 await db.runTransaction(async tx=>{
  const ref=db.doc(settingsPath),s=(await tx.get(ref)).data();
  if(!s?.instagramId||!s?.facebookId)throw new MemberError(409,"Save both publishing destinations first.");
  if(enabled&&s.draftTested!==true)throw new MemberError(409,"Create and review the test drafts before enabling automatic publishing.");
  tx.update(ref,{enabled,updatedAt:FieldValue.serverTimestamp()});
 });
}
export async function runSocialPublishing(db:Firestore,mode:Mode){
 apiKey();
 const date=socialDate(),settingsRef=db.doc(settingsPath);
 const s=(await settingsRef.get()).data();
 if(!s?.instagramId||!s?.facebookId)throw new MemberError(409,"Save both publishing destinations first.");
 if(mode==="auto"&&s.enabled!==true)return {date,status:"paused"};
 if(mode!=="draft"&&s.draftTested!==true)throw new MemberError(409,"Create and review the test drafts before publishing.");
 const ids={instagram:String(s.instagramId),facebook:String(s.facebookId)};
 // Reserve per date and platform (not account ID) to avoid duplicates after a destination change.
 // A failed upload can be retried; a possibly submitted post never is.
 let jpeg:Buffer|undefined;
 const results:Record<string,string>={};
 for(const platform of platforms){
  const ref=db.doc(dayPath(date,platform));
  const existing=(await ref.get()).data() as History|undefined;
  if(existing&&!(existing.status==="upload_failed"&&(existing.attempts||0)<3)){results[platform]=existing.status;continue;}
  let channel:Channel;
  try{channel=await getChannel(ids[platform],platform);jpeg??=await socialCard(date)}
  catch(error){results[platform]="not_ready";await db.doc("socialPublishing/lastRun").set({date,platform,status:"not_ready",message:error instanceof MemberError?error.message:"Could not prepare the daily artwork.",updatedAt:FieldValue.serverTimestamp()},{merge:true});continue}
  const reserved=await db.runTransaction(async tx=>{
   const [fresh,previous]=await Promise.all([tx.get(settingsRef),tx.get(ref)]);
   const conf=fresh.data(),old=previous.data() as History|undefined;
   if(conf?.instagramId!==ids.instagram||conf?.facebookId!==ids.facebook||(mode==="auto"&&conf.enabled!==true))return false;
   if(old&&!(old.status==="upload_failed"&&(old.attempts||0)<3))return false;
   tx.set(ref,{date,platform,channelId:channel.id,mode,status:"uploading",attempts:(old?.attempts||0)+1,updatedAt:FieldValue.serverTimestamp()});
   return true;
  });
  if(!reserved){results[platform]="already_reserved";continue}
  let asset:string;
  try{asset=await upload(jpeg,channel.organizationId,date)}
  catch(error){await ref.set({status:"upload_failed",message:error instanceof MemberError?error.message:"Artwork upload was not confirmed. You can retry.",updatedAt:FieldValue.serverTimestamp()},{merge:true});results[platform]="upload_failed";continue}
  const latest=(await settingsRef.get()).data();
  if(latest?.instagramId!==ids.instagram||latest?.facebookId!==ids.facebook||(mode==="auto"&&latest?.enabled!==true)){await ref.set({status:"upload_failed",message:"Publishing was paused or destinations changed before submission.",updatedAt:FieldValue.serverTimestamp()},{merge:true});results[platform]="paused";continue}
  // Commit submission intent before the network request. A crash or timeout may have created a post.
  await ref.set({status:"submitting",assetId:asset,updatedAt:FieldValue.serverTimestamp()},{merge:true});
  try{
    const post=await createPost(channel,asset,date,mode);
    const status=mode==="draft"&&post.status==="draft"?"draft_created":"accepted";
    await ref.set({status,postId:post.id,providerStatus:post.status,message:"",updatedAt:FieldValue.serverTimestamp()},{merge:true});results[platform]=status;
  }catch{await ref.set({status:"review_required",message:"Post submission was not confirmed. Check Buffer. No automatic retry will be made to avoid duplicates.",updatedAt:FieldValue.serverTimestamp()},{merge:true});results[platform]="review_required"}
 }
 if(mode==="draft")await db.runTransaction(async tx=>{
  const [current,a,b]=await Promise.all([tx.get(settingsRef),tx.get(db.doc(dayPath(date,"instagram"))),tx.get(db.doc(dayPath(date,"facebook")))]);
  if(current.data()?.instagramId===ids.instagram&&current.data()?.facebookId===ids.facebook&&a.data()?.channelId===ids.instagram&&b.data()?.channelId===ids.facebook&&a.data()?.status==="draft_created"&&b.data()?.status==="draft_created")tx.update(settingsRef,{draftTested:true,updatedAt:FieldValue.serverTimestamp()});
 });
 return {date,results};
}
