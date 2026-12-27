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
        <a href="/bible">Bible</a><a href="/the-word">Reading Plans</a><a href="/discipleship">Discipleship</a><a href="/daily-verse">Daily Verse</a><a href="/lexicon">Lexicon</a><a href="/install">Install App</a>
      </nav>
      <nav aria-label="PASS Daily social media" style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:12,margin:"12px auto 14px"}}>
        {socialLinks.map(({name,href}) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer"
            aria-label={"Follow PASS Daily on "+name+" (opens in a new tab)"} title={name}
            style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:44,height:44,color:"#244d32",borderRadius:"50%"}}>
            {name === "Instagram" ? (
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" focusable="false">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/>
                <circle cx="12" cy="12" r="4.3"/>
                <circle cx="17.7" cy="6.3" r="1.05" fill="currentColor" stroke="none"/>
              </svg>
            ) : (
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
                <path d="M24 12.07A12 12 0 1 0 10.12 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.88v2.26h3.33l-.53 3.49h-2.8V24A12.06 12.06 0 0 0 24 12.07Z"/>
              </svg>
            )}
          </a>
        ))}
      </nav>
      <small>© {new Date().getFullYear()} PASS Daily</small>
    </footer>
  );
}
