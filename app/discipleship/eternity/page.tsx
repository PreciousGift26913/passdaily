import {publicMetadata} from "../../seo";
import BrandFooter from "../../components/brand-footer";
import ReaderAccountLink from "../../components/reader-account-link";
import {PASS_LOGO_DATA} from "../../pass-logo-data";
import DiscipleshipCourse from "../course";
import styles from "../discipleship.module.css";
export const metadata=publicMetadata("/discipleship/eternity","Eternity and End Times | PASS Daily","Explore death, resurrection, Christ’s return, judgement, eternal life and new creation. Learn biblical hope without speculation or date-setting.");
export default function CoursePage(){return <main className="word-page"><header className="word-header"><a href="/" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily"/></a><ReaderAccountLink className="word-back"/></header><section className={styles.subHero}><a href="/discipleship#school-levels">← Back to the School</a><p className={styles.kicker}>LEVEL 8</p><h1>Eternity and End Times</h1><p>Explore death, resurrection, Christ’s return, judgement, eternal life and new creation. Learn biblical hope without speculation or date-setting.</p><a className="button button-primary" href="#eternity-course">Explore the Course →</a></section><DiscipleshipCourse course="eternity"/><BrandFooter/></main>}
