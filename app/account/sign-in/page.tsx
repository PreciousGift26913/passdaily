import { privateMetadata } from "../../seo";
export const metadata = privateMetadata("Sign In | PASS Daily");
import Link from "next/link";
import BrandFooter from "../../components/brand-footer";
import AuthSwitch from "../auth-switch";
import AuthForm from "../auth-form";
import { PASS_LOGO_DATA } from "../../pass-logo-data";

export default function SignInPage() {
  return <main className="account-page"><header><Link href="/"><img src={PASS_LOGO_DATA} alt="PASS Daily" /></Link><Link href="/">Back to PASS Daily</Link></header><section className="account-card"><p className="eyebrow">WELCOME BACK</p><h1>Continue Your Journey.</h1><p>Sign in to keep your account-backed reading progress together across your devices.</p><AuthForm mode="sign-in" /><p className="account-switch">New to PASS Daily? <AuthSwitch mode="sign-up">Create an Account</AuthSwitch></p></section><BrandFooter /></main>;
}
