import { PASS_LOGO_DATA } from "./pass-logo-data";
const pathways = [
  { number: "01", title: "The Word", text: "Read Scripture, follow a reading plan, and grow in biblical understanding.", href: "/the-word", label: "Explore the Word" },
  { number: "02", title: "Messages", text: "Discover carefully curated teachings by topic and minister, connected to Scripture.", href: "#messages", label: "Explore messages" },
  { number: "03", title: "Prayer", text: "Build a deeper prayer life through guided journeys, prayer points, and reflection.", href: "#prayer", label: "Explore prayer" },
  { number: "04", title: "Community", text: "Grow alongside others through shared journeys, encouragement, and accountability.", href: "#community", label: "Find fellowship" },
];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily" /></a>
        <nav aria-label="Main navigation">
          <a href="/the-word">The Word</a><a href="#messages">Messages</a><a href="#discipleship">Discipleship</a><a href="#prayer">Prayer</a><a href="#community">Community</a><a className="nav-cta" href="#my-growth">My Growth</a>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">PLANT A SPIRITUAL SEED DAILY</p>
          <h1>Rooted in the Word.<br /><em>Growing</em> every day.</h1>
          <p className="hero-intro">A place to encounter God's Word, understand His truth, grow in prayer, and live out your faith — one day at a time.</p>
          <div className="hero-actions"><a className="button button-primary" href="#daily-journey">Begin today's journey <span aria-hidden="true">→</span></a><a className="text-link" href="#our-purpose">Discover PASS Daily</a></div>
          <p className="hero-note">Come as you are. There is room to grow.</p>
        </div>
        <aside className="hero-photo" style={{backgroundImage:"linear-gradient(180deg,rgba(20,42,30,.04),rgba(20,42,30,.78)),url('https://images.unsplash.com/photo-1777421389422-519764272b2f?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1800')}}><div className="hero-photo-caption"><span className="verse-label">OUR FOUNDATION · COLOSSIANS 2:6–7</span><p>Rooted in Christ.<br/><em>Established in faith.</em></p><small>A daily journey of knowing Him and becoming more like Him.</small></div></aside>
      </section>

      <section className="section intro-section" id="our-purpose">
        <div><p className="eyebrow">MORE THAN A READING PLAN</p><h2>Let the Word take root<br />in everyday life.</h2></div>
        <p className="section-lead">PASS Daily helps make spiritual growth intentional and practical. We move beyond reading alone — making space to understand what Scripture reveals, respond in prayer, practise what we learn, and grow together.</p>
      </section>

      <section className="daily-panel" id="daily-journey">
        <div className="daily-top"><div><p className="eyebrow">YOUR DAILY MOMENT WITH GOD</p><h2>Today's growth journey</h2></div><span className="coming-tag">Daily journey</span></div>
        <div className="journey-grid">
          <article><span className="step">01 / READ</span><h3>Encounter the Word</h3><p>Begin with a passage of Scripture and take time to read thoughtfully.</p><b>James 1:22–25</b></article>
          <article><span className="step">02 / UNDERSTAND</span><h3>See the truth</h3><p>Explore the context, ask questions, and notice what the passage reveals about God.</p><b>What is God showing me?</b></article>
          <article><span className="step">03 / APPLY</span><h3>Live the truth</h3><p>Choose one practical response to carry into your day.</p><b>Be doers of the Word.</b></article>
          <article><span className="step">04 / PRAY</span><h3>Respond to God</h3><p>Turn what you have learned into a simple, honest prayer.</p><b>Grow through fellowship with God.</b></article>
        </div>
      </section>

      <section className="visual-story"><div className="visual-story-image" style={{backgroundImage:"url('https://images.unsplash.com/photo-1775204653609-61995122d8d2?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200')"}}><span>GROW, ONE DAY AT A TIME</span></div><div className="visual-story-copy"><p className="eyebrow">A LIVING FAITH</p><h2>Let faith take shape in everyday life.</h2><p>From quiet moments in Scripture to meaningful fellowship with others, every step is part of a growing relationship with God.</p></div><div className="visual-story-image visual-story-community" style={{backgroundImage:"url('https://images.unsplash.com/photo-1729089049653-24312fdca908?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200')"}}><span>GROW TOGETHER</span></div></section>

      <section className="section pathways" id="the-word">
        <div className="section-heading"><p className="eyebrow">GROW IN EVERY PART OF YOUR WALK</p><h2>Explore your growth pathways</h2><p>One connected experience, with God's Word at the centre.</p></div>
        <div className="pathway-grid">{pathways.map((item) => <article className="pathway-card" key={item.number}><span className="card-number">{item.number}</span><h3>{item.title}</h3><p>{item.text}</p><a href={item.href}>{item.label} <span aria-hidden="true">→</span></a></article>)}</div>
      </section>

      <section className="discipleship-photo" id="discipleship"><div className="discipleship-photo-image" style={{backgroundImage:"linear-gradient(90deg,rgba(20,45,31,.82),rgba(20,45,31,.18)),url('https://images.unsplash.com/photo-1758613170846-e468188aee84?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200')"}}><div><p className="eyebrow">GROWING INTO MATURITY</p><h2>A guided journey<br/>of following Jesus.</h2><p>Explore the foundations of faith, develop a personal walk with God, grow in Christlike character, and learn to help others follow Jesus.</p><a href="/discipleship">Explore discipleship <span aria-hidden="true">→</span></a></div></div></section>

      <section className="discipleship-strip" id="discipleship-details"><div><p className="eyebrow">GROWING INTO MATURITY</p><h2>A guided journey of following Jesus.</h2></div><p>Explore the foundations of faith, develop a personal walk with God, grow in Christlike character, and learn to help others follow Jesus. The PASS Daily discipleship journey will sit alongside every other growth pathway.</p><a href="#discipleship">Explore discipleship <span aria-hidden="true">→</span></a></section>

      <section className="feature-band" id="messages"><div><p className="eyebrow">PASS DAILY MESSAGES</p><h2>Timeless teachings.<br /><em>Grounded in the Word.</em></h2></div><div><p>Explore messages from ministers across generations, organised by topic and speaker. Each resource should point listeners back to Scripture and encourage a life of practical faith.</p><a className="button button-light" href="#community">Discover the vision <span aria-hidden="true">→</span></a></div></section>

      <section className="section lower-grid">
        <article id="prayer"><div className="lower-photo" style={{backgroundImage:"url('https://images.unsplash.com/photo-1777421389422-519764272b2f?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1800')"}}/><p className="eyebrow">A DEEPER PRAYER LIFE</p><h2>Make room for prayer.</h2><p>Guided prayer journeys, prayer resources, and a quiet place to reflect and record your personal walk with God.</p></article>
        <article id="community"><div className="lower-photo" style={{backgroundImage:"url('https://images.unsplash.com/photo-1729089049653-24312fdca908?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200')"}}/><p className="eyebrow">GROWING TOGETHER</p><h2>Faith was never meant to be lived alone.</h2><p>Shared reading journeys, encouragement, and accountable fellowship can help us keep growing in Christ.</p></article>
        <article id="my-growth"><div className="lower-photo" style={{backgroundImage:"url('https://images.unsplash.com/photo-1775204653609-61995122d8d2?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1200')"}}/><p className="eyebrow">YOUR PERSONAL JOURNEY</p><h2>Notice how you are growing.</h2><p>A personal space for reading progress, saved messages, notes, and private prayer reflections.</p></article>
      </section>

      <footer><a className="brand footer-brand" href="#"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily" /></a><p>Plant a Spiritual Seed Daily.</p><small>© {new Date().getFullYear()} PASS Daily. Growing in Christ, one day at a time.</small></footer>
    </main>
  );
}
