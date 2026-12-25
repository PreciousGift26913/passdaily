"use client";
import {useEffect,useState,useCallback,useRef,type FormEvent} from "react";
import Link from "next/link";
import {onIdTokenChanged,type User} from "firebase/auth";
import {getFirebaseAuth} from "../../lib/firebase/client";
import {PASS_LOGO_DATA} from "../pass-logo-data";
import BrandFooter from "../components/brand-footer";

type Category="discussion"|"god-shot"|"prayer"|"announcement"|"meeting";
type Role="Reader"|"Team Leader"|"Batch Leader"|"Platoon Leader"|"Director";
type Room={groupId:string;teamId:string;programme:string;team:string;role:Role;unread?:boolean;lastActivity?:number;lastKind?:string};
type Message={id:string;category:Category;title:string;body:string;author:string;authorRole:string;createdAt:number;meetingAt:number|null;replyCount:number;canRemove:boolean;reportCount:number};
type Feed={room:Room;messages:Message[];nextCursor:string|null;activityAt:number};
const labels:Record<Category,string>={discussion:"Discussion","god-shot":"God-shot",prayer:"Prayer request",announcement:"Announcement",meeting:"Meeting"};
const categories=Object.keys(labels) as Category[];
const keyOf=(r:Room)=>r.groupId+":"+r.teamId;
const readableDate=(value:number)=>value?new Intl.DateTimeFormat(undefined,{dateStyle:"medium",timeStyle:"short"}).format(new Date(value)):"Just now";
const relativeRoom=(r:Room)=>/^team\s/i.test(r.team)?r.team:"Team "+r.team;
async function request<T>(user:User,params?:Record<string,string>,body?:Record<string,unknown>,signal?:AbortSignal):Promise<T>{
 const headers:Record<string,string>={Authorization:"Bearer "+await user.getIdToken()};
 if(body)headers["Content-Type"]="application/json";
 const response=await fetch("/api/community"+(params?"?"+new URLSearchParams(params).toString():""),{method:body?"POST":"GET",headers,body:body?JSON.stringify(body):undefined,cache:"no-store",signal});
 const data=await response.json().catch(()=>null);
 if(!response.ok||!data)throw Error(data?.error||"Community is temporarily unavailable.");
 return data as T;
}
const params=(room:Room)=>({groupId:room.groupId,teamId:room.teamId});
function notice(error:unknown){return error instanceof Error?error.message:"Unable to complete the request."}

function DiscussionReplies({user,room,post,onChange}:{user:User;room:Room;post:Message;onChange:()=>void}){
 const [open,setOpen]=useState(false),[messages,setMessages]=useState<Message[]>([]),[cursor,setCursor]=useState<string|null>(null),[reply,setReply]=useState(""),[busy,setBusy]=useState(false),[loading,setLoading]=useState(false),[message,setMessage]=useState("");
 const load=useCallback(async (earlier?:string,signal?:AbortSignal)=>{
  setLoading(true);setMessage("");
  try{
   const data=await request<Feed>(user,{...params(room),postId:post.id,...(earlier?{cursor:earlier}:{})},undefined,signal);
   if(signal?.aborted)return;
   setMessages(previous=>earlier?[...previous,...data.messages]:data.messages);setCursor(data.nextCursor);
  }catch(e){if(!signal?.aborted)setMessage(notice(e))}finally{if(!signal?.aborted)setLoading(false)}
 },[user,room.groupId,room.teamId,post.id]);
 useEffect(()=>{if(!open)return;const controller=new AbortController();void load(undefined,controller.signal);return()=>controller.abort()},[open,load]);
 async function send(e:FormEvent){
  e.preventDefault();if(busy||!reply.trim())return;setBusy(true);setMessage("");
  try{await request(user,undefined,{...params(room),action:"reply",postId:post.id,body:reply.trim()});setReply("");await load();onChange();}
  catch(e){setMessage(notice(e))}finally{setBusy(false)}
 }
 async function act(item:Message,action:"remove-reply"|"report-reply"){
  if(busy||action==="remove-reply"&&!window.confirm("Remove this reply from the room?"))return;
  setBusy(true);setMessage("");
  try{const r=await request<{message?:string}>(user,undefined,{...params(room),action,postId:post.id,replyId:item.id});await load();onChange();if(r.message)setMessage(r.message)}
  catch(e){setMessage(notice(e))}finally{setBusy(false)}
 }
 return <div className="community-replies">
   <button type="button" className="journey-inline" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?"Hide replies":post.replyCount===0?"Reply":post.replyCount+" "+(post.replyCount===1?"reply":"replies")}</button>
   {open&&<div className="community-replies-inner">
     {loading&&!messages.length?<p>Loading replies…</p>:!messages.length?<p className="community-muted">Be the first to reply.</p>:messages.map(m=><article className="community-reply" key={m.id}><div className="community-post-by"><strong>{m.author}</strong><span>{m.authorRole} · {readableDate(m.createdAt)}</span></div><p>{m.body}</p>{m.reportCount>0&&<small className="community-flag">{m.reportCount} report(s)</small>}<div className="community-actions"><button type="button" disabled={busy} onClick={()=>void act(m,"report-reply")}>Report</button>{m.canRemove&&<button type="button" disabled={busy} onClick={()=>void act(m,"remove-reply")}>Remove</button>}</div></article>)}
     {cursor&&<button type="button" disabled={loading} className="journey-inline" onClick={()=>void load(cursor)}>Load older replies</button>}
     <form className="community-reply-form" onSubmit={send}><label htmlFor={"reply-"+post.id}>Your reply</label><textarea id={"reply-"+post.id} value={reply} onChange={e=>setReply(e.target.value)} maxLength={1200} required rows={3} placeholder="Write an encouraging or thoughtful reply…"/><button className="button button-primary" disabled={busy||!reply.trim()} type="submit">{busy?"Please wait…":"Send Reply"}</button></form>
     {message&&<p role="status" className="community-message">{message}</p>}
   </div>}
 </div>
}
function RoomFeed({user,room,onSeen}:{user:User;room:Room;onSeen:(key:string)=>void}){
 const [messages,setMessages]=useState<Message[]>([]),[cursor,setCursor]=useState<string|null>(null),[actualRole,setActualRole]=useState(room.role),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[status,setStatus]=useState("");
 const [filter,setFilter]=useState<Category|"all">("all"),[category,setCategory]=useState<Category>("discussion"),[heading,setHeading]=useState(""),[body,setBody]=useState(""),[meetingAt,setMeetingAt]=useState("");
 const load=useCallback(async (earlier?:string,signal?:AbortSignal)=>{
  setLoading(true);setError("");
  try{
   const data=await request<Feed>(user,{...params(room),...(earlier?{cursor:earlier}:{})},undefined,signal);
   if(signal?.aborted)return;
   setMessages(previous=>earlier?[...previous,...data.messages]:data.messages);setCursor(data.nextCursor);setActualRole(data.room.role);
   if(!earlier&&data.activityAt){await request(user,undefined,{...params(room),action:"seen",activityAt:data.activityAt},signal).catch(()=>{});if(!signal?.aborted)onSeen(keyOf(room));}
  }catch(e){if(!signal?.aborted){setError(notice(e));setMessages([])}}finally{if(!signal?.aborted)setLoading(false)}
 },[user,room.groupId,room.teamId,onSeen]);
 useEffect(()=>{const controller=new AbortController();void load(undefined,controller.signal);return()=>controller.abort()},[load]);
 async function publish(e:FormEvent){
  e.preventDefault();if(busy||!body.trim())return;setBusy(true);setStatus("");setError("");
  try{
   await request(user,undefined,{...params(room),action:"post",category,title:heading.trim(),body:body.trim(),meetingAt:category==="meeting"?new Date(meetingAt).getTime():null});
   setHeading("");setBody("");setMeetingAt("");setFilter("all");setStatus("Your post is shared with this team.");await load();
  }catch(e){setError(notice(e))}finally{setBusy(false)}
 }
 async function action(post:Message,kind:"remove-post"|"report-post"){
  if(busy||kind==="remove-post"&&!window.confirm("Remove this post from the room?"))return;setBusy(true);setStatus("");setError("");
  try{const data=await request<{message?:string}>(user,undefined,{...params(room),action:kind,postId:post.id});await load();setStatus(data.message||"Post removed.")}
  catch(e){setError(notice(e))}finally{setBusy(false)}
 }
 const canLead=actualRole!=="Reader",allowed=canLead?categories:categories.filter(c=>c!=="announcement"&&c!=="meeting"),shown=messages.filter(m=>filter==="all"||m.category===filter);
 return <section className="community-room" aria-label="Team discussion">
   <header className="community-room-header"><div><p className="eyebrow">{room.programme}</p><h2>{relativeRoom(room)}</h2><span className="community-muted">{actualRole} · Private team room</span></div><button type="button" className="journey-inline" onClick={()=>void load()} disabled={loading}>Refresh</button></header>
   <section className="community-composer"><h3>Share with Your Team</h3><p className="community-muted">Share only what you choose. Personal journals and reading progress are not automatically published. Please avoid confidential details about yourself or others.</p>
    <form onSubmit={publish}><label htmlFor="community-category">Post type</label><select id="community-category" value={category} onChange={e=>setCategory(e.target.value as Category)}>{allowed.map(c=><option key={c} value={c}>{labels[c]}</option>)}</select>
     <label htmlFor="community-title">Title {category==="meeting"?"":"(optional)"}</label><input id="community-title" value={heading} maxLength={120} required={category==="meeting"} onChange={e=>setHeading(e.target.value)} placeholder="Give your post a title"/>
     {category==="meeting"&&<><label htmlFor="community-meeting">Meeting date and time (your local time)</label><input id="community-meeting" type="datetime-local" required value={meetingAt} onChange={e=>setMeetingAt(e.target.value)}/></>}
     <label htmlFor="community-body">{category==="prayer"?"Prayer request":category==="god-shot"?"What did God show you?":"Message"}</label><textarea id="community-body" value={body} maxLength={2000} rows={4} required onChange={e=>setBody(e.target.value)} placeholder={category==="god-shot"?"Share a Scripture insight with your team…":category==="prayer"?"How can your team pray with you?":"Start a conversation or share an update…"}/>
     <div className="community-composer-footer"><span className="community-muted">{body.length}/2000</span><button type="submit" className="button button-primary" disabled={busy||!body.trim()}>{busy?"Please wait…":"Publish to Team"}</button></div>
    </form>
    {status&&<p role="status" className="community-message">{status}</p>}
    {error&&<p role="alert" className="community-error">{error}</p>}
   </section>
   <div className="community-filter" role="group" aria-label="Filter posts">{(["all",...categories] as const).map(c=><button type="button" aria-pressed={filter===c} key={c} onClick={()=>setFilter(c)}>{c==="all"?"All posts":labels[c]}</button>)}</div>
   {loading&&!messages.length?<p role="status">Loading your team conversations…</p>:!shown.length?<div className="community-empty"><h3>{filter==="all"?"Start the Conversation":"No posts of this type yet"}</h3><p>{filter==="all"?"Your team room is ready. Share an encouragement, Scripture insight or question.":"Choose another category or publish a new post."}</p></div>:shown.map(post=><article className="community-post" key={post.id}>
    <div className="community-post-header"><span className={"community-category community-category-"+post.category}>{labels[post.category]}</span><span className="community-muted">{readableDate(post.createdAt)}</span></div>
    <div className="community-post-by"><strong>{post.author}</strong><span>{post.authorRole}</span></div>
    {post.title&&<h3>{post.title}</h3>}
    {post.meetingAt!==null&&<p className="community-meeting"><strong>Meeting:</strong> {readableDate(post.meetingAt)} (your local time)</p>}
    <p className="community-body">{post.body}</p>
    {post.reportCount>0&&<p className="community-flag">{post.reportCount} report(s) — please review this post.</p>}
    <div className="community-actions"><button type="button" disabled={busy} onClick={()=>void action(post,"report-post")}>Report</button>{post.canRemove&&<button type="button" disabled={busy} onClick={()=>void action(post,"remove-post")}>Remove</button>}</div>
    <DiscussionReplies user={user} room={room} post={post} onChange={()=>void load()}/>
   </article>)}
   {cursor&&<button type="button" className="button" disabled={loading} onClick={()=>void load(cursor)}>Load Older Posts</button>}
  </section>;
}
export default function CommunityClient(){
 const [user,setUser]=useState<User|null>(null),[authReady,setAuthReady]=useState(false),[rooms,setRooms]=useState<Room[]>([]),[selected,setSelected]=useState(""),[loading,setLoading]=useState(false),[error,setError]=useState(""),[reload,setReload]=useState(0);
 const lastUid=useRef<string|null>(null);useEffect(()=>{const update=(u:User|null)=>{const next=u?.emailVerified?u:null;if(lastUid.current!==next?.uid){setRooms([]);setSelected("");setError("");setLoading(!!next);lastUid.current=next?.uid??null}setUser(next);setAuthReady(true)};try{return onIdTokenChanged(getFirebaseAuth(),update,()=>update(null))}catch{update(null)}},[]);
 useEffect(()=>{
  setRooms([]);setSelected("");setError("");if(!user)return;
  const controller=new AbortController();setLoading(true);
  request<{rooms:Room[]}>(user,undefined,undefined,controller.signal).then(r=>{if(!controller.signal.aborted){setRooms(r.rooms);setSelected(r.rooms[0]?keyOf(r.rooms[0]):"")}}).catch(e=>{if(!controller.signal.aborted)setError(notice(e))}).finally(()=>{if(!controller.signal.aborted)setLoading(false)});
  return()=>controller.abort();
 },[user?.uid,reload]);
 const markSeen=useCallback((key:string)=>setRooms(old=>old.map(r=>keyOf(r)===key?{...r,unread:false}:r)),[]);
 const selectedRoom=rooms.find(r=>keyOf(r)===selected);
 const unread=rooms.filter(r=>r.unread);
 return <main className="account-page community-page"><header><Link href="/"><img src={PASS_LOGO_DATA} alt="PASS Daily"/></Link><Link href="/account">My Growth</Link></header>
  <section className="community-shell"><div className="community-heading"><p className="eyebrow">FELLOWSHIP & GROWTH</p><h1>PASS Daily Community</h1><p>Encourage one another, explore Scripture, pray together and stay connected with your team.</p></div>
   {!authReady?<p>Checking your account…</p>:!user?<div className="community-empty"><h2>Sign In to Your Team</h2><p>Only verified members can access private rooms.</p><Link className="button button-primary" href="/account/sign-in?next=%2Fcommunity">Sign In</Link></div>:loading?<p role="status">Loading your rooms…</p>:error?<div className="community-empty"><p role="alert">{error}</p><button className="button button-primary" type="button" onClick={()=>setReload(n=>n+1)}>Try Again</button></div>:!rooms.length?<div className="community-empty"><h2>Your Team Room Is Not Available Yet</h2><p>Once you join a group reading programme and receive a team assignment, your private room will appear here.</p><Link className="button button-primary" href="/the-word#journeys">Explore Group Journeys</Link></div>:<div className="community-layout"><aside className="community-sidebar"><div className="community-sidebar-heading"><h2>My Rooms</h2><button type="button" className="journey-inline" onClick={()=>setReload(n=>n+1)}>Refresh</button></div>
     <div className="community-activity"><strong>New activity</strong><span>{unread.length?unread.length+" "+(unread.length===1?"room has":"rooms have")+" updates":"You're all caught up"}</span></div>
     {rooms.map(r=><button key={keyOf(r)} type="button" className="community-room-choice" aria-pressed={selected===keyOf(r)} onClick={()=>setSelected(keyOf(r))}><span><strong>{relativeRoom(r)}</strong><small>{r.programme}</small><small>{r.role}</small></span>{r.unread&&<span className="community-dot" aria-label="New activity"/>}</button>)}
    </aside>{selectedRoom&&<RoomFeed key={selected} room={selectedRoom} user={user} onSeen={markSeen}/>}</div>}
  </section><BrandFooter/></main>;
}
