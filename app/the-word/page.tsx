const languages = ["English", "Yoruba", "Igbo", "Hausa", "French", "Spanish", "German", "Hindi", "Chinese"];
const openTranslations = ["King James Version (KJV)", "World English Bible (WEB)", "American Standard Version (ASV)", "World English Bible British Edition (WEBBE)", "Brenton English Septuagint (LXX)"];
const licensedTranslations = ["New International Version (NIV) — unique licence", "New King James Version (NKJV) — licence required", "New Living Translation (NLT) — licence required", "Christian Standard Bible (CSB) — licence required", "Contemporary English Version (CEV) — licence required", "Good News Translation (GNT) — licence required", "The Message (MSG) — licence required", "New American Standard Bible 1995 (NASB) — licence required", "New American Standard Bible 2020 (NASB) — licence required"];

export default function TheWordPage() {
  return (
    <main className="word-page">
      <header className="word-header"><a className="word-back" href="/">← PASS Daily home</a><span className="eyebrow">THE WORD</span></header>
      <section className="word-hero-photo" style={{backgroundImage:"linear-gradient(90deg,rgba(22,48,34,.84),rgba(22,48,34,.18)),url('https://images.unsplash.com/photo-1777421389422-519764272b2f?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1800')"}}><div><p className="eyebrow">THE WORD · THE FOUNDATION OF GROWTH</p><h1>Open the Word.<br/><em>Grow in truth.</em></h1><p>Read Scripture, explore its meaning, and carry God's truth into everyday life.</p></div></section>
      <section className="word-intro"><p className="eyebrow">GROW THROUGH SCRIPTURE</p><h1>Open the Word.<br/><em>Grow in truth.</em></h1><p>Read Scripture, explore its meaning, and carry God's truth into everyday life. PASS Daily is being prepared for English first, with room to grow into more languages.</p></section>
      <section className="reader-panel" aria-label="Bible reader setup">
        <div className="reader-heading"><div><p className="eyebrow">PASS DAILY BIBLE</p><h2>Your Bible reading space</h2></div><span className="reader-status">Translation catalogue preview</span></div>
        <div className="reader-controls">
          <label>Language<select defaultValue="English">{languages.map(language=><option key={language}>{language}</option>)}</select></label>
          <label>Bible translation<select defaultValue="World English Bible (WEB)"><optgroup label="Open-access translations (check provider terms)">{openTranslations.map(translation=><option key={translation}>{translation}</option>)}</optgroup><optgroup label="Popular translations — licensing required">{licensedTranslations.map(translation=><option key={translation}>{translation}</option>)}</optgroup></select></label>
          <label>Book<select defaultValue="John"><option>Genesis</option><option>Psalm</option><option>Proverbs</option><option>Matthew</option><option>John</option><option>Romans</option></select></label>
          <label>Chapter<select defaultValue="3">{Array.from({length:21},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label>
        </div>
        <div className="reader-empty"><span className="reader-cross">✦</span><h3>Your Scripture reading begins here.</h3><p>The selector now shows a broader range of English translations. Open-access does not remove the need to check provider terms, and copyrighted versions will only be activated after PASS Daily secures the required licence.</p><small>English launch · Multilingual-ready foundation</small></div>
      </section>
      <section className="word-next"><p className="eyebrow">MORE THAN READING</p><h2>Read. Understand. Apply. Grow.</h2><p>Reading plans, Bible studies, and the PASS Daily discipleship journey will connect naturally with Scripture as the platform develops.</p><a className="word-button" href="/">Return to PASS Daily <span>→</span></a></section>
      <footer><p>PASS Daily</p><small>Plant a Spiritual Seed Daily.</small></footer>
    </main>
  );
}
