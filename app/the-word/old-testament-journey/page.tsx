import { publicMetadata } from "../../seo";
import OldTestamentJourneyClient from "../old-testament-journey-client";

export const metadata = publicMetadata("/the-word/old-testament-journey", "Chronological Old Testament Reading Journey | PASS Daily", "Read the Old Testament chronologically in 188 reading days, with daily reflection and a weekly catch-up day. Track your progress at your own pace.");

export default function OldTestamentJourneyPage() {
  return <OldTestamentJourneyClient />;
}
