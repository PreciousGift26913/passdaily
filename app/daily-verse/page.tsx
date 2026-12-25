import {publicMetadata} from "../seo";
import WordSectionHeader from "../components/word-section-header";
import BrandFooter from "../components/brand-footer";
import DailyVerse from "./daily-verse";
export const metadata=publicMetadata("/daily-verse","Daily Bible Verse & Scripture Cards | PASS Daily","Meditate on a daily KJV verse, reflect, pray, and share a branded Scripture card with others.");
export default function DailyVersePage(){return <main className="word-page"><WordSectionHeader active="bible"/><section className="daily-verse-shell"><p className="eyebrow">PLANT A SPIRITUAL SEED DAILY</p><h1>Daily Verse</h1><p className="daily-verse-intro">Pause, meditate on Scripture, and share encouragement with someone today.</p><DailyVerse/></section><BrandFooter/></main>}
