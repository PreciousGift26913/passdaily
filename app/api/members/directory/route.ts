import {NextRequest} from "next/server";
import {memberIdentity,memberResponse,memberFailure,MemberError,validId,validUid,inviteableGroup} from "../../../../lib/member-admin-server";
import {FieldValue} from "firebase-admin/firestore";
import type {UserRecord} from "firebase-admin/auth";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=30;

export async function GET(req:NextRequest){
  try{
    const {auth,db}=await memberIdentity(req,true);
    const params=req.nextUrl.searchParams,groupId=params.get("group")||"",cursor=params.get("cursor")||undefined,email=params.get("email")?.trim();
    if(groupId&&!validId(groupId))throw new MemberError(400,"Invalid programme.");
    if(cursor&&cursor.length>3000)throw new MemberError(400,"Invalid page.");
    let users:UserRecord[],next:string|undefined;
    if(email){
      if(email.length>254||!email.includes("@"))throw new MemberError(400,"Enter a complete email address.");
      try{users=[await auth.getUserByEmail(email)];}catch(e){if((e as {code?:string}).code==="auth/user-not-found")users=[];else throw e;}
    }else{
      const page=await auth.listUsers(50,cursor);users=page.users;next=page.pageToken;
    }
    const eligible=users.filter(u=>validUid(u.uid));
    let enrollment=new Set<string>(),invites=new Set<string>();
    if(groupId&&eligible.length){
      const docs=await db.getAll(...eligible.map(u=>db.doc("users/"+u.uid+"/enrollments/group-"+groupId)),...eligible.map(u=>db.doc("memberInvitations/"+u.uid+"/groups/"+groupId)));
      enrollment=new Set(docs.slice(0,eligible.length).filter(d=>d.exists&&d.data()?.mode==="group"&&d.data()?.groupId===groupId).map(d=>d.ref.parent.parent!.id));
      invites=new Set(docs.slice(eligible.length).filter(d=>d.exists&&d.data()?.status==="pending").map(d=>d.ref.parent.parent!.id));
    }
    return memberResponse({members:eligible.map(u=>({uid:u.uid,name:u.displayName||"",email:u.email||"",verified:u.emailVerified,disabled:u.disabled,created:u.metadata.creationTime||"",lastSignIn:u.metadata.lastSignInTime||"",enrolled:enrollment.has(u.uid),invited:invites.has(u.uid)})),next:next||null});
  }catch(error){return memberFailure(error)}
}
export async function POST(req:NextRequest){
  try{
    const {auth,db,identity}=await memberIdentity(req,true);
    const body=await req.json().catch(()=>null);
    if(!body||!validUid(body.uid)||!validId(body.groupId)||!["invite","cancel"].includes(body.action))throw new MemberError(400,"Invalid invitation request.");
    const uid=body.uid,groupId=body.groupId;
    const target=await auth.getUser(uid).catch(()=>{throw new MemberError(404,"Account could not be found.")});
    if(body.action==="invite"&&(!target.email||target.disabled))throw new MemberError(400,"This account cannot receive an invitation.");
    const invitation=db.doc("memberInvitations/"+uid+"/groups/"+groupId);
    await db.runTransaction(async tx=>{
      const [role,g,e,i]=await Promise.all([tx.get(db.doc("programLeadership/"+identity.uid)),tx.get(db.doc("groups/"+groupId)),tx.get(db.doc("users/"+uid+"/enrollments/group-"+groupId)),tx.get(invitation)]);
      if(role.data()?.role!=="director")throw new MemberError(403,"Director access required.");
      if(e.exists)throw new MemberError(409,"This member is already enrolled.");
      if(body.action==="cancel"){
        if(i.data()?.status==="pending")tx.delete(invitation);
        return;
      }
      if(!inviteableGroup(g.data()))throw new MemberError(409,"Choose a published upcoming or active programme.");
      if(i.data()?.status==="pending")return;
      tx.set(invitation,{status:"pending",createdAt:FieldValue.serverTimestamp(),invitedBy:identity.uid});
    });
    return memberResponse({ok:true});
  }catch(error){return memberFailure(error)}
}
