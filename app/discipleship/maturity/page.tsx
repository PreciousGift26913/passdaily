import {publicMetadata} from "../../seo";
import BrandFooter from "../../components/brand-footer";
import ReaderAccountLink from "../../components/reader-account-link";
import {PASS_LOGO_DATA} from "../../pass-logo-data";
import DiscipleshipCourse from "../course";
import styles from "../discipleship.module.css";
export const metadata=publicMetadata("/discipleship/maturity","Christian Maturity | PASS Daily","Grow in perseverance, reconciliation, teachability, stewardship, servant leadership and accountable ministry.");
export default function CoursePage(){return <main className="word-page"><header className="word-header"><a href="/" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily"/></a><ReaderAccountLink className="word-back"/></header><section className={styles.subHero}><a href="/discipleship#school-levels">← Back to the School</a><p className={styles.kicker}>LEVEL 9</p><h1>Christian Maturity</h1><p>Grow in perseverance, reconciliation, teachability, stewardship, servant leadership and accountable ministry.</p><a className="button button-primary" href="#maturity-course">Explore the Course →</a></section><DiscipleshipCourse course="maturity"/><BrandFooter/></main>}
