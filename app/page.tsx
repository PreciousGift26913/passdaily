import { publicMetadata } from "./seo";
export const metadata = publicMetadata("/", "PASS Daily | Free Bible Reading Plans, Prayer & Discipleship", "Read the Bible online, follow free Bible reading and prayer plans, and grow in Christ through self-paced discipleship and supportive group accountability.");

import SiteHeader from "./components/site-header";
import BrandFooter from "./components/brand-footer";
const pathways = [
  { number: "01", title: "Reading Plans", text: "Follow a Bible reading or prayer plan individually or with a group.", href: "/the-word", label: "Explore Reading Plans" },
  { number: "02", title: "Messages", text: "Discover carefully curated teachings by topic and minister, connected to Scripture.", href: "#messages", label: "Explore Messages" },
  { number: "03", title: "Prayer", text: "Build a deeper prayer life through guided journeys, prayer points, and reflection.", href: "#prayer", label: "Explore Prayer" },
  { number: "04", title: "Community", text: "Grow alongside others through shared journeys, encouragement, and accountability.", href: "#community", label: "Find Fellowship" },
];

export default function Home() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({"@context":"https://schema.org","@graph":[{"@type":"WebSite","@id":"https://www.passdaily.org/#website",name:"PASS Daily",alternateName:"Plant a Spiritual Seed Daily",url:"https://www.passdaily.org/",inLanguage:"en"},{"@type":"Organization","@id":"https://www.passdaily.org/#organization",name:"PASS Daily",url:"https://www.passdaily.org/",logo:"https://www.passdaily.org/pass-daily-logo.webp"}]})}} />
      <SiteHeader />

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">PLANT A SPIRITUAL SEED DAILY</p>
          <h1>Rooted in the Word.<br /><em>Growing</em> Every Day.</h1>
          <p className="hero-intro">Read the Bible, follow free reading and prayer plans, and grow through Christian discipleship — one day at a time.</p>
          <div className="hero-actions"><a className="button button-primary" href="/the-word#journeys">Explore Reading Plans <span aria-hidden="true">→</span></a><a className="text-link" href="/bible">Open the Bible</a><a className="text-link" href="/account/sign-in">Sign In</a></div>
          <div className="hero-welcome"><p className="hero-note">Come as you are. There is room to grow.</p></div>
        </div>
      </section>

      <section className="section intro-section" id="our-purpose">
        <div><p className="eyebrow">MORE THAN A READING PLAN</p><h2>Let the Word Take Root<br />in Everyday Life.</h2></div>
        <p className="section-lead">PASS Daily helps make spiritual growth intentional and practical. We move beyond reading alone — making space to understand what Scripture reveals, respond in prayer, practise what we learn, and grow together.</p>
      </section>

      <section className="daily-panel" id="daily-journey">
        <div className="daily-top"><div><p className="eyebrow">YOUR DAILY MOMENT WITH GOD</p><h2>Today's Growth Journey</h2></div><span className="coming-tag">Daily Journey</span></div>
        <div className="journey-grid">
          <article><span className="step">01 / READ</span><h3>Encounter the Word</h3><p>Begin with a passage of Scripture and take time to read thoughtfully.</p><b>James 1:22–25</b></article>
          <article><span className="step">02 / UNDERSTAND</span><h3>See the Truth</h3><p>Explore the context, ask questions, and notice what the passage reveals about God.</p><b>What is God showing me?</b></article>
          <article><span className="step">03 / APPLY</span><h3>Live the Truth</h3><p>Choose one practical response to carry into your day.</p><b>Be doers of the Word.</b></article>
          <article><span className="step">04 / PRAY</span><h3>Respond to God</h3><p>Turn what you have learned into a simple, honest prayer.</p><b>Grow through fellowship with God.</b></article>
        </div>
      </section>

      <section className="daily-verse-banner"><div><p className="eyebrow">DAILY SCRIPTURE</p><h2>Plant a Spiritual Seed Today.</h2><p>Take a moment to reflect, pray and share a verse with someone.</p></div><a className="button button-primary" href="/daily-verse">Read Today’s Verse →</a></section>
      <section className="pass-daily-welcome"><div><p className="eyebrow">A WORD OF ENCOURAGEMENT</p><h2>Keep Planting. Keep Growing.</h2><p>Small, faithful steps in God’s Word can shape a life rooted in Him. You do not have to rush; simply keep coming back to the Word.</p></div></section>

      <section className="visual-story"><div className="visual-story-image" style={{backgroundImage:"url('https://images.unsplash.com/photo-1775204653609-61995122d8d2?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200')"}}><span>GROW, ONE DAY AT A TIME</span></div><div className="visual-story-copy"><p className="eyebrow">A LIVING FAITH</p><h2>Let Faith Take Shape in Everyday Life.</h2><p>From quiet moments in Scripture to meaningful fellowship with others, every step is part of a growing relationship with God.</p></div><div className="visual-story-image visual-story-community" style={{backgroundImage:"url('https://images.unsplash.com/photo-1729089049653-24312fdca908?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200')"}}><span>GROW TOGETHER</span></div></section>

      <section className="section pathways" id="the-word">
        <div className="section-heading"><p className="eyebrow">GROW IN EVERY PART OF YOUR WALK</p><h2>Explore Your Growth Pathways</h2><p>One connected experience, with God's Word at the centre.</p></div>
        <div className="pathway-grid">{pathways.map((item) => <article className="pathway-card" key={item.number}><span className="card-number">{item.number}</span><h3>{item.title}</h3><p>{item.text}</p><a href={item.href}>{item.label} <span aria-hidden="true">→</span></a></article>)}</div>
      </section>

      <section className="discipleship-photo" id="discipleship"><div className="discipleship-photo-image" style={{backgroundImage:"linear-gradient(90deg,rgba(20,45,31,.82),rgba(20,45,31,.18)),url('https://images.unsplash.com/photo-1758613170846-e468188aee84?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200')"}}><div><p className="eyebrow">GROWING INTO MATURITY</p><h2>A Guided Journey<br/>of Following Jesus.</h2><p>Explore the foundations of faith, develop a personal walk with God, grow in Christlike character, and learn to help others follow Jesus.</p><a href="/discipleship">Explore Discipleship <span aria-hidden="true">→</span></a></div></div></section>
      <section className="feature-band" id="messages"><div><p className="eyebrow">PASS DAILY MESSAGES</p><h2>Timeless Teachings.<br /><em>Grounded in the Word.</em></h2></div><div><p>Explore Messages from ministers across generations, organised by topic and speaker. Each resource should point listeners back to Scripture and encourage a life of practical faith.</p><a className="button button-light" href="#community">Discover the Vision <span aria-hidden="true">→</span></a></div></section>

      <section className="section lower-grid">
        <article id="prayer"><div className="lower-photo" style={{backgroundImage:"url('https://images.unsplash.com/photo-1777421389422-519764272b2f?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1800')"}}/><p className="eyebrow">A DEEPER PRAYER LIFE</p><h2>Make Room for Prayer.</h2><p>Guided prayer journeys, prayer resources, and a quiet place to reflect and record your personal walk with God.</p><a className="journey-inline" href="/the-word#prayer-journeys">Explore Prayer Journeys →</a></article>
        <article id="community"><div className="lower-photo" style={{backgroundImage:"url('https://images.unsplash.com/photo-1729089049653-24312fdca908?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200')"}}/><p className="eyebrow">GROWING TOGETHER</p><h2>Faith Was Never Meant to Be Lived Alone.</h2><p>Shared reading journeys, encouragement, and accountable fellowship can help us keep growing in Christ.</p></article>
        <article id="my-growth"><div className="lower-photo" style={{backgroundImage:"url('https://images.unsplash.com/photo-1775204653609-61995122d8d2?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200')"}}/><p className="eyebrow">YOUR PERSONAL JOURNEY</p><h2>Notice How You Are Growing.</h2><p>A personal space for reading progress, saved messages, notes, and private prayer reflections.</p></article>
      </section>

      <BrandFooter />
    </main>
  );
}
