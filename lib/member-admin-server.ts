import "server-only";
import {cert,getApps,initializeApp} from "firebase-admin/app";
import {getAuth} from "firebase-admin/auth";
import {getFirestore} from "firebase-admin/firestore";
import {NextRequest,NextResponse} from "next/server";
import {getPlan} from "../app/the-word/journey-plans";
import {validDate,validZone,dateForDay,today} from "./reading-journeys";

export class MemberError extends Error{
  constructor(public status:number,message:string){super(message)}
}
export function memberServices(){
  const raw=process.env.FIREBASE_MEMBER_SERVICE_ACCOUNT;
  if(!raw)throw new MemberError(503,"Member management is not configured.");
  try{
    const account=JSON.parse(raw);
    if(account.project_id!==process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID)throw Error("Project mismatch");
    const app=getApps().find(a=>a.name==="passdaily-members")||initializeApp({credential:cert(account)},"passdaily-members");
    return {auth:getAuth(app),db:getFirestore(app)};
  }catch{throw new MemberError(503,"Member management configuration is unavailable.")}
}
export async function memberIdentity(req:NextRequest,requireDirector=false){
  const header=req.headers.get("authorization")||"";
  if(!header.startsWith("Bearer ")||header.length>10000)throw new MemberError(401,"Sign in to continue.");
  const {auth,db}=memberServices();
  const identity=await auth.verifyIdToken(header.slice(7),true).catch(()=>{throw new MemberError(401,"Sign in again to continue.")});
  if(identity.email_verified!==true)throw new MemberError(403,"Verify your email first.");
  if(requireDirector&&((await db.doc("programLeadership/"+identity.uid).get()).data()?.role!=="director"))throw new MemberError(403,"Director access required.");
  return {auth,db,identity};
}
export const validId=(id:unknown):id is string=>typeof id==="string"&&/^[A-Za-z0-9_-]{1,120}$/.test(id);
export const validUid=(uid:unknown):uid is string=>typeof uid==="string"&&uid.length>0&&uid.length<=128&&!uid.includes("/")&&uid!=="."&&uid!=="..";
export function inviteableGroup(data:Record<string,unknown>|undefined){
  if(!data||data.published!==true||typeof data.planId!=="string"||typeof data.title!=="string"||!validDate(data.startDate)||!validZone(data.timeZone))return null;
  const plan=getPlan(data.planId);
  if(!plan||today(data.timeZone)>dateForDay(data.startDate,plan.days.length,plan.daysPerWeek))return null;
  return {planId:plan.id,title:data.title,startDate:data.startDate,timeZone:data.timeZone,total:plan.days.length};
}
export function memberResponse(data:unknown,status=200){return NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store, max-age=0","Vary":"Authorization"}})}
export function memberFailure(error:unknown){return error instanceof MemberError?memberResponse({error:error.message},error.status):memberResponse({error:"Member management could not complete this request. Check the service configuration or try again."},500)}
