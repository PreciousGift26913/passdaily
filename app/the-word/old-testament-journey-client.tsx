"use client";

import { useEffect, useMemo, useState } from "react";
import { milestoneAfterDay, planDays, weekThemes } from "./old-testament-plan";

const STORAGE_KEY = "passdaily-old-testament-journey-v1";

type SavedState = { completed: number[]; reflections: Record<number, string> };

const emptyState: SavedState = { completed: [], reflections: {} };

export default function OldTestamentJourneyClient() {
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
        setSaved({
          completed: Array.isArray(parsed.completed) ? parsed.completed : [],
          reflections: parsed.reflections && typeof parsed.reflections === "object" ? parsed.reflections : {},
        });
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
  const completedCount = saved.completed.length;
  const progress = Math.round((completedCount / planDays.length) * 100);

  function persist(next: SavedState) {
    setSaved(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setSavedNotice("Your browser could not save this change. You can still use the page while it remains open.");
      return;
    }
    setSavedNotice("Saved on this device.");
    window.setTimeout(() => setSavedNotice(""), 2400);
  }

  function chooseWeek(week: number) {
    setSelectedWeek(week);
    const first = planDays.find((day) => day.week === week);
    if (first) setSelectedDay(first.day);
  }

  function toggleComplete(day: number) {
    const isComplete = saved.completed.includes(day);
    const completed = isComplete ? saved.completed.filter((item) => item !== day) : [...saved.completed, day].sort((a, b) => a - b);
    persist({ ...saved, completed });
  }

  function saveReflection() {
    persist({ ...saved, reflections: { ...saved.reflections, [selectedDay]: reflection } });
  }

  function moveDay(direction: -1 | 1) {
    const nextDay = Math.min(188, Math.max(1, selectedDay + direction));
    const next = planDays.find((day) => day.day === nextDay);
    if (!next) return;
    setSelectedDay(nextDay);
    setSelectedWeek(next.week);
  }

  return (
    <main className="ot-journey-page">
      <header className="ot-journey-header">
        <a href="/the-word" className="ot-back-link">← Back to The Word</a>
        <span className="ot-header-mark">PASS DAILY · THE WORD</span>
      </header>

      <section className="ot-journey-hero">
        <div className="ot-hero-copy">
          <p className="eyebrow">A CHRONOLOGICAL SCRIPTURE JOURNEY</p>
          <h1>The Old Testament<br/><em>Journey</em></h1>
          <p>Walk through the Old Testament in chronological order, following the unfolding story of God's dealings with His people. Take it one reading day at a time.</p>
          <div className="ot-hero-stats">
            <div><strong>32</strong><span>Weeks</span></div>
            <div><strong>188</strong><span>Reading days</span></div>
            <div><strong>6 + 1</strong><span>Reading rhythm*</span></div>
          </div>
          <small>*Most weeks have six reading days and a pause, reflect and catch-up day. The final week has two reading days.</small>
          <a href="#journey-map" className="ot-primary-link">Explore the journey <span>↓</span></a>
        </div>
        <aside className="ot-hero-note">
          <span className="ot-note-kicker">A GENTLE REMINDER</span>
          <p>“It is not a competition. Make room for the Word, and keep growing.”</p>
          <small>Come as you are. Take the next step.</small>
        </aside>
      </section>

      <section className="ot-progress-section" aria-live="polite">
        <div className="ot-progress-heading"><div><p className="eyebrow">YOUR PERSONAL JOURNEY</p><h2>Your progress</h2></div><strong>{completedCount} <span>/ 188 days</span></strong></div>
        <div className="ot-progress-track"><span style={{ width: progress + "%" }} /></div>
        <p className="ot-progress-caption">{hydrated ? progress + "% complete · " : ""}Your progress and reflections are saved privately in this browser on this device.</p>
      </section>

      <section className="ot-map-section" id="journey-map">
        <div className="ot-section-heading"><div><p className="eyebrow">THE JOURNEY MAP</p><h2>32 weeks through the story</h2></div><p>Choose a week to open its readings. Every step matters; move at a steady, meaningful pace.</p></div>
        <div className="ot-week-grid">
          {Array.from({ length: 32 }, (_, index) => index + 1).map((week) => {
            const days = planDays.filter((day) => day.week === week);
            const done = days.filter((day) => saved.completed.includes(day.day)).length;
            return (
              <button type="button" key={week} className={"ot-week-card" + (selectedWeek === week ? " is-selected" : "")} onClick={() => chooseWeek(week)} aria-pressed={selectedWeek === week}>
                <span className="ot-week-number">WEEK {String(week).padStart(2, "0")}</span>
                <strong>{weekThemes[week]}</strong>
                <span className="ot-week-meta">{done}/{days.length} readings complete</span>
                <span className="ot-week-mini-track"><i style={{ width: (days.length ? done / days.length * 100 : 0) + "%" }} /></span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="ot-reading-section" id="daily-reading">
        <div className="ot-section-heading"><div><p className="eyebrow">WEEK {selectedWeek}</p><h2>{weekThemes[selectedWeek]}</h2></div><span className="ot-day-count">{weekDays.filter((day) => saved.completed.includes(day.day)).length} of {weekDays.length} complete</span></div>
        <div className="ot-reading-layout">
          <div className="ot-day-list" aria-label="Reading days for selected week">
            {weekDays.map((day) => (
              <button type="button" key={day.day} onClick={() => setSelectedDay(day.day)} className={"ot-day-item" + (selectedDay === day.day ? " is-active" : "") + (saved.completed.includes(day.day) ? " is-done" : "")}>
                <span className="ot-day-number">{String(day.day).padStart(2, "0")}</span>
                <span className="ot-day-copy"><strong>Day {day.day}</strong><small>{day.reading}</small></span>
                {saved.completed.includes(day.day) ? <span className="ot-check" aria-label="Completed">✓</span> : <span className="ot-day-arrow">→</span>}
              </button>
            ))}
            <div className="ot-catchup-card"><span>✦</span><div><strong>Pause, Reflect & Catch Up</strong><p>Use this breathing space to catch up, revisit a passage, pray or record a God-shot. It is not an extra reading assignment.</p></div></div>
          </div>

          <article className="ot-day-detail">
            <div className="ot-detail-topline"><span>WEEK {currentDay.week} · DAY {currentDay.day}</span><span>{saved.completed.includes(currentDay.day) ? "COMPLETED" : "YOUR NEXT STEP"}</span></div>
            <h3>{currentDay.title || "Today's Reading"}</h3>
            <div className="ot-scripture-box"><span className="ot-scripture-label">TODAY'S SCRIPTURE</span><strong>{currentDay.reading}</strong><a href="/the-word#reader">Open in the PASS Daily Bible reader ↗</a></div>
            {currentDay.introduction ? (
              <div className="ot-introduction"><span className="ot-scripture-label">BEFORE YOU READ</span><p>{currentDay.introduction}</p></div>
            ) : (
              <div className="ot-introduction ot-introduction-pending"><span className="ot-scripture-label">A MOMENT BEFORE YOU READ</span><p>Take a quiet moment to begin. Read the assigned passages thoughtfully, notice what is happening in the text, and consider what they reveal about God. The short daily introduction for this day will be added as this journey is prepared week by week.</p></div>
            )}
            <div className="ot-godshot"><label htmlFor="ot-godshot">YOUR GOD-SHOT</label><p>What did today's reading reveal to you about God?</p><textarea id="ot-godshot" value={reflection} onChange={(event) => setReflection(event.target.value)} placeholder="Write a sentence, a thought, or an observation..." rows={4} /><div className="ot-reflection-actions"><span>{savedNotice || "Private to this browser"}</span><button type="button" onClick={saveReflection}>Save reflection</button></div></div>
            <div className="ot-complete-row"><button type="button" onClick={() => toggleComplete(currentDay.day)} className={saved.completed.includes(currentDay.day) ? "is-completed" : ""}>{saved.completed.includes(currentDay.day) ? "✓ Completed — mark as not completed" : "Mark this reading complete"}</button></div>
            {milestoneAfterDay[currentDay.day] && <div className="ot-milestone"><span>✦</span><div><strong>{milestoneAfterDay[currentDay.day]}</strong><p>A moment to celebrate steady commitment to the Word. Keep going, one day at a time.</p></div></div>}
            <div className="ot-day-navigation"><button type="button" onClick={() => moveDay(-1)} disabled={currentDay.day === 1}>← Previous day</button><button type="button" onClick={() => moveDay(1)} disabled={currentDay.day === 188}>Next day →</button></div>
          </article>
        </div>
      </section>

      <section className="ot-closing-note"><p className="eyebrow">ONE DAY AT A TIME</p><h2>The goal is not a badge.<br/><em>Let the Word take root.</em></h2><p>Whether you are moving steadily, catching up, or beginning again, keep making room for God's Word. He sees the heart.</p></section>
      <footer><p>PASS Daily</p><small>Plant a Spiritual Seed Daily.</small></footer>
    </main>
  );
}
