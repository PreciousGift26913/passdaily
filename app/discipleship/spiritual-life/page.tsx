import { publicMetadata } from "../../seo";
import BrandFooter from "../../components/brand-footer";
import ReaderAccountLink from "../../components/reader-account-link";
import { PASS_LOGO_DATA } from "../../pass-logo-data";
import DiscipleshipCourse from "../course";
import styles from "../discipleship.module.css";
export const metadata = publicMetadata("/discipleship/spiritual-life", "The Believer’s Spiritual Life | PASS Daily", "Level 7 of the School of Discipleship: prayer, worship, spiritual warfare, authority in Christ and stewardship.");
export default function SpiritualLifePage(){return <main className="word-page"><header className="word-header"><a href="/" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily"/></a><ReaderAccountLink className="word-back"/></header><section className={styles.subHero}><a href="/discipleship#school-levels">← Back to the School</a><p className={styles.kicker}>LEVEL 7 · THE BELIEVER’S SPIRITUAL LIFE</p><h1>The Believer’s Spiritual Life</h1><p>Cultivate a consistent life of fellowship with God through prayer, worship, discernment and the faithful exercise of spiritual gifts under Christ’s lordship.</p><a className="button button-primary" href="#spiritual-life-course">Explore the Course →</a></section><DiscipleshipCourse course="spiritual-life"/><BrandFooter/></main>}
