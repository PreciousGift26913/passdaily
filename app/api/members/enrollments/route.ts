import {NextRequest} from "next/server";
import {FieldValue} from "firebase-admin/firestore";
import {memberIdentity,memberResponse,memberFailure,MemberError,validId,validUid,inviteableGroup} from "../../../../lib/member-admin-server";
import {getPlan} from "../../../the-word/journey-plans";
import {validDate,validZone,today} from "../../../../lib/reading-journeys";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=30;

export async function POST(req:NextRequest){
  try{
    const {auth,db,identity}=await memberIdentity(req,true);
    if(process.env.VERCEL_ENV==="preview")throw new MemberError(403,"Manual enrollment is available only on the live site.");
    const body=await req.json().catch(()=>null);
    if(!body||!validUid(body.uid)||!["individual","group"].includes(body.mode)||body.confirmed!==true)throw new MemberError(400,"Choose a member and confirm their agreement before enrolling.");
    const uid=body.uid,mode=body.mode as "individual"|"group";
    const target=await auth.getUser(uid).catch(()=>{throw new MemberError(404,"Account could not be found.")});
    if(target.disabled||!target.emailVerified)throw new MemberError(409,"The member must have an active, verified account. Use an invitation if verification is pending.");
    const groupId=mode==="group"?body.groupId:"";
    const name=typeof body.name==="string"?body.name.trim():"";
    if(mode==="group"&&(!validId(groupId)||!name||name.length>80))throw new MemberError(400,"Select a group and enter the member’s accountability name.");
    const plan=mode==="individual"?getPlan(body.planId):undefined;
    if(mode==="individual"&&(!plan||!validDate(body.startDate)||typeof body.timeZone!=="string"||body.timeZone.length>80||!validZone(body.timeZone)||body.startDate<today(body.timeZone)))throw new MemberError(400,"Choose a valid reading plan, time zone and start date of today or later.");
    const enrollmentId=mode==="group"?"group-"+groupId:"individual-"+plan!.id;
    const enrollment=db.doc("users/"+uid+"/enrollments/"+enrollmentId);
    const audit=db.collection("memberEnrollmentAudit").doc();
    await db.runTransaction(async tx=>{
      const role=await tx.get(db.doc("programLeadership/"+identity.uid));
      if(role.data()?.role!=="director")throw new MemberError(403,"Director access required.");
      const existing=await tx.get(enrollment);
      if(existing.exists)throw new MemberError(409,"This member is already enrolled in that journey. Existing progress has not been changed.");
      let planId=plan?.id||"",startDate=body.startDate as string,timeZone=body.timeZone as string;
      if(mode==="group"){
        const member=db.doc("groups/"+groupId+"/members/"+uid);
        const invitation=db.doc("memberInvitations/"+uid+"/groups/"+groupId);
        const [groupSnap,memberSnap,inviteSnap]=await Promise.all([tx.get(db.doc("groups/"+groupId)),tx.get(member),tx.get(invitation)]);
        const group=inviteableGroup(groupSnap.data());
        if(!group)throw new MemberError(409,"Choose a published upcoming or active group programme.");
        planId=group.planId;startDate=group.startDate;timeZone=group.timeZone;
        if(!memberSnap.exists)tx.create(member,{name,contactEmail:"",updatedAt:FieldValue.serverTimestamp()});
        if(inviteSnap.exists&&inviteSnap.data()?.status==="pending")tx.delete(invitation);
      }
      tx.create(enrollment,{planId,mode,groupId,startDate,timeZone,completedDays:0,emailReminders:false,createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});
      tx.create(audit,{uid,directorUid:identity.uid,enrollmentId,planId,mode,groupId,agreementConfirmed:true,createdAt:FieldValue.serverTimestamp()});
    });
    return memberResponse({ok:true,enrollmentId},201);
  }catch(error){return memberFailure(error)}
}
