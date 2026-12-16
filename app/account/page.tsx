import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import { PASS_LOGO_DATA } from "../pass-logo-data";

export default async function AccountPage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return <main className="account-page"><header><Link href="/"><img src={PASS_LOGO_DATA} alt="PASS Daily" /></Link><Link href="/">Back to PASS Daily</Link></header><section className="account-card"><p className="eyebrow">MY GROWTH</p><h1>Your journey, in one place.</h1><p>Account services are being connected. You can continue exploring the reading journey while we finish setting up secure sign-in.</p><Link className="button button-primary" href="/the-word/old-testament-journey">Return to the Old Testament Journey →</Link></section></main>;
  }
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/account/sign-in");
  const displayName = typeof data.claims.user_metadata?.display_name === "string" ? data.claims.user_metadata.display_name : "friend";
  return <main className="account-page"><header><Link href="/"><img src={PASS_LOGO_DATA} alt="PASS Daily" /></Link><Link href="/the-word">The Word</Link></header><section className="account-card"><p className="eyebrow">MY GROWTH</p><h1>Welcome, {displayName}.</h1><p>Your PASS Daily account is ready. Your personal reading journey and group programmes will appear here as we connect them.</p><div className="account-links"><Link href="/the-word/old-testament-journey">Open my Old Testament Journey →</Link><Link href="/the-word">Open the Bible reader →</Link></div></section></main>;
}
