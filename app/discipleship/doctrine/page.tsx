import { publicMetadata } from "../../seo";
import BrandFooter from "../../components/brand-footer";
import ReaderAccountLink from "../../components/reader-account-link";
import { PASS_LOGO_DATA } from "../../pass-logo-data";
import DoctrineLibrary from "../doctrine-library";
import styles from "../discipleship.module.css";
export const metadata = publicMetadata("/discipleship/doctrine", "Doctrine Reference Library | PASS Daily", "Explore biblical doctrine, Scripture passages, and practical formation topics.");
export default function DoctrinePage(){return <main className="word-page"><header className="word-header"><a href="/" aria-label="PASS Daily home"><img className="brand-logo" src={PASS_LOGO_DATA} alt="PASS Daily"/></a><ReaderAccountLink className="word-back"/></header><section className={styles.subHero}><a href="/discipleship#school-levels">← Back to the School</a><h1>Know the Truth.<br/>Grow in Understanding.</h1><p>Study biblical doctrine, revisit a lesson and apply what you learn at your own pace.</p></section><DoctrineLibrary/><BrandFooter/></main>}
