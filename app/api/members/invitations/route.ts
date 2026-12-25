import {NextRequest} from "next/server";
import {memberIdentity,memberResponse,memberFailure,MemberError,validId,inviteableGroup} from "../../../../lib/member-admin-server";
import {FieldValue} from "firebase-admin/firestore";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=30;
export async function GET(req:NextRequest){
  try{
    const {db,identity}=await memberIdentity(req);
    const invites=await db.collection("memberInvitations/"+identity.uid+"/groups").where("status","==","pending").limit(100).get();
    const result=await Promise.all(invites.docs.filter(i=>validId(i.id)).map(async i=>{
      const [g,e]=await Promise.all([db.doc("groups/"+i.id).get(),db.doc("users/"+identity.uid+"/enrollments/group-"+i.id).get()]);
      const group=inviteableGroup(g.data());
      return group&&!e.exists?{groupId:i.id,...group}:null;
    }));
    return memberResponse({invitations:result.filter(Boolean)});
  }catch(error){return memberFailure(error)}
}
export async function POST(req:NextRequest){
  try{
    const {db,identity}=await memberIdentity(req);
    const body=await req.json().catch(()=>null);
    if(!body||!validId(body.groupId)||!["accept","decline"].includes(body.action))throw new MemberError(400,"Invalid invitation request.");
    const groupId=body.groupId,uid=identity.uid;
    const name=typeof body.name==="string"?body.name.trim():"";
    if(body.action==="accept"&&(!name||name.length>80))throw new MemberError(400,"Please enter your name (up to 80 characters).");
    const invitation=db.doc("memberInvitations/"+uid+"/groups/"+groupId),enrollment=db.doc("users/"+uid+"/enrollments/group-"+groupId),member=db.doc("groups/"+groupId+"/members/"+uid);
    await db.runTransaction(async tx=>{
      const [i,g,e,m]=await Promise.all([tx.get(invitation),tx.get(db.doc("groups/"+groupId)),tx.get(enrollment),tx.get(member)]);
      if(i.data()?.status!=="pending")throw new MemberError(409,"This invitation is no longer available.");
      if(body.action==="decline"){tx.delete(invitation);return;}
      const group=inviteableGroup(g.data());
      if(!group)throw new MemberError(409,"This programme is no longer accepting invitations.");
      if(!e.exists){
        tx.create(enrollment,{mode:"group",groupId,planId:group.planId,startDate:group.startDate,timeZone:group.timeZone,completedDays:0,emailReminders:body.emailReminders===true,createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});
        if(!m.exists)tx.create(member,{name,contactEmail:"",updatedAt:FieldValue.serverTimestamp()});
      }
      tx.delete(invitation);
    });
    return memberResponse({ok:true});
  }catch(error){return memberFailure(error)}
}
