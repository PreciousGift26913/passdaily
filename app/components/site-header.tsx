"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DISCIPLESHIP_ENABLED } from "../../lib/feature-flags";
import ReaderAccountLink from "./reader-account-link";
import { PASS_LOGO_DATA } from "../pass-logo-data";

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 40);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  return (
    <header className={"site-header home-site-header" + (scrolled ? " is-scrolled" : "")}>
      <Link className="brand" href="/" aria-label="PASS Daily home">
        <img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily" />
      </Link>
      <nav aria-label="Main navigation">
        <Link href="/bible">Bible</Link>
        <Link href="/the-word">Reading Plans</Link>
        <a href="#messages">Messages</a>
        {DISCIPLESHIP_ENABLED && <Link href="/discipleship">Discipleship</Link>}
        <a href="#prayer">Prayer</a>
        <a href="#community">Community</a>
      </nav>
      <ReaderAccountLink className="nav-cta" guestLabel="Sign In" />
    </header>
  );
}
