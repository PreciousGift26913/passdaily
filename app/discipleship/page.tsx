import type { Metadata } from "next";
import BrandFooter from "../components/brand-footer";
import ReaderAccountLink from "../components/reader-account-link";
import { PASS_LOGO_DATA } from "../pass-logo-data";
import DiscipleshipCourse from "./course";
import styles from "./discipleship.module.css";

export const metadata: Metadata = { title: "Discipleship | PASS Daily", description: "A guided 24-session Scripture-led journey of Christian formation, practice and discipleship." };

export default function DiscipleshipPage() {
  return <main className="word-page">
    <header className="word-header"><a href="/" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily"/></a><ReaderAccountLink className="word-back"/></header>
    <section className={styles.hero}>
      <div><a href="/" className={styles.homeLink}>← Back to PASS Daily</a><h1>Following Jesus.<br/><em>Growing in Faith.</em></h1><p>Build a life rooted in Scripture, prayer, obedience and Christlike character — through study, reflection and practical obedience.</p><a className="button button-primary" href="#foundation-course">Explore the Journey →</a></div>
    </section>
    <DiscipleshipCourse />
    <BrandFooter />
  </main>;
}
