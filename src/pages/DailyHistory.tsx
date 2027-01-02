import React, { useState } from 'react';
import { PlannerStore } from '../store/usePlannerStore';
import { formatLongDate, getTodayISO, MOOD_META, offsetDateISO, PLANNER_START_DATE } from '../data/seed';
import { RouteId } from '../types';

interface DailyHistoryProps {
  store: PlannerStore;
  initialDate?: string;
  onNavigate: (route: RouteId) => void;
}

export const DailyHistory: React.FC<DailyHistoryProps> = ({ store, initialDate, onNavigate }) => {
  const [date, setDate] = useState(initialDate || getTodayISO());
  const [noteDraft, setNoteDraft] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const dayTasks = store.state.tasks.filter((t) => t.date === date);
  const dayEvents = store.state.events.filter((e) => e.date === date);
  const dayMood = store.state.moods[date];
  const dayJournals = store.state.journal.filter((j) => j.date === date);
  const dayHabits = store.state.habits.filter((h) => h.completedDates.includes(date));

  const timeline = [
    ...dayEvents.map((e) => ({
      time: e.time || 'All day',
      title: e.title,
      detail: e.description || e.category,
      icon: 'event',
      color: 'bg-primary-container text-on-primary-container',
    })),
    ...dayTasks.map((t) => ({
      time: t.time || 'Task',
      title: t.title,
      detail: `${t.category} · ${t.status === 'completed' ? 'Completed' : 'Planned'}`,
      icon: t.status === 'completed' ? 'check_circle' : 'radio_button_unchecked',
      color:
        t.status === 'completed'
          ? 'bg-status-completed text-on-status'
          : 'bg-status-in-progress text-on-status',
    })),
  ].sort((a, b) => a.time.localeCompare(b.time));

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteDraft.trim()) return;
    store.setMood(date, dayMood?.mood || 'good', noteDraft.trim());
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const photos = dayJournals.filter((j) => j.imageUrl);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <p className="font-label text-label-sm text-primary uppercase tracking-wider">
            Daily Archive
          </p>
          <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
            {formatLongDate(date)}
          </h1>
        </div>
        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => setDate((d) => offsetDateISO(d, -1))}
            aria-label="Previous day"
            className="w-10 h-10 rounded-full bg-surface-card border border-outline-subtle hover:bg-surface-subtle flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_left</span>
          </button>
          <button
            type="button"
            onClick={() => setDate(PLANNER_START_DATE)}
            className="px-3 py-2 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm whitespace-nowrap"
          >
            Jan 1, 2027
          </button>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-gutter-md py-2 rounded-full bg-surface-card border border-outline-subtle font-body text-body-md"
          />
          <button
            type="button"
            onClick={() => setDate((d) => offsetDateISO(d, 1))}
            aria-label="Next day"
            className="w-10 h-10 rounded-full bg-surface-card border border-outline-subtle hover:bg-surface-subtle flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_right</span>
          </button>
        </div>
      </header>

      {/* Summary Chips */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="bg-surface-card border border-outline-subtle rounded-lg p-gutter-md">
          <p className="font-label text-label-sm text-on-surface-muted">Mood</p>
          <p className="font-headline text-headline-md text-on-surface mt-1">
            {dayMood ? MOOD_META[dayMood.mood].label : 'Not logged'}
          </p>
        </div>
        <div className="bg-surface-card border border-outline-subtle rounded-lg p-gutter-md">
          <p className="font-label text-label-sm text-on-surface-muted">Tasks Completed</p>
          <p className="font-headline text-headline-md text-on-surface mt-1 tabular-nums">
            {dayTasks.filter((t) => t.status === 'completed').length} / {dayTasks.length}
          </p>
        </div>
        <div className="bg-surface-card border border-outline-subtle rounded-lg p-gutter-md">
          <p className="font-label text-label-sm text-on-surface-muted">Habits Kept</p>
          <p className="font-headline text-headline-md text-on-surface mt-1 tabular-nums">
            {dayHabits.length}
          </p>
        </div>
        <div className="bg-surface-card border border-outline-subtle rounded-lg p-gutter-md">
          <p className="font-label text-label-sm text-on-surface-muted">Memories</p>
          <p className="font-headline text-headline-md text-on-surface mt-1 tabular-nums">
            {dayJournals.length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Activity Timeline */}
        <section className="lg:col-span-7 bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">Activity Timeline</h2>
          {timeline.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-muted py-6 text-center">
              No tasks or events recorded on this date.
            </p>
          ) : (
            <div className="flex flex-col gap-gutter-md border-l-2 border-outline-subtle pl-gutter-md ml-2">
              {timeline.map((item, idx) => (
                <div key={idx} className="relative flex items-start gap-gutter-md">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 -ml-[34px] border-2 border-surface-card ${item.color}`}
                  >
                    <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                  </span>
                  <div className="min-w-0 flex-1 bg-surface rounded-lg p-gutter-sm border border-outline-subtle/60">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-title text-title-md text-on-surface truncate">
                        {item.title}
                      </p>
                      <span className="font-mono text-mono-sm text-on-surface-muted shrink-0">
                        {item.time}
                      </span>
                    </div>
                    <p className="font-label text-label-sm text-on-surface-muted">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Personal Note + Photos */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <section className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-on-surface">Personal Note</h2>
            {dayMood?.note && (
              <blockquote className="p-gutter-md rounded-lg bg-surface border-l-4 border-primary font-body text-body-md text-on-surface italic">
                “{dayMood.note}”
              </blockquote>
            )}
            <form onSubmit={handleSaveReflection} className="flex flex-col gap-gutter-sm">
              <textarea
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Add or update a brief reflection for this day..."
                className="w-full px-gutter-md py-gutter-sm rounded-lg bg-surface border border-outline-subtle font-body text-body-md focus:outline-none focus:border-primary resize-none"
              />
              <div className="flex items-center justify-between">
                {savedNotice ? (
                  <span className="font-label text-label-sm text-primary">Saved to archive</span>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="px-gutter-lg py-2 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm"
                >
                  Save Note
                </button>
              </div>
            </form>
          </section>

          <section className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">
                Photographs from this Day
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('journal')}
                className="font-label text-label-sm text-primary hover:underline"
              >
                Open Journal
              </button>
            </div>
            {photos.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-muted py-4 text-center">
                No photographs attached for this date yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-gutter-sm">
                {photos.map((p) => (
                  <div key={p.id} className="rounded-lg overflow-hidden border border-outline-subtle">
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="w-full aspect-[16/10] object-cover"
                    />
                    <div className="p-gutter-sm bg-surface">
                      <p className="font-title text-title-md text-on-surface">{p.title}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
