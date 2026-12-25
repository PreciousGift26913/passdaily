import {publicMetadata} from "../seo";
import WordSectionHeader from "../components/word-section-header";
import BrandFooter from "../components/brand-footer";
import InstallApp from "./install-app";
export const metadata=publicMetadata("/install","Install PASS Daily | Free Bible & Prayer App","Add PASS Daily to your phone, tablet or computer without using an app store.");
export default function InstallPage(){return <main className="word-page"><WordSectionHeader active="bible"/><section className="daily-verse-shell"><p className="eyebrow">PASS DAILY ON YOUR DEVICE</p><h1>Install PASS Daily</h1><p className="daily-verse-intro">Keep Scripture just one tap away.</p><InstallApp/></section><BrandFooter/></main>}
