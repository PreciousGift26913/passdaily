const languages = ["English", "Yoruba", "Igbo", "Hausa", "French", "Spanish", "German", "Hindi", "Chinese"];
const translations = ["King James Version (KJV)", "World English Bible (WEB)", "New International Version (NIV) — subject to licence", "New Living Translation (NLT) — subject to licence", "English Standard Version (ESV) — subject to licence"];

export default function TheWordPage() {
  return (
    <main className="word-page">
      <header className="word-header"><a className="word-back" href="/">← PASS Daily home</a><span className="eyebrow">THE WORD</span></header>
      <section className="word-intro"><p className="eyebrow">GROW THROUGH SCRIPTURE</p><h1>Open the Word.<br/><em>Grow in truth.</em></h1><p>Read Scripture, explore its meaning, and carry God's truth into everyday life. PASS Daily is being prepared for English first, with room to grow into more languages.</p></section>
      <section className="reader-panel" aria-label="Bible reader setup">
        <div className="reader-heading"><div><p className="eyebrow">PASS DAILY BIBLE</p><h2>Your Bible reading space</h2></div><span className="reader-status">Reader preview</span></div>
        <div className="reader-controls">
          <label>Language<select defaultValue="English">{languages.map(language=><option key={language}>{language}</option>)}</select></label>
          <label>Bible translation<select defaultValue="World English Bible (WEB)">{translations.map(translation=><option key={translation}>{translation}</option>)}</select></label>
          <label>Book<select defaultValue="John"><option>Genesis</option><option>Psalm</option><option>Proverbs</option><option>Matthew</option><option>John</option><option>Romans</option></select></label>
          <label>Chapter<select defaultValue="3">{Array.from({length:21},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label>
        </div>
        <div className="reader-empty"><span className="reader-cross">✦</span><h3>Your Scripture reading begins here.</h3><p>The reading interface is being prepared. Bible text will be connected through an authorised provider once translation availability and licensing are confirmed.</p><small>English launch · Multilingual-ready foundation</small></div>
      </section>
      <section className="word-next"><p className="eyebrow">MORE THAN READING</p><h2>Read. Understand. Apply. Grow.</h2><p>Reading plans, Bible studies, and the PASS Daily discipleship journey will connect naturally with Scripture as the platform develops.</p><a className="word-button" href="/">Return to PASS Daily <span>→</span></a></section>
      <footer><p>PASS Daily</p><small>Plant a Spiritual Seed Daily.</small></footer>
    </main>
  );
}
