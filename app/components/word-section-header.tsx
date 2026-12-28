import Link from "next/link";
import { DISCIPLESHIP_ENABLED } from "../../lib/feature-flags";
import ReaderAccountLink from "./reader-account-link";
import { PASS_LOGO_DATA } from "../pass-logo-data";

export default function WordSectionHeader({ active }: { active: "bible" | "plans" }) {
  return (
    <header className="word-header word-section-header">
      <Link href="/" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily" /></Link>
      <nav className="word-section-nav" aria-label="Scripture navigation">
        <Link href="/bible" aria-current={active === "bible" ? "page" : undefined}>Bible</Link>
        <Link href="/the-word" aria-current={active === "plans" ? "page" : undefined}>Reading Plans</Link>
        <Link href="/daily-verse">Daily Verse</Link><Link href="/lexicon">Lexicon</Link>{DISCIPLESHIP_ENABLED && <Link href="/discipleship">Discipleship</Link>}
      </nav>
      <ReaderAccountLink className="word-back" />
    </header>
  );
}
