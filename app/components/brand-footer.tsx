import { PASS_LOGO_DATA } from "../pass-logo-data";

const socialLinks = [
  { name: "Instagram", handle: "@pass.daily", href: "https://www.instagram.com/pass.daily/" },
  { name: "Facebook", handle: "PASS Daily", href: "https://www.facebook.com/share/1ATWGeRfQG/?mibextid=wwXIfr" },
];

export default function BrandFooter() {
  return (
    <footer className="pass-brand-footer">
      <a href="/" aria-label="PASS Daily home"><img src={PASS_LOGO_DATA} alt="PASS Daily" /></a>
      <p>Plant a Spiritual Seed Daily.</p>
      <nav className="footer-word-nav" aria-label="Footer navigation">
        <a href="/bible">Bible</a><a href="/the-word">Reading Plans</a><a href="/discipleship">Discipleship</a><a href="/daily-verse">Daily Verse</a><a href="/lexicon">Lexicon</a><a href="/install">Install App</a>
      </nav>
      <div style={{margin:"22px auto 20px",maxWidth:540,borderTop:"1px solid rgba(32,63,44,.18)",paddingTop:18}}>
        <h2 style={{fontSize:"1rem",lineHeight:1.4,margin:"0 0 10px",fontWeight:700}}>Follow PASS Daily</h2>
        <nav aria-label="PASS Daily social media" style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:10}}>
          {socialLinks.map(({name,handle,href}) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer"
              aria-label={"Follow PASS Daily on "+name+" (opens in a new tab)"}
              style={{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,minHeight:44,padding:"9px 16px",border:"1px solid #76967b",borderRadius:24,color:"#244d32",background:"rgba(255,255,255,.35)",fontSize:13,fontWeight:700}}>
              {name} <span style={{fontSize:12,fontWeight:500}}>{handle}</span><span aria-hidden="true">↗</span>
            </a>
          ))}
        </nav>
      </div>
      <small>© {new Date().getFullYear()} PASS Daily</small>
    </footer>
  );
}
