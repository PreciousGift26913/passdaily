import { publicMetadata } from "../../seo";
import BrandFooter from "../../components/brand-footer";
import ReaderAccountLink from "../../components/reader-account-link";
import { PASS_LOGO_DATA } from "../../pass-logo-data";
import DiscipleshipCourse from "../course";
import styles from "../discipleship.module.css";
export const metadata = publicMetadata("/discipleship/christ", "The Person and Work of Christ | PASS Daily", "Level 3 of the School of Discipleship: the person, saving work and lordship of Jesus Christ.");
export default function ChristPage(){return <main className="word-page"><header className="word-header"><a href="/" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily"/></a><ReaderAccountLink className="word-back"/></header><section className={styles.subHero}><a href="/discipleship#school-levels">← Back to the School</a><p className={styles.kicker}>LEVEL 3 · CHRISTOLOGY</p><h1>The Person and Work of Christ</h1><p>Know Jesus Christ through Scripture: his divine identity, humanity, cross, resurrection, exaltation and lordship.</p><a className="button button-primary" href="#christ-course">Explore the Course →</a></section><DiscipleshipCourse course="christ"/><BrandFooter/></main>}
