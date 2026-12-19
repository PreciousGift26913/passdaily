import PassDailyBibleReader from "./bible-reader";
import JourneyHub from "./journey-hub";
import ReaderAccountLink from "../components/reader-account-link";
import BrandFooter from "../components/brand-footer";
import { PASS_LOGO_DATA } from "../pass-logo-data";

export default function TheWordPage() {
  return (
    <main className="word-page">
      <header className="word-header"><a href="/" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily"/></a><ReaderAccountLink className="word-back" /></header>
      <section className="word-hero-photo" style={{backgroundImage:"linear-gradient(90deg,rgba(22,48,34,.84),rgba(22,48,34,.18)),url('https://images.unsplash.com/photo-1777421389422-519764272b2f?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1800')"}}><div><p className="eyebrow">THE WORD · THE FOUNDATION OF GROWTH</p><h1>Open the Word.<br/><em>Grow in Truth.</em></h1><p>Read Scripture, explore its meaning, and carry God's truth into everyday life.</p></div></section>
      <JourneyHub />
      <section className="word-intro"><p className="eyebrow">GROW THROUGH SCRIPTURE</p><h1>Open the Word.<br/><em>Grow in Truth.</em></h1><p>Read Scripture, explore its meaning, and carry God's truth into everyday life. PASS Daily is being prepared for English first, with room to grow into more languages.</p></section>
      <section className="reader-panel" id="reader" aria-label="Bible reader setup">
        <div className="reader-heading"><div><p className="eyebrow">PASS DAILY BIBLE</p><h2>Your Bible Reading Space</h2></div><span className="reader-status">YouVersion Bible Reader</span></div>
        <PassDailyBibleReader />
      </section>
      <section className="word-next"><p className="eyebrow">MORE THAN READING</p><h2>Read. Understand. Apply. Grow.</h2><p>Reading plans, Bible studies, and the PASS Daily discipleship journey will connect naturally with Scripture as the platform develops.</p><a className="word-button" href="/">Return to PASS Daily <span>→</span></a></section>
      <BrandFooter />
    </main>
  );
}
