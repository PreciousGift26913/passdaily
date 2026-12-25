import {publicMetadata} from "../seo";
import WordSectionHeader from "../components/word-section-header";
import BrandFooter from "../components/brand-footer";
import Lexicon from "./lexicon";
export const metadata=publicMetadata("/lexicon","Hebrew, Aramaic & Greek Bible Lexicon | PASS Daily","Explore biblical original languages, Strong’s numbers and English definitions using the STEPBible brief lexicons.");
export default function LexiconPage(){return <main className="word-page"><WordSectionHeader active="bible"/><section className="daily-verse-shell"><p className="eyebrow">STUDY THE WORD</p><h1>Bible Lexicon</h1><p className="daily-verse-intro">Explore Hebrew, Aramaic and Greek vocabulary, transliterations and English definitions.</p><Lexicon/></section><BrandFooter/></main>}
