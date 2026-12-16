import Link from "next/link";
import AuthForm from "../auth-form";
import { PASS_LOGO_DATA } from "../../pass-logo-data";

export default function SignUpPage() {
  return <main className="account-page"><header><Link href="/"><img src={PASS_LOGO_DATA} alt="PASS Daily" /></Link><Link href="/">Back to PASS Daily</Link></header><section className="account-card"><p className="eyebrow">YOUR JOURNEY STARTS HERE</p><h1>Let's grow in the Word.</h1><p>Create a free account to keep your reading progress and reflections with you, wherever you sign in.</p><AuthForm mode="sign-up" /><p className="account-switch">Already have an account? <Link href="/account/sign-in">Sign in</Link></p><small>PASS Daily is free. You choose whether to receive reminders.</small></section></main>;
}
