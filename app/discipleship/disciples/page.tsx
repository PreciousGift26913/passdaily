import {publicMetadata} from "../../seo";
import BrandFooter from "../../components/brand-footer";
import ReaderAccountLink from "../../components/reader-account-link";
import {PASS_LOGO_DATA} from "../../pass-logo-data";
import DiscipleshipCourse from "../course";
import styles from "../discipleship.module.css";
export const metadata=publicMetadata("/discipleship/disciples","Making Disciples | PASS Daily","Learn to communicate the Gospel, teach Scripture responsibly, mentor willing learners, build healthy community and multiply through lifelong faithfulness.");
export default function CoursePage(){return <main className="word-page"><header className="word-header"><a href="/" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily"/></a><ReaderAccountLink className="word-back"/></header><section className={styles.subHero}><a href="/discipleship#school-levels">← Back to the School</a><p className={styles.kicker}>LEVEL 10</p><h1>Making Disciples</h1><p>Learn to communicate the Gospel, teach Scripture responsibly, mentor willing learners, build healthy community and multiply through lifelong faithfulness.</p><a className="button button-primary" href="#disciples-course">Explore the Course →</a></section><DiscipleshipCourse course="disciples"/><BrandFooter/></main>}
