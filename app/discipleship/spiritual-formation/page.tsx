import { publicMetadata } from "../../seo";
import BrandFooter from "../../components/brand-footer";
import ReaderAccountLink from "../../components/reader-account-link";
import { PASS_LOGO_DATA } from "../../pass-logo-data";
import DiscipleshipCourse from "../course";
import styles from "../discipleship.module.css";
export const metadata = publicMetadata("/discipleship/spiritual-formation", "Spiritual Formation | PASS Daily", "Level 6 of the School of Discipleship: renewal of the mind, surrender, sanctification and Christlike character.");
export default function SpiritualFormationPage(){return <main className="word-page"><header className="word-header"><a href="/" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily"/></a><ReaderAccountLink className="word-back"/></header><section className={styles.subHero}><a href="/discipleship#school-levels">← Back to the School</a><p className={styles.kicker}>LEVEL 6 · SPIRITUAL FORMATION</p><h1>Spiritual Formation</h1><p>Be transformed by the renewing of your mind. Learn to yield your will to Christ, put sinful deeds to death by the Spirit and cultivate a life of holiness, humility and faithful service.</p><a className="button button-primary" href="#spiritual-formation-course">Explore the Course →</a></section><DiscipleshipCourse course="formation"/><BrandFooter/></main>}
