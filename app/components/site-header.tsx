"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged, type User } from "firebase/auth";
import { getFirebaseAuth } from "../../lib/firebase/client";
import { PASS_LOGO_DATA } from "../pass-logo-data";

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 40);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  useEffect(() => {
    try {
      return onAuthStateChanged(getFirebaseAuth(), (currentUser) => {
        setUser(currentUser?.emailVerified ? currentUser : null);
      });
    } catch {
      setUser(null);
    }
  }, []);

  const displayName = user?.displayName?.trim().split(/\s+/)[0];

  return (
    <header className={"site-header home-site-header" + (scrolled ? " is-scrolled" : "")}>
      <Link className="brand" href="/" aria-label="PASS Daily home">
        <img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily" />
      </Link>
      <nav aria-label="Main navigation">
        <Link href="/the-word">The Word</Link>
        <a href="#messages">Messages</a>
        <a href="#discipleship">Discipleship</a>
        <a href="#prayer">Prayer</a>
        <a href="#community">Community</a>
        <Link href="/account">My Growth</Link>
        {user ? (
          <Link className="nav-cta" href="/account">
            {displayName ? `Welcome, ${displayName}` : "My account"} <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <Link className="nav-cta" href="/account/sign-in">Sign in</Link>
        )}
      </nav>
    </header>
  );
}
