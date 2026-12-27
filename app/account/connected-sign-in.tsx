"use client";
import { useState } from "react";
import { linkWithPopup, type User } from "firebase/auth";
import { getFirebaseAuth } from "../../lib/firebase/client";
import { authError, makeProvider, microsoftEnabled, type ProviderKind } from "./auth-providers";
import ProviderBrandIcon from "./provider-brand-icon";

export default function ConnectedSignIn({user}:{user:User}){
  const [providers,setProviders]=useState(()=>user.providerData.map(p=>p.providerId));
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  async function connect(kind:ProviderKind){
    if(busy)return;
    setBusy(true);setMessage("");setError("");
    try{
      const current=getFirebaseAuth().currentUser;
      if(!current||current.uid!==user.uid||!current.emailVerified)throw new Error("Account changed");
      const result=await linkWithPopup(current,makeProvider(kind));
      await result.user.getIdToken(true);
      setProviders(result.user.providerData.map(p=>p.providerId));
      setMessage(`${kind==="google"?"Google":kind==="microsoft"?"Microsoft":"Yahoo"} has been connected to your existing account.`);
    }catch(caught){setError(authError(caught));}
    finally{setBusy(false);}
  }
  return <details className="auth-connected">
    <summary>Connected Sign-in Methods</summary>
    <p>Connect another sign-in method to this account without moving your reading progress.</p>
    <p className="auth-connected-list">{[["password","Email and Password"],["google.com","Google"],["microsoft.com","Microsoft"],["yahoo.com","Yahoo"],["apple.com","Apple"]].filter(([id])=>providers.includes(id)).map(([,name])=>name).join(" · ")}</p>
    <div className="auth-provider-list">
      {!providers.includes("google.com")&&<button className="auth-provider-button" type="button" disabled={busy} onClick={()=>connect("google")}><ProviderBrandIcon provider="google"/>Connect Google</button>}
      {microsoftEnabled&&!providers.includes("microsoft.com")&&<button className="auth-provider-button" type="button" disabled={busy} onClick={()=>connect("microsoft")}><ProviderBrandIcon provider="microsoft"/>Connect Microsoft</button>}
      {!providers.includes("yahoo.com")&&<button className="auth-provider-button" type="button" disabled={busy} onClick={()=>connect("yahoo")}><ProviderBrandIcon provider="yahoo"/>Connect Yahoo</button>}
    </div>
    {message&&<p className="account-message" role="status">{message}</p>}
    {error&&<p className="account-error" role="alert">{error}</p>}
  </details>;
}
