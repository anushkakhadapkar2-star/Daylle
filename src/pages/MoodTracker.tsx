import React, { useState } from 'react';
import { PlannerStore } from '../store/usePlannerStore';
import { MoodType } from '../types';
import { getTodayISO, MOOD_META } from '../data/seed';

interface MoodTrackerProps {
  store: PlannerStore;
}

const MOOD_KEYS: MoodType[] = ['best', 'good', 'neutral', 'low', 'tough'];
const FEELING_TAGS = ['Grateful', 'Peaceful', 'Inspired', 'Cozy', 'Focused', 'Energized', 'Tired', 'Overwhelmed'];

export const MoodTracker: React.FC<MoodTrackerProps> = ({ store }) => {
  const today = getTodayISO();
  const existing = store.state.moods[today];
  const [selectedMood, setSelectedMood] = useState<MoodType>(existing?.mood || 'good');
  const [note, setNote] = useState(existing?.note || '');
  const [tags, setTags] = useState<string[]>(existing?.tags || []);
  const [energy, setEnergy] = useState<number>(existing?.energy || 4);
  const [saved, setSaved] = useState(false);

  const toggleTag = (t: string) => {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    store.setMood(today, selectedMood, note.trim() || undefined, tags, energy);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const [y, m] = today.split('-').map(Number);
  const firstDay = new Date(y, m - 1, 1).getDay();
  const daysInMonth = new Date(y, m, 0).getDate();
  const monthLabel = new Date(y, m - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const allMoods = Object.values(store.state.moods);
  const counts: Record<MoodType, number> = { best: 0, good: 0, neutral: 0, low: 0, tough: 0 };
  allMoods.forEach((entry) => {
    counts[entry.mood] = (counts[entry.mood] || 0) + 1;
  });
  const totalLogged = Math.max(allMoods.length, 1);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header>
        <p className="font-label text-label-sm text-primary uppercase tracking-wider">
          Emotional Wellness
        </p>
        <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
          Mood & Emotion Tracker
        </h1>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Daily Check-In */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-lg"
        >
          <h2 className="font-headline text-headline-md text-on-surface">
            How are you feeling today?
          </h2>

          <div className="grid grid-cols-5 gap-gutter-sm">
            {MOOD_KEYS.map((key) => {
              const meta = MOOD_META[key];
              const active = selectedMood === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedMood(key)}
                  className={`flex flex-col items-center gap-1.5 p-gutter-md rounded-xl border transition-colors ${
                    active
                      ? 'bg-primary-container text-on-primary-container border-primary'
                      : 'bg-surface text-on-surface-muted border-transparent hover:bg-surface-subtle'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[28px] ${active ? 'icon-filled' : ''}`}
                  >
                    {meta.icon}
                  </span>
                  <span className="font-label text-label-sm">{meta.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <label className="font-label text-label-sm text-on-surface-muted">Energy level</label>
              <span className="font-mono text-mono-sm text-primary tabular-nums">{energy} / 5</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              value={energy}
              onChange={(e) => setEnergy(Number(e.target.value))}
              className="w-full accent-[var(--color-primary)]"
            />
          </div>

          <div>
            <label className="block font-label text-label-sm text-on-surface-muted mb-2">
              Feeling tags
            </label>
            <div className="flex flex-wrap gap-2">
              {FEELING_TAGS.map((tag) => {
                const active = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1 rounded-full font-label text-label-sm border transition-colors ${
                      active
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface text-on-surface-muted border-outline-subtle hover:bg-surface-subtle'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-label text-label-sm text-on-surface-muted mb-1">
              Note for yourself
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What shaped your mood today?"
              className="w-full px-gutter-md py-gutter-sm rounded-lg bg-surface border border-outline-subtle font-body text-body-md focus:outline-none focus:border-primary resize-none"
            />
          </div>

          <div className="flex items-center justify-between">
            {saved ? (
              <span className="font-label text-label-sm text-primary inline-flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                Check-in saved for today
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
            >
              Save Check-In
            </button>
          </div>
        </form>

        {/* Monthly Summary */}
        <section className="lg:col-span-5 bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">Mood Summary</h2>
            <span className="font-mono text-mono-sm text-on-surface-muted">
              {allMoods.length} logged
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {MOOD_KEYS.map((key) => {
              const meta = MOOD_META[key];
              const pct = Math.round((counts[key] / totalLogged) * 100);
              return (
                <div key={key} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between font-label text-label-sm">
                    <span className="inline-flex items-center gap-1.5 text-on-surface">
                      <span className="material-symbols-outlined text-[16px]">{meta.icon}</span>
                      {meta.label}
                    </span>
                    <span className="font-mono text-on-surface-muted tabular-nums">
                      {counts[key]} ({pct}%)
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-surface-subtle overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: meta.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Mood Calendar Heatmap */}
      <section className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            {monthLabel} Mood Calendar
          </h2>
          <div className="flex flex-wrap gap-3">
            {MOOD_KEYS.map((k) => (
              <span key={k} className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-muted">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: MOOD_META[k].color }}
                />
                {MOOD_META[k].shortLabel}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w) => (
            <div key={w} className="text-center font-label text-label-sm text-on-surface-muted">
              {w}
            </div>
          ))}
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`e-${i}`} className="h-12" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const d = i + 1;
            const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const entry = store.state.moods[iso];
            return (
              <div
                key={iso}
                title={entry ? `${iso}: ${MOOD_META[entry.mood].label}` : iso}
                className="h-12 rounded-lg border border-outline-subtle/60 flex flex-col items-center justify-center font-label text-label-sm tabular-nums"
                style={{
                  backgroundColor: entry ? MOOD_META[entry.mood].color : 'var(--color-surface)',
                }}
              >
                <span className={entry ? 'text-on-status font-semibold' : 'text-on-surface-muted'}>
                  {d}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
