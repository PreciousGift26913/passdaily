import { publicMetadata } from "../../seo";
import BrandFooter from "../../components/brand-footer";
import ReaderAccountLink from "../../components/reader-account-link";
import { PASS_LOGO_DATA } from "../../pass-logo-data";
import DiscipleshipCourse from "../course";
import styles from "../discipleship.module.css";
export const metadata = publicMetadata("/discipleship/holy-spirit", "The Doctrine of the Holy Spirit | PASS Daily", "Level 4 of the School of Discipleship: the person, work and gifts of the Holy Spirit, and Spirit-led Christian living.");
export default function HolySpiritPage(){return <main className="word-page"><header className="word-header"><a href="/" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily"/></a><ReaderAccountLink className="word-back"/></header><section className={styles.subHero}><a href="/discipleship#school-levels">← Back to the School</a><p className={styles.kicker}>LEVEL 4 · PNEUMATOLOGY</p><h1>The Doctrine of the Holy Spirit</h1><p>Know the Holy Spirit through Scripture: his divine personhood, indwelling, empowerment, spiritual gifts, fruit, discernment and life in Christ.</p><a className="button button-primary" href="#holy-spirit-course">Explore the Course →</a></section><DiscipleshipCourse course="holy-spirit"/><BrandFooter/></main>}
