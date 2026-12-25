import { GoogleAuthProvider, OAuthProvider } from "firebase/auth";

export type ProviderKind = "google" | "microsoft" | "yahoo" | "apple";
export const appleEnabled=process.env.NEXT_PUBLIC_APPLE_SIGN_IN==="true";
export const microsoftEnabled = process.env.NEXT_PUBLIC_MICROSOFT_SIGN_IN === "true";

export function makeProvider(kind: ProviderKind) {
  const provider = kind === "google" ? new GoogleAuthProvider() : new OAuthProvider(kind==="yahoo"?"yahoo.com":kind==="apple"?"apple.com":"microsoft.com");
  if(kind==="yahoo"){provider.addScope("email");provider.addScope("profile");}
  else if(kind==="apple"){provider.addScope("email");provider.addScope("name");}
  else provider.setCustomParameters({ prompt: "select_account" });
  return provider;
}

export function authError(error: unknown) {
  const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
  switch (code) {
    case "auth/email-already-in-use": return "An account already exists with this email address. Please sign in instead.";
    case "auth/account-exists-with-different-credential": return "This email already has an account using another sign-in method. Sign in using your original method, then connect this provider in My Growth.";
    case "auth/credential-already-in-use": return "This provider is already connected to another account. Your current account has not been changed.";
    case "auth/provider-already-linked": return "This provider is already connected to your account.";
    case "auth/invalid-email": return "Please enter a valid email address.";
    case "auth/weak-password": return "Please choose a stronger password with at least 8 characters.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found": return "The email address or password is incorrect, or this sign-in method is not connected to your account.";
    case "auth-mail/attestation": return "We could not verify this request. Refresh the page and try again.";
    case "auth-mail/unavailable": return "Email delivery is temporarily unavailable. Please try again later.";
    case "auth/too-many-requests": return "Too many requests. Please wait a little before trying again.";
    case "auth/network-request-failed": return "We couldn't connect. Check your internet connection and try again.";
    case "auth/popup-blocked": return "Your browser blocked the sign-in window. Allow pop-ups for PASS Daily and try again.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request": return "The sign-in window was closed. You can try again or use your email and password.";
    case "auth/operation-not-allowed": return "This sign-in option is not enabled yet. Please use another sign-in method.";
    case "auth/unauthorized-domain": return "This website address is not authorized for sign-in yet. Try the main PASS Daily address or contact support.";
    case "auth/requires-recent-login": return "Please sign out and sign in again before connecting another sign-in method.";
    default: return "We couldn't complete this request. Please try again.";
  }
}
