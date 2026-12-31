import React from 'react';
import { PlannerStore } from '../store/usePlannerStore';
import { MOOD_META, getTodayISO, offsetDateISO } from '../data/seed';
import { TaskCategory } from '../types';

interface ReportsPageProps {
  store: PlannerStore;
}

const CATS: TaskCategory[] = ['Personal', 'Wellness', 'Work', 'Home', 'Social', 'Creative'];

export const ReportsPage: React.FC<ReportsPageProps> = ({ store }) => {
  const { tasks, moods, journal, habits, goals } = store.state;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const completionRate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  const moodEntries = Object.values(moods);
  const avgMood = moodEntries.length
    ? (moodEntries.reduce((acc, m) => acc + MOOD_META[m.mood].score, 0) / moodEntries.length).toFixed(1)
    : '—';

  const today = getTodayISO();
  const last7 = Array.from({ length: 7 }, (_, i) => offsetDateISO(today, i - 6));
  const habitSlots = habits.length * 7;
  const habitCompleted = habits.reduce(
    (sum, h) => sum + last7.filter((d) => h.completedDates.includes(d)).length,
    0
  );
  const habitRate = habitSlots ? Math.round((habitCompleted / habitSlots) * 100) : 0;

  const catBreakdown = CATS.map((c) => {
    const inCat = tasks.filter((t) => t.category === c);
    return {
      category: c,
      total: inCat.length,
      done: inCat.filter((t) => t.status === 'completed').length,
    };
  }).filter((x) => x.total > 0);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div>
          <p className="font-label text-label-sm text-primary uppercase tracking-wider">
            Gentle Analytics
          </p>
          <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
            Reports & Reflections
          </h1>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-gutter-xs px-gutter-lg py-2 rounded-full bg-surface-card border border-outline-subtle hover:bg-surface-subtle font-label text-label-sm w-fit"
        >
          <span className="material-symbols-outlined text-[18px]">print</span>
          Print Summary
        </button>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg">
          <p className="font-label text-label-sm text-on-surface-muted">Task Completion</p>
          <p className="font-headline text-headline-lg text-on-surface mt-1 tabular-nums">
            {completionRate}%
          </p>
          <p className="font-label text-label-sm text-on-surface-muted mt-1">
            {completed} of {tasks.length} tasks done
          </p>
        </div>
        <div className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg">
          <p className="font-label text-label-sm text-on-surface-muted">Average Mood</p>
          <p className="font-headline text-headline-lg text-on-surface mt-1 tabular-nums">
            {avgMood} / 5
          </p>
          <p className="font-label text-label-sm text-on-surface-muted mt-1">
            {moodEntries.length} days checked in
          </p>
        </div>
        <div className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg">
          <p className="font-label text-label-sm text-on-surface-muted">7-Day Habit Rate</p>
          <p className="font-headline text-headline-lg text-on-surface mt-1 tabular-nums">
            {habitRate}%
          </p>
          <p className="font-label text-label-sm text-on-surface-muted mt-1">
            {habitCompleted} rituals completed
          </p>
        </div>
        <div className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg">
          <p className="font-label text-label-sm text-on-surface-muted">Journal & Goals</p>
          <p className="font-headline text-headline-lg text-on-surface mt-1 tabular-nums">
            {journal.length} / {goals.length}
          </p>
          <p className="font-label text-label-sm text-on-surface-muted mt-1">
            memories & active goals
          </p>
        </div>
      </div>

      <section className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg shadow-sm">
        <h2 className="font-headline text-headline-md text-on-surface mb-gutter-md">
          Tasks by Category
        </h2>
        <div className="flex flex-col gap-gutter-md">
          {catBreakdown.map((item) => {
            const pct = Math.round((item.done / item.total) * 100);
            return (
              <div key={item.category} className="flex flex-col gap-1">
                <div className="flex justify-between font-label text-label-sm">
                  <span className="text-on-surface">{item.category}</span>
                  <span className="font-mono text-on-surface-muted tabular-nums">
                    {item.done}/{item.total} ({pct}%)
                  </span>
                </div>
                <div className="h-3 rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
