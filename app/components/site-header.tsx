"use client";

import { useEffect, useState } from "react";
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
      <a className="brand" href="#" aria-label="PASS Daily home">
        <img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily" />
      </a>
      <nav aria-label="Main navigation">
        <a href="/the-word">The Word</a>
        <a href="#messages">Messages</a>
        <a href="#discipleship">Discipleship</a>
        <a href="#prayer">Prayer</a>
        <a href="#community">Community</a>
        <a href="/account">My Growth</a>
        <a className="nav-cta" href="/account/sign-up">Create account</a>
      </nav>
    </header>
  );
}
