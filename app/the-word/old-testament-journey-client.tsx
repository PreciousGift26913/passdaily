"use client";

import { useEffect, useMemo, useState } from "react";
import { milestoneAfterDay, planDays, weekThemes } from "./old-testament-plan";
import { unlockedWeek } from "../../lib/reading-journeys";
import ReadingLinks from "./reading-links";
import { ReadingDayCelebration, useReadingDayCelebration } from "../components/reading-day-celebration";
import BrandFooter from "../components/brand-footer";
import ReaderAccountLink from "../components/reader-account-link";
import { PASS_LOGO_DATA } from "../pass-logo-data";

const STORAGE_KEY = "passdaily-old-testament-journey-v1";

type SavedState = { completed: number[]; reflections: Record<number, string>; selectedWeek?: number; selectedDay?: number };

const emptyState: SavedState = { completed: [], reflections: {} };

export default function OldTestamentJourneyClient() {
  const {event, celebrate} = useReadingDayCelebration();
  const [saved, setSaved] = useState<SavedState>(emptyState);
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [selectedDay, setSelectedDay] = useState(1);
  const [reflection, setReflection] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedState;
        const previousCompletions = Array.isArray(parsed.completed) ? parsed.completed : [];
        const sequentialCompletions: number[] = [];
        for (let day = 1; day <= 188 && previousCompletions.includes(day); day += 1) sequentialCompletions.push(day);
        const previousReflections = parsed.reflections && typeof parsed.reflections === "object" ? parsed.reflections : {};
        const allowedReflections = Object.fromEntries(
          Object.entries(previousReflections).filter(([day]) => Number(day) <= sequentialCompletions.length + 1),
        );
        setSaved({
          completed: sequentialCompletions,
          reflections: allowedReflections,
          selectedWeek: Number(parsed.selectedWeek) || 1,
          selectedDay: Number(parsed.selectedDay) || 1,
        });
        const availableWeek = unlockedWeek(sequentialCompletions.length);
        const restoredDay = planDays.find((day) => day.day === Number(parsed.selectedDay) && day.week <= availableWeek);
        const restoredWeek = Number(parsed.selectedWeek);
        if (restoredDay) {
          setSelectedDay(restoredDay.day);
          setSelectedWeek(restoredDay.week);
        } else if (restoredWeek >= 1 && restoredWeek <= availableWeek) {
          setSelectedWeek(restoredWeek);
          const firstDay = planDays.find((day) => day.week === restoredWeek);
          if (firstDay) setSelectedDay(firstDay.day);
        } else {
          const next = planDays[Math.min(sequentialCompletions.length, planDays.length - 1)];
          setSelectedDay(next.day);
          setSelectedWeek(next.week);
        }
      }
    } catch {
      // The journey remains usable if browser storage is unavailable.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    setReflection(saved.reflections[selectedDay] || "");
  }, [saved.reflections, selectedDay]);

  const currentDay = planDays.find((day) => day.day === selectedDay) || planDays[0];
  const weekDays = useMemo(() => planDays.filter((day) => day.week === selectedWeek), [selectedWeek]);
  const completedDays = new Set(saved.completed);
  let nextUnlockedDay = 1;
  while (nextUnlockedDay < 188 && completedDays.has(nextUnlockedDay)) nextUnlockedDay += 1;
  const completedCount = saved.completed.length;
  const availableWeek = unlockedWeek(completedCount);
  const nextDay = planDays.find((day) => day.day === currentDay.day + 1);
  const progress = Math.round((completedCount / planDays.length) * 100);
  const isCurrentDayComplete = completedDays.has(currentDay.day);
  const isLocked = currentDay.day > nextUnlockedDay;
  const laterDayCompleted = saved.completed.some((day) => day > currentDay.day);

  function persist(next: SavedState) {
    const withPosition = { ...next, selectedWeek, selectedDay };
    setSaved(withPosition);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(withPosition));
    } catch {
      setSavedNotice("Your browser could not save this change. You can still use the page while it remains open.");
      return false;
    }
    setSavedNotice("Saved on this device.");
    window.setTimeout(() => setSavedNotice(""), 2400);
    return true;
  }

  function chooseWeek(week: number) {
    const first = planDays.find((day) => day.week === week);
    if (!first || week > availableWeek) return;
    setSelectedWeek(week);
    setSelectedDay(first.day);
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...saved, selectedWeek: week, selectedDay: first.day })); } catch {}
  }

  function chooseDay(dayNumber: number) {
    const day = planDays.find((item) => item.day === dayNumber);
    if (!day || day.week > availableWeek) return;
    setSelectedDay(dayNumber);
    setSelectedWeek(day.week);
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...saved, selectedWeek: day.week, selectedDay: dayNumber })); } catch {}
  }

  function toggleComplete(day: number) {
    const isComplete = saved.completed.includes(day);
    if (!isComplete && day !== nextUnlockedDay) return;
    if (isComplete && saved.completed.some((item) => item > day)) return;
    const completed = isComplete ? saved.completed.filter((item) => item !== day) : [...saved.completed, day].sort((a, b) => a - b);
    if (persist({ ...saved, completed }) && !isComplete) celebrate(day);
  }

  function saveReflection() {
    if (isLocked) return;
    persist({ ...saved, reflections: { ...saved.reflections, [selectedDay]: reflection } });
  }

  function moveDay(direction: -1 | 1) {
    const nextDay = Math.min(188, Math.max(1, selectedDay + direction));
    const next = planDays.find((day) => day.day === nextDay);
    if (!next) return;
    chooseDay(nextDay);
  }

  return (
    <main className="ot-journey-page">
      <header className="ot-journey-header">
        <a href="/" className="ot-header-brand"><img src={PASS_LOGO_DATA} alt="PASS Daily" /><span>THE WORD</span></a>
        <div className="reading-header-links"><a href="/the-word" className="ot-back-link">← Back to The Word</a><ReaderAccountLink className="ot-back-link"/></div>
      </header>

      <section className="ot-journey-hero">
        <div className="ot-hero-copy">
          <p className="eyebrow">A CHRONOLOGICAL SCRIPTURE JOURNEY</p>
          <h1>The Old Testament<br/><em>Journey</em></h1>
          <p>Walk through the Old Testament in chronological order, following the unfolding story of God's dealings with His people. Take it one reading day at a time.</p>
          <div className="ot-hero-stats">
            <div><strong>32</strong><span>Weeks</span></div>
            <div><strong>188</strong><span>Reading Days</span></div>
            <div><strong>6 + 1</strong><span>Reading Rhythm*</span></div>
          </div>
          <small>*Most weeks have six reading days and a pause, reflect and catch-up day. The final week has two reading days.</small>
          <a href="#journey-map" className="ot-primary-link">Explore the Journey <span>↓</span></a>
        </div>
        <aside className="ot-hero-note">
          <span className="ot-note-kicker">A GENTLE REMINDER</span>
          <p>“It is not a competition. Make room for the Word, and keep growing.”</p>
          <small>Come as you are. Take the next step.</small>
        </aside>
      </section>

      <section className="ot-progress-section" aria-live="polite">
        <div className="ot-progress-heading"><div><p className="eyebrow">YOUR PERSONAL JOURNEY</p><h2>Your Progress</h2></div><strong>{completedCount} <span>/ 188 days</span></strong></div>
        <div className="ot-progress-track"><span style={{ width: progress + "%" }} /></div>
        <p className="ot-progress-caption">{hydrated ? progress + "% complete · " : ""}Your progress and reflections are saved privately in this browser on this device.</p><p><a className="journey-inline" href="/the-word#journeys">Choose an Account-Backed Journey for Progress Across Devices →</a></p>
      </section>

      <section className="ot-map-section" id="journey-map">
        <div className="ot-section-heading"><div><p className="eyebrow">THE JOURNEY MAP</p><h2>32 Weeks Through the Story</h2></div><p>Choose a week to open its readings. Every step matters; move at a steady, meaningful pace.</p></div>
        <div className="ot-week-picker">
          <label htmlFor="ot-week-select">Choose a Week</label>
          <select id="ot-week-select" value={selectedWeek} onChange={(event) => chooseWeek(Number(event.target.value))}>
            {Array.from({ length: availableWeek }, (_, index) => index + 1).map((week) => {
              const days = planDays.filter((day) => day.week === week);
              const done = days.filter((day) => completedDays.has(day.day)).length;
              return <option key={week} value={week}>Week {String(week).padStart(2, "0")} — {weekThemes[week]} ({done}/{days.length} complete)</option>;
            })}
          </select>
          <p>Completed weeks remain available for review. Complete every reading in the current week to unlock the next; future weeks are hidden.</p>
        </div>
      </section>

      <section className="ot-reading-section" id="daily-reading">
        <div className="ot-section-heading"><div><p className="eyebrow">WEEK {selectedWeek}</p><h2>{weekThemes[selectedWeek]}</h2></div><span className="ot-day-count">{weekDays.filter((day) => saved.completed.includes(day.day)).length} of {weekDays.length} complete</span></div>
        <div className="ot-reading-layout">
          <div className="ot-day-list" aria-label="Reading days for selected week">
            {weekDays.map((day) => (
              <button type="button" key={day.day} onClick={() => chooseDay(day.day)} className={"ot-day-item" + (selectedDay === day.day ? " is-active" : "") + (completedDays.has(day.day) ? " is-done" : "") + (day.day > nextUnlockedDay && !completedDays.has(day.day) ? " is-locked" : "")}>
                <span className="ot-day-number">{String(day.day).padStart(2, "0")}</span>
                <span className="ot-day-copy"><strong>Day {day.day}</strong><small>{day.reading}</small></span>
                {completedDays.has(day.day) ? <span className="ot-check" aria-label="Completed">✓</span> : day.day > nextUnlockedDay ? <span className="ot-lock" aria-label="Locked">⌑</span> : <span className="ot-day-arrow">→</span>}
              </button>
            ))}
            <div className="ot-catchup-card"><span>✦</span><div><strong>Pause, Reflect & Catch Up</strong><p>Use this breathing space to catch up, revisit a passage, pray or record a God-shot. It is not an extra reading assignment.</p></div></div>
          </div>

          <article className="ot-day-detail">
            <div className="ot-detail-topline"><span>WEEK {currentDay.week} · DAY {currentDay.day}</span><span>{isCurrentDayComplete ? "COMPLETED" : isLocked ? "PREVIEW · LOCKED" : "YOUR NEXT STEP"}</span></div>
            <h3>{currentDay.title || "Today's Reading"}</h3>
            <div className="ot-scripture-box"><span className="ot-scripture-label">TODAY'S SCRIPTURE</span><strong>{currentDay.reading}</strong>{!isLocked && <ReadingLinks reading={currentDay.reading}/>}</div>
            {currentDay.introduction ? (
              <div className="ot-introduction"><span className="ot-scripture-label">BEFORE YOU READ</span><p>{currentDay.introduction}</p></div>
            ) : (
              <div className="ot-introduction ot-introduction-pending"><span className="ot-scripture-label">A MOMENT BEFORE YOU READ</span><p>Take a quiet moment to begin. Read the assigned passages thoughtfully, notice what is happening in the text, and consider what they reveal about God. The short daily introduction for this day will be added as this journey is prepared week by week.</p></div>
            )}
            {!isLocked && <div className="ot-godshot"><label htmlFor="ot-godshot">YOUR GOD-SHOT</label><p>What did today's reading reveal to you about God?</p><textarea id="ot-godshot" value={reflection} onChange={(event) => setReflection(event.target.value)} placeholder="Write a sentence, a thought, or an observation..." rows={4} /><div className="ot-reflection-actions"><span>{savedNotice || "Private to this browser"}</span><button type="button" onClick={saveReflection}>Save Reflection</button></div></div>}
            {!isLocked && <div className="ot-complete-row"><button type="button" onClick={() => toggleComplete(currentDay.day)} className={isCurrentDayComplete ? "is-completed" : ""} disabled={isCurrentDayComplete && laterDayCompleted}>{isCurrentDayComplete ? (laterDayCompleted ? "✓ Completed — Later Days Are Already Recorded" : "✓ Completed — Mark as Not Completed") : "Mark This Reading Complete"}</button></div>}
            {isLocked && <div className="ot-locked-note"><strong>This Reading Is Waiting for You.</strong><p>You can review the passage and introduction now. Complete the previous reading to unlock this day and its personal reflection space.</p></div>}
            {milestoneAfterDay[currentDay.day] && <div className="ot-milestone"><span>✦</span><div><strong>{milestoneAfterDay[currentDay.day]}</strong><p>A moment to celebrate steady commitment to the Word. Keep going, one day at a time.</p></div></div>}
            <div className="ot-day-navigation"><button type="button" onClick={() => moveDay(-1)} disabled={currentDay.day === 1}>← Previous Day</button><button type="button" onClick={() => moveDay(1)} disabled={!nextDay || nextDay.week > availableWeek}>Next Day →</button></div>
          </article>
        </div>
      </section>

      <section className="ot-closing-note"><p className="eyebrow">ONE DAY AT A TIME</p><h2>The Goal Is Not a Badge.<br/><em>Let the Word Take Root.</em></h2><p>Whether you are moving steadily, catching up, or beginning again, keep making room for God's Word. He sees the heart.</p></section>
      <ReadingDayCelebration event={event} />
      <BrandFooter />
    </main>
  );
}
