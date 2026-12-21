import type { Metadata } from "next";
import PassDailyBibleReader from "../the-word/bible-reader";
import WordSectionHeader from "../components/word-section-header";
import BrandFooter from "../components/brand-footer";

export const metadata: Metadata = {
  title: "Bible Reader | PASS Daily",
  description: "Read, search and study Scripture in your preferred Bible translation.",
};

export default function BiblePage() {
  return (
    <main className="word-page bible-page">
      <WordSectionHeader active="bible" />
      <section className="reader-panel bible-page-panel" id="reader" aria-labelledby="bible-page-title">
        <div className="bible-page-heading">
          <h1 id="bible-page-title">Bible Reader</h1>
          <p>Read, search and study Scripture in your preferred translation.</p>
        </div>
        <PassDailyBibleReader />
      </section>
      <BrandFooter />
    </main>
  );
}
