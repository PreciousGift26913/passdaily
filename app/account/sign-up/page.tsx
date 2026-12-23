import { privateMetadata } from "../../seo";
export const metadata = privateMetadata("Create an Account | PASS Daily");
import Link from "next/link";
import BrandFooter from "../../components/brand-footer";
import AuthSwitch from "../auth-switch";
import AuthForm from "../auth-form";
import { PASS_LOGO_DATA } from "../../pass-logo-data";

export default function SignUpPage() {
  return <main className="account-page"><header><Link href="/"><img src={PASS_LOGO_DATA} alt="PASS Daily" /></Link><Link href="/">Back to PASS Daily</Link></header><section className="account-card"><p className="eyebrow">YOUR JOURNEY STARTS HERE</p><h1>Let's Grow in the Word.</h1><p>Create a free account to keep your account-backed reading progress with you, wherever you sign in.</p><AuthForm mode="sign-up" /><p className="account-switch">Already have an account? <AuthSwitch mode="sign-in">Sign In</AuthSwitch></p><small>PASS Daily is free. You choose whether to receive reminders.</small></section><BrandFooter /></main>;
}
