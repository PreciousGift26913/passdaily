import JourneyHub from "./journey-hub";
import WordSectionHeader from "../components/word-section-header";
import BrandFooter from "../components/brand-footer";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Reading Plans | PASS Daily", description: "Explore individual and group Bible reading and prayer journeys." };

export default function TheWordPage() {
  return (
    <main className="word-page">
      <WordSectionHeader active="plans" />
      <div className="plans-bible-link" id="reader"><p>Looking for the Bible itself?</p><a href="/bible">Open the Bible Reader →</a></div>
      <section className="word-hero-photo" style={{backgroundImage:"linear-gradient(90deg,rgba(22,48,34,.84),rgba(22,48,34,.18)),url('https://images.unsplash.com/photo-1777421389422-519764272b2f?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=1800')"}}><div><p className="eyebrow">READING AND PRAYER JOURNEYS</p><h1>Read the Word.<br/><em>Grow Together.</em></h1><p>Choose a personal reading plan or join a structured group journey.</p></div></section>
      <JourneyHub />
      <section className="word-next"><p className="eyebrow">MORE THAN READING</p><h2>Read. Understand. Apply. Grow.</h2><p>Put Scripture into practice with the PASS Daily Foundations of Following Jesus course.</p><a className="word-button" href="/discipleship">Explore Discipleship <span>→</span></a></section>
      <BrandFooter />
    </main>
  );
}
