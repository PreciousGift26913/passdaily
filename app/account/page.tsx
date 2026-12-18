"use client";

import Link from "next/link";
import JourneyHub from "../the-word/journey-hub";
import BrandFooter from "../components/brand-footer";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { getFirebaseAuth } from "../../lib/firebase/client";
import { PASS_LOGO_DATA } from "../pass-logo-data";

export default function AccountPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      return onAuthStateChanged(getFirebaseAuth(), (currentUser) => {
        setUser(currentUser && currentUser.emailVerified ? currentUser : null);
        setLoading(false);
      });
    } catch {
      setLoading(false);
    }
  }, []);

  async function handleSignOut() {
    await signOut(getFirebaseAuth());
    window.location.href = "/";
  }

  return (
    <main className="account-page">
      <header><Link href="/"><img src={PASS_LOGO_DATA} alt="PASS Daily" /></Link><Link href="/the-word">The Word</Link></header>
      <section className="account-card">
        <p className="eyebrow">{user?.displayName?.trim() || "MY GROWTH"}</p>
        {loading ? <><h1>Opening your journey.</h1><p>Please wait while we check your sign-in.</p></> :
          user ? <><h1>Welcome{user.displayName ? `, ${user.displayName}` : ""}.</h1><p>Choose a reading journey, view your enrollments and continue your progress.</p><div className="account-links"><Link href="/the-word#journeys">Explore reading journeys →</Link><Link href="/the-word#reader">Open the Bible reader →</Link><button className="text-link" type="button" onClick={handleSignOut}>Sign out</button></div></> :
          <><h1>Your journey, in one place.</h1><p>Sign in to keep account-backed reading progress together across your devices.</p><div className="account-links"><Link href="/account/sign-in">Sign in</Link><Link href="/account/sign-up">Create a free account</Link><Link href="/the-word/old-testament-journey">Continue reading without an account →</Link></div></>}
      </section>
      {user && <JourneyHub compact />}
      <BrandFooter />
    </main>
  );
}
