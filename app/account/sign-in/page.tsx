import Link from "next/link";
import AuthForm from "../auth-form";
import { PASS_LOGO_DATA } from "../../pass-logo-data";

export default function SignInPage() {
  return <main className="account-page"><header><Link href="/"><img src={PASS_LOGO_DATA} alt="PASS Daily" /></Link><Link href="/">Back to PASS Daily</Link></header><section className="account-card"><p className="eyebrow">WELCOME BACK</p><h1>Continue your journey.</h1><p>Sign in to keep your reading progress, reflections and personal journey together across your devices.</p><AuthForm mode="sign-in" /><p className="account-switch">New to PASS Daily? <Link href="/account/sign-up">Create an account</Link></p></section></main>;
}
