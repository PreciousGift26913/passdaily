import { PASS_LOGO_DATA } from "../pass-logo-data";
export default function BrandFooter() { return <footer className="pass-brand-footer"><a href="/" aria-label="PASS Daily home"><img src={PASS_LOGO_DATA} alt="PASS Daily" /></a><p>Plant a Spiritual Seed Daily.</p><small>© {new Date().getFullYear()} PASS Daily</small></footer>; }
