"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword, onAuthStateChanged, reload,
  signInWithEmailAndPassword, signInWithPopup, signOut,
  updateProfile, type User,
} from "firebase/auth";
import {requestAccountVerification,requestAccountReset} from "../../lib/auth-mail-client";
import { getFirebaseAuth } from "../../lib/firebase/client";
import { makeProvider, microsoftEnabled, appleEnabled, authError, type ProviderKind } from "./auth-providers";

type AuthFormProps = { mode: "sign-in" | "sign-up" };

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  const [verificationUser,setVerificationUser] = useState<User|null>(null);
  const [resetMode,setResetMode] = useState(false);
  const [cooldownUntil,setCooldownUntil] = useState(0);
  const [now,setNow] = useState(0);
  const remaining = Math.max(0,Math.ceil((cooldownUntil-now)/1000));

  useEffect(()=>{
    try {
      return onAuthStateChanged(getFirebaseAuth(),current=>{
        setVerificationUser(current && !current.emailVerified ? current : null);
      });
    } catch { /* The form will report configuration errors on submission. */ }
  },[]);
  useEffect(()=>{
    if(!cooldownUntil)return;
    const timer=window.setInterval(()=>setNow(Date.now()),1000);
    return ()=>window.clearInterval(timer);
  },[cooldownUntil]);

  function clearMessages(){setError("");setMessage("");}
  function nextPage(){
    const next = new URLSearchParams(window.location.search).get("next");
    const target = next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") && !/[\u0000-\u0020]/.test(next) ? next : "/account";
    router.push(target);router.refresh();
  }
  async function finishSignIn(user:User){
    if(user.emailVerified){await user.getIdToken(true);nextPage();return;}
    setVerificationUser(user);
    setMessage("Your email address still needs verification. If you have not received a link, request one below.");
  }
  async function requestVerification(user:User){
    const time=Date.now();setNow(time);setCooldownUntil(time+60000);
    const result=await requestAccountVerification(user);
    if(result==="verified"){await reload(user);if(user.emailVerified){await finishSignIn(user);return;}}
    setMessage("A verification email has been requested. Check your inbox, Spam/Junk and Promotions folders.");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();if(busy)return;
    setBusy(true);clearMessages();
    try {
      const auth=getFirebaseAuth();
      if(resetMode){
        try {await requestAccountReset(auth,email.trim());}
        catch(caught){
          if(!(typeof caught==="object"&&caught&&"code" in caught&&caught.code==="auth/user-not-found"))throw caught;
        }
        setMessage("If an eligible account exists for this address, a password reset email will be sent. Check your inbox and Spam/Junk. If you normally use Google, Microsoft or Yahoo, sign in using that provider.");
      } else if(mode==="sign-up"){
        const credential=await createUserWithEmailAndPassword(auth,email.trim(),password);
        setVerificationUser(credential.user);
        if(name.trim())await updateProfile(credential.user,{displayName:name.trim()});
        await requestVerification(credential.user);
      } else {
        const credential=await signInWithEmailAndPassword(auth,email.trim(),password);
        await finishSignIn(credential.user);
      }
    } catch(caught){setError(authError(caught));}
    finally{setBusy(false);}
  }

  async function socialSignIn(kind:ProviderKind){
    if(busy)return;setBusy(true);clearMessages();
    try{
      const credential=await signInWithPopup(getFirebaseAuth(),makeProvider(kind));
      await finishSignIn(credential.user);
    }catch(caught){setError(authError(caught));}
    finally{setBusy(false);}
  }

  async function resendVerification(){
    if(!verificationUser||busy||Date.now()<cooldownUntil)return;
    setBusy(true);clearMessages();
    try{await requestVerification(verificationUser);}
    catch(caught){setError(authError(caught));}
    finally{setBusy(false);}
  }

  async function checkVerification(){
    if(!verificationUser||busy)return;
    setBusy(true);clearMessages();
    try{
      await reload(verificationUser);
      await verificationUser.getIdToken(true);
      if(verificationUser.emailVerified){nextPage();}
      else setMessage("We haven't detected verification yet. Open your latest verification email, follow its link, then check again.");
    }catch(caught){setError(authError(caught));}
    finally{setBusy(false);}
  }

  async function useAnotherAccount(){
    setBusy(true);clearMessages();
    try{await signOut(getFirebaseAuth());setVerificationUser(null);setPassword("");setCooldownUntil(0);setResetMode(false);}
    catch(caught){setError(authError(caught));}
    finally{setBusy(false);}
  }
  const feedback=<>{message&&<p className="account-message" role="status">{message}</p>}{error&&<p className="account-error" role="alert">{error}</p>}</>;

  if(verificationUser){
    return <section className="account-form" aria-live="polite">
      <h2>Verify Your Email</h2>
      <p>Verify <strong>{verificationUser.email||"your email address"}</strong> before continuing. Open the verification link in your email. If you haven't received one, check Spam/Junk or request a new link.</p>
      <button className="button button-primary" type="button" onClick={checkVerification} disabled={busy}>{busy?"Please Wait…":"I've Verified My Email"}</button>
      <button className="button" type="button" onClick={resendVerification} disabled={busy||remaining>0}>{remaining>0?`Resend in ${remaining}s`:"Resend Verification Email"}</button>
      {/@(?:yahoo\.[a-z.]+|ymail\.com|rocketmail\.com)$/i.test(verificationUser.email||"")&&<><p>If your verification email is not arriving, you can sign in directly using your Yahoo account instead.</p><button type="button" className="auth-provider-button" disabled={busy} onClick={()=>socialSignIn("yahoo")}><span aria-hidden="true" style={{color:"#6001d2",fontWeight:800}}>Y!</span>Continue with Yahoo</button></>}
      <button className="text-link auth-action" type="button" onClick={useAnotherAccount} disabled={busy}>Use Another Account</button>
      {feedback}
    </section>;
  }

  return <div className="auth-options">
    {!resetMode&&<><div className="auth-provider-list">
      <button type="button" className="auth-provider-button" disabled={busy} onClick={()=>socialSignIn("google")}><span className="auth-provider-google" aria-hidden="true">G</span>Continue with Google</button>
      {microsoftEnabled&&<button type="button" className="auth-provider-button" disabled={busy} onClick={()=>socialSignIn("microsoft")}><span className="auth-provider-microsoft" aria-hidden="true"><i/><i/><i/><i/></span>Continue with Microsoft</button>}
      <button type="button" className="auth-provider-button" disabled={busy} onClick={()=>socialSignIn("yahoo")}><span aria-hidden="true" style={{color:"#6001d2",fontWeight:800}}>Y!</span>Continue with Yahoo</button>
      {appleEnabled&&<button type="button" className="auth-provider-button" disabled={busy} onClick={()=>socialSignIn("apple")}>Continue with Apple</button>}
    </div><div className="auth-divider"><span>Or Use Email</span></div></>}
    <form className="account-form" onSubmit={submit}>
      {resetMode&&<><h2>Reset Your Password</h2><p>Enter your account email address and we'll request a password reset link.</p></>}
      {!resetMode&&mode==="sign-up"&&<label htmlFor="account-name">Your Name<input id="account-name" name="name" autoComplete="name" value={name} onChange={event=>setName(event.target.value)} required maxLength={80}/></label>}
      <label htmlFor="account-email">Email Address<input id="account-email" name="email" type="email" autoComplete="email" value={email} onChange={event=>setEmail(event.target.value)} required/></label>
      {!resetMode&&<label htmlFor="account-password">Password<input id="account-password" name="password" type="password" autoComplete={mode==="sign-up"?"new-password":"current-password"} value={password} onChange={event=>setPassword(event.target.value)} required minLength={mode==="sign-up"?8:undefined}/></label>}
      <button className="button button-primary" type="submit" disabled={busy}>{busy?"Please Wait…":resetMode?"Send Reset Link":mode==="sign-up"?"Create My Account":"Sign In"} <span aria-hidden="true">→</span></button>
      {(mode==="sign-in"||resetMode)&&<button type="button" disabled={busy} className="text-link auth-action" onClick={()=>{setResetMode(!resetMode);clearMessages();setPassword("");}}>{resetMode?"Back to Sign In":"Forgot Password?"}</button>}
      {feedback}
    </form>
  </div>;
}
