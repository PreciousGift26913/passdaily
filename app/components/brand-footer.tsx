import { DISCIPLESHIP_ENABLED } from "../../lib/feature-flags";
import { PASS_LOGO_DATA } from "../pass-logo-data";

const socialLinks = [
  { name: "Instagram", href: "https://www.instagram.com/pass.daily/" },
  { name: "Facebook", href: "https://www.facebook.com/share/1ATWGeRfQG/?mibextid=wwXIfr" },
] as const;

export default function BrandFooter() {
  return (
    <footer className="pass-brand-footer">
      <a href="/" aria-label="PASS Daily home"><img src={PASS_LOGO_DATA} alt="PASS Daily" /></a>
      <p>Plant a Spiritual Seed Daily.</p>
      <nav className="footer-word-nav" aria-label="Footer navigation">
        <a href="/bible">Bible</a><a href="/the-word">Reading Plans</a>{DISCIPLESHIP_ENABLED && <a href="/discipleship">Discipleship</a>}<a href="/daily-verse">Daily Verse</a><a href="/lexicon">Lexicon</a><a href="/install">Install App</a>
      </nav>
      <nav aria-label="PASS Daily social media" className="footer-social-nav">
        {socialLinks.map(({name,href}) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer"
            aria-label={"Follow PASS Daily on "+name+" (opens in a new tab)"} title={name}
            className="footer-social-link">
            <img className="social-brand-icon" src={name === "Instagram" ? "/brands/instagram-color.png" : "/brands/facebook-color.png"} alt="" aria-hidden="true" width={26} height={26} />
          </a>
        ))}
      </nav>
      <small>© {new Date().getFullYear()} PASS Daily</small>
    </footer>
  );
}
