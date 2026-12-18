"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  reload,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { getFirebaseAuth } from "../../lib/firebase/client";

type AuthFormProps = { mode: "sign-in" | "sign-up" };

function friendlyError(error: unknown) {
  const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
  switch (code) {
    case "auth/email-already-in-use": return "An account already exists with this email address. Please sign in instead.";
    case "auth/invalid-email": return "Please enter a valid email address.";
    case "auth/weak-password": return "Please choose a stronger password with at least 8 characters.";
    case "auth/invalid-credential": return "The email address or password is incorrect. Please try again.";
    case "auth/too-many-requests": return "Too many requests. Please wait a little before trying again.";
    case "auth/network-request-failed": return "We couldn't connect. Check your internet connection and try again.";
    default: return error instanceof Error ? error.message : "Something went wrong. Please try again.";
  }
}

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [verificationUser, setVerificationUser] = useState<User | null>(null);

  async function submit(event: import("react").FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const auth = getFirebaseAuth();
      if (mode === "sign-up") {
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (name.trim()) await updateProfile(credential.user, { displayName: name.trim() });
        setVerificationUser(credential.user);
        await sendEmailVerification(credential.user);
        setMessage("Your account is ready. We've sent a verification link to your email address.");
      } else {
        const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
        if (!credential.user.emailVerified) {
          setVerificationUser(credential.user);
          await sendEmailVerification(credential.user);
          setMessage("This email address still needs verification. We've sent another verification link.");
          return;
        }
        const next = new URLSearchParams(window.location.search).get("next");
        router.push(next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "/account");
        router.refresh();
      }
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setBusy(false);
    }
  }

  async function resendVerification() {
    if (!verificationUser) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await sendEmailVerification(verificationUser);
      setMessage("A new verification email has been requested. Check your inbox, Spam/Junk and Promotions folders.");
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setBusy(false);
    }
  }

  async function checkVerification() {
    if (!verificationUser) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await reload(verificationUser);
      await verificationUser.getIdToken(true);
      if (verificationUser.emailVerified) {
        const next = new URLSearchParams(window.location.search).get("next");
        router.push(next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "/account");
        router.refresh();
      } else {
        setMessage("We haven't detected verification yet. Open the latest email from PASS Daily, follow its link, then check again.");
      }
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setBusy(false);
    }
  }

  async function useAnotherAccount() {
    setBusy(true);
    setError("");
    try {
      await signOut(getFirebaseAuth());
      setVerificationUser(null);
      setMessage("");
      setPassword("");
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setBusy(false);
    }
  }

  if (verificationUser) {
    return (
      <section className="account-form" aria-live="polite">
        <h2>Check your email</h2>
        <p>Your PASS Daily account has been created. We sent a verification link to <strong>{verificationUser.email}</strong>.</p>
        <p>Open the email and select its verification link. If you don't see it, check Spam/Junk and Promotions. Some email providers may delay or filter automated messages.</p>
        <button className="button button-primary" type="button" onClick={checkVerification} disabled={busy}>
          {busy ? "Please wait…" : "I've verified my email"}
        </button>
        <button className="button" type="button" onClick={resendVerification} disabled={busy}>
          Resend verification email
        </button>
        <button className="text-link" type="button" onClick={useAnotherAccount} disabled={busy}>
          Use another account
        </button>
        {message && <p className="account-message" role="status">{message}</p>}
        {error && <p className="account-error" role="alert">{error}</p>}
      </section>
    );
  }

  return (
    <form className="account-form" onSubmit={submit}>
      {mode === "sign-up" && <label htmlFor="account-name">Your name<input id="account-name" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={80} /></label>}
      <label htmlFor="account-email">Email address<input id="account-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
      <label htmlFor="account-password">Password<input id="account-password" name="password" type="password" autoComplete={mode === "sign-up" ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} /></label>
      <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "sign-up" ? "Create my account" : "Sign in"} <span aria-hidden="true">→</span></button>
      {message && <p className="account-message" role="status">{message}</p>}
      {error && <p className="account-error" role="alert">{error}</p>}
    </form>
  );
}
