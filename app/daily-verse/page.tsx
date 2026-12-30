import {publicMetadata} from "../seo";
import WordSectionHeader from "../components/word-section-header";
import BrandFooter from "../components/brand-footer";
import DailyVerse from "./daily-verse";
export const metadata=publicMetadata("/daily-verse","Daily Encouragement & Bible Promises | PASS Daily","Find a daily Scripture-grounded encouragement, promise or charge, read the KJV passage, reflect, pray and share.");
export default function DailyVersePage(){return <main className="word-page"><WordSectionHeader active="bible"/><section className="daily-verse-shell"><p className="eyebrow">PLANT A SPIRITUAL SEED DAILY</p><h1>Daily Encouragement</h1><p className="daily-verse-intro">A daily encouragement, promise or charge grounded in God’s Word.</p><DailyVerse/></section><BrandFooter/></main>}
