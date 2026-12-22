import { planDays } from "../app/the-word/old-testament-plan";
import { getPlan, type JourneyPlan } from "../app/the-word/journey-plans";

export const PLAN_ID = "old-testament";
export const TOTAL_DAYS = planDays.length;
export const PLAN_TITLE = "Old Testament Chronological Journey";
export type GroupEdition = {
  id: string; planId: string; title: string; startDate: string; timeZone: string;
  registrationOpen: boolean; registrationOpensAt: { toMillis(): number };
  registrationClosesAt: { toMillis(): number };
  orientationDate?: string; meetingNotes?: string; description?: string;
};
export type Enrollment = {
  id: string; planId: string; mode: "individual" | "group"; groupId: string;
  startDate: string; timeZone: string; completedDays: number; emailReminders: boolean;
};
export function dateInZone(date: Date, zone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  return ["year","month","day"].map(t=>parts.find(p=>p.type===t)?.value).join("-");
}
export function today(zone: string) { return dateInZone(new Date(), zone); }
export function validDate(date: unknown): date is string {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const d = new Date(date+"T00:00:00Z");
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0,10)===date;
}
export function validZone(zone: unknown): zone is string {
  if (typeof zone !== "string") return false;
  try { dateInZone(new Date(),zone); return true; } catch { return false; }
}
export function dateForDay(start: string, day: number, daysPerWeek: 6 | 7 = 6) {
  const d = new Date(start+"T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + day - 1 + (daysPerWeek === 6 ? Math.floor((day-1)/6) : 0));
  return d.toISOString().slice(0,10);
}
export function groupStatus(g: GroupEdition, now = new Date()) {
  const date = dateInZone(now,g.timeZone);
  const plan = getPlan(g.planId) || getPlan(PLAN_ID)!;
  const due = plan.days.filter(d=>dateForDay(g.startDate,d.day,plan.daysPerWeek)<=date).length;
  const end = dateForDay(g.startDate,plan.days.length,plan.daysPerWeek);
  const state: "Upcoming" | "Completed" | "In progress" = date < g.startDate ? "Upcoming" : date > end ? "Completed" : "In progress";
  const open = state !== "Completed" && g.registrationOpen && now.getTime() >= g.registrationOpensAt.toMillis() && now.getTime() < g.registrationClosesAt.toMillis();
  return { state, due, end, open, catchUp: state === "In progress" && due>0 && dateForDay(g.startDate,due,plan.daysPerWeek)!==date };
}
export function displayDate(date: string) { return new Intl.DateTimeFormat("en-CA",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z")); }

/** All completed weeks plus the next week; future reading assignments stay hidden. */
export function unlockedWeek(completedDays: number, plan?:JourneyPlan) {
  const days=plan?.days || planDays;
  return days[Math.max(0, Math.min(days.length - 1, (Number.isFinite(completedDays) ? Math.floor(completedDays) : 0)))].week;
}

/** Orientation is a calendar date; accept ISO dates and Firestore timestamps. */
export function orientationDateFor(value: unknown, zone: string): string | undefined {
  if (validDate(value)) return value;
  if (value && typeof value === "object" && "toDate" in value && typeof value.toDate === "function") {
    try {
      const date = value.toDate();
      if (date instanceof Date && Number.isFinite(date.getTime())) return dateInZone(date, zone);
    } catch { /* invalid or unavailable orientation date */ }
  }
  return undefined;
}

/** Reading-day schedule comparison; catch-up days are never counted as new assignments. */
export function readingPace(completed:number,due:number,overdue:number,total:number){
  const late=Math.max(0,overdue-completed),ahead=Math.max(0,completed-due);
  const dayLabel=(n:number)=>n+" reading "+(n===1?"day":"days");
  const status=completed>=total?"Completed":late?dayLabel(late)+" overdue":ahead?dayLabel(ahead)+" ahead":due===0?"Not started":completed<due?"Today's reading pending":"On track";
  const category=completed>=total?"complete":late>=7?"seven":late>=2?"two":late?"behind":ahead?"ahead":due===0?"upcoming":completed<due?"today":"ontrack";
  return {late,ahead,status,category};
}
