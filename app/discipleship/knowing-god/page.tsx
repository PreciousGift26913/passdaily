import { publicMetadata } from "../../seo";
import BrandFooter from "../../components/brand-footer";
import ReaderAccountLink from "../../components/reader-account-link";
import { PASS_LOGO_DATA } from "../../pass-logo-data";
import DiscipleshipCourse from "../course";
import styles from "../discipleship.module.css";
export const metadata = publicMetadata("/discipleship/knowing-god", "Knowing God | PASS Daily", "Level 2 of the School of Discipleship: the doctrine of God, his attributes and character.");
export default function KnowingGodPage(){return <main className="word-page"><header className="word-header"><a href="/" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily"/></a><ReaderAccountLink className="word-back"/></header><section className={styles.subHero}><a href="/discipleship#school-levels">← Back to the School</a><p className={styles.kicker}>LEVEL 2 · DOCTRINE OF GOD</p><h1>Knowing God</h1><p>Study the character, nature and attributes of God, and respond with worship, wisdom and obedience.</p><a className="button button-primary" href="#knowing-god-course">Explore the Course →</a></section><DiscipleshipCourse course="knowing-god"/><BrandFooter/></main>}
