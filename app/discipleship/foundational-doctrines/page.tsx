import { publicMetadata } from "../../seo";
import BrandFooter from "../../components/brand-footer";
import ReaderAccountLink from "../../components/reader-account-link";
import { PASS_LOGO_DATA } from "../../pass-logo-data";
import DiscipleshipCourse from "../course";
import styles from "../discipleship.module.css";
export const metadata = publicMetadata("/discipleship/foundational-doctrines", "Foundational Christian Doctrines | PASS Daily", "Level 5 of the School of Discipleship: the foundations of Hebrews 6:1–2 and the Lord's Supper.");
export default function FoundationalDoctrinesPage(){return <main className="word-page"><header className="word-header"><a href="/" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily"/></a><ReaderAccountLink className="word-back"/></header><section className={styles.subHero}><a href="/discipleship#school-levels">← Back to the School</a><p className={styles.kicker}>LEVEL 5 · FOUNDATIONAL CHRISTIAN DOCTRINES</p><h1>Foundational Christian Doctrines</h1><p>Establish your faith in the six foundations of Hebrews 6:1–2, and explore Holy Communion in its covenant context. Build a life of obedience, hope and spiritual maturity.</p><a className="button button-primary" href="#doctrines-course">Explore the Course →</a></section><DiscipleshipCourse course="doctrines"/><BrandFooter/></main>}
