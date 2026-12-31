import {NextRequest} from "next/server";
import {FieldValue,type DocumentData} from "firebase-admin/firestore";
import {memberIdentity,memberResponse,memberFailure,MemberError} from "../../../../lib/member-admin-server";
import {publishedCourses} from "../../../discipleship/published-courses";
import {LESSONS_PER_MODULE,type FormationLesson} from "../../../discipleship/formation";
import {createHash} from "node:crypto";
import {createdToKnowGod} from "../../../admin/discipleship/created-to-know-god";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const collectionName="discipleshipEditorial";
const catalogue=publishedCourses.flatMap(c=>c.lessons.map((lesson,i)=>({
 id:c.id+"-"+(i+1),course:c.id,courseTitle:c.title,module:c.modules[Math.floor(i/LESSONS_PER_MODULE)].title,
 moduleGoal:c.modules[Math.floor(i/LESSONS_PER_MODULE)].goal,moduleReview:c.modules[Math.floor(i/LESSONS_PER_MODULE)].review,
 number:i+1,lesson,sourceHash:createHash("sha256").update(JSON.stringify(lesson)).digest("hex")
})));
const statuses=["draft","review","approved"] as const;
type Status=typeof statuses[number];
const statusValid=(s:unknown):s is Status=>statuses.some(x=>x===s);
const string=(x:unknown):x is string=>typeof x==="string"&&x.trim().length>0&&x.length<=16000;
const strings=(x:unknown):x is string[]=>Array.isArray(x)&&x.length>0&&x.length<=40&&x.every(string);
const pairs=(x:unknown)=>Array.isArray(x)&&x.length>0&&x.length<=40&&x.every(v=>Array.isArray(v)&&v.length===2&&v.every(string));
function validLesson(x:unknown):x is FormationLesson{
 if(!x||typeof x!=="object")return false;
 const l=x as FormationLesson;
 const keys=["title","virtue","refs","teach","study","scenario","practice","reflect","prayer","memory","quiz"];
 return Object.keys(l).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(l,k))&&string(l.title)&&l.title.length<=240&&string(l.virtue)&&strings(l.refs)&&pairs(l.teach)&&pairs(l.study)&&Array.isArray(l.scenario)&&l.scenario.length===2&&l.scenario.every(string)&&strings(l.practice)&&strings(l.reflect)&&string(l.prayer)&&string(l.memory)&&Array.isArray(l.quiz)&&l.quiz.length>0&&l.quiz.length<=40&&l.quiz.every(q=>Array.isArray(q)&&q.length===4&&string(q[0])&&strings(q[1])&&q[1].length>=2&&Number.isInteger(q[2])&&q[2]>=0&&q[2]<q[1].length&&string(q[3]))&&Buffer.byteLength(JSON.stringify(l),"utf8")<=100000;
}
type Entry=typeof catalogue[number];
function editable(item:Entry, data:DocumentData|undefined){
 let lesson=item.lesson;
 if(data?.lessonJson){const parsed:unknown=JSON.parse(data.lessonJson);if(!validLesson(parsed))throw new MemberError(500,"A saved lesson needs recovery. No content was overwritten.");lesson=parsed;}
 return {lesson,status:statusValid(data?.status)&&data?.sourceHash===item.sourceHash?data.status:"draft" as Status,notes:typeof data?.notes==="string"?data.notes:"",revision:Number.isInteger(data?.revision)?data!.revision as number:0,sourceChanged:!!data&&data.sourceHash!==item.sourceHash,updatedAt:data?.updatedAt?.toDate?.().toISOString()||null};
}
export async function GET(req:NextRequest){
 try{
  const {db}=await memberIdentity(req,true);
  const id=req.nextUrl.searchParams.get("id");
  if(id){
    const item=catalogue.find(x=>x.id===id);if(!item)throw new MemberError(404,"Lesson not found.");
    const ref=db.collection(collectionName).doc(id);
    if(req.nextUrl.searchParams.get("history")==="1"){
      const versions=await ref.collection("versions").orderBy("revision","desc").limit(50).get();
      return memberResponse({versions:[...versions.docs.map(d=>{const v=d.data();return {revision:v.revision,status:v.status,updatedAt:v.updatedAt?.toDate?.().toISOString()||null};}),{revision:0,status:"draft",updatedAt:null}]});
    }
    const version=req.nextUrl.searchParams.get("version");
    if(version!==null){
      if(!/^\d{1,9}$/.test(version))throw new MemberError(400,"Invalid version.");
      if(version==="0")return memberResponse({lesson:item.lesson,notes:""});
      const data=(await ref.collection("versions").doc(version).get()).data();
      if(!data)throw new MemberError(404,"Version not found.");
      const saved=editable(item,data);
      return memberResponse({lesson:saved.lesson,notes:saved.notes});
    }
    const data=(await ref.get()).data();return memberResponse({...item,...editable(item,data),...(item.id==="foundations-1"?{experienceProposal:createdToKnowGod}:{})});
  }
  const saved=await db.collection(collectionName).get();
  const byId=new Map(saved.docs.map(d=>[d.id,d.data()]));
  if(req.nextUrl.searchParams.get("export")==="1"){
    const lessons=catalogue.map(item=>({...item,...editable(item,byId.get(item.id))}));
    if(lessons.some(l=>l.status!=="approved"))throw new MemberError(409,"Approve every lesson before exporting the release candidate.");
    return memberResponse({format:"passdaily-discipleship-review-v1",exportedAt:new Date().toISOString(),lessons:lessons.map(({id,course,number,lesson,sourceHash})=>({id,course,number,lesson,sourceHash}))});
  }
  return memberResponse({lessons:catalogue.map(item=>{const data=editable(item,byId.get(item.id));return {id:item.id,course:item.course,courseTitle:item.courseTitle,module:item.module,number:item.number,title:data.lesson.title,status:data.status,sourceChanged:data.sourceChanged};})});
 }catch(e){return memberFailure(e)}
}
export async function POST(req:NextRequest){
 try{
  const {db,identity}=await memberIdentity(req,true);
  if(process.env.VERCEL_ENV==="preview")throw new MemberError(403,"Review changes are saved only on the live site.");
  const raw=await req.text();
  if(Buffer.byteLength(raw,"utf8")>130000)throw new MemberError(413,"Lesson is too large.");
  const body=JSON.parse(raw);
  const item=catalogue.find(x=>x.id===body?.id);
  if(!item||!validLesson(body.lesson)||!statusValid(body.status)||typeof body.notes!=="string"||body.notes.length>8000||!Number.isInteger(body.revision)||body.revision<0||body.sourceHash!==item.sourceHash)throw new MemberError(400,"Check all lesson fields and reload if the original curriculum changed.");
  const ref=db.collection(collectionName).doc(item.id);
  await db.runTransaction(async tx=>{
    const old=(await tx.get(ref)).data();
    if((old?.revision||0)!==body.revision)throw new MemberError(409,"This lesson changed in another session. Reload before editing again.");
    if(old && old.revision>0){
      // Keep the previous saved version before replacing it. History is never public.
      tx.set(ref.collection("versions").doc(String(old.revision)),old);
    }
    tx.set(ref,{lessonJson:JSON.stringify(body.lesson),status:body.status,notes:body.notes,revision:body.revision+1,sourceHash:item.sourceHash,updatedAt:FieldValue.serverTimestamp(),updatedBy:identity.uid});
  });
  return memberResponse({...item,...editable(item,(await ref.get()).data()),...(item.id==="foundations-1"?{experienceProposal:createdToKnowGod}:{})});
 }catch(e){return memberFailure(e)}
}
