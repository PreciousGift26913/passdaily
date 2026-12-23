import Link from "next/link";
import { notFound } from "next/navigation";
import { getPlan, journeyPlans, rhythmLabel } from "../../journey-plans";
import { publicMetadata } from "../../../seo";
import WordSectionHeader from "../../../components/word-section-header";
import BrandFooter from "../../../components/brand-footer";

type Props = { params: Promise<{planId: string}> };
export const dynamicParams = false;
export function generateStaticParams() { return journeyPlans.map(plan => ({planId: plan.id})); }
export async function generateMetadata({params}: Props) {
  const plan = getPlan((await params).planId);
  if (!plan) notFound();
  return publicMetadata("/the-word/plans/" + plan.id, plan.title + " | PASS Daily", plan.description + " Choose a free individual or group reading journey.");
}
export default async function PlanDetail({params}: Props) {
  const plan = getPlan((await params).planId);
  if (!plan) notFound();
  const action = "/the-word#plan-" + plan.id;
  return <main className="word-page">
    <WordSectionHeader active="plans"/>
    <section className="word-hero-photo" style={{background:"#244936"}}>
      <div><p className="eyebrow">{plan.kind === "prayer" ? "PRAYER JOURNEY" : "BIBLE READING PLAN"}</p><h1>{plan.title}</h1><p>{plan.description}</p><Link className="button button-primary" href={action}>Choose This Journey →</Link></div>
    </section>
    <section className="journey-hub">
      <Link className="journey-inline" href="/the-word">← All Reading and Prayer Plans</Link>
      <h2>How This Journey Works</h2>
      <p><strong>{plan.days.length} {plan.kind === "prayer" ? "prayer" : "reading"} days</strong> · {rhythmLabel(plan)}</p>
      <p>Start an individual journey on your chosen date or explore the published group schedules. Progress unlocks the next week as you complete your readings. Read in the online Bible or use your physical Bible and record your progress manually.</p>
      <h2>{plan.daysPerWeek === 7 ? "Your First Seven Days" : "Your First Week"}</h2>
      <ol>{plan.days.filter(day=>day.week===1).map(day=><li key={day.day}><strong>Day {day.day}:</strong> {day.reading}</li>)}</ol>
      {plan.daysPerWeek === 6 && <p>Use the seventh day to catch up, reflect and prepare for the next week.</p>}
      <Link className="button button-primary" href={action}>Choose Your Start Date →</Link>
      <h2>Explore More Journeys</h2>
      <ul>{journeyPlans.filter(other=>other.id!==plan.id).map(other=><li key={other.id}><Link className="journey-inline" href={"/the-word/plans/"+other.id}>{other.title}</Link></li>)}</ul>
    </section><BrandFooter/>
  </main>;
}
