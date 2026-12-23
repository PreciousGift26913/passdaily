import { publicMetadata } from "../seo";
import BrandFooter from "../components/brand-footer";
import ReaderAccountLink from "../components/reader-account-link";
import { PASS_LOGO_DATA } from "../pass-logo-data";
import DiscipleshipCourse from "./course";
import SchoolMap from "./school-map";
import FormationFramework from "./formation-framework";
import styles from "./discipleship.module.css";

export const metadata = publicMetadata("/discipleship", "Free Christian Discipleship Course | PASS Daily", "Grow from the foundations of salvation and faith to biblical doctrine, spiritual formation, prayer, and practical Christian living through self-paced study.");

export default function DiscipleshipPage() {
  return <main className="word-page">
    <header className="word-header"><a href="/" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily"/></a><ReaderAccountLink className="word-back"/></header>
    <section className={styles.hero}>
      <div><a href="/" className={styles.homeLink}>← Back to PASS Daily</a><h1>Following Jesus.<br/><em>Growing in Faith.</em></h1><p>Build a life rooted in Scripture, prayer, obedience and Christlike character — through study, reflection and practical obedience.</p><a className="button button-primary" href="#formation-framework">Explore the Formation Journey →</a></div>
    </section>
    <FormationFramework />
    <SchoolMap />
    <DiscipleshipCourse />
    <BrandFooter />
  </main>;
}
